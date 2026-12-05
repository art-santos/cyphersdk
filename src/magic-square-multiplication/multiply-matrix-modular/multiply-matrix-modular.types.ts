import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";

export type { Matrix2D };

/**
 * Parameters for modular matrix multiplication: C = (A · B) mod modulus.
 */
export interface MultiplyMatrixModularParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
  readonly modulus: number;
}

/**
 * Result returned by modular matrix multiplication.
 * Encapsulates the immutable product matrix, the applied modulus,
 * and the resulting row and column dimensions.
 */
export interface MultiplyMatrixModularResult {
  readonly matrix: Matrix2D<number>;
  readonly modulus: number;
  readonly rows: number;
  readonly cols: number;
}
