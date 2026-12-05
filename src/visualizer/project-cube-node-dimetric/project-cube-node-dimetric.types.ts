/**
 * Dimetric / Axonometric Projection Types and Interfaces.
 * Rotates around centroid (1, 1, 1) by azimuth and pitch angles, mapping 3D cubic coordinates
 * bijectively to 27 unique non-colliding points in 2D space.
 */

import type { Point2D } from "../types.ts";

export type { Point2D };

export interface ProjectCubeNodeDimetricParams {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly scale?: number;
  readonly x0?: number;
  readonly y0?: number;
  readonly azimuthDeg?: number;
  readonly pitchDeg?: number;
}
