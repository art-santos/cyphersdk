/**
 * Universal Linguistic Matrix Model (ULMM) - Tesseract 4D-to-3D Projection Types
 *
 * In the 4D hypercube architecture:
 * - The 4D tesseract (2⁴ = 16 vertices, 32 edges) lives in ℝ⁴ centered coordinates {-1, +1}⁴.
 * - Composite SO(4) 4D rotations rotate vertices across any of the 6 principal planes:
 *   XY, XZ, YZ, XW, YW, ZW.
 * - The rotated 4D vertices are projected into 3D Euclidean space via perspective projection:
 *     scale = d / (d - w)
 *     v' = diag(scale, scale, scale) · [x, y, z]^T
 * - Topological connectivity (32 edges) and linguistic metadata (Hebrew character,
 *   isopsephy/mispar gadol value, Keystone Tav flag, and Inner Sanctuary flag)
 *   are preserved invariantly throughout rotation and projection.
 */

// ============================================================================
// Projection Constants
// ============================================================================

export const DEFAULT_4D_CAMERA_DISTANCE = 3.0;
export const MIN_4D_CAMERA_DISTANCE = 2.001;
export const PROJECTION_EPSILON = 1e-6;

// ============================================================================
// Vector & Coordinate Interfaces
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

// ============================================================================
// 4D Polytope Topological Elements
// ============================================================================

/**
 * Tesseract 4D vertex containing binary, centered coordinates, and linguistic metadata.
 */
export interface TesseractVertex4D {
  readonly index: number;
  readonly binary: readonly [number, number, number, number];
  readonly centered: readonly [number, number, number, number];
  readonly coords4D: Vector4D;
  readonly row: number;
  readonly col: number;
  readonly char: string;
  readonly value: number;
  readonly isKeystone: boolean;
  readonly isInnerSanctuary: boolean;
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
 * Principal planes of rotation in 4D Euclidean space.
 */
export type RotationPlane4D = "XY" | "XZ" | "YZ" | "XW" | "YW" | "ZW";

/**
 * Composite rotation angles across the 6 principal 2D planes.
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
 * Full 4D Tesseract hypercube model.
 */
export interface Tesseract4DModel {
  readonly vertices: readonly TesseractVertex4D[];
  readonly edges: readonly TesseractEdge4D[];
  readonly keystoneHyperCross?: unknown;
  readonly templePartition?: unknown;
  readonly grayCodeRibbon?: unknown;
  readonly dualCoupling?: unknown;
  readonly eulerPoincare?: number;
  readonly grandInvariantSum?: number;
}

// ============================================================================
// Projected 3D Model Interfaces
// ============================================================================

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
 * Projected 3D tesseract model containing 16 projected vertices and 32 topological edges.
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
 * Parameter object for projecting an entire 4D Tesseract into 3D space.
 */
export interface ProjectTesseractParams {
  readonly tesseract?: Tesseract4DModel;
  readonly angles?: RotationAngles4D;
  readonly cameraDistance?: number;
}

/**
 * Input type supporting either positional arguments or parameter object.
 */
export type ProjectTesseractInput =
  | Tesseract4DModel
  | ProjectTesseractParams;

/**
 * Return type for tesseract projection.
 */
export type ProjectTesseractResult = ProjectedTesseractModel;
