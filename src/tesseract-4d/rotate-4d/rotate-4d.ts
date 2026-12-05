/**
 * 4D Tesseract Rotation Engine - 6-Plane SO(4) Givens Rotation
 *
 * Implements 4D orthogonal rotation across the 6 principal planes:
 * XY, XZ, YZ, XW, YW, ZW.
 *
 * Strictly adheres to the Matrix Multiplication Law by constructing
 * the canonical 4x4 Givens rotation matrix R in SO(4) and computing
 * the transformed vector via matrixVectorMultiply:
 *   v' = R · v
 *
 * Strictly conserves the Euclidean norm: ||R(theta) · v|| = ||v||.
 */

import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import type {
  Vector4D,
  Vector4DInput,
  RotationPlane4D,
  Rotate4DParams,
  Rotate4DResult,
} from "./rotate-4d.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isRotate4DParams(value: unknown): value is Rotate4DParams {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  return "plane" in value && "point" in value;
}

/**
 * Type guard checking if Vector4DInput is an array/tuple representation.
 */
function isArrayVector4D(p: Vector4DInput): p is readonly number[] {
  return Array.isArray(p);
}

/**
 * Pure coordinate extractor converting any supported 4D vector input to a 4-element tuple.
 */
export function extractVec4(p: Vector4DInput): readonly [number, number, number, number] {
  if (isArrayVector4D(p)) {
    return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0];
  }
  return [p.x, p.y, p.z, p.w];
}

/**
 * Constructs the 4x4 Givens rotation matrix for the specified plane and angle.
 */
function getRotationMatrix(
  plane: RotationPlane4D,
  angle: number
): readonly (readonly number[])[] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);

  switch (plane) {
    case "XY":
      return [
        [c, -s, 0, 0],
        [s,  c, 0, 0],
        [0,  0, 1, 0],
        [0,  0, 0, 1],
      ];
    case "XZ":
      return [
        [c, 0, -s, 0],
        [0, 1,  0, 0],
        [s, 0,  c, 0],
        [0, 0,  0, 1],
      ];
    case "YZ":
      return [
        [1, 0,  0, 0],
        [0, c, -s, 0],
        [0, s,  c, 0],
        [0, 0,  0, 1],
      ];
    case "XW":
      return [
        [c, 0, 0, -s],
        [0, 1, 0,  0],
        [0, 0, 1,  0],
        [s, 0, 0,  c],
      ];
    case "YW":
      return [
        [1, 0, 0,  0],
        [0, c, 0, -s],
        [0, 0, 1,  0],
        [0, s, 0,  c],
      ];
    case "ZW":
      return [
        [1, 0, 0,  0],
        [0, 1, 0,  0],
        [0, 0, c, -s],
        [0, 0, s,  c],
      ];
  }
}

/**
 * Rotates a 4D vector in one of the 6 principal planes: XY, XZ, YZ, XW, YW, ZW.
 * Conserves Euclidean norm: ||R(theta) v|| = ||v||.
 *
 * Supports dual signatures:
 * - Parameter object: `rotate4D({ point, plane, angle })`
 * - Positional arguments: `rotate4D(point, plane, angle)`
 */
export function rotate4D(params: Rotate4DParams): Rotate4DResult;
export function rotate4D(
  point: Vector4DInput,
  plane: RotationPlane4D,
  angle: number
): Rotate4DResult;
export function rotate4D(
  arg1: Rotate4DParams | Vector4DInput,
  arg2?: RotationPlane4D,
  arg3?: number
): Rotate4DResult {
  let point: Vector4DInput;
  let plane: RotationPlane4D;
  let angle: number;

  if (isRotate4DParams(arg1)) {
    point = arg1.point;
    plane = arg1.plane;
    angle = arg1.angle ?? arg1.theta ?? 0;
  } else {
    point = arg1;
    plane = arg2 ?? "XY";
    angle = arg3 ?? 0;
  }

  const [x, y, z, w] = extractVec4(point);
  const matrix = getRotationMatrix(plane, angle);
  const rotated = matrixVectorMultiply({
    matrix,
    vector: [x, y, z, w],
  });

  return {
    x: rotated[0] ?? 0,
    y: rotated[1] ?? 0,
    z: rotated[2] ?? 0,
    w: rotated[3] ?? 0,
  };
}
