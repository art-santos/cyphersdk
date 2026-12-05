/**
 * @file hermetic-tzeruf.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Hermetic,
 * Steganographic & Kabbalistic Mathematics (Paradigm 8).
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

const PositiveInt = Schema.Int.pipe(Schema.positive());

/**
 * Effect schema for Aiq Bekar configuration.
 */
export const AiqBekarConfigSchema = Schema.Struct({
  valuesTable: Schema.optional(Schema.Record({ key: Schema.String, value: PositiveInt })),
  alphabetSize: Schema.optional(PositiveInt),
});

export type AiqBekarConfigInput = Schema.Schema.Type<typeof AiqBekarConfigSchema>;

/**
 * Effect schema for Miluy expansion input (letter index or glyph).
 */
export const MiluyInputSchema = Schema.Union(
  Schema.NonNegativeInt,
  Schema.NonEmptyString
);

export type MiluyInput = Schema.Schema.Type<typeof MiluyInputSchema>;

/**
 * Effect schema for Triad permutation input.
 */
export const TriadPermutationInputSchema = Schema.Union(
  Schema.Tuple(Schema.Int, Schema.Int, Schema.Int),
  Schema.String.pipe(Schema.length(3))
);

export type TriadPermutationInput = Schema.Schema.Type<typeof TriadPermutationInputSchema>;
