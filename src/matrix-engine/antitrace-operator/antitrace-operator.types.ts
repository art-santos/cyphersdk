import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

/**
 * Parameter contract for the pure AntiTrace Operator.
 * Computes the anti-diagonal trace: AntiTr(M) = Tr(M · J_n) = \sum_{i=0}^{n-1} M_{i, n-1-i}.
 */
export interface AntiTraceParams {
  readonly matrix: Matrix2D<number>;
}

/**
 * Return contract for the pure AntiTrace Operator.
 * Contains the scalar antitrace invariant and the extracted anti-diagonal vector.
 */
export interface AntiTraceResult {
  readonly antitrace: number;
  readonly antidiagonal: readonly number[];
}
