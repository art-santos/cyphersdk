import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

/**
 * Parameter contract for the pure Trace Operator.
 * Computes the main diagonal trace: Tr(M) = \sum_{i=0}^{n-1} M_{i,i}.
 */
export interface TraceParams {
  readonly matrix: Matrix2D<number>;
}

/**
 * Return contract for the pure Trace Operator.
 * Contains the scalar trace invariant and the extracted main diagonal vector.
 */
export interface TraceResult {
  readonly trace: number;
  readonly diagonal: readonly number[];
}
