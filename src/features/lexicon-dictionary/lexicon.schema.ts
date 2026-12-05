/**
 * @file lexicon.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Unified Semitic Lexicon boundary. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic. Zero `: any` types. Zero suppressions.
 */

import { Schema } from "effect";

/**
 * Validates the allowed Semitic language classifications.
 */
export const SemiticLanguageSchema = Schema.Literal("hebrew", "aramaic");
export type SemiticLanguageInput = Schema.Schema.Type<typeof SemiticLanguageSchema>;

/**
 * Validates consonant ordinals in Ring Z/22Z closed interval [0, 21].
 */
export const ConsonantOrdinalSchema = Schema.Int.pipe(
  Schema.between(0, 21)
);
export type ConsonantOrdinalInput = Schema.Schema.Type<typeof ConsonantOrdinalSchema>;

/**
 * Validates Euclidean Ring Z/22Z non-negative residues in [0, 21].
 */
export const RingZ22ZResidueSchema = Schema.Int.pipe(
  Schema.between(0, 21)
);
export type RingZ22ZResidueInput = Schema.Schema.Type<typeof RingZ22ZResidueSchema>;

/**
 * Validates a unified Semitic consonantal entry.
 */
export const SemiticConsonantalEntrySchema = Schema.Struct({
  id: Schema.Union(Schema.Number, Schema.String),
  strongNumber: Schema.optional(Schema.NullOr(Schema.String)),
  language: SemiticLanguageSchema,
  source: Schema.String,
  period: Schema.optional(Schema.NullOr(Schema.String)),
  authors: Schema.optional(Schema.NullOr(Schema.String)),
  lemma: Schema.String,
  lemmaNormalized: Schema.String,
  transliteration: Schema.optional(Schema.NullOr(Schema.String)),
  transliterationNormalized: Schema.optional(Schema.NullOr(Schema.String)),
  pronunciation: Schema.optional(Schema.NullOr(Schema.String)),
  partOfSpeech: Schema.optional(Schema.NullOr(Schema.String)),
  definition: Schema.String,
  kjvTranslations: Schema.optional(Schema.NullOr(Schema.String)),
  root: Schema.optional(Schema.NullOr(Schema.String)),
  gematriaValue: Schema.optional(Schema.NullOr(Schema.Int)),
  ringOrdinal: Schema.optional(Schema.NullOr(ConsonantOrdinalSchema)),
  consonantCount: Schema.optional(Schema.Int),
});
export type SemiticConsonantalEntryInput = Schema.Schema.Type<typeof SemiticConsonantalEntrySchema>;

/**
 * Validates query parameters for Semitic lexicon searches.
 */
export const SemiticQueryFilterSchema = Schema.Struct({
  language: Schema.optional(Schema.Union(SemiticLanguageSchema, Schema.Literal("all"))),
  exactLemma: Schema.optional(Schema.String),
  normalizedLemma: Schema.optional(Schema.String),
  startsWith: Schema.optional(Schema.String),
  endsWith: Schema.optional(Schema.String),
  contains: Schema.optional(Schema.Union(Schema.String, Schema.Array(Schema.String))),
  notContains: Schema.optional(Schema.Union(Schema.String, Schema.Array(Schema.String))),
  gematria: Schema.optional(Schema.Int),
  ringOrdinal: Schema.optional(ConsonantOrdinalSchema),
  limit: Schema.optional(Schema.Int),
  offset: Schema.optional(Schema.Int),
});
export type SemiticQueryFilterInput = Schema.Schema.Type<typeof SemiticQueryFilterSchema>;
