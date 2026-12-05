/**
 * 4D Tesseract Composite Rotation Engine
 *
 * Chains multiple 4D planar rotations together across XY, XZ, YZ, XW, YW, ZW planes
 * while strictly preserving Euclidean norm.
 *
 * Supports rotating either a single 4D point or an array of 4D vertices.
 * Supports dual signatures: parameter object or positional arguments.
 */

import { rotate4D, extractVec4 } from "../rotate-4d/index.ts";
import type {
  Vector4D,
  Vector4DInput,
  RotationAngles4D,
  Rotate4DCompositeParams,
} from "./rotate-4d-composite.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isRotate4DCompositeParams(
  value: unknown
): value is Rotate4DCompositeParams {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  return "angles" in value;
}

/**
 * Type guard checking if input is an array of 4D vectors (rather than a single vector tuple).
 */
function isVector4DInputArray(
  value: unknown
): value is readonly Vector4DInput[] {
  if (!Array.isArray(value)) {
    return false;
  }
  if (value.length === 0) {
    return true;
  }
  const first = value[0];
  if (typeof first === "number") {
    return false;
  }
  return typeof first === "object" && first !== null;
}

/**
 * Rotates a single 4D vector sequentially through all specified planar angles.
 */
function rotateSinglePoint(
  point: Vector4DInput,
  angles: RotationAngles4D
): Vector4D {
  const [x, y, z, w] = extractVec4(point);
  let curr: Vector4D = { x, y, z, w };

  if (angles.xy !== undefined && angles.xy !== 0) {
    curr = rotate4D(curr, "XY", angles.xy);
  }
  if (angles.xz !== undefined && angles.xz !== 0) {
    curr = rotate4D(curr, "XZ", angles.xz);
  }
  if (angles.yz !== undefined && angles.yz !== 0) {
    curr = rotate4D(curr, "YZ", angles.yz);
  }
  if (angles.xw !== undefined && angles.xw !== 0) {
    curr = rotate4D(curr, "XW", angles.xw);
  }
  if (angles.yw !== undefined && angles.yw !== 0) {
    curr = rotate4D(curr, "YW", angles.yw);
  }
  if (angles.zw !== undefined && angles.zw !== 0) {
    curr = rotate4D(curr, "ZW", angles.zw);
  }

  return curr;
}

/**
 * Rotates 4D vectors across multiple principal coordinate planes sequentially.
 *
 * Supports dual signatures:
 * - Parameter object: `rotate4DComposite({ point, angles })` or `rotate4DComposite({ vertices, angles })`
 * - Positional arguments: `rotate4DComposite(point, angles)` or `rotate4DComposite(vertices, angles)`
 */
export function rotate4DComposite(params: {
  readonly vertices: readonly Vector4DInput[];
  readonly angles: RotationAngles4D;
}): readonly Vector4D[];
export function rotate4DComposite(params: {
  readonly points: readonly Vector4DInput[];
  readonly angles: RotationAngles4D;
}): readonly Vector4D[];
export function rotate4DComposite(params: {
  readonly point: readonly Vector4DInput[];
  readonly angles: RotationAngles4D;
}): readonly Vector4D[];
export function rotate4DComposite(params: {
  readonly point: Vector4DInput;
  readonly angles: RotationAngles4D;
}): Vector4D;
export function rotate4DComposite(
  params: Rotate4DCompositeParams
): Vector4D | readonly Vector4D[];
export function rotate4DComposite(
  points: readonly (readonly [number, number, number, number])[],
  angles: RotationAngles4D
): readonly Vector4D[];
export function rotate4DComposite(
  points: readonly Vector4D[],
  angles: RotationAngles4D
): readonly Vector4D[];
export function rotate4DComposite(
  points: readonly Vector4DInput[],
  angles: RotationAngles4D
): readonly Vector4D[];
export function rotate4DComposite(
  point: Vector4DInput,
  angles: RotationAngles4D
): Vector4D;
export function rotate4DComposite(
  arg1: Rotate4DCompositeParams | Vector4DInput | readonly Vector4DInput[],
  arg2?: RotationAngles4D
): Vector4D | readonly Vector4D[] {
  if (isRotate4DCompositeParams(arg1)) {
    const angles = arg1.angles;
    if (arg1.vertices !== undefined) {
      return arg1.vertices.map((v) => rotateSinglePoint(v, angles));
    }
    if (arg1.points !== undefined) {
      return arg1.points.map((v) => rotateSinglePoint(v, angles));
    }
    if (arg1.point !== undefined) {
      if (isVector4DInputArray(arg1.point)) {
        return arg1.point.map((v) => rotateSinglePoint(v, angles));
      }
      return rotateSinglePoint(arg1.point, angles);
    }
    return { x: 0, y: 0, z: 0, w: 0 };
  }

  const angles = arg2 ?? {};
  if (isVector4DInputArray(arg1)) {
    return arg1.map((v) => rotateSinglePoint(v, angles));
  }
  return rotateSinglePoint(arg1, angles);
}
