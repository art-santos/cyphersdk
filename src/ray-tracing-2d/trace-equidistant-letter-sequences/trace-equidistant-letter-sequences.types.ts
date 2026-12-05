import type { GeometricRay } from "../trace-geometric-rays/index.ts";

export type { GeometricRay };

export interface TraceEquidistantLetterSequencesParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
  readonly skips?: readonly number[];
}
