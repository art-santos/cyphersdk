/**
 * Universal Linguistic Matrix Model (ULMM) - 4D to 3D Perspective Projection Types
 *
 * In the 4D hypercube geometry:
 * - A 4-dimensional point is represented as v = (x, y, z, w)^T ∈ ℝ⁴.
 * - Central perspective projection from camera position C = (0, 0, 0, d)^T
 *   onto the 3D hyperplane w = 0 yields the scaling factor:
 *     scale = d / (d - w)
 * - The projected 3D coordinate vector is given by:
 *     v' = [x', y', z']^T = scale · [x, y, z]^T
 * - Invariance and boundary properties:
 *     1. If w = 0 (central slice): scale = d / d = 1.0 (x, y, z remain unchanged).
 *     2. If w > 0 (near camera): d - w < d ⟹ scale > 1.0 (magnified / expanded).
 *     3. If w < 0 (far from camera): d - w > d ⟹ scale < 1.0 (diminished / foreshortened).
 * - Singularity prevention:
 *     Camera distance d is clamped to d ≥ MIN_4D_CAMERA_DISTANCE (2.001) so that
 *     denom = d - w ≥ 2.001 - 1.0 = 1.001 > 0 for all centered coordinates w ∈ [-1, +1].
 */

// ============================================================================
// Projection Constants
// ============================================================================

export const DEFAULT_4D_CAMERA_DISTANCE = 3.0;
export const MIN_4D_CAMERA_DISTANCE = 2.001;
export const PROJECTION_EPSILON = 1e-6;

// ============================================================================
// Vector Interfaces
// ============================================================================

/**
 * 4D Euclidean vector with components (x, y, z, w).
 */
export interface Vector4D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

export type Vector4 = Vector4D;

/**
 * 3D Euclidean vector with components (x, y, z).
 */
export interface Vector3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type Vector3 = Vector3D;

/**
 * Projected 3D vertex preserving linguistic and topological metadata.
 */
export interface ProjectedVertex3D extends Vector3D {
  readonly index: number;
  readonly char: string;
  readonly value: number;
  readonly isKeystone?: boolean;
  readonly isInnerSanctuary?: boolean;
}

/**
 * Edge connecting two vertices in the 4D hypercube topology.
 */
export interface TesseractEdge4D {
  readonly u: number;
  readonly v: number;
  readonly axis?: "X" | "Y" | "Z" | "W" | number | string;
  readonly axisName?: "X" | "Y" | "Z" | "W";
  readonly axisIndex?: number;
  readonly hammingDistance: number;
  readonly weight?: number;
}

/**
 * Rotation angles across the 6 principal 2D planes in 4D space.
 */
export interface RotationAngles4D {
  readonly xy?: number;
  readonly xz?: number;
  readonly yz?: number;
  readonly xw?: number;
  readonly yw?: number;
  readonly zw?: number;
}

export type Rotation4DAngles = RotationAngles4D;

/**
 * Model representing a projected 4D tesseract in 3D Euclidean space.
 */
export interface ProjectedTesseractModel {
  readonly projectedVertices: readonly ProjectedVertex3D[];
  readonly edges: readonly TesseractEdge4D[];
  readonly cameraDistance: number;
  readonly angles: RotationAngles4D;
  readonly isSingularityFree: boolean;
}

// ============================================================================
// Function Parameters & Return Types
// ============================================================================

/**
 * Parameter object for projecting a 4D point to 3D space.
 */
export interface Project4Dto3DParams {
  readonly point4D: Vector4D | readonly [number, number, number, number] | readonly number[];
  readonly cameraDistance?: number;
  readonly minDistance?: number;
}

/**
 * Input type supporting either positional arguments or parameter object.
 */
export type Project4Dto3DInput =
  | Vector4D
  | readonly [number, number, number, number]
  | readonly number[]
  | Project4Dto3DParams;

/**
 * Return type for 4D-to-3D projection.
 */
export type Project4Dto3DResult = Vector3D;
