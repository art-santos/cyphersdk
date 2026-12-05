import type { GeometricRay } from "../trace-geometric-rays/index.ts";

export type { GeometricRay };

export interface TraceSpiralPerimeterPathsParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}
