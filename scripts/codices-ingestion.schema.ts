/**
 * @file codices-ingestion.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the codices ingestion boundary. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic. Zero `: any`.
 */

import { Schema } from "effect";

/**
 * Validates canonical codex sigla.
 */
export const CodexSiglumSchema = Schema.Literal(
  "sinaiticus",
  "alexandrinus",
  "vaticanus"
);

export type CodexSiglumInput = Schema.Schema.Type<typeof CodexSiglumSchema>;

/**
 * Validates geometric candidate matrix classifications.
 */
export const GeometricFormatSchema = Schema.Literal(
  "4x4",
  "5x5",
  "3x3x3",
  "none"
);

export type GeometricFormatInput = Schema.Schema.Type<typeof GeometricFormatSchema>;

/**
 * Validates descriptive metadata for a manuscript codex.
 */
export const CodexMetadataSchema = Schema.Struct({
  id: CodexSiglumSchema,
  gaSiglum: Schema.String,
  name: Schema.String,
  dateCentury: Schema.String,
  holdingInstitution: Schema.String,
  url: Schema.optional(Schema.String),
});

export type CodexMetadataInput = Schema.Schema.Type<typeof CodexMetadataSchema>;

/**
 * Validates raw transcription line records.
 */
export const CodexLineRecordSchema = Schema.Struct({
  codexId: CodexSiglumSchema,
  book: Schema.String,
  chapter: Schema.Int,
  verse: Schema.Int,
  columnNumber: Schema.Int,
  lineNumber: Schema.Int,
  rawDiplomaticText: Schema.String,
  uncialClean: Schema.String,
  characterCount: Schema.Int,
});

export type CodexLineRecordInput = Schema.Schema.Type<typeof CodexLineRecordSchema>;

/**
 * Validates fully populated parsed lines with ring invariants and geometric properties.
 */
export const CodexParsedLineSchema = Schema.Struct({
  codexId: CodexSiglumSchema,
  book: Schema.String,
  chapter: Schema.Int,
  verse: Schema.Int,
  columnNumber: Schema.Int,
  lineNumber: Schema.Int,
  rawDiplomaticText: Schema.String,
  uncialClean: Schema.String,
  characterCount: Schema.Int,
  isSquare16: Schema.Boolean,
  isSquare25: Schema.Boolean,
  isCube27: Schema.Boolean,
  geometricFormat: GeometricFormatSchema,
  isopsephy: Schema.Int,
  ringResidue: Schema.Int,
  hasMTAAnchor: Schema.Boolean,
});

export type CodexParsedLineInput = Schema.Schema.Type<typeof CodexParsedLineSchema>;

/**
 * Validates runtime options for codices ingestion and filtering.
 */
export const CodexIngestionOptionsSchema = Schema.Struct({
  filterGeometricOnly: Schema.optional(Schema.Boolean),
  requireMTAAnchor: Schema.optional(Schema.Boolean),
  minCharCount: Schema.optional(Schema.Int),
  maxCharCount: Schema.optional(Schema.Int),
});

export type CodexIngestionOptionsInput = Schema.Schema.Type<typeof CodexIngestionOptionsSchema>;
