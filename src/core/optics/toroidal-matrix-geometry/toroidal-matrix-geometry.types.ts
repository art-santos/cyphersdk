/**
 * 2D toroidal coordinate with wrapped row and column indices.
 */
export interface ToroidalCoordinate {
  /** 0-based wrapped row index in [0, numRows - 1]. */
  readonly row: number;
  /** 0-based wrapped column index in [0, numCols - 1]. */
  readonly col: number;
}

/**
 * Pure functional contract for toroidal coordinate wrapping.
 */
export type WrapToroidalCoordinateFn = (
  row: number,
  col: number,
  numRows: number,
  numCols: number
) => ToroidalCoordinate;

/**
 * Pure functional contracts for Dihedral D4 group actions.
 */
export type MatrixTransformFn = <T>(
  matrix: readonly (readonly T[])[]
) => readonly (readonly T[])[];
