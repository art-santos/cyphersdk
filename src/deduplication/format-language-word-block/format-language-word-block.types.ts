import type { ExtractedWordPath } from "../../ray-tracing-2d/index.ts";

export type WordBlockLanguage = "hebrew" | "aramaic" | "greek";

export interface LanguageWordBlockParams {
  readonly paths: readonly ExtractedWordPath[];
  readonly language: WordBlockLanguage;
  readonly minLen?: number;
  readonly maxLen?: number;
}
