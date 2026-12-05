import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";

export type { Matrix2D };

/**
 * Input parameters for computing the matrix product invariant.
 * Evaluates the bilinear conservation property under matrix multiplication:
 * Grand Total of (keyMatrix · messageMatrix) = magicConstant × messageGrandTotal.
 */
export interface MatrixProductInvariantParams {
  readonly keyMatrix: Matrix2D<number>;
  readonly messageMatrix: Matrix2D<number>;
  readonly magicConstant?: number;
  readonly messageGrandTotal?: number;
}

/**
 * Result returned by computing the matrix product invariant.
 * Encapsulates the immutable product matrix, marginal row and column sums,
 * the computed grand total, expected bilinear invariant total,
 * and whether the total is conserved.
 */
export interface MatrixProductInvariantResult {
  readonly productMatrix: Matrix2D<number>;
  readonly rowSums: readonly number[];
  readonly colSums: readonly number[];
  readonly grandTotal: number;
  readonly expectedBilinearTotal: number; // M_K × sum(M)
  readonly isConserved: boolean;
}
