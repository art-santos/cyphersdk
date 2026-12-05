/**
 * @file deduplication.schema.ts
 * @description Boundary validation schemas for Deduplication & Master Lemma Card Synthesis (TB-180).
 *
 * Implements strict Effect Schemas defining data entering and exiting the boundary layer:
 * - 4-Tier precedence numbers (1, 2, 3, 4)
 * - Matrix Cartesian coordinates
 * - Extracted word paths and trajectory metadata
 * - Lexicon match summaries and dictionary records
 * - Master Lemma Cards and consolidation options
 * - Linguistic classifications (Hebrew, Aramaic, Greek)
 *
 * Zero business logic. Zero type-checking suppressions.
 */

import { Schema } from "effect";

/**
 * Effect Schema for 4-tier algorithmic precedence:
 * Tier 1: Linear Rays
 * Tier 2: Serpent Ribbon
 * Tier 3: Symmetrical Polygons
 * Tier 4: Equidistant Skips
 */
export const PrecedenceTierSchema = Schema.Literal(1, 2, 3, 4);

export type PrecedenceTierDecoded = Schema.Schema.Type<typeof PrecedenceTierSchema>;

/**
 * Effect Schema for path tier determinant parameter object.
 */
export const PathTierDeterminantSchema = Schema.Struct({
  algorithmType: Schema.optional(Schema.String),
  direction: Schema.optional(Schema.String),
  rayName: Schema.optional(Schema.String),
});

export type PathTierDeterminantDecoded = Schema.Schema.Type<typeof PathTierDeterminantSchema>;

/**
 * Effect Schema for a 2D Cartesian coordinate (row, col).
 */
export const MatrixCoordinateSchema = Schema.Struct({
  row: Schema.Number,
  col: Schema.Number,
});

export type MatrixCoordinateDecoded = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Effect Schema for triangle polygon geometry metadata.
 */
export const TriangleGeometrySchema = Schema.Struct({
  type: Schema.optional(Schema.String),
  label: Schema.String,
  apexIndex: Schema.optional(Schema.Number),
  apexCoordinate: Schema.optional(MatrixCoordinateSchema),
  leg1Vector: Schema.optional(Schema.Tuple(Schema.Number, Schema.Number)),
  leg2Vector: Schema.optional(Schema.Tuple(Schema.Number, Schema.Number)),
  leg1Length: Schema.optional(Schema.Number),
  leg2Length: Schema.optional(Schema.Number),
  apexAngleDegrees: Schema.Number,
});

export type TriangleGeometryDecoded = Schema.Schema.Type<typeof TriangleGeometrySchema>;

/**
 * Effect Schema for lexicon match summary record.
 */
export const LexiconMatchSummarySchema = Schema.Struct({
  strongNumber: Schema.optional(Schema.NullOr(Schema.String)),
  lemma: Schema.String,
  definition: Schema.String,
  language: Schema.optional(Schema.String),
  source: Schema.optional(Schema.String),
});

export type LexiconMatchSummaryDecoded = Schema.Schema.Type<typeof LexiconMatchSummarySchema>;

/**
 * Effect Schema for extracted word path.
 */
export const ExtractedWordPathSchema = Schema.Struct({
  word: Schema.String,
  orthographicWord: Schema.optional(Schema.String),
  length: Schema.Number,
  rayId: Schema.optional(Schema.String),
  rayName: Schema.optional(Schema.String),
  direction: Schema.optional(Schema.String),
  algorithmType: Schema.optional(Schema.String),
  coordinates: Schema.Array(MatrixCoordinateSchema),
  values: Schema.optional(Schema.Array(Schema.Number)),
  gematriaSum: Schema.Number,
  numericalSequence: Schema.optional(Schema.String),
  semanticCluster: Schema.optional(Schema.String),
  triangleGeometry: Schema.optional(TriangleGeometrySchema),
  hebrewMatches: Schema.optional(Schema.Array(LexiconMatchSummarySchema)),
  aramaicMatches: Schema.optional(Schema.Array(LexiconMatchSummarySchema)),
  greekMatches: Schema.optional(Schema.Array(LexiconMatchSummarySchema)),
  hasDictionaryMatch: Schema.optional(Schema.Boolean),
});

export type ExtractedWordPathDecoded = Schema.Schema.Type<typeof ExtractedWordPathSchema>;

/**
 * Effect Schema for target linguistic vocabulary classification.
 */
export const WordBlockLanguageSchema = Schema.Literal("hebrew", "aramaic", "greek");

export type WordBlockLanguageDecoded = Schema.Schema.Type<typeof WordBlockLanguageSchema>;

/**
 * Effect Schema for consolidation query options.
 */
export const ConsolidateOptionsSchema = Schema.Struct({
  minLength: Schema.optional(Schema.Number),
  maxLength: Schema.optional(Schema.Number),
  tier: Schema.optional(Schema.Number),
});

export type ConsolidateOptionsDecoded = Schema.Schema.Type<typeof ConsolidateOptionsSchema>;

/**
 * Effect Schema for consolidated Master Lemma Card.
 */
export const MasterLemmaCardSchema = Schema.Struct({
  rootWord: Schema.String,
  orthographicWord: Schema.String,
  lemma: Schema.String,
  strongNumber: Schema.NullOr(Schema.String),
  definition: Schema.String,
  surfaceForms: Schema.Array(Schema.String),
  gematriaValues: Schema.Array(Schema.Number),
  tier: PrecedenceTierSchema,
  language: WordBlockLanguageSchema,
  semanticCluster: Schema.optional(Schema.String),
  matches: Schema.Array(LexiconMatchSummarySchema),
  paths: Schema.Array(ExtractedWordPathSchema),
  occurrences: Schema.Array(ExtractedWordPathSchema),
});

export type MasterLemmaCardDecoded = Schema.Schema.Type<typeof MasterLemmaCardSchema>;
