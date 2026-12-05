/**
 * Temple Architecture Report Formatting Types.
 * Part of Geometric Matrix Cipher Pipeline (Phase 3 / Saga 3).
 */

import type { TemplePartitionResult } from "../decompose-temple-structure/decompose-temple-structure.types.ts";

export type { TemplePartitionResult };

/**
 * Parameters for formatting a Temple Architecture Markdown decryptograph report.
 */
export interface FormatTempleReportParams {
  readonly partition: TemplePartitionResult;
}

/**
 * Return type for formatTempleReport: comprehensive Markdown string.
 */
export type FormatTempleReportResult = string;
