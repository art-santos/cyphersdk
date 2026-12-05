/**
 * @file verse-importer.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the verse importer boundary. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic. Zero `: any`. Zero suppressions.
 */

import { Schema } from "effect";
import {
  CodexSiglumSchema,
  GeometricFormatSchema,
  ManuscriptLineRecordSchema,
} from "../codices.schema.ts";

/**
 * Validates options passed to the verse importer.
 */
export const ImportVerseOptionsSchema = Schema.Struct({
  book: Schema.String,
  chapter: Schema.optional(Schema.Int),
  verse: Schema.optional(Schema.Union(Schema.Int, Schema.String)),
  line: Schema.optional(Schema.Int),
  codexId: Schema.optional(CodexSiglumSchema),
});

export type ImportVerseOptionsDecoded = Schema.Schema.Type<typeof ImportVerseOptionsSchema>;

/**
 * Validates the imported verse result structure.
 */
export const ImportedVerseSchema = Schema.Struct({
  codexId: CodexSiglumSchema,
  book: Schema.String,
  chapter: Schema.Int,
  verse: Schema.Int,
  requestedLine: Schema.optional(Schema.Int),
  lineCount: Schema.Int,
  lines: Schema.Array(ManuscriptLineRecordSchema),
  selectedLine: Schema.optional(ManuscriptLineRecordSchema),
  text: Schema.String,
  rawText: Schema.String,
  combinedUncial: Schema.String,
  characterCount: Schema.Int,
  isSquare16: Schema.Boolean,
  isSquare25: Schema.Boolean,
  isCube27: Schema.Boolean,
  geometricFormat: GeometricFormatSchema,
});

export type ImportedVerseDecoded = Schema.Schema.Type<typeof ImportedVerseSchema>;
