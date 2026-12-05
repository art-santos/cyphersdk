/**
 * @file phonetic-evaluator.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Hebrew Phonetic AI Agent and Evaluator Bridge boundary.
 *
 * Rules:
 * - Zero business logic.
 * - Zero `: any` types.
 * - Zero type-checking suppressions.
 */

import { Schema } from "effect";

/**
 * Validates anatomical speech organ codes according to Sefer Yetzirah.
 */
export const SpeechOrganCodeSchema = Schema.Literal("G", "P", "L", "D", "B");
export type SpeechOrganCodeInput = Schema.Schema.Type<typeof SpeechOrganCodeSchema>;

/**
 * Validates descriptive anatomical speech organ categories.
 */
export const SpeechOrganCategorySchema = Schema.Literal(
  "Guttural",
  "Palatal",
  "Lingual",
  "Dental",
  "Labial"
);
export type SpeechOrganCategoryInput = Schema.Schema.Type<typeof SpeechOrganCategorySchema>;

/**
 * Validates categorical confidence level of a phonetic match.
 */
export const PhoneticMatchConfidenceSchema = Schema.Literal(
  "exact",
  "high",
  "medium",
  "low",
  "none"
);
export type PhoneticMatchConfidenceInput = Schema.Schema.Type<typeof PhoneticMatchConfidenceSchema>;

/**
 * Validates canonical 4-character uppercase soundex signatures.
 */
export const SoundexCodeSchema = Schema.String.pipe(
  Schema.pattern(/^[GPLDB0]{4}$/)
);
export type SoundexCodeInput = Schema.Schema.Type<typeof SoundexCodeSchema>;

/**
 * Validates canonical closed residues in Ring $\mathbb{Z}/22\mathbb{Z}$ [0, 21].
 */
export const RingZ22ZResidueSchema = Schema.Int.pipe(
  Schema.between(0, 21)
);
export type RingZ22ZResidueInput = Schema.Schema.Type<typeof RingZ22ZResidueSchema>;

/**
 * Validates configuration options for phonetic evaluation.
 */
export const PhoneticEvaluationConfigSchema = Schema.Struct({
  targetLemma: Schema.optional(Schema.String),
  maxDistance: Schema.optional(Schema.Int.pipe(Schema.between(0, 4))),
  minSimilarityScore: Schema.optional(Schema.Number.pipe(Schema.between(0, 1))),
  includeOrganBreakdown: Schema.optional(Schema.Boolean),
  allowSofitEquivalence: Schema.optional(Schema.Boolean),
  normalizeSofit: Schema.optional(Schema.Boolean),
});
export type PhoneticEvaluationConfigInput = Schema.Schema.Type<typeof PhoneticEvaluationConfigSchema>;

/**
 * Raw input union for phonetic evaluation.
 */
export const PhoneticEvaluationRawInputSchema = Schema.Union(
  Schema.String,
  Schema.Array(Schema.String),
  Schema.Struct({
    words: Schema.Array(Schema.String),
  })
);

/**
 * Transforms string, string array, or struct input into a normalized array of word strings.
 */
export const PhoneticEvaluationInputSchema = Schema.transform(
  PhoneticEvaluationRawInputSchema,
  Schema.Array(Schema.String),
  {
    decode: (input) => {
      if (typeof input === "string") {
        return [input];
      }
      if (Array.isArray(input)) {
        return [...input];
      }
      if (typeof input === "object" && input !== null && "words" in input) {
        return [...input.words];
      }
      return [];
    },
    encode: (normalized) => normalized,
  }
);
export type PhoneticEvaluationInputPayload = Schema.Schema.Type<typeof PhoneticEvaluationInputSchema>;
