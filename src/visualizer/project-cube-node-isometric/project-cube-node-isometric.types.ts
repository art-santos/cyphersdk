/**
 * Isometric Projection Types and Interfaces.
 * Maps 3D cubic lattice coordinates to 2D screen coordinates under standard 30° isometric projection.
 */

import type { Point2D } from "../types.ts";

export type { Point2D };

export interface ProjectCubeNodeIsometricParams {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly scale?: number;
  readonly x0?: number;
  readonly y0?: number;
}
