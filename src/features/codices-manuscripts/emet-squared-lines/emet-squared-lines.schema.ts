/**
 * @file emet-squared-lines.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the EMET squared lines subgroup boundary layer. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic. Zero : any types. Zero type-checking suppressions.
 */

import { Schema } from "effect";

/**
 * Validates a 2D matrix coordinate.
 */
export const MatrixCoordinateSchema = Schema.Struct({
  row: Schema.Number,
  col: Schema.Number,
});

export type MatrixCoordinateDecoded = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Validates an EMET triplet coordinate occurrence.
 */
export const EmetTripletOccurrenceSchema = Schema.Struct({
  aleph: MatrixCoordinateSchema,
  mem: MatrixCoordinateSchema,
  tav: MatrixCoordinateSchema,
  chebyshevSpan: Schema.Number,
  isContiguous: Schema.Boolean,
});

export type EmetTripletOccurrenceDecoded = Schema.Schema.Type<typeof EmetTripletOccurrenceSchema>;

/**
 * Validates a persistent EMET squared line domain record.
 */
export const EmetSquaredLineRecordSchema = Schema.Struct({
  id: Schema.optional(Schema.Number),
  sourceLineId: Schema.Number,
  codexId: Schema.String,
  book: Schema.String,
  chapter: Schema.Number,
  verse: Schema.Number,
  columnNum: Schema.Number,
  lineNum: Schema.Number,
  lineId: Schema.String,
  rawText: Schema.String,
  uncialClean: Schema.String,
  isAmenCoupled: Schema.Boolean,
  matrixDimension: Schema.Number,
  squareUncial: Schema.String,
  greekIsopsephy: Schema.Number,
  ringResidue22: Schema.Number,
  hebrewLetters: Schema.String,
  alephCoords: Schema.Array(MatrixCoordinateSchema),
  memCoords: Schema.Array(MatrixCoordinateSchema),
  tavCoords: Schema.Array(MatrixCoordinateSchema),
  minChebyshevSpan: Schema.Number,
  isContiguousEmet: Schema.Boolean,
});

export type EmetSquaredLineRecordDecoded = Schema.Schema.Type<typeof EmetSquaredLineRecordSchema>;

/**
 * Validates query criteria filters for the EMET subgroup.
 */
export const EmetQueryFilterSchema = Schema.Struct({
  codexId: Schema.optional(Schema.String),
  book: Schema.optional(Schema.String),
  chapter: Schema.optional(Schema.Number),
  verse: Schema.optional(Schema.Number),
  matrixDimension: Schema.optional(Schema.Number),
  contiguousOnly: Schema.optional(Schema.Boolean),
  isAmenCoupled: Schema.optional(Schema.Boolean),
  limit: Schema.optional(Schema.Number),
  offset: Schema.optional(Schema.Number),
});

export type EmetQueryFilterDecoded = Schema.Schema.Type<typeof EmetQueryFilterSchema>;
