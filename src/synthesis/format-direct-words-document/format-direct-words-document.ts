import type { CipherPipelineResult } from "../../ray-tracing-2d/index.ts";
import { formatFramedMatrix } from "../../matrix-2d/index.ts";
import { formatLanguageWordBlock } from "../../deduplication/index.ts";

/**
 * Formats a dedicated document containing EXCLUSIVELY words discovered via Direct Semitic Transcription (without Atbash).
 */
export function formatDirectWordsDocument(result: CipherPipelineResult): string {
  const lines: string[] = [];

  lines.push("================================================================================");
  lines.push("       WORDS EXTRACTED VIA DIRECT SEMITIC TRANSCRIPTION (WITHOUT ATBASH)");
  lines.push("            EXCLUSIVELY 100% DICTIONARY-VERIFIED LEXICON CORPUS");
  lines.push("================================================================================");
  lines.push(`Input Text: "${result.sourceRaw}"`);
  lines.push(`Cleaned Uncial: ${result.cleanedUncial}`);
  lines.push(`Invariant Grand Total Sum: ${result.directNumericalGrid.totalSum}`);
  lines.push("Methodology: Direct spatial LTR -> RTL reflection without alphabetic inversion.");
  lines.push("--------------------------------------------------------------------------------\n");

  lines.push("DIRECT HEBREW MATRIX (Without Atbash):");
  lines.push(formatFramedMatrix(result.directHebrewMatrix, result.directNumericalGrid));

  lines.push("\n================================================================================");
  lines.push("SECTION 1: HEBREW VERIFIED WORDS (DIRECT TRANSCRIPTION)");
  lines.push("================================================================================\n");
  lines.push(...formatLanguageWordBlock(result.directWordPaths, "hebrew", 3, 4));

  lines.push("\n================================================================================");
  lines.push("SECTION 2: ARAMAIC VERIFIED WORDS (DIRECT TRANSCRIPTION)");
  lines.push("================================================================================\n");
  lines.push(...formatLanguageWordBlock(result.directWordPaths, "aramaic", 3, 4));

  lines.push("================================================================================");
  lines.push("END OF DIRECT TRANSCRIPTION WORDS DOCUMENT");
  lines.push("================================================================================");
  return lines.join("\n");
}
