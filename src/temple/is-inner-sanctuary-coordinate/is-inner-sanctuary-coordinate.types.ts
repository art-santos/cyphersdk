/**
 * Universal Linguistic Matrix Model (ULMM) - Inner Sanctuary Coordinate Types
 *
 * In the Temple Architecture Decomposition:
 * - A d × d matrix M ∈ ℳ_{d × d}(ℝ) is partitioned into an Outer Perimeter Wall (12 gates)
 *   and an Inner Sanctuary Core (4 throne cells / Holy of Holies).
 * - The inner sanctuary core is defined by the indicator projection matrix Π_{sanctuary} ∈ {0, 1}^{d × d}:
 *     [Π_{sanctuary}]_{r,c} = 1  if  0 < r < d-1 ∧ 0 < c < d-1
 *     [Π_{sanctuary}]_{r,c} = 0  otherwise
 * - Invariant partition orthogonality:
 *     Π_{wall} + Π_{sanctuary} = J_{d,d} (the all-ones matrix)
 *     Π_{wall} ⊙ Π_{sanctuary} = 0_{d,d}
 * - For canonical d = 4, exactly 4 central cells satisfy this condition:
 *     (1,1), (1,2), (2,1), (2,2).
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
 * Explicit row/col parameter object for inner sanctuary coordinate evaluation.
 */
export interface IsInnerSanctuaryCoordinateRowColParams {
  readonly row: number;
  readonly col: number;
  readonly dimension?: number;
}

/**
 * Wrapped coordinate parameter object for inner sanctuary coordinate evaluation.
 */
export interface IsInnerSanctuaryCoordinateCoordParams {
  readonly coord: MatrixCoordinateInput;
  readonly dimension?: number;
}

/**
 * Parameter contract for isInnerSanctuaryCoordinate.
 * Accepts either explicit { row, col, dimension? } or wrapped { coord, dimension? }.
 */
export type IsInnerSanctuaryCoordinateParams =
  | IsInnerSanctuaryCoordinateRowColParams
  | IsInnerSanctuaryCoordinateCoordParams;

/**
 * Boolean result indicating whether the coordinate belongs to the inner sanctuary core.
 */
export type IsInnerSanctuaryCoordinateResult = boolean;
