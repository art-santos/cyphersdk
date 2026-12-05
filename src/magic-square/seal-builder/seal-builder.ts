import { Effect } from "effect";
import { Grid } from "../../core/grid/index.ts";
import type { Coordinate, GridInterface } from "../../core/grid/grid.types.ts";
import {
  ConstraintUnsatisfiableError,
  MatrixDimensionError,
} from "../../domain/errors/index.ts";
import { computeMagicConstant } from "../generate-standard-square/index.ts";
import { solveSealedSquare } from "../solve-sealed-square/index.ts";
import type {
  FixedCell,
  SealedSquareProblem,
} from "../solve-sealed-square/solve-sealed-square.types.ts";
import type { ISealBuilder } from "./seal-builder.types.ts";

/**
 * Deterministic mapping from canonical Hebrew graphemes and sofits to positive integer ordinals (1..22).
 *
 * Mathematical Correspondence:
 * - Base Alphabet: $\aleph=1, \beth=2, \dots, \tau=22$
 * - Sofits (Final Forms): $\rceil=11, \square=13, \rceil=14, \rceil=17, \rceil=18$
 */
const HEBREW_ORDINALS: ReadonlyMap<string, number> = new Map([
  ["א", 1],
  ["ב", 2],
  ["ג", 3],
  ["ד", 4],
  ["ה", 5],
  ["ו", 6],
  ["ז", 7],
  ["ח", 8],
  ["ט", 9],
  ["י", 10],
  ["כ", 11],
  ["ך", 11],
  ["ל", 12],
  ["מ", 13],
  ["ם", 13],
  ["נ", 14],
  ["ן", 14],
  ["ס", 15],
  ["ע", 16],
  ["פ", 17],
  ["ף", 17],
  ["צ", 18],
  ["ץ", 18],
  ["ק", 19],
  ["ר", 20],
  ["ש", 21],
  ["ת", 22],
]);

/**
 * Fluent builder implementation for composing sealed magic square constraint satisfaction problems (CSP).
 *
 * Sits at Step 39 (Fluent Seal Builder & Geometric Constraint Composition) of the
 * 50-step deciphering lifecycle in `@geometry/matrix-sdk`.
 *
 * Mathematical Foundations:
 * - Solves for an $n \times n$ matrix $M \in (\mathbb{Z}^+)^{n \times n}$ where $n \ge 3$.
 * - Enforces magic sum conservation across all $n$ rows, $n$ columns, and 2 main diagonals:
 *   $$\sum_{c=0}^{n-1} M_{r, c} = S \quad \forall r \in [0, n-1]$$
 *   $$\sum_{r=0}^{n-1} M_{r, c} = S \quad \forall c \in [0, n-1]$$
 *   $$\sum_{i=0}^{n-1} M_{i, i} = S, \quad \sum_{i=0}^{n-1} M_{i, n-1-i} = S$$
 * - Preserves invariant fixed seal values: $M_{r, c} = v \quad \forall (r, c, v) \in \text{fixedCells}$.
 * - Modular Ring Arithmetic: Residues operate safely under $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
 *
 * Algorithmic Complexity:
 * - Method Chaining (`seal`, `at`, `withSum`, `withDuplicates`): $O(1)$ amortized memory allocation.
 * - Hebrew Grapheme Parsing: $O(L)$ linear time where $L$ is seal character count.
 * - Constraint Satisfaction Solving (`solve`): $O(D^{n^2})$ worst-case backtracking, pruned to sub-millisecond
 *   forward checking with unit propagation.
 *
 * @example
 * ```typescript
 * import { SealBuilder } from "./seal-builder.ts";
 * import { Effect } from "effect";
 *
 * const builder = new SealBuilder(3)
 *   .seal("בטד")
 *   .at([[2, 0], [2, 1], [2, 2]])
 *   .withSum(15)
 *   .withDuplicates(false);
 *
 * const grid = await Effect.runPromise(builder.solve());
 * console.log(grid.toDebugTable());
 * ```
 */
export class SealBuilder implements ISealBuilder {
  /**
   * Spatial dimension / order $n$ of the $n \times n$ magic square.
   */
  readonly size: number;

  private _targetSum: number | undefined;
  private _sealValues: number[] | undefined;
  private _coordinates: Coordinate[] | undefined;
  private _allowDuplicates: boolean = false;
  private _parseError: string | undefined;

  /**
   * Constructs an instance of `SealBuilder` for an $n \times n$ magic square.
   *
   * @param size - Spatial dimension / order $n$ ($n \ge 3$)
   *
   * @example
   * ```typescript
   * const builder = new SealBuilder(3);
   * expect(builder.size).toBe(3);
   * ```
   */
  constructor(size: number) {
    this.size = size;
  }

  /**
   * Target invariant magic constant sum $S$.
   * Undefined if not explicitly set via `.withSum(sum)`.
   */
  get targetSum(): number | undefined {
    return this._targetSum;
  }

  /**
   * Readonly array of numerical positive values configured for the seal.
   */
  get sealValues(): readonly number[] | undefined {
    return this._sealValues ? Object.freeze([...this._sealValues]) : undefined;
  }

  /**
   * Readonly array of numerical positive values (alias for `sealValues`).
   */
  get values(): readonly number[] | undefined {
    return this.sealValues;
  }

  /**
   * Readonly array of 0-indexed Cartesian coordinates $[r, c]$ bound to the seal.
   */
  get coordinates(): readonly Coordinate[] | undefined {
    return this._coordinates ? Object.freeze([...this._coordinates]) : undefined;
  }

  /**
   * Flag determining whether duplicate values are permitted in the square solution.
   */
  get allowDuplicates(): boolean {
    return this._allowDuplicates;
  }

  /**
   * Configures invariant seal using a Hebrew word string or an array of positive integers.
   *
   * Step-by-Step Logic:
   * 1. If input is a string, strips Unicode combining diacritics (niqqud $\text{U+0591} \dots \text{U+05C7}$) and whitespace.
   * 2. Iterates across graphemes, projecting each letter to its ordinal position in the 22-letter alphabet ($1 \dots 22$).
   * 3. Normalizes terminal sofit forms (ך, ם, ן, ף, ץ) to their base ordinals.
   * 4. If any unmapped character is detected, flags a parse error to be reported via typed Effect during `.solve()`.
   * 5. If input is a numeric array, makes an internal defensive copy.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L)$ where $L$ is grapheme length.
   * - Space Complexity: $O(L)$ for internal numerical array storage.
   *
   * @param wordOrValues - Hebrew text string or array of positive integer values
   * @returns The builder instance (`this`) for fluent chaining
   *
   * @example
   * ```typescript
   * builder.seal("אמת"); // Ordinals [1, 13, 22]
   * builder.seal([8, 1, 6]); // Literal values
   * ```
   */
  seal(wordOrValues: string | readonly number[]): this {
    this._parseError = undefined;

    if (typeof wordOrValues === "string") {
      const sanitized = wordOrValues.replace(/[\u0591-\u05C7\s]/g, "");
      const values: number[] = [];

      for (const char of sanitized) {
        const ord = HEBREW_ORDINALS.get(char);
        if (ord === undefined) {
          this._parseError = `Unrecognized Hebrew character in seal: "${char}"`;
          break;
        }
        values.push(ord);
      }

      this._sealValues = values;
    } else {
      this._sealValues = [...wordOrValues];
    }

    return this;
  }

  /**
   * Binds the configured seal elements to an ordered sequence of spatial coordinates.
   *
   * Step-by-Step Logic:
   * 1. Stores a defensive copy of the coordinate tuples.
   * 2. Defers dimension boundary validation to `.solve()` to maintain fluent chaining ergonomics.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(K)$ where $K$ is coordinate sequence length.
   * - Space Complexity: $O(K)$ for defensive array copy.
   *
   * @param coords - Readonly array of 0-indexed Cartesian coordinate tuples $[r, c]$
   * @returns The builder instance (`this`) for fluent chaining
   *
   * @example
   * ```typescript
   * builder.at([[0, 0], [1, 1], [2, 2]]);
   * ```
   */
  at(coords: readonly Coordinate[]): this {
    this._coordinates = coords.map(([r, c]) => [r, c] as const);
    return this;
  }

  /**
   * Specifies the target magic constant sum $S$ for all rows, columns, and main diagonals.
   *
   * @param sum - Positive integer magic constant ($S \ge 1$)
   * @returns The builder instance (`this`) for fluent chaining
   *
   * @example
   * ```typescript
   * builder.withSum(15);
   * ```
   */
  withSum(sum: number): this {
    this._targetSum = sum;
    return this;
  }

  /**
   * Configures whether duplicate integer cell values are permitted in the solution.
   *
   * @param allow - `true` to allow duplicates, `false` for strictly distinct cells
   * @returns The builder instance (`this`) for fluent chaining
   *
   * @example
   * ```typescript
   * builder.withDuplicates(false);
   * ```
   */
  withDuplicates(allow: boolean): this {
    this._allowDuplicates = allow;
    return this;
  }

  /**
   * Compiles the composed geometric constraints into a CSP problem and dispatches
   * the backtracking solver, resolving to a fully populated, immutable `GridInterface`.
   *
   * Step-by-Step Logic:
   * 1. **Dimension Validation Gate**:
   *    Asserts dimension $n \ge 3$ and integer. Rejects violations with `MatrixDimensionError`.
   * 2. **Grapheme Parse Validation Gate**:
   *    If an unrecognized character was encountered during `.seal()`, fails with `ConstraintUnsatisfiableError`.
   * 3. **Seal Length & Coordinate Parity Gate**:
   *    - If seal values are provided without coordinates, fails with `MatrixDimensionError`.
   *    - If coordinates are provided without seal values, fails with `MatrixDimensionError`.
   *    - If count of seal values $\ne$ count of coordinates, fails with `MatrixDimensionError`.
   * 4. **Coordinate Boundary Gate**:
   *    Asserts all coordinates $[r, c]$ satisfy $0 \le r < n$ and $0 \le c < n$. Fails with `MatrixDimensionError` if out of bounds.
   * 5. **Target Sum Resolution**:
   *    Uses configured `targetSum` or defaults to theoretical constant $M(n) = \frac{n(n^2+1)}{2}$.
   * 6. **Fixed Cell Composition**:
   *    Zips coordinates with corresponding seal values into readonly `FixedCell` array.
   * 7. **CSP Backtracking Dispatch**:
   *    Invokes `solveSealedSquare(problem)`.
   * 8. **Result Packaging**:
   *    Maps resolved `GridData` into an immutable `Grid` instance implementing `GridInterface`.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(D^{n^2})$ worst-case CSP search, polynomial with forward checking.
   * - Space Complexity: $O(n^2)$ for solution matrix.
   *
   * @returns An `Effect` yielding `GridInterface` or failing with `ConstraintUnsatisfiableError` | `MatrixDimensionError`
   *
   * @example
   * ```typescript
   * const grid = await Effect.runPromise(builder.solve());
   * expect(grid.rows).toBe(3);
   * ```
   */
  solve(): Effect.Effect<GridInterface, ConstraintUnsatisfiableError | MatrixDimensionError> {
    // 1. Dimension Validation Gate
    if (typeof this.size !== "number" || !Number.isInteger(this.size) || this.size < 3) {
      return Effect.fail(
        new MatrixDimensionError({
          message: `Magic square dimension must be an integer >= 3, received ${this.size}`,
          expectedRows: 3,
          actualRows: typeof this.size === "number" && !Number.isNaN(this.size) ? this.size : 0,
          expectedCols: 3,
          actualCols: typeof this.size === "number" && !Number.isNaN(this.size) ? this.size : 0,
        })
      );
    }

    // 2. Grapheme Parse Validation Gate
    if (this._parseError !== undefined) {
      return Effect.fail(
        new ConstraintUnsatisfiableError({
          message: this._parseError,
          constraintName: "HebrewGraphemeMapping",
        })
      );
    }

    // 3. Seal Length & Coordinate Parity Gate
    const hasSeal = this._sealValues !== undefined && this._sealValues.length > 0;
    const hasCoords = this._coordinates !== undefined && this._coordinates.length > 0;

    if (hasSeal && !hasCoords) {
      return Effect.fail(
        new MatrixDimensionError({
          message: `Seal values provided (${this._sealValues!.length}) without corresponding coordinates`,
          expectedRows: this._sealValues!.length,
          actualRows: 0,
          expectedCols: this.size,
          actualCols: this.size,
        })
      );
    }

    if (!hasSeal && hasCoords) {
      return Effect.fail(
        new MatrixDimensionError({
          message: `Coordinates provided (${this._coordinates!.length}) without corresponding seal values`,
          expectedRows: this._coordinates!.length,
          actualRows: 0,
          expectedCols: this.size,
          actualCols: this.size,
        })
      );
    }

    const sealVals = this._sealValues ?? [];
    const coords = this._coordinates ?? [];

    if (sealVals.length !== coords.length) {
      return Effect.fail(
        new MatrixDimensionError({
          message: `Seal length (${sealVals.length}) does not match coordinate count (${coords.length})`,
          expectedRows: coords.length,
          actualRows: sealVals.length,
          expectedCols: this.size,
          actualCols: this.size,
        })
      );
    }

    // 4. Coordinate Boundary Gate
    for (let i = 0; i < coords.length; i++) {
      const [r, c] = coords[i]!;
      if (
        typeof r !== "number" ||
        typeof c !== "number" ||
        !Number.isInteger(r) ||
        !Number.isInteger(c) ||
        r < 0 ||
        r >= this.size ||
        c < 0 ||
        c >= this.size
      ) {
        return Effect.fail(
          new MatrixDimensionError({
            message: `Fixed cell coordinate [${r}, ${c}] out of bounds for magic square of size ${this.size}`,
            expectedRows: this.size,
            actualRows: r,
            expectedCols: this.size,
            actualCols: c,
          })
        );
      }
    }

    // 5. Target Sum Resolution
    const sum = this._targetSum !== undefined ? this._targetSum : computeMagicConstant(this.size);

    // 6. Fixed Cell Composition
    const fixedCells: FixedCell[] = coords.map((coord, idx) => ({
      coord,
      value: sealVals[idx]!,
    }));

    // 7. CSP Backtracking Dispatch & Packaging
    const problem: SealedSquareProblem = {
      size: this.size,
      targetSum: sum,
      fixedCells,
      allowDuplicates: this._allowDuplicates,
    };

    return Effect.map(solveSealedSquare(problem), (gridData) => new Grid(gridData));
  }
}
