import type { Effect } from "effect";
import type { Coordinate, GridInterface } from "../../core/grid/grid.types.ts";
import type { ConstraintUnsatisfiableError, MatrixDimensionError } from "../../domain/errors/index.ts";

export type { ConstraintUnsatisfiableError, MatrixDimensionError };

/**
 * Fluent builder interface for composing sealed magic square constraint satisfaction problems (CSP).
 *
 * Sits at Step 39 (Fluent Seal Builder & Geometric Constraint Composition) of the
 * 50-step deciphering lifecycle in `@geometry/matrix-sdk`.
 *
 * Mathematical Foundations:
 * - Spatial dimension: $n \ge 3, n \in \mathbb{Z}^+$ defining an $n \times n$ matrix.
 * - Locked cells: Letter gematria mapped bijectively or ordinally to coordinate pairs $(r, c)$.
 * - Sum constraint: $\sum_{c=0}^{n-1} x_{r, c} = S$, $\sum_{r=0}^{n-1} x_{r, c} = S$, $\sum_{i=0}^{n-1} x_{i, i} = S$, $\sum_{i=0}^{n-1} x_{i, n-1-i} = S$.
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ safe arithmetic: $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
 *
 * Algorithmic Complexity:
 * - Builder mutation / chaining: $O(1)$ amortized.
 * - Hebrew grapheme parsing: $O(L)$ where $L$ is seal length.
 * - Solving: Delegates to backtracking CSP solver with forward checking in $O(D^{n^2})$.
 *
 * @example
 * ```typescript
 * const builder: ISealBuilder = new SealBuilder(3)
 *   .seal("אמת")
 *   .at([[0, 0], [1, 1], [2, 2]])
 *   .withSum(36)
 *   .withDuplicates(false);
 *
 * const program = builder.solve();
 * ```
 */
export interface ISealBuilder {
  /**
   * Spatial dimension / order $n$ of the $n \times n$ magic square ($n \ge 3$).
   */
  readonly size: number;

  /**
   * Target invariant magic constant sum $S$.
   * When undefined, defaults to normal magic constant $M(n) = \frac{n(n^2 + 1)}{2}$.
   */
  readonly targetSum?: number;

  /**
   * Readonly array of numerical positive values derived from sealed word or numeric array.
   */
  readonly sealValues?: readonly number[];

  /**
   * Readonly array of numerical positive values (alias for `sealValues`).
   */
  readonly values?: readonly number[];

  /**
   * Readonly array of 0-indexed Cartesian coordinates $[r, c]$ bound to the seal.
   */
  readonly coordinates?: readonly Coordinate[];

  /**
   * Flag indicating whether duplicate integer values are permitted in cell solutions.
   * Defaults to `false` (all cells distinct).
   */
  readonly allowDuplicates?: boolean;

  /**
   * Configures invariant seal using a Hebrew word string or an array of positive integers.
   *
   * When provided a Hebrew string, graphemes are mapped to positive ordinal integers ($1 \dots 22$):
   * - א (Aleph) = 1, ב (Bet) = 2, ..., ת (Tav) = 22.
   * - Final forms (sofits ך, ם, ן, ף, ץ) normalize to their standard letter values ($11, 13, 14, 17, 18$).
   * - Combining diacritical marks (niqqud) are automatically stripped.
   *
   * @param wordOrValues - Hebrew text string or array of positive numbers
   * @returns The builder instance (`this`) for fluent chaining
   *
   * @example
   * ```typescript
   * builder.seal("אמת"); // Ordinals [1, 13, 22]
   * builder.seal([8, 1, 6]); // Literal values
   * ```
   */
  seal(wordOrValues: string | readonly number[]): this;

  /**
   * Binds the configured seal elements to an ordered sequence of spatial coordinates.
   *
   * Each coordinate $[r, c]$ must satisfy $0 \le r < n$ and $0 \le c < n$.
   * The length of coordinates must equal the length of the configured seal values.
   *
   * @param coords - Readonly array of 0-indexed Cartesian coordinate tuples $[r, c]$
   * @returns The builder instance (`this`) for fluent chaining
   *
   * @example
   * ```typescript
   * builder.at([[0, 0], [1, 1], [2, 2]]);
   * ```
   */
  at(coords: readonly Coordinate[]): this;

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
  withSum(sum: number): this;

  /**
   * Configures whether duplicate integer cell values are permitted in the solution.
   *
   * @param allow - Set to `true` to allow repeated values, `false` to require strictly distinct values
   * @returns The builder instance (`this`) for fluent chaining
   *
   * @example
   * ```typescript
   * builder.withDuplicates(false);
   * ```
   */
  withDuplicates(allow: boolean): this;

  /**
   * Compiles the composed geometric constraints into a CSP problem and dispatches
   * the backtracking solver, resolving to a fully populated, immutable `GridInterface`.
   *
   * Step-by-Step Logic:
   * 1. Validates matrix dimension $n \ge 3$. Fails with `MatrixDimensionError` if invalid.
   * 2. Validates seal length matches coordinates length. Fails with `MatrixDimensionError` if mismatched.
   * 3. Validates all coordinates fall strictly within $[0, n) \times [0, n)$. Fails with `MatrixDimensionError` if out of bounds.
   * 4. Constructs `SealedSquareProblem` and invokes `solveSealedSquare`.
   * 5. Wraps resultant `GridData` in a new immutable `Grid` instance.
   *
   * @returns An `Effect` yielding `GridInterface` or failing with typed domain errors
   *
   * @example
   * ```typescript
   * const grid = await Effect.runPromise(builder.solve());
   * console.log(grid.toDebugTable());
   * ```
   */
  solve(): Effect.Effect<GridInterface, ConstraintUnsatisfiableError | MatrixDimensionError>;
}
