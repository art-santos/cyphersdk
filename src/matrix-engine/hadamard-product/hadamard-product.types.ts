import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

/**
 * Parameter contract for the Hadamard Product (element-wise matrix multiplication) operator:
 * A ⊙ B where (A ⊙ B)_{i,j} = A_{i,j} · B_{i,j}.
 * Matrices A and B must share identical dimensions (r × c).
 */
export interface HadamardProductParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
}

/**
 * Result contract for the Hadamard Product operator.
 * Represents the resulting element-wise product matrix of identical dimensions (r × c).
 */
export type HadamardProductResult = Matrix2D<number>;
