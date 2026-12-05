import type { CodexSiglum, ManuscriptLineRecord } from "../parse-diplomatic-transcription/index.ts";

export interface CodexVerseResult {
  readonly codexId: CodexSiglum;
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly lines: readonly ManuscriptLineRecord[];
  readonly combinedUncial: string;
}
