import type { GeometricRay } from "../trace-geometric-rays/index.ts";

export type { GeometricRay };

export interface CipherOptions {
  readonly dimension?: number;
  readonly mirrorAxis?: "horizontal" | "vertical" | "both" | "none";
  readonly minWordLength?: number;
  readonly maxWordLength?: number;
  readonly includeBoustrophedon?: boolean;
  readonly includeSpiral?: boolean;
  readonly includeEls?: boolean;
  readonly includeDiamond?: boolean;
  readonly includeTriangles?: boolean;
}

export interface TraceAllGeometricPathsParams {
  readonly matrix: readonly (readonly string[])[];
  readonly options?: CipherOptions;
  readonly language?: "hebrew" | "greek";
}
