/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Centroid Extraction Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic matrix is modeled as an immutable 3-tensor:
 *   C ∈ ℳ_{3 × 3 × 3}(Σ).
 * - The centroid is the unique central scalar element invariant under 3D spatial reflections,
 *   located at coordinate vector:
 *   c = (z, y, x) = (1, 1, 1).
 * - The centroid extraction operator satisfies:
 *   char = C[1][1][1]
 *   value = isopsephy(char)
 */

/**
 * 3D cubic lattice coordinate triple [z, y, x].
 */
export interface Cube3DCoordinate {
  readonly z: number;
  readonly y: number;
  readonly x: number;
}

/**
 * Centroid data structure encapsulating 3D coordinate location,
 * character scalar, and its associated Milesian isopsephy numerical valuation.
 */
export interface Cube3DCentroid {
  readonly z: number;
  readonly y: number;
  readonly x: number;
  readonly char: string;
  readonly value: number;
  readonly isopsephy: number;
  readonly coordinates: Cube3DCoordinate;
}

/**
 * Parameter object contract for 3D cube centroid extraction.
 */
export interface Get3DCubeCentroidParams {
  readonly cube: readonly (readonly (readonly string[])[])[];
}

/**
 * Dual input contract: accepts either a direct 3D array or a parameter object.
 */
export type Get3DCubeCentroidInput =
  | readonly (readonly (readonly string[])[])[]
  | Get3DCubeCentroidParams;

/**
 * Result contract for 3D cube centroid extraction.
 */
export type Get3DCubeCentroidResult = Cube3DCentroid;
