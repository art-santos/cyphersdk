import type { CipherPipelineResult } from "../../ray-tracing-2d/index.ts";
import { formatLanguageWordBlock } from "../../deduplication/index.ts";

/**
 * Formats Page 2 of the report: 2-letter words only, with numerical sequences and lexicon matches.
 */
export function formatTwoLetterReport(result: CipherPipelineResult): string {
  const lines: string[] = [];

  lines.push("======================================================================");
  lines.push("GEOMETRIC MATRIX CIPHER: 2-LETTER WORDS REPORT (PAGE 2)");
  lines.push("======================================================================");
  lines.push(`Input Text: "${result.sourceRaw}"`);
  lines.push(`Cleaned Uncial: ${result.cleanedUncial}`);
  lines.push("This document contains all 2-letter particles, prepositions, and short stems");
  lines.push("extracted along geometric trajectories, organized with numerical sequences.");
  lines.push("----------------------------------------------------------------------\n");

  lines.push("======================================================================");
  lines.push("SECTION A: ATBASH BRANCH - 2-LETTER WORDS");
  lines.push("======================================================================\n");
  lines.push(...formatLanguageWordBlock(result.wordPaths, "hebrew", 2, 2));
  lines.push(...formatLanguageWordBlock(result.wordPaths, "aramaic", 2, 2));

  lines.push("\n======================================================================");
  lines.push("SECTION B: DIRECT BRANCH (WITHOUT ATBASH) - 2-LETTER WORDS");
  lines.push("======================================================================\n");
  lines.push(...formatLanguageWordBlock(result.directWordPaths, "hebrew", 2, 2));
  lines.push(...formatLanguageWordBlock(result.directWordPaths, "aramaic", 2, 2));

  lines.push("======================================================================");
  lines.push("END OF PAGE 2 (2-LETTER WORDS REPORT)");
  lines.push("======================================================================");
  return lines.join("\n");
}
