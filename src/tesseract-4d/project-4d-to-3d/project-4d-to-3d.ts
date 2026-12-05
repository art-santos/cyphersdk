/**
 * Universal Linguistic Matrix Model (ULMM) - 4D to 3D Perspective Projection Engine
 *
 * In the 4D hypercube geometry:
 * - A 4-dimensional point is represented as v = (x, y, z, w)^T ∈ ℝ⁴.
 * - Central perspective projection from camera position C = (0, 0, 0, d)^T
 *   onto the 3D hyperplane w = 0 yields the perspective scaling factor:
 *     scale = d / (d - w)
 * - Under the Matrix Multiplication Paradigm, spatial projection is executed via
 *   matrix-vector contraction of the 3D projection tensor with the spatial coordinates:
 *     [x', y', z']^T = P_w · [x, y, z]^T
 *   where P_w = diag(scale, scale, scale) ∈ ℝ^{3 × 3}.
 * - Invariance and boundary properties:
 *     1. If w = 0 (central slice): scale = d / d = 1.0 (x, y, z remain unchanged).
 *     2. If w > 0 (near camera): d - w < d ⟹ scale > 1.0 (magnified / expanded).
 *     3. If w < 0 (far from camera): d - w > d ⟹ scale < 1.0 (diminished / foreshortened).
 * - Singularity prevention:
 *     Camera distance d is clamped to d ≥ minDistance (default MIN_4D_CAMERA_DISTANCE = 2.001).
 *     If |d - w| < PROJECTION_EPSILON, the denominator is bounded by ±PROJECTION_EPSILON.
 */

import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import {
  DEFAULT_4D_CAMERA_DISTANCE,
  MIN_4D_CAMERA_DISTANCE,
  PROJECTION_EPSILON,
  type Project4Dto3DInput,
  type Project4Dto3DParams,
  type Project4Dto3DResult,
  type Vector3D,
  type Vector4D,
} from "./project-4d-to-3d.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object interface.
 */
function isProject4Dto3DParams(
  input: Project4Dto3DInput
): input is Project4Dto3DParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "point4D" in input
  );
}

/**
 * Type guard verifying if value conforms to the Vector4D interface.
 */
function isVector4D(v: unknown): v is Vector4D {
  return (
    typeof v === "object" &&
    v !== null &&
    "x" in v &&
    "y" in v &&
    "z" in v &&
    "w" in v
  );
}

/**
 * Extracts a 4-element coordinate tuple [x, y, z, w] from a Vector4D or array.
 */
function extractVec4(
  v: Vector4D | readonly [number, number, number, number] | readonly number[]
): readonly [number, number, number, number] {
  if (isVector4D(v)) {
    return [v.x, v.y, v.z, v.w];
  }
  if (Array.isArray(v)) {
    return [v[0] ?? 0, v[1] ?? 0, v[2] ?? 0, v[3] ?? 0];
  }
  return [0, 0, 0, 0];
}

/**
 * Projects a 4D point to 3D space via perspective projection.
 *
 * Supports dual invocation signatures:
 * - Positional arguments: `project4Dto3D(point4D, cameraDistance?, minDistance?)`
 * - Parameter object: `project4Dto3D({ point4D, cameraDistance?, minDistance? })`
 *
 * Perspective formula:
 *   scale = d / (d - w)
 *   v' = P_w · v_xyz = diag(scale, scale, scale) · [x, y, z]^T
 *
 * @param arg1 4D point representation or parameter object.
 * @param arg2 Optional camera distance d (when using positional arguments, defaults to 3.0).
 * @param arg3 Optional minimum camera distance (when using positional arguments, defaults to 2.001).
 * @returns 3D projected coordinate vector { x, y, z }.
 */
export function project4Dto3D(
  params: Project4Dto3DParams
): Project4Dto3DResult;
export function project4Dto3D(
  point4D: Vector4D | readonly [number, number, number, number] | readonly number[],
  cameraDistance?: number,
  minDistance?: number
): Project4Dto3DResult;
export function project4Dto3D(
  arg1: Project4Dto3DInput,
  arg2?: number,
  arg3?: number
): Project4Dto3DResult {
  let rawPoint: Vector4D | readonly [number, number, number, number] | readonly number[];
  let cameraDistance: number;
  let minDistance: number;

  if (isProject4Dto3DParams(arg1)) {
    rawPoint = arg1.point4D;
    cameraDistance = arg1.cameraDistance ?? DEFAULT_4D_CAMERA_DISTANCE;
    minDistance = arg1.minDistance ?? MIN_4D_CAMERA_DISTANCE;
  } else {
    rawPoint = arg1;
    cameraDistance = arg2 ?? DEFAULT_4D_CAMERA_DISTANCE;
    minDistance = arg3 ?? MIN_4D_CAMERA_DISTANCE;
  }

  const [x, y, z, w] = extractVec4(rawPoint);
  const clampedDistance = Math.max(cameraDistance, minDistance);
  let denom = clampedDistance - w;

  if (Math.abs(denom) < PROJECTION_EPSILON) {
    denom = denom < 0 ? -PROJECTION_EPSILON : PROJECTION_EPSILON;
  }

  // Perspective scaling factor: scale = d / (d - w)
  const scale = clampedDistance / denom;

  // Execute projection strictly via Matrix-Vector Multiplication: P_w · [x, y, z]^T
  const projectionMatrix: readonly (readonly number[])[] = [
    [scale, 0, 0],
    [0, scale, 0],
    [0, 0, scale],
  ];

  const projected = matrixVectorMultiply({
    matrix: projectionMatrix,
    vector: [x, y, z],
    mode: "matrix-vector",
  });

  const result: Vector3D = {
    x: projected[0] ?? 0,
    y: projected[1] ?? 0,
    z: projected[2] ?? 0,
  };

  return result;
}
