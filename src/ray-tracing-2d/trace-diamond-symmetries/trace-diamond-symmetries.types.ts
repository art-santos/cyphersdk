import type { GeometricRay } from "../trace-geometric-rays/index.ts";

export type { GeometricRay };

export interface TraceDiamondSymmetriesParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}
