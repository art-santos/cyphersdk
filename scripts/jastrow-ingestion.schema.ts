/**
 * @file jastrow-ingestion.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Jastrow ingestion boundary. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic.
 */

import { Schema } from "effect";

/**
 * Validates a sense entry within a Jastrow content container.
 */
export const JastrowSenseSchema = Schema.Struct({
  d: Schema.optional(Schema.String),
});

export type JastrowSenseInput = Schema.Schema.Type<typeof JastrowSenseSchema>;

/**
 * Validates the content object within a raw Jastrow dictionary entry.
 */
export const JastrowContentSchema = Schema.Struct({
  s: Schema.optional(Schema.Array(JastrowSenseSchema)),
});

export type JastrowContentInput = Schema.Schema.Type<typeof JastrowContentSchema>;

/**
 * Validates raw JSON deserialized from Jastrow JSONL lines.
 */
export const JastrowRawEntrySchema = Schema.Struct({
  id: Schema.optional(Schema.Union(Schema.String, Schema.Number)),
  hw: Schema.String.pipe(Schema.nonEmptyString()),
  c: Schema.optional(JastrowContentSchema),
});

export type JastrowRawEntryInput = Schema.Schema.Type<typeof JastrowRawEntrySchema>;

/**
 * Validates normalized parsed Jastrow entry populated with ring metrics.
 */
export const JastrowParsedEntrySchema = Schema.Struct({
  id: Schema.String,
  hw: Schema.String,
  lemma: Schema.String,
  definition: Schema.String,
  gematria: Schema.Int,
  ringOrdinal: Schema.Int,
  isSecondHalf: Schema.Boolean,
  initialConsonant: Schema.String,
  initialOrdinal: Schema.Int,
});

export type JastrowParsedEntryInput = Schema.Schema.Type<typeof JastrowParsedEntrySchema>;

/**
 * Validates runtime options for Jastrow ingestion.
 */
export const JastrowOptionsSchema = Schema.Struct({
  deduplicate: Schema.optional(Schema.Boolean),
  partitionSecondHalf: Schema.optional(Schema.Boolean),
  minGematria: Schema.optional(Schema.Int),
  maxGematria: Schema.optional(Schema.Int),
});

export type JastrowOptionsInput = Schema.Schema.Type<typeof JastrowOptionsSchema>;
