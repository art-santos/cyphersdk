/**
 * Universal Linguistic Matrix Model (ULMM) - Outer Wall Coordinate Types
 *
 * In the Temple Architecture Decomposition:
 * - A d × d matrix M ∈ ℳ_{d × d}(ℝ) is partitioned into an Outer Perimeter Wall (12 gates)
 *   and an Inner Sanctuary Core (4 throne cells).
 * - The outer perimeter wall is defined by the indicator projection matrix Π_{wall} ∈ {0, 1}^{d × d}:
 *     [Π_{wall}]_{r,c} = 1  if  r ∈ {0, d-1} ∨ c ∈ {0, d-1}
 *     [Π_{wall}]_{r,c} = 0  otherwise
 * - For canonical d = 4, exactly 12 perimeter cells satisfy this condition.
 */

/**
 * Canonical 2D planar matrix coordinate.
 * Represents a discrete zero-indexed grid location (row, col) in ℳ_{d × d}.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Alternate coordinate representation { r, c } for backwards compatibility.
 */
export interface MatrixCoordinateAlt {
  readonly r: number;
  readonly c: number;
}

/**
 * Supported coordinate input representations.
 */
export type MatrixCoordinateInput =
  | MatrixCoordinate
  | readonly [number, number]
  | MatrixCoordinateAlt;

/**
 * Explicit row/col parameter object for outer wall coordinate evaluation.
 */
export interface IsOuterWallCoordinateRowColParams {
  readonly row: number;
  readonly col: number;
  readonly dimension?: number;
}

/**
 * Wrapped coordinate parameter object for outer wall coordinate evaluation.
 */
export interface IsOuterWallCoordinateCoordParams {
  readonly coord: MatrixCoordinateInput;
  readonly dimension?: number;
}

/**
 * Parameter contract for isOuterWallCoordinate.
 * Accepts either explicit { row, col, dimension? } or wrapped { coord, dimension? }.
 */
export type IsOuterWallCoordinateParams =
  | IsOuterWallCoordinateRowColParams
  | IsOuterWallCoordinateCoordParams;

/**
 * Boolean result indicating whether the coordinate belongs to the outer perimeter wall.
 */
export type IsOuterWallCoordinateResult = boolean;
