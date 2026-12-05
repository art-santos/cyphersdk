/**
 * Pure Deterministic Keystone Report Formatter.
 *
 * Formats a comprehensive Markdown decyptograph report for the Keystone Tav subsystem
 * and its 16-cell vector radiance field.
 */

import {
  CANONICAL_KEYSTONE_WORDS,
  type CanonicalKeystoneWord,
  type FormatKeystoneReportParams,
  type FormatKeystoneReportResult,
} from "./format-keystone-report.types.ts";
import type { KeystoneRadianceResult } from "../calculate-keystone-radiance/index.ts";

/**
 * Type guard verifying if input conforms to FormatKeystoneReportParams.
 */
function isFormatKeystoneReportParams(
  input: unknown
): input is FormatKeystoneReportParams {
  return typeof input === "object" && input !== null && "radiance" in input;
}

/**
 * Formats a comprehensive Markdown decryptograph report for the Keystone Tav subsystem
 * and its 16-cell vector radiance field.
 *
 * Supports dual invocation styles:
 * - Positional arguments: `formatKeystoneReport(radiance, canonicalWords?)`
 * - Parameter object: `formatKeystoneReport({ radiance, words? })`
 *
 * @param radianceOrParams KeystoneRadianceResult or parameter object
 * @param canonicalWordsParam Optional array of canonical keystone words (defaults to CANONICAL_KEYSTONE_WORDS)
 * @returns Formatted Markdown string report
 */
export function formatKeystoneReport(
  radiance: KeystoneRadianceResult,
  canonicalWords?: readonly CanonicalKeystoneWord[]
): FormatKeystoneReportResult;
export function formatKeystoneReport(
  params: FormatKeystoneReportParams
): FormatKeystoneReportResult;
export function formatKeystoneReport(
  radianceOrParams: KeystoneRadianceResult | FormatKeystoneReportParams,
  canonicalWordsParam?: readonly CanonicalKeystoneWord[]
): FormatKeystoneReportResult {
  let radiance: KeystoneRadianceResult;
  let canonicalWords: readonly CanonicalKeystoneWord[];

  if (isFormatKeystoneReportParams(radianceOrParams)) {
    radiance = radianceOrParams.radiance;
    canonicalWords = radianceOrParams.words ?? CANONICAL_KEYSTONE_WORDS;
  } else {
    radiance = radianceOrParams;
    canonicalWords = canonicalWordsParam ?? CANONICAL_KEYSTONE_WORDS;
  }

  const lines: string[] = [];

  lines.push("# KEYSTONE TAV (ת) SUBSYSTEM & VECTOR RADIANCE REPORT");
  lines.push("======================================================================");
  lines.push(`Keystone Coordinate: (${radiance.keystoneCoord.row}, ${radiance.keystoneCoord.col})`);
  lines.push(`Keystone Character:  ${radiance.keystoneChar} (Tav)`);
  lines.push(`Keystone Value:      ${radiance.keystoneValue} (Mispar Gadol)`);
  lines.push("----------------------------------------------------------------------\n");

  lines.push("## 1. The 7 Canonical Covenant Keystone Words");
  lines.push("----------------------------------------------------------------------");
  lines.push("Seven sacred covenant words intersect the Keystone cell (0, 2)ת:\n");

  let totalGematria = 0;
  canonicalWords.forEach((word, idx) => {
    totalGematria += word.gematriaSum ?? word.gematria;
    const coordStr = word.coordinates.map((c) => `(${c.row},${c.col})`).join(" -> ");
    lines.push(
      `  ${idx + 1}. ${word.word} (${word.transliteration} - "${word.meaning}")`
    );
    lines.push(
      `     Gematria: ${word.gematriaSum ?? word.gematria} | Trajectory: ${word.trajectory}`
    );
    lines.push(`     Path: ${coordStr}`);
    if (word.scripturalReference) {
      lines.push(`     Scripture: ${word.scripturalReference}`);
    }
    lines.push("");
  });
  lines.push(`Total Gematria across all 7 Keystone Words: ${totalGematria} (Expected: 4459)\n`);

  lines.push("## 2. 16-Cell Keystone Vector Radiance Field");
  lines.push("----------------------------------------------------------------------");
  lines.push(
    `Origin: (${radiance.keystoneCoord.row}, ${radiance.keystoneCoord.col}) | Min Distance: ${radiance.minDistance.toFixed(3)} | Max Distance: ${radiance.maxDistance.toFixed(3)} | Average Distance: ${radiance.averageDistance.toFixed(3)}`
  );
  lines.push(
    `Net Directional Vector: [ΔRow: ${radiance.netVector.deltaRow}, ΔCol: ${radiance.netVector.deltaCol}] (Magnitude: ${radiance.netVector.magnitude.toFixed(3)})\n`
  );

  lines.push("| Cell (r, c) | Char | Value | ΔRow | ΔCol | Distance | Math Angle | Screen Angle |");
  lines.push("| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |");

  for (const vec of radiance.vectors) {
    lines.push(
      `| (${vec.coord.row}, ${vec.coord.col}) | ${vec.char} | ${vec.value} | ${vec.dr >= 0 ? "+" : ""}${vec.dr} | ${vec.dc >= 0 ? "+" : ""}${vec.dc} | ${vec.distance.toFixed(3)} | ${vec.mathAngle.toFixed(1)}° | ${vec.screenAngle.toFixed(1)}° |`
    );
  }

  lines.push("\n======================================================================");
  lines.push("END OF KEYSTONE TAV REPORT");

  return lines.join("\n");
}
