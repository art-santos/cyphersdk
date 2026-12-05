/**
 * @file morphology.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Linguistic Morphology & Unrestricted Lexicon boundary (TB-162).
 *
 * Rules:
 * - Zero business logic.
 * - Zero `: any` types.
 * - Zero type-checking suppressions.
 */

import { Schema } from "effect";

/**
 * Validates supported historical eras in the ancient Semitic corpus.
 */
export const CorpusEraSchema = Schema.Literal(
  "biblical",
  "mishnaic",
  "talmudic",
  "midrashic",
  "aramaic",
  "medieval",
  "post-biblical"
);
export type CorpusEraInput = Schema.Schema.Type<typeof CorpusEraSchema>;

/**
 * Validates corpus classification including unrestricted and unknown tags.
 */
export const CorpusClassificationSchema = Schema.Union(
  CorpusEraSchema,
  Schema.Literal("unrestricted", "unknown")
);
export type CorpusClassificationInput = Schema.Schema.Type<typeof CorpusClassificationSchema>;

/**
 * Validates allowed Semitic language classifications in Ring Z/22Z.
 */
export const SemiticLanguageSchema = Schema.Literal("hebrew", "aramaic");
export type SemiticLanguageInput = Schema.Schema.Type<typeof SemiticLanguageSchema>;

/**
 * Validates the 5 biological speech organ codes from Sefer Yetzirah.
 */
export const SpeechOrganCodeSchema = Schema.Literal("G", "P", "L", "D", "B");
export type SpeechOrganCodeInput = Schema.Schema.Type<typeof SpeechOrganCodeSchema>;

/**
 * Validates speech organ English designations.
 */
export const SpeechOrganNameSchema = Schema.Literal(
  "Guttural",
  "Palatal",
  "Lingual",
  "Dental",
  "Labial"
);
export type SpeechOrganNameInput = Schema.Schema.Type<typeof SpeechOrganNameSchema>;

/**
 * Validates canonical Euclidean non-negative residues in Ring Z/22Z [0, 21].
 */
export const RingZ22ZResidueSchema = Schema.Int.pipe(
  Schema.between(0, 21)
);
export type RingZ22ZResidueInput = Schema.Schema.Type<typeof RingZ22ZResidueSchema>;

/**
 * Validates the winning admission tier in the multi-tier cascade.
 */
export const AdmittedTierSchema = Schema.Literal(
  "exact",
  "spelling-variant",
  "qeri-ketiv",
  "phonetic",
  "ai",
  "none"
);
export type AdmittedTierInput = Schema.Schema.Type<typeof AdmittedTierSchema>;

/**
 * Validates configuration options for spelling variant expansion.
 */
export const SpellingVariantOptionsSchema = Schema.Struct({
  expandMale: Schema.optional(Schema.Boolean),
  reduceKaser: Schema.optional(Schema.Boolean),
  maxVariants: Schema.optional(Schema.Int),
});
export type SpellingVariantOptionsInput = Schema.Schema.Type<typeof SpellingVariantOptionsSchema>;

/**
 * Validates options for target length seal padding.
 */
export const TargetPadderOptionsSchema = Schema.Struct({
  expandMale: Schema.optional(Schema.Boolean),
  reduceKaser: Schema.optional(Schema.Boolean),
  maxVariants: Schema.optional(Schema.Int),
  allowFallback: Schema.optional(Schema.Boolean),
});
export type TargetPadderOptionsInput = Schema.Schema.Type<typeof TargetPadderOptionsSchema>;

/**
 * Validates options for Qeri-Ketiv evaluation.
 */
export const QeriKetivOptionsSchema = Schema.Struct({
  maxBranches: Schema.optional(Schema.Int),
  includeTalmudic: Schema.optional(Schema.Boolean),
});
export type QeriKetivOptionsInput = Schema.Schema.Type<typeof QeriKetivOptionsSchema>;

/**
 * Validates configuration options for the unrestricted corpus sieve pipeline.
 */
export const UnrestrictedSieveOptionsSchema = Schema.Struct({
  liftBiblicalRestrictions: Schema.optional(Schema.Boolean),
  allowedEras: Schema.optional(
    Schema.Union(Schema.Array(CorpusEraSchema), Schema.Literal("all"))
  ),
  allowedLanguages: Schema.optional(
    Schema.Union(Schema.Array(SemiticLanguageSchema), Schema.Literal("all"))
  ),
  allowPhonetic: Schema.optional(Schema.Boolean),
  allowSpellingVariants: Schema.optional(Schema.Boolean),
  allowQeriKetiv: Schema.optional(Schema.Boolean),
  minAIScore: Schema.optional(Schema.Number),
  targetLength: Schema.optional(Schema.Int),
});
export type UnrestrictedSieveOptionsInput = Schema.Schema.Type<typeof UnrestrictedSieveOptionsSchema>;

/**
 * Validates consonantal normalization options.
 */
export const MorphologyNormalizationOptionsSchema = Schema.Struct({
  normalizeSofit: Schema.optional(Schema.Boolean),
  stripPunctuation: Schema.optional(Schema.Boolean),
});
export type MorphologyNormalizationOptionsInput = Schema.Schema.Type<
  typeof MorphologyNormalizationOptionsSchema
>;
