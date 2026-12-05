/**
 * Parameter contract for modular matrix inverse computation:
 * Computes M^{-1} mod m such that (M · M^{-1}) mod m = I_n.
 * Matrix M must be a square matrix (n × n) over modular ring ℤ/mℤ.
 */
export interface ComputeModularMatrixInverseParams {
  readonly matrix: readonly (readonly number[])[];
  readonly modulus: number;
}

/**
 * Return contract for modular matrix inverse computation:
 * Contains the modular inverse matrix, scalar determinant mod m,
 * modular inverse of the determinant, adjugate matrix mod m,
 * and whether the matrix is invertible under the specified modulus.
 */
export interface ComputeModularMatrixInverseResult {
  readonly inverse: readonly (readonly number[])[];
  readonly determinant: number;
  readonly determinantInverse: number;
  readonly adjugate: readonly (readonly number[])[];
  readonly isInvertible: boolean;
}
