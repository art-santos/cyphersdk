/**
 * Projects a 3D cube coordinate (x, y, z) to 2D screen space using dimetric/axonometric rotation.
 * Rotates around centroid (1, 1, 1) by azimuth and pitch angles, ensuring all 27 cubic coordinates
 * map bijectively to 27 unique non-colliding points in 2D space.
 *
 * Strictly adheres to the Matrix Multiplication Law via composite 3D rotation matrix contraction.
 */

import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import type {
  Point2D,
  ProjectCubeNodeDimetricParams,
} from "./project-cube-node-dimetric.types.ts";

/**
 * Type guard verifying if argument is a parameter object.
 */
function isParamsObject(
  arg: unknown
): arg is ProjectCubeNodeDimetricParams {
  return typeof arg === "object" && arg !== null && "x" in arg && "y" in arg && "z" in arg;
}

export function projectCubeNodeDimetric(
  params: ProjectCubeNodeDimetricParams
): Point2D;
export function projectCubeNodeDimetric(
  x: number,
  y: number,
  z: number,
  scale?: number,
  x0?: number,
  y0?: number,
  azimuthDeg?: number,
  pitchDeg?: number
): Point2D;
export function projectCubeNodeDimetric(
  arg1: number | ProjectCubeNodeDimetricParams,
  arg2?: number,
  arg3?: number,
  arg4?: number,
  arg5?: number,
  arg6?: number,
  arg7?: number,
  arg8?: number
): Point2D {
  let x: number;
  let y: number;
  let z: number;
  let scale: number;
  let x0: number;
  let y0: number;
  let azimuthDeg: number;
  let pitchDeg: number;

  if (isParamsObject(arg1)) {
    x = arg1.x;
    y = arg1.y;
    z = arg1.z;
    scale = arg1.scale ?? 110;
    x0 = arg1.x0 ?? 400;
    y0 = arg1.y0 ?? 400;
    azimuthDeg = arg1.azimuthDeg ?? 35;
    pitchDeg = arg1.pitchDeg ?? 25;
  } else {
    x = arg1;
    y = arg2 ?? 0;
    z = arg3 ?? 0;
    scale = arg4 ?? 110;
    x0 = arg5 ?? 400;
    y0 = arg6 ?? 400;
    azimuthDeg = arg7 ?? 35;
    pitchDeg = arg8 ?? 25;
  }

  const dx = x - 1;
  const dy = y - 1;
  const dz = z - 1;

  const az = (azimuthDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;

  const cosAz = Math.cos(az);
  const sinAz = Math.sin(az);
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);

  /**
   * Composite rotation matrix R = R_x(pitch) · R_y(azimuth):
   * [ [  cos(az),            0,         -sin(az)          ],
   *   [ -sin(pitch)*sin(az),  cos(pitch), -sin(pitch)*cos(az) ],
   *   [  cos(pitch)*sin(az),  sin(pitch),  cos(pitch)*cos(az) ] ]
   */
  const rotationMatrix: readonly (readonly number[])[] = [
    [cosAz, 0, -sinAz],
    [-sinPitch * sinAz, cosPitch, -sinPitch * cosAz],
    [cosPitch * sinAz, sinPitch, cosPitch * cosAz],
  ];

  const rotated = matrixVectorMultiply({
    matrix: rotationMatrix,
    vector: [dx, dy, dz],
    mode: "matrix-vector",
  });

  const x1 = rotated[0] ?? (dx * cosAz - dz * sinAz);
  const y2 = rotated[1] ?? (dy * cosPitch - (dx * sinAz + dz * cosAz) * sinPitch);

  return {
    x: x0 + x1 * scale,
    y: y0 - y2 * scale,
  };
}
