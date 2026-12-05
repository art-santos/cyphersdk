import type { CipherPipelineResult } from "../../ray-tracing-2d/index.ts";

export interface SavedReportFiles {
  readonly primaryPath: string;
  readonly directWordsPath: string;
  readonly alphaOmegaWordsPath: string;
  readonly twoLetterPath: string;
}

export type { CipherPipelineResult };
