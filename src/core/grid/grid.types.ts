import type { Option } from "effect";

/**
 * 0-indexed Cartesian coordinate [row, col].
 * Represents spatial grid indices where row and col satisfy $0 \le \text{row} < \text{rows}$
 * and $0 \le \text{col} < \text{cols}$.
 */
export type Coordinate = readonly [row: number, col: number];

/**
 * Deep-frozen 2D numeric matrix representation.
 * Represents an immutable rectangular numerical array where all rows possess uniform column length.
 */
export type GridData = readonly (readonly number[])[];

/**
 * Coordinate generator function mapping Cartesian coordinate $(r, c)$ to cell value.
 *
 * @param row - 0-indexed row index
 * @param col - 0-indexed column index
 * @returns Numerical value for cell at $(r, c)$
 */
export type CoordinateGenerator = (row: number, col: number) => number;

/**
 * Cell overlay pair binding text elements to spatial grid numbers.
 * Encapsulates spatial coordinate, paired text token, and corresponding grid value.
 *
 * @template T - Type of the overlaid text or payload element (defaults to string)
 */
export interface CellOverlayTuple<T = string> {
  readonly coordinate: Coordinate;
  readonly value: T;
  readonly gridNumber: number;
}

/**
 * Public interface defining the complete contract of the Grid base entity.
 * Implements native Iterable ergonomics for row-by-row traversal.
 */
export interface GridInterface extends Iterable<readonly number[]> {
  /**
   * Total number of rows $m \ge 1$ in the spatial grid.
   */
  readonly rows: number;

  /**
   * Total number of columns $n \ge 1$ in the spatial grid.
   */
  readonly cols: number;

  /**
   * Deep-frozen immutable 2D array representation of matrix values.
   */
  readonly data: GridData;

  /**
   * True if grid is an $n \times n$ square matrix ($\text{rows} === \text{cols}$).
   */
  readonly isSquare: boolean;

  /**
   * Total cell count $m \times n$ contained within the grid.
   */
  readonly cellCount: number;

  /**
   * Accesses numerical cell value at specified 0-indexed coordinates $(r, c)$.
   * Returns undefined if coordinates are out of bounds.
   *
   * @param row - 0-indexed row index
   * @param col - 0-indexed column index
   * @returns Cell value or undefined if out of bounds
   */
  at(row: number, col: number): number | undefined;

  /**
   * Evaluates whether Cartesian coordinate [row, col] resides within valid grid boundaries.
   *
   * @param coord - 0-indexed coordinate tuple [row, col]
   * @returns True if coordinate is within $[0, \text{rows}) \times [0, \text{cols})$
   */
  hasCoordinate(coord: Coordinate): boolean;

  /**
   * Extracts numerical cell values along an ordered sequence of coordinates.
   * Returns `Option.some(values)` if all coordinates are within bounds,
   * or `Option.none()` if any coordinate is out of bounds.
   *
   * @param coords - Sequence of 0-indexed coordinates
   * @returns Option of extracted numerical values or None if out of bounds
   */
  extract(coords: readonly Coordinate[]): Option.Option<readonly number[]>;

  /**
   * Overlays an arbitrary 2D matrix of text or payload elements over grid cells,
   * returning ordered list of cell overlay tuples.
   *
   * @template T - Element type of overlay matrix
   * @param matrix - 2D matrix matching grid dimensions
   * @returns Array of CellOverlayTuple pairings
   * @throws {MatrixDimensionError} If dimensions of matrix do not match grid dimensions
   */
  overlay<T>(matrix: readonly (readonly T[])[]): readonly CellOverlayTuple<T>[];

  /**
   * Computes linear matrix multiplication $C = A \times B$ where $A$ is this grid ($m \times k$)
   * and $B$ is input matrix ($k \times n$).
   *
   * @param other - Target matrix or Grid instance
   * @returns New GridInterface containing product matrix of dimension $m \times n$
   * @throws {MatrixDimensionError} If inner dimensions mismatch ($k_A \ne k_B$) or matrix is ragged
   */
  multiply(other: GridData | GridInterface): GridInterface;

  /**
   * Emits a frozen 2D numerical array copy of the grid.
   *
   * @returns Deep-frozen 2D array of grid cells
   */
  toMatrix(): readonly (readonly number[])[];

  /**
   * Formats concise diagnostic string descriptor, e.g. "Grid(3x3, 9 cells)".
   *
   * @returns Concise diagnostic string
   */
  toString(): string;

  /**
   * Generates formatted ASCII debug table representing grid values.
   *
   * @returns Human-readable formatted ASCII matrix
   */
  toDebugTable(): string;
}
