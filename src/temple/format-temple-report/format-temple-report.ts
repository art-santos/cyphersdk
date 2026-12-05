/**
 * Temple Architecture Decryptograph Report Formatter.
 * Part of Geometric Matrix Cipher Pipeline (Phase 3 / Saga 3).
 *
 * Formats a comprehensive Markdown decyptograph report for the Temple Architecture
 * structural decomposition and mathematical invariant proofs.
 */

import type {
  FormatTempleReportParams,
  FormatTempleReportResult,
  TemplePartitionResult,
} from "./format-temple-report.types.ts";

/**
 * Type guard verifying whether input conforms to FormatTempleReportParams.
 */
function isFormatTempleReportParams(
  input: unknown
): input is FormatTempleReportParams {
  return typeof input === "object" && input !== null && "partition" in input;
}

/**
 * Formats a comprehensive Markdown decryptograph report for the Temple Architecture
 * structural decomposition and mathematical invariant proofs.
 *
 * Supports dual invocation styles:
 * - Direct positional argument: `formatTempleReport(partition)`
 * - Parameter object: `formatTempleReport({ partition })`
 *
 * @param partitionOrParams Temple structural decomposition result or parameter object
 * @returns Formatted Markdown string report
 */
export function formatTempleReport(
  partition: TemplePartitionResult
): FormatTempleReportResult;
export function formatTempleReport(
  params: FormatTempleReportParams
): FormatTempleReportResult;
export function formatTempleReport(
  partitionOrParams: TemplePartitionResult | FormatTempleReportParams
): FormatTempleReportResult {
  const partition = isFormatTempleReportParams(partitionOrParams)
    ? partitionOrParams.partition
    : partitionOrParams;

  const lines: string[] = [];

  lines.push("# TEMPLE ARCHITECTURE DECOMPOSITION REPORT");
  lines.push("======================================================================");
  lines.push("Structural Partition: 12 Outer Wall Perimeter Cells vs. 4 Inner Sanctuary Core Cells");
  lines.push("Mathematical Conservation: Raw 3794 + 122 = 3916 | Consecrated 3174 + 742 = 3916");
  lines.push("Keter (Crown - כתר) Transfer Energy: 620\n");

  lines.push("## 1. Mathematical Invariant Verification");
  lines.push("----------------------------------------------------------------------");
  lines.push(`Raw Outer Wall Sum:         ${partition.outerWall.rawSum}`);
  lines.push(`Raw Inner Sanctuary Sum:    ${partition.innerSanctuary.rawSum}`);
  lines.push(
    `Raw Grand Total:            ${partition.rawTotalSum} (Invariant 3916: ${partition.isRawInvariantValid ? "VERIFIED" : "FAILED"})\n`
  );

  lines.push(`Keter Transfer (כתר):       ${partition.keterTransfer}`);
  lines.push(
    `Consecrated Outer Wall Sum: ${partition.outerWall.consecratedSum} (${partition.outerWall.rawSum} - ${partition.keterTransfer})`
  );
  lines.push(
    `Consecrated Sanctuary Sum:  ${partition.innerSanctuary.consecratedSum} (${partition.innerSanctuary.rawSum} + ${partition.keterTransfer})`
  );
  lines.push(
    `Consecrated Grand Total:    ${partition.consecratedTotalSum} (Invariant 3916: ${partition.isConsecratedInvariantValid ? "VERIFIED" : "FAILED"})\n`
  );

  lines.push("## 2. Inner Sanctuary (Holy of Holies / 4-Cell Core)");
  lines.push("----------------------------------------------------------------------");
  lines.push(`Phrase: "${partition.innerSanctuary.phrase}" (${partition.innerSanctuary.phraseSummary.translation})`);
  lines.push(`Scriptural Anchor: ${partition.innerSanctuary.phraseSummary.scripturalReference}`);
  lines.push(`Phrase Gematria:   ${partition.innerSanctuary.phraseGematria} (Matching Keter = 620)`);
  lines.push("Constituent Words:");
  for (const word of partition.innerSanctuary.phraseSummary.words) {
    lines.push(`  - ${word.word} (${word.transliteration} - "${word.translation}"): ${word.calculation}`);
  }
  lines.push(`Significance: ${partition.innerSanctuary.phraseSummary.hermeneuticSignificance}\n`);

  lines.push("Sanctuary Core Cells:");
  for (const cell of partition.innerSanctuary.cells) {
    lines.push(`  - Cell (${cell.row}, ${cell.col}): Char '${cell.char}' | Mispar Gadol Value: ${cell.value}`);
  }
  lines.push("");

  lines.push("## 3. Outer Wall (The 12 Perimeter Gates of New Jerusalem)");
  lines.push("----------------------------------------------------------------------");
  lines.push(`Phrase: "${partition.outerWall.phrase}" (${partition.outerWall.phraseSummary.translation})`);
  lines.push(`Scriptural Anchor: ${partition.outerWall.phraseSummary.scripturalReference}`);
  lines.push(`Phrase Gematria:   ${partition.outerWall.phraseGematria}`);
  lines.push("Constituent Words:");
  for (const word of partition.outerWall.phraseSummary.words) {
    lines.push(`  - ${word.word} (${word.transliteration} - "${word.translation}"): ${word.calculation}`);
  }
  lines.push(`Significance: ${partition.outerWall.phraseSummary.hermeneuticSignificance}\n`);

  lines.push("The 12 Perimeter Gates (Clockwise Traversal):");
  lines.push("| Gate Index | Coord (r, c) | Char | Value | Gate Role |");
  lines.push("| :---: | :---: | :---: | :---: | :--- |");
  for (const cell of partition.outerWall.cells) {
    const role =
      cell.row === 0 && cell.col === 2
        ? "Keystone Tav Gate (Apex)"
        : cell.row === 0 || cell.row === 3
        ? "Horizontal Rampart Gate"
        : "Vertical Flank Gate";
    lines.push(
      `| Gate ${cell.gateIndex ?? 0} | (${cell.row}, ${cell.col}) | ${cell.char} | ${cell.value} | ${role} |`
    );
  }

  lines.push("\n======================================================================");
  lines.push("END OF TEMPLE ARCHITECTURE REPORT");

  return lines.join("\n");
}
