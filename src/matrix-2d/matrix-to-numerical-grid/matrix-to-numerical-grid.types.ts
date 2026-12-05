/**
 * Universal Linguistic Matrix Model (ULMM) - Numerical Grid Result Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 2D planar matrix M in M_{r x c}(Sigma) of alphabet characters is mapped into
 *   an isomorphic numerical matrix N in M_{r x c}(R) via an isopsephy / valuation morphism nu.
 * - Invariant row sums: rowSums_i = sum_{j=0}^{c-1} N_{i,j} = [N . 1_c]_i.
 * - Invariant column sums: colSums_j = sum_{i=0}^{r-1} N_{i,j} = [1_r^T . N]_j.
 * - Invariant main diagonal trace: mainDiagonalSum = Tr(N).
 * - Anti-diagonal trace: antiDiagonalSum = Tr(N . J_c).
 * - Grand Total bilinear sum: totalSum = 1_r^T . N . 1_c.
 */

/**
 * Language systems supported for matrix to numerical grid valuation.
 */
export type NumericalGridLanguage = "greek" | "hebrew";

/**
 * Parameter contract for converting a 2D matrix into a numerical grid.
 */
export interface MatrixToNumericalGridParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: NumericalGridLanguage;
}

/**
 * Dual input contract: accepts either a 2D matrix array or a parameter object.
 */
export type MatrixToNumericalGridInput =
  | readonly (readonly string[])[]
  | MatrixToNumericalGridParams;

export interface NumericalGridResult {
  readonly grid: readonly (readonly number[])[];
  readonly rowSums: readonly number[];
  readonly colSums: readonly number[];
  readonly mainDiagonalSum: number;
  readonly antiDiagonalSum: number;
  readonly totalSum: number;
}
