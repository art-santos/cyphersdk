/**
 * @file lexicon-table.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Non-Hebrew Speaker Permutation Table boundary. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic. Zero `: any` types. Zero type-checking suppressions.
 */

import { Schema } from "effect";

/**
 * Validates a 0-indexed Cartesian coordinate tuple [row, col].
 */
export const CoordinateTupleSchema = Schema.Tuple(
  Schema.NonNegativeInt,
  Schema.NonNegativeInt
);
export type CoordinateTupleInput = Schema.Schema.Type<typeof CoordinateTupleSchema>;

/**
 * Validates reading directions.
 */
export const ReadingDirectionSchema = Schema.Literal("direct", "hebrew_reverse", "anagram");
export type ReadingDirectionInput = Schema.Schema.Type<typeof ReadingDirectionSchema>;

/**
 * Validates ancient Semitic languages.
 */
export const AncientLanguageSchema = Schema.Literal("hebrew", "aramaic", "unknown");
export type AncientLanguageInput = Schema.Schema.Type<typeof AncientLanguageSchema>;

/**
 * Validates Ring Z/22Z closed residues [0, 21].
 */
export const RingZ22ZResidueSchema = Schema.Int.pipe(
  Schema.between(0, 21)
);
export type RingZ22ZResidueInput = Schema.Schema.Type<typeof RingZ22ZResidueSchema>;

/**
 * Validates an ancient lexicon reference entry.
 */
export const LexiconEntryReferenceSchema = Schema.Struct({
  lemma: Schema.String,
  lemmaNormalized: Schema.String,
  transliteration: Schema.String,
  pronunciation: Schema.String,
  definition: Schema.String,
  language: Schema.Literal("hebrew", "aramaic"),
  source: Schema.String,
  period: Schema.optional(Schema.NullOr(Schema.String)),
  strongNumber: Schema.optional(Schema.NullOr(Schema.String)),
});
export type LexiconEntryReferenceInput = Schema.Schema.Type<typeof LexiconEntryReferenceSchema>;

/**
 * Raw input union for permutation table generation.
 */
export const PermutationTableRawInputSchema = Schema.Union(
  Schema.String,
  Schema.Array(Schema.String),
  Schema.Struct({
    letters: Schema.Union(Schema.String, Schema.Array(Schema.String)),
    coordinates: Schema.optional(Schema.Array(CoordinateTupleSchema)),
  })
);

/**
 * Normalized internal input structure.
 */
export const PermutationTableNormalizedInputSchema = Schema.Struct({
  letters: Schema.Array(Schema.String),
  coordinates: Schema.optional(Schema.Array(CoordinateTupleSchema)),
});

/**
 * Transforms string, array of strings, or object input into normalized input representation.
 */
export const PermutationTableInputSchema = Schema.transform(
  PermutationTableRawInputSchema,
  PermutationTableNormalizedInputSchema,
  {
    decode: (input) => {
      if (typeof input === "string") {
        return { letters: input.split("") };
      }
      if (Array.isArray(input)) {
        return { letters: [...input] };
      }
      const obj = input as { readonly letters: string | readonly string[]; readonly coordinates?: readonly (readonly [number, number])[] };
      return {
        letters: typeof obj.letters === "string" ? obj.letters.split("") : [...obj.letters],
        ...(obj.coordinates ? { coordinates: obj.coordinates } : {}),
      };
    },
    encode: (normalized) => normalized,
  }
);
export type PermutationTableInputPayload = Schema.Schema.Type<typeof PermutationTableInputSchema>;

/**
 * Validates configuration options for the permutation table.
 */
export const PermutationTableConfigSchema = Schema.Struct({
  includeReverse: Schema.optional(Schema.Boolean),
  includeAnagrams: Schema.optional(Schema.Boolean),
  limit: Schema.optional(Schema.NonNegativeInt),
  filterValidOnly: Schema.optional(Schema.Boolean),
  normalizeSofit: Schema.optional(Schema.Boolean),
  coordinates: Schema.optional(Schema.Array(CoordinateTupleSchema)),
});
export type PermutationTableConfigInput = Schema.Schema.Type<typeof PermutationTableConfigSchema>;
