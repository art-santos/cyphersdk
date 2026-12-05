import type { CipherPipelineResult } from "../../ray-tracing-2d/index.ts";
import { formatFramedMatrix } from "../../matrix-2d/index.ts";
import { formatLanguageWordBlock } from "../../deduplication/index.ts";
import { formatCanonical27Synthesis } from "../format-canonical-27-synthesis/index.ts";

/**
 * Formats a dedicated document containing EXCLUSIVELY words discovered via the Alpha-Omega Reciprocal Cipher (Atbash).
 */
export function formatAlphaOmegaWordsDocument(result: CipherPipelineResult): string {
  const lines: string[] = [];

  lines.push("================================================================================");
  lines.push("       WORDS EXTRACTED VIA ALPHA-OMEGA RECIPROCAL CIPHER (GREEK ATBASH)");
  lines.push("            EXCLUSIVELY 100% DICTIONARY-VERIFIED LEXICON CORPUS");
  lines.push("================================================================================");
  lines.push(`Input Text: "${result.sourceRaw}"`);
  lines.push(`Cleaned Uncial: ${result.cleanedUncial}`);
  lines.push(`Invariant Grand Total Sum: ${result.numericalGrid.totalSum}`);
  lines.push("Methodology: Dual reflection (spatial LTR -> RTL reflection + alphabetic Α <-> Ω inversion).");
  lines.push("--------------------------------------------------------------------------------\n");

  lines.push("ALPHA-OMEGA ATBASH HEBREW MATRIX:");
  lines.push(formatFramedMatrix(result.hebrewMatrix, result.numericalGrid));

  lines.push("\n" + formatCanonical27Synthesis());

  lines.push("\n================================================================================");
  lines.push("SECTION 1: HEBREW VERIFIED WORDS (ALPHA-OMEGA CIPHER)");
  lines.push("================================================================================\n");
  lines.push(...formatLanguageWordBlock(result.wordPaths, "hebrew", 3, 4));

  lines.push("\n================================================================================");
  lines.push("SECTION 2: ARAMAIC VERIFIED WORDS (ALPHA-OMEGA CIPHER)");
  lines.push("================================================================================\n");
  lines.push(...formatLanguageWordBlock(result.wordPaths, "aramaic", 3, 4));

  lines.push("\n================================================================================");
  lines.push("SECTION 3: GREEK PLAINTEXT VERIFIED WORDS (SOURCE MATRIX)");
  lines.push("================================================================================\n");
  lines.push(...formatLanguageWordBlock(result.greekWordPaths, "greek", 3, 4));

  lines.push("================================================================================");
  lines.push("END OF ALPHA-OMEGA CIPHER WORDS DOCUMENT");
  lines.push("================================================================================");
  return lines.join("\n");
}
