/**
 * @file codices-ingestion.models.ts
 * @description The Axioms: Pure TypeScript domain models, interfaces, and algebraic types
 * for Codex Sinaiticus, Vaticanus, and Alexandrinus ingestion into manuscripts.db.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies. Zero `: any`.
 */

/**
 * Standard identifier sigla for the three Great Uncial Codices.
 */
export type CodexSiglum = "sinaiticus" | "alexandrinus" | "vaticanus";

/**
 * Matrix geometric format classification based on line character count.
 */
export type GeometricFormat = "4x4" | "5x5" | "3x3x3" | "none";

/**
 * Descriptive paleographic and archival metadata for a biblical codex.
 */
export interface CodexMetadata {
  readonly id: CodexSiglum;
  readonly gaSiglum: string;
  readonly name: string;
  readonly dateCentury: string;
  readonly holdingInstitution: string;
  readonly url?: string;
}

/**
 * Core normalized record of a single manuscript transcription line.
 */
export interface ManuscriptLineRecord {
  readonly codexId: CodexSiglum;
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly columnNumber: number;
  readonly lineNumber: number;
  readonly rawDiplomaticText: string;
  readonly uncialClean: string;
  readonly characterCount: number;
}

/**
 * Augmented parsed line record containing Ring Z/22Z metrics and geometric classifications.
 */
export interface CodexParsedLine extends ManuscriptLineRecord {
  readonly isSquare16: boolean;
  readonly isSquare25: boolean;
  readonly isCube27: boolean;
  readonly geometricFormat: GeometricFormat;
  readonly isopsephy: number;
  readonly ringResidue: number;
  readonly hasMTAAnchor: boolean;
}

/**
 * Persistent SQLite table row representing a codex in the manuscripts table.
 */
export interface CodexDbManuscriptRow {
  readonly id: string;
  readonly ga_siglum: string;
  readonly name: string;
  readonly date_century: string;
  readonly holding_institution: string;
}

/**
 * Persistent SQLite table row representing an indexed diplomatic line in the manuscript_lines table.
 */
export interface CodexDbLineRow {
  readonly codex_id: string;
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly column_num: number;
  readonly line_num: number;
  readonly raw_text: string;
  readonly uncial_clean: string;
  readonly char_count: number;
  readonly is_square_16: number;
  readonly is_square_25: number;
  readonly is_cube_27: number;
}

/**
 * Runtime filtering and validation options for codex ingestion workflows.
 */
export interface CodexIngestionOptions {
  readonly filterGeometricOnly?: boolean;
  readonly requireMTAAnchor?: boolean;
  readonly minCharCount?: number;
  readonly maxCharCount?: number;
}

/**
 * Summary statistics and DevEx diagnostic reporter for codex ingestion runs.
 */
export interface CodexIngestionSummary {
  readonly codexId: CodexSiglum | "all";
  readonly totalProcessed: number;
  readonly square16Count: number;
  readonly square25Count: number;
  readonly cube27Count: number;
  readonly mtaAnchorCount: number;
  readonly moduloRingCounts: Readonly<Record<number, number>>;
  readonly bookDistribution: Readonly<Record<string, number>>;
  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
