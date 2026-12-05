import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

/**
 * Parameter contract for modular matrix inversion:
 * Computes M^{-1} mod m such that (M · M^{-1}) mod m = I.
 * Matrix M must be a square matrix (n × n) over modular ring ℤ/mℤ.
 */
export interface ModularMatrixInverseParams {
  readonly matrix: Matrix2D<number>;
  readonly modulus: number;
}

/**
 * Return contract for modular matrix inversion.
 * Contains the modular inverse matrix, scalar determinant, modular inverse of determinant,
 * adjugate matrix, and whether the matrix is invertible under the specified modulus ring.
 */
export interface ModularMatrixInverseResult {
  readonly inverse: Matrix2D<number>;
  readonly determinant: number;
  readonly determinantInverse: number;
  readonly adjugate: Matrix2D<number>;
  readonly isInvertible: boolean;
}
