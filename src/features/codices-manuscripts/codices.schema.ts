/**
 * @file codices.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the codices manuscript query engine boundary. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic. Zero `: any`. Zero suppressions.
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

export type CodexSiglumDecoded = Schema.Schema.Type<typeof CodexSiglumSchema>;

/**
 * Validates geometric candidate matrix classifications.
 */
export const GeometricFormatSchema = Schema.Literal(
  "4x4",
  "5x5",
  "3x3x3",
  "none"
);

export type GeometricFormatDecoded = Schema.Schema.Type<typeof GeometricFormatSchema>;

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

export type CodexMetadataDecoded = Schema.Schema.Type<typeof CodexMetadataSchema>;

/**
 * Validates raw transcription line records.
 */
export const ManuscriptLineRecordSchema = Schema.Struct({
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

export type ManuscriptLineRecordDecoded = Schema.Schema.Type<typeof ManuscriptLineRecordSchema>;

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

export type CodexParsedLineDecoded = Schema.Schema.Type<typeof CodexParsedLineSchema>;

/**
 * Validates geometric candidate lines.
 */
export const GeometricCandidateLineSchema = Schema.Struct({
  codexId: CodexSiglumSchema,
  book: Schema.String,
  chapter: Schema.Int,
  verse: Schema.Int,
  columnNumber: Schema.Int,
  lineNumber: Schema.Int,
  rawDiplomaticText: Schema.String,
  uncialClean: Schema.String,
  characterCount: Schema.Int,
  geometryFormat: Schema.Literal("4x4", "5x5", "3x3x3"),
  hasMTAAnchor: Schema.Boolean,
  greekIsopsephySum: Schema.Int,
});

export type GeometricCandidateLineDecoded = Schema.Schema.Type<typeof GeometricCandidateLineSchema>;

/**
 * Validates aggregated verse query results.
 */
export const CodexVerseResultSchema = Schema.Struct({
  codexId: CodexSiglumSchema,
  book: Schema.String,
  chapter: Schema.Int,
  verse: Schema.Int,
  lines: Schema.Array(ManuscriptLineRecordSchema),
  combinedUncial: Schema.String,
});

export type CodexVerseResultDecoded = Schema.Schema.Type<typeof CodexVerseResultSchema>;

/**
 * Validates runtime options for codices ingestion and filtering.
 */
export const CodexIngestionOptionsSchema = Schema.Struct({
  filterGeometricOnly: Schema.optional(Schema.Boolean),
  requireMTAAnchor: Schema.optional(Schema.Boolean),
  minCharCount: Schema.optional(Schema.Int),
  maxCharCount: Schema.optional(Schema.Int),
});

export type CodexIngestionOptionsDecoded = Schema.Schema.Type<typeof CodexIngestionOptionsSchema>;

/**
 * Validates query filter criteria for manuscript line search.
 */
export const CodexQueryFilterSchema = Schema.Struct({
  codexId: Schema.optional(CodexSiglumSchema),
  book: Schema.optional(Schema.String),
  chapter: Schema.optional(Schema.Int),
  verse: Schema.optional(Schema.Int),
  columnNumber: Schema.optional(Schema.Int),
  lineNumber: Schema.optional(Schema.Int),
  geometricOnly: Schema.optional(Schema.Boolean),
  geometricFormat: Schema.optional(GeometricFormatSchema),
  requireMTAAnchor: Schema.optional(Schema.Boolean),
  minCharCount: Schema.optional(Schema.Int),
  maxCharCount: Schema.optional(Schema.Int),
  ringResidue: Schema.optional(Schema.Int),
  limit: Schema.optional(Schema.Int),
  offset: Schema.optional(Schema.Int),
});

export type CodexQueryFilterDecoded = Schema.Schema.Type<typeof CodexQueryFilterSchema>;
