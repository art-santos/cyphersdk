import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

export interface BilinearSumParams {
  readonly matrix: Matrix2D<number>;
  readonly rowWeights?: readonly number[];
  readonly colWeights?: readonly number[];
}

export interface BilinearSumResult {
  readonly total: number;
  readonly rowSums: readonly number[];
  readonly colSums: readonly number[];
}
