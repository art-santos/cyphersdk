/**
 * @file fractionating.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Fractionating
 * & Coordinate Ciphers (Paradigm 6).
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

const PositiveInt = Schema.Int.pipe(Schema.positive());

/**
 * Effect schema for Tabular Coordinate Projection configuration.
 */
export const TabularCoordinateProjectionConfigSchema = Schema.Struct({
  grid: Schema.NonEmptyArray(Schema.Array(Schema.Int)),
  alphabetSize: Schema.optional(PositiveInt),
  keyShift: Schema.optional(Schema.Int),
});

export type TabularCoordinateProjectionConfigInput = Schema.Schema.Type<typeof TabularCoordinateProjectionConfigSchema>;

/**
 * Effect schema for 2D Bifid cipher configuration.
 */
export const BifidConfigSchema = Schema.Struct({
  grid: Schema.NonEmptyArray(Schema.Array(Schema.Int)),
  period: PositiveInt,
  alphabetSize: Schema.optional(PositiveInt),
});

export type BifidConfigInput = Schema.Schema.Type<typeof BifidConfigSchema>;

/**
 * Effect schema for 3D Trifid cipher configuration.
 */
export const TrifidConfigSchema = Schema.Struct({
  cube: Schema.NonEmptyArray(Schema.Array(Schema.Array(Schema.Int))),
  period: PositiveInt,
  alphabetSize: Schema.optional(PositiveInt),
});

export type TrifidConfigInput = Schema.Schema.Type<typeof TrifidConfigSchema>;

/**
 * Effect schema for Morse Homophonic Fractionation configuration.
 */
export const MorseHomophonicConfigSchema = Schema.Struct({
  dotDigits: Schema.NonEmptyArray(Schema.NonNegativeInt),
  dashDigits: Schema.NonEmptyArray(Schema.NonNegativeInt),
  sepDigits: Schema.NonEmptyArray(Schema.NonNegativeInt),
  alphabetSize: Schema.optional(PositiveInt),
});

export type MorseHomophonicConfigInput = Schema.Schema.Type<typeof MorseHomophonicConfigSchema>;
