import type {
  ExtractedWordPath,
  LexiconMatchSummary
} from "../../ray-tracing-2d/index.ts";

export interface MasterLemmaCard {
  readonly rootWord: string;
  readonly orthographicWord: string;
  readonly lemma: string;
  readonly strongNumber: string | null;
  readonly definition: string;
  readonly surfaceForms: readonly string[];
  readonly gematriaValues: readonly number[];
  readonly tier: 1 | 2 | 3 | 4;
  readonly language: "hebrew" | "aramaic" | "greek";
  readonly semanticCluster?: string;
  readonly matches: readonly LexiconMatchSummary[];
  readonly paths: readonly ExtractedWordPath[];
  readonly occurrences: readonly ExtractedWordPath[];
}
