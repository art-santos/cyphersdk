import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

/**
 * 2D matrix coordinate index pair [row, col].
 * Uses zero-based indexing adhering to Cartesian coordinate representation.
 */
export type Coordinate2D = readonly [row: number, col: number];

/**
 * Parameter contract for the projection slice operator (Ray Selection Matrix).
 * Slices an ordered linear sequence of matrix cells: v = S · vec(M).
 */
export interface ProjectionSliceParams {
  readonly matrix: Matrix2D<number>;
  readonly coordinates: readonly Coordinate2D[];
}

/**
 * Result contract for the projection slice operator.
 * Contains extracted values vector, total scalar sum, and preserved coordinate trajectory.
 */
export interface ProjectionSliceResult {
  readonly vector: readonly number[];
  readonly sum: number;
  readonly coordinates: readonly Coordinate2D[];
}
