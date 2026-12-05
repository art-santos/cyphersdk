import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

/**
 * Parameter contract for modular matrix multiplication:
 * C = (A · B) mod m
 * Matrices A (m × k) and B (k × n) are multiplied over modular ring ℤ/mℤ.
 */
export interface ModularMatrixMultiplyParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
  readonly modulus: number;
}

/**
 * Result contract for modular matrix multiplication.
 * Represents the resulting product matrix C (m × n) where each element is normalized mod m.
 */
export type ModularMatrixMultiplyResult = Matrix2D<number>;
