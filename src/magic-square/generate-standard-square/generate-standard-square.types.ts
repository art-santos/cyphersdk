import type { GridInterface } from "../../core/grid/grid.types.ts";

/**
 * Canonical classification of magic square orders:
 * - `"odd"`: Orders where $n \equiv 1 \pmod 2$ or $n \equiv 3 \pmod 4$, generated via the Siamese (de la Loubère) algorithm.
 * - `"doubly-even"`: Orders where $n \equiv 0 \pmod 4$, generated via Dürer diagonal complement inversion.
 * - `"singly-even"`: Orders where $n \equiv 2 \pmod 4$ ($n = 4k + 2, k \ge 1$), generated via Strachey quadrant transposition.
 */
export type StandardSquareOrderType = "odd" | "doubly-even" | "singly-even";

/**
 * Diagnostic verification report of a magic square configuration.
 * Encapsulates the complete orthogonal and diagonal sum analysis for standard magic squares.
 *
 * @example
 * ```typescript
 * const report: MagicSquareVerification = {
 *   isValid: true,
 *   magicConstant: 15,
 *   rowSums: [15, 15, 15],
 *   colSums: [15, 15, 15],
 *   mainDiagonalSum: 15,
 *   antiDiagonalSum: 15,
 * };
 * ```
 */
export interface MagicSquareVerification {
  /**
   * Boolean flag indicating whether all rows, columns, and diagonals equal the invariant magic constant $M(n)$,
   * and that all integers $1 \dots n^2$ are present without omissions or duplicates.
   */
  readonly isValid: boolean;

  /**
   * Expected theoretical normal magic constant $M(n) = \frac{n(n^2 + 1)}{2}$.
   */
  readonly magicConstant: number;

  /**
   * Ordered sequence of individual row sums for $r \in [0, n-1]$.
   */
  readonly rowSums: readonly number[];

  /**
   * Ordered sequence of individual column sums for $c \in [0, n-1]$.
   */
  readonly colSums: readonly number[];

  /**
   * Numerical sum along the main diagonal ($\sum_{i=0}^{n-1} M_{i,i}$).
   */
  readonly mainDiagonalSum: number;

  /**
   * Numerical sum along the anti-diagonal ($\sum_{i=0}^{n-1} M_{i, n - 1 - i}$).
   */
  readonly antiDiagonalSum: number;
}

/**
 * Public output contract for generated standard magic squares operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Provides deeply immutable access to the underlying 2D numeric matrix, magic constant metadata,
 * diagnostic verification methods, and direct conversion to the foundational `GridInterface`.
 *
 * @example
 * ```typescript
 * import { generateStandardSquare } from "./generate-standard-square.ts";
 *
 * const square = generateStandardSquare(3);
 * console.log(square.size); // 3
 * console.log(square.magicConstant); // 15
 * console.log(square.isMagic()); // true
 * const grid = square.toGrid();
 * ```
 */
export interface StandardSquareOutput {
  /**
   * Spatial order / dimension $n$ of the $n \times n$ normal magic square ($n \ge 3$).
   */
  readonly size: number;

  /**
   * Theoretical invariant magic constant $M(n) = \frac{n(n^2 + 1)}{2}$.
   */
  readonly magicConstant: number;

  /**
   * Deep-frozen 2D matrix containing distinct integers $1 \dots n^2$.
   */
  readonly matrix: readonly (readonly number[])[];

  /**
   * Order parity classification determining the synthesis algorithm utilized:
   * `"odd"` (Siamese), `"doubly-even"` (Dürer), or `"singly-even"` (Strachey).
   */
  readonly orderType: StandardSquareOrderType;

  /**
   * Extracts an immutable ordered sequence of the sums of each row.
   *
   * @returns Readonly array of row sums of length $n$, where each entry equals $M(n)$.
   */
  getRowSums(): readonly number[];

  /**
   * Extracts an immutable ordered sequence of the sums of each column.
   *
   * @returns Readonly array of column sums of length $n$, where each entry equals $M(n)$.
   */
  getColSums(): readonly number[];

  /**
   * Calculates the sums along the main diagonal and anti-diagonal.
   *
   * @returns Object containing `main` and `anti` diagonal sums, each equaling $M(n)$.
   */
  getDiagonalSums(): { readonly main: number; readonly anti: number };

  /**
   * Validates whether this square satisfies all normal magic square invariants:
   * 1. Contains every integer $1 \dots n^2$ exactly once.
   * 2. All row sums equal $M(n) = \frac{n(n^2 + 1)}{2}$.
   * 3. All column sums equal $M(n)$.
   * 4. Main diagonal and anti-diagonal sums equal $M(n)$.
   *
   * @returns `true` if all invariants hold, `false` otherwise.
   */
  isMagic(): boolean;

  /**
   * Produces an exhaustive diagnostic verification summary detailing all orthogonal and diagonal sums.
   *
   * @returns `MagicSquareVerification` report containing row, column, and diagonal sums.
   */
  verify(): MagicSquareVerification;

  /**
   * Converts the generated magic square matrix into an immutable foundational `GridInterface`
   * compatible with spatial coordinate sampling, ray tracing, and matrix algebra over Ring $\mathbb{Z}/22\mathbb{Z}$.
   *
   * @returns New `GridInterface` wrapping the deep-frozen magic square matrix.
   */
  toGrid(): GridInterface;
}
