/**
 * Universal Linguistic Matrix Model (ULMM) - Chebyshev Coordinate Distance Types
 *
 * In the contiguous phrasal engine:
 * - Matrix coordinates c1, c2 ∈ ℤ² describe discrete grid points (r, c) on ℳ_{d × d}.
 * - The spatial adjacency metric governing Hamiltonian ribbon traversals and Eulerian circuits
 *   is the Chebyshev distance (L_∞ / uniform norm / chessboard metric):
 *     d_∞(c_1, c_2) = ||c_1 - c_2||_∞ = max(|r_1 - r_2|, |c_1 - c_2|)
 * - Metric properties:
 *     1. Non-negativity: d_∞(c_1, c_2) ≥ 0
 *     2. Identity of indiscernibles: d_∞(c_1, c_2) = 0 ⟺ c_1 = c_2
 *     3. Symmetry: d_∞(c_1, c_2) = d_∞(c_2, c_1)
 *     4. Triangle inequality: d_∞(c_1, c_3) ≤ d_∞(c_1, c_2) + d_∞(c_2, c_3)
 * - Physical contiguity criterion:
 *     Two grid cells are Chebyshev adjacent (King-connected: horizontal, vertical, diagonal)
 *     if and only if d_∞(c_1, c_2) ≤ 1.
 */

/**
 * Discrete 2D planar matrix coordinate.
 * Represents a zero-indexed grid cell (row, col) in ℳ_{d × d}.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Parameter object for Chebyshev coordinate distance calculation.
 */
export interface CalculateCoordinateDistanceParams {
  readonly c1: MatrixCoordinate;
  readonly c2: MatrixCoordinate;
}

/**
 * Scalar distance result under the Chebyshev (L_∞) metric.
 */
export type CalculateCoordinateDistanceResult = number;
