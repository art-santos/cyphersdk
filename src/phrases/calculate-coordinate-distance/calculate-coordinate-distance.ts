/**
 * Universal Linguistic Matrix Model (ULMM) - Chebyshev Coordinate Distance Metric
 *
 * In the contiguous phrasal engine:
 * - Matrix coordinates c1, c2 ∈ ℤ² describe discrete grid locations (r, c) on ℳ_{d × d}.
 * - The spatial metric governing continuous Hamiltonian ribbon traversals and Eulerian circuits
 *   is the Chebyshev distance (L_∞ norm / chessboard distance):
 *     d_∞(c_1, c_2) = ||c_1 - c_2||_∞ = max(|r_1 - r_2|, |c_1 - c_2|)
 * - Physical King-contiguity condition:
 *     Two cells are contiguous (orthogonal or diagonal) ⟺ d_∞(c_1, c_2) ≤ 1.
 */

import type {
  MatrixCoordinate,
  CalculateCoordinateDistanceParams,
  CalculateCoordinateDistanceResult,
} from "./calculate-coordinate-distance.types.ts";

/**
 * Type guard for CalculateCoordinateDistanceParams.
 */
function isCalculateCoordinateDistanceParams(
  arg: MatrixCoordinate | CalculateCoordinateDistanceParams
): arg is CalculateCoordinateDistanceParams {
  return "c1" in arg && "c2" in arg;
}

/**
 * Calculates the Chebyshev distance (L_∞ metric) between two matrix coordinates.
 * Supports dual signatures:
 * - Positional arguments: `calculateCoordinateDistance(c1, c2)`
 * - Parameter object: `calculateCoordinateDistance({ c1, c2 })`
 *
 * Formula:
 *   d(c1, c2) = max(|c1.row - c2.row|, |c1.col - c2.col|)
 *
 * @param c1 First matrix coordinate or parameter object containing { c1, c2 }
 * @param c2 Second matrix coordinate (when using positional arguments)
 * @returns Discrete Chebyshev distance as an integer ≥ 0
 */
export function calculateCoordinateDistance(
  c1: MatrixCoordinate,
  c2: MatrixCoordinate
): CalculateCoordinateDistanceResult;
export function calculateCoordinateDistance(
  params: CalculateCoordinateDistanceParams
): CalculateCoordinateDistanceResult;
export function calculateCoordinateDistance(
  arg1: MatrixCoordinate | CalculateCoordinateDistanceParams,
  arg2?: MatrixCoordinate
): CalculateCoordinateDistanceResult {
  if (isCalculateCoordinateDistanceParams(arg1)) {
    return Math.max(
      Math.abs(arg1.c1.row - arg1.c2.row),
      Math.abs(arg1.c1.col - arg1.c2.col)
    );
  }

  if (arg2 !== undefined) {
    return Math.max(
      Math.abs(arg1.row - arg2.row),
      Math.abs(arg1.col - arg2.col)
    );
  }

  throw new TypeError(
    "calculateCoordinateDistance requires either (c1, c2) or ({ c1, c2 })"
  );
}
