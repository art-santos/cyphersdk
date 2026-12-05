/**
 * @file verse-importer.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic interfaces
 * for the Verse and Versicle Importer Sub-Function.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

import type { CodexSiglum, GeometricFormat, ManuscriptLineRecord } from "../codices.models.ts";

export type { CodexSiglum, GeometricFormat, ManuscriptLineRecord };

/**
 * Options accepted by the verse importer function.
 */
export interface ImportVerseOptions {
  /** Biblical book name or abbreviation (e.g. "REV", "Revelation", "JHN", "John", "MAT", "ROM"). */
  readonly book: string;
  /** Chapter number (if not passed as part of versicle string). */
  readonly chapter?: number;
  /** Versicle / verse number (e.g. 21) OR composite reference string (e.g. "22:21"). */
  readonly verse?: number | string;
  /** Optional specific physical manuscript line number within the versicle (1-indexed, e.g. 1 or 2). */
  readonly line?: number;
  /** Target codex siglum (default: "sinaiticus" / Codex Sinaiticus). */
  readonly codexId?: CodexSiglum;
}

/**
 * Parsed biblical verse reference parts.
 */
export interface ParsedVerseReference {
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly line?: number;
  readonly codexId: CodexSiglum;
}

/**
 * Result record returned when importing a biblical verse or manuscript line.
 */
export interface ImportedVerse {
  /** Target codex identifier ("sinaiticus", "alexandrinus", "vaticanus"). */
  readonly codexId: CodexSiglum;
  /** Standardized uppercase 3-letter book abbreviation (e.g. "REV", "JHN"). */
  readonly book: string;
  /** Chapter number. */
  readonly chapter: number;
  /** Verse / versicle number. */
  readonly verse: number;
  /** Target requested physical manuscript line number (if filtered by line), or undefined if full verse. */
  readonly requestedLine?: number;
  /** Total number of physical manuscript lines in this verse in the codex. */
  readonly lineCount: number;
  /** All physical manuscript line records comprising this verse. */
  readonly lines: readonly ManuscriptLineRecord[];
  /** Specific line record selected when `line` parameter was passed, or undefined if full verse. */
  readonly selectedLine?: ManuscriptLineRecord;
  /** The clean uppercase uncial text (of the selected line if `line` specified, or combined uncial of the full verse). */
  readonly text: string;
  /** Raw diplomatic text with spaces, punctuation, or nomina sacra. */
  readonly rawText: string;
  /** Combined continuous uncial text of all lines in the verse. */
  readonly combinedUncial: string;
  /** Total character length of the active uncial text. */
  readonly characterCount: number;
  /** True if character count is exactly 16 (4x4 square matrix candidate). */
  readonly isSquare16: boolean;
  /** True if character count is exactly 25 (5x5 square matrix candidate). */
  readonly isSquare25: boolean;
  /** True if character count is exactly 27 (3x3x3 cube candidate). */
  readonly isCube27: boolean;
  /** Geometric topology format ("4x4", "5x5", "3x3x3", or "none"). */
  readonly geometricFormat: GeometricFormat;
  /** Formats a descriptive diagnostic summary. */
  toString(): string;
  /** Serializes to plain JSON record. */
  toJSON(): Record<string, unknown>;
}
