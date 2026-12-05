import type { ExtractedWordPath } from "../../ray-tracing-2d/index.ts";

export type PrecedenceTier = 1 | 2 | 3 | 4;

export interface PathTierDeterminant {
  readonly algorithmType?: string;
  readonly direction?: string;
  readonly rayName?: string;
}
