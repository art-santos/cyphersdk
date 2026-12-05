import type { GeometricRay } from "../trace-geometric-rays/index.ts";

export type { GeometricRay };

export interface TraceAllDiscreteTrianglesParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}

export const TOTAL_DISCRETE_TRIANGLES_4X4 = 516;
export const TOTAL_DIRECTED_TRIANGLE_PATHS_4X4 = 3096;
