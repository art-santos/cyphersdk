import type { GridData } from "../../core/grid/grid.types.ts";

/**
 * Configuration options for linear and modular matrix multiplication.
 *
 * @example
 * ```typescript
 * const options: MatrixMultiplyOptions = {
 *   modulus: 22,
 * };
 * ```
 */
export interface MatrixMultiplyOptions {
  /**
   * Optional positive integer modulus $m \ge 1$ defining the quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * When supplied, all intermediate linear combinations are mapped into the canonical residue
   * range $[0, m - 1]$ via safe non-negative modular reduction:
   *
   * $$r = ((n \pmod m) + m) \pmod m$$
   *
   * Standard modulus values in biblical matrix cryptanalysis include $m = 22$ (standard Hebrew alphabet)
   * and $m = 27$ (Hebrew alphabet with five final forms / sofit characters).
   */
  readonly modulus?: number;
}

/**
 * Public function contract for linear and modular matrix multiplication.
 *
 * Multiplies matrix $A$ of dimension $m \times p$ with matrix $B$ of dimension $p \times n$
 * producing product matrix $C = A \times B$ of dimension $m \times n$.
 *
 * Mathematical Definition:
 * $$C_{i,j} = \left( \sum_{k=0}^{p-1} A_{i,k} \cdot B_{k,j} \right) \pmod m$$
 *
 * Algorithmic Complexity:
 * - Time: $O(m \cdot p \cdot n)$ elementary operations
 * - Space: $O(m \cdot n)$ memory allocation for the deep-frozen output matrix
 *
 * @param a - Left multiplicand matrix of dimension $m \times p$
 * @param b - Right multiplicand matrix of dimension $p \times n$
 * @param options - Optional configuration including modular ring parameter
 * @returns Deep-frozen immutable product matrix of dimension $m \times n$
 * @throws {MatrixDimensionError} If inner dimensions mismatch ($p_A \ne p_B$) or matrices are ragged/empty
 * @throws {InvalidModulusError} If modulus is provided but is non-positive or non-integer
 */
export type MatrixMultiplierFn = (
  a: GridData,
  b: GridData,
  options?: MatrixMultiplyOptions
) => GridData;
