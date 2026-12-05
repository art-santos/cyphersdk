/**
 * Projects a 3D cube coordinate (x, y, z) to 2D screen space using standard isometric projection.
 * Formula:
 *   x' = (x - z) * cos(30°) * scale + x0
 *   y' = ((x + z) * sin(30°) - y) * scale + y0
 *
 * Guarantees that centroid (1, 1, 1) maps exactly to (x0, y0) and preserves antipodal symmetry.
 * Strictly adheres to the Matrix Multiplication Law via matrixVectorMultiply contraction.
 */

import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import type {
  Point2D,
  ProjectCubeNodeIsometricParams,
} from "./project-cube-node-isometric.types.ts";

const COS30 = Math.cos(Math.PI / 6); // sqrt(3) / 2
const SIN30 = Math.sin(Math.PI / 6); // 0.5

/**
 * Standard 2x3 isometric projection matrix:
 * [ [ cos(30°),  0, -cos(30°) ],
 *   [ sin(30°), -1,  sin(30°) ] ]
 */
const ISOMETRIC_PROJECTION_MATRIX: readonly (readonly number[])[] = [
  [COS30, 0, -COS30],
  [SIN30, -1, SIN30],
];

/**
 * Type guard for parameter object.
 */
function isParamsObject(
  arg: unknown
): arg is ProjectCubeNodeIsometricParams {
  return typeof arg === "object" && arg !== null && "x" in arg && "y" in arg && "z" in arg;
}

export function projectCubeNodeIsometric(
  params: ProjectCubeNodeIsometricParams
): Point2D;
export function projectCubeNodeIsometric(
  x: number,
  y: number,
  z: number,
  scale?: number,
  x0?: number,
  y0?: number
): Point2D;
export function projectCubeNodeIsometric(
  arg1: number | ProjectCubeNodeIsometricParams,
  arg2?: number,
  arg3?: number,
  arg4?: number,
  arg5?: number,
  arg6?: number
): Point2D {
  let x: number;
  let y: number;
  let z: number;
  let scale: number;
  let x0: number;
  let y0: number;

  if (isParamsObject(arg1)) {
    x = arg1.x;
    y = arg1.y;
    z = arg1.z;
    scale = arg1.scale ?? 100;
    x0 = arg1.x0 ?? 400;
    y0 = arg1.y0 ?? 400;
  } else {
    x = arg1;
    y = arg2 ?? 0;
    z = arg3 ?? 0;
    scale = arg4 ?? 100;
    x0 = arg5 ?? 400;
    y0 = arg6 ?? 400;
  }

  // Execute projection via Matrix-Vector Multiplication: P · [x, y, z]^T
  const projected = matrixVectorMultiply({
    matrix: ISOMETRIC_PROJECTION_MATRIX,
    vector: [x, y, z],
    mode: "matrix-vector",
  });

  const xRel = projected[0] ?? (x - z) * COS30;
  const yRel = projected[1] ?? ((x + z) * SIN30 - y);

  return {
    x: xRel * scale + x0,
    y: yRel * scale + y0,
  };
}
