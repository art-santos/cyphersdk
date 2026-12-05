import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

export interface MatrixVectorMultiplyParams {
  readonly matrix: Matrix2D<number>;
  readonly vector: readonly number[];
  readonly mode?: "matrix-vector" | "vector-matrix";
}
