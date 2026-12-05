import type { CipherPipelineResult } from "../../ray-tracing-2d/index.ts";
import { formatFramedMatrix, matrixToNumericalGrid } from "../../matrix-2d/index.ts";
import { formatLanguageWordBlock } from "../../deduplication/index.ts";
import { formatDynamicSynthesis } from "../format-dynamic-synthesis/index.ts";

/**
 * Formats Page 1 of the report: 4- and 3-letter words only, framed matrices with sums,
 * and the Canonical Cryptographic Synthesis.
 */
export function formatCipherReport(result: CipherPipelineResult): string {
  const d = result.dimension;
  const lines: string[] = [];

  lines.push("======================================================================");
  lines.push("GEOMETRIC MATRIX CIPHER REPORT: 4 & 3-LETTER WORDS (PAGE 1)");
  lines.push("======================================================================");
  lines.push(`Input Text: "${result.sourceRaw}"`);
  lines.push(`Cleaned Uncial (${result.cleanedUncial.length} letters): ${result.cleanedUncial}`);
  lines.push(`Square Dimension: ${d}x${d} = ${d * d} letters`);
  lines.push("Notice: All 2-letter words have been isolated to the secondary page file.");
  lines.push("----------------------------------------------------------------------\n");

  lines.push("1. GREEK SOURCE MATRIX (Input Text in 4x4 Grid):");
  lines.push(formatFramedMatrix(result.sourceMatrix, result.sourceNumericalGrid));

  // Dynamic synthesis
  lines.push("\n" + formatDynamicSynthesis(result));

  // SECTION A: ATBASH CIPHER TO HEBREW
  lines.push("\n======================================================================");
  lines.push("SECTION A: ALPHA-OMEGA ATBASH CIPHER (4 & 3-LETTER WORDS)");
  lines.push("======================================================================\n");

  lines.push("2. GREEK ATBASH MATRIX (24-Letter Reciprocal Inversion):");
  const atbashNum = matrixToNumericalGrid(result.atbashGreekMatrix, "greek");
  lines.push(formatFramedMatrix(result.atbashGreekMatrix, atbashNum));

  lines.push("\n3. MIRRORED GREEK MATRIX (Horizontal Flip for LTR -> RTL Alignment):");
  lines.push(formatFramedMatrix(result.mirroredGreekMatrix, result.numericalGrid));

  lines.push("\n4. NUMERICAL ISOPSEPHY GRID (Atbash Values):");
  lines.push(formatFramedMatrix(result.numericalGrid.grid, result.numericalGrid));

  lines.push("\n5. FINAL HEBREW MISPAR GADOL MATRIX (With Atbash):");
  lines.push(formatFramedMatrix(result.hebrewMatrix, result.numericalGrid));

  lines.push("\n" + formatLanguageWordBlock(result.wordPaths, "hebrew", 3, 4).join("\n"));
  lines.push("\n" + formatLanguageWordBlock(result.wordPaths, "aramaic", 3, 4).join("\n"));

  // SECTION B: DIRECT CONVERSION TO HEBREW (WITHOUT ATBASH)
  lines.push("\n======================================================================");
  lines.push("SECTION B: DIRECT CONVERSION TO HEBREW (4 & 3-LETTER WORDS, WITHOUT ATBASH)");
  lines.push("======================================================================\n");

  lines.push("6. DIRECT MIRRORED GREEK MATRIX (Horizontal Flip, Without Atbash):");
  lines.push(formatFramedMatrix(result.directMirroredGreekMatrix, result.directNumericalGrid));

  lines.push("\n7. DIRECT NUMERICAL ISOPSEPHY GRID (Without Atbash):");
  lines.push(formatFramedMatrix(result.directNumericalGrid.grid, result.directNumericalGrid));

  lines.push("\n8. FINAL DIRECT HEBREW MISPAR GADOL MATRIX (Without Atbash):");
  lines.push(formatFramedMatrix(result.directHebrewMatrix, result.directNumericalGrid));

  lines.push("\n" + formatLanguageWordBlock(result.directWordPaths, "hebrew", 3, 4).join("\n"));
  lines.push("\n" + formatLanguageWordBlock(result.directWordPaths, "aramaic", 3, 4).join("\n"));

  lines.push("======================================================================");
  lines.push("END OF PAGE 1 (4 & 3-LETTER WORDS REPORT)");
  lines.push("For 2-letter particles, prepositions, and short stems, see the companion file.");
  lines.push("======================================================================");
  return lines.join("\n");
}
