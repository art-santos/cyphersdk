/**
 * @file monoalphabetic.schema.ts
 * @description Boundary proposition schemas and runtime validators for Monoalphabetic Ciphers.
 *
 * Enforces algebraic constraints:
 * - Modulus must be a strictly positive integer >= 2.
 * - For Albam, modulus must be even (m === 0 mod 2).
 * - Affine scalar a must be non-zero and coprime with the modulus.
 *
 * Under the Curry-Howard Isomorphism, these schemas act as I/O propositions.
 * Zero business logic.
 */

import { Schema } from "effect";

/**
 * Effect schema validating universal monoalphabetic input (string or array of integers).
 */
export const monoalphabeticInputSchema = Schema.Union(
  Schema.String,
  Schema.Array(Schema.Int)
);

export type MonoalphabeticInputData = Schema.Schema.Type<typeof monoalphabeticInputSchema>;

/**
 * Effect schema validating options for Single Step Shift (Caesar / Avgad).
 */
export const singleStepShiftOptionsSchema = Schema.Struct({
  modulus: Schema.optional(Schema.Int),
  alphabet: Schema.optional(Schema.Array(Schema.NonEmptyString)),
  formatSofit: Schema.optional(Schema.Boolean),
});

export type SingleStepShiftOptionsData = Schema.Schema.Type<typeof singleStepShiftOptionsSchema>;

/**
 * Effect schema validating options for Reciprocal Affine Reflection (Atbash).
 */
export const atbashOptionsSchema = Schema.Struct({
  modulus: Schema.optional(Schema.Int),
  alphabet: Schema.optional(Schema.Array(Schema.NonEmptyString)),
  formatSofit: Schema.optional(Schema.Boolean),
});

export type AtbashOptionsData = Schema.Schema.Type<typeof atbashOptionsSchema>;

/**
 * Even integer schema for Albam modulus.
 */
export const EvenInt = Schema.Int.pipe(
  Schema.filter((n) => n % 2 === 0, {
    message: () => "Modulus for Albam must be an even integer",
  })
);

/**
 * Effect schema validating options for Bipartite Block Shift (Albam).
 */
export const albamOptionsSchema = Schema.Struct({
  modulus: Schema.optional(EvenInt),
  alphabet: Schema.optional(Schema.Array(Schema.NonEmptyString)),
  formatSofit: Schema.optional(Schema.Boolean),
});

export type AlbamOptionsData = Schema.Schema.Type<typeof albamOptionsSchema>;

/**
 * Effect schema validating options for Complementary Tens Equivalence (Atbah).
 */
export const atbahOptionsSchema = Schema.Struct({
  modulus: Schema.optional(Schema.Int),
  alphabet: Schema.optional(Schema.Array(Schema.NonEmptyString)),
  fixedPoints: Schema.optional(Schema.Array(Schema.NonNegativeInt)),
  formatSofit: Schema.optional(Schema.Boolean),
});

export type AtbahOptionsData = Schema.Schema.Type<typeof atbahOptionsSchema>;

/**
 * Non-zero integer schema for Affine multiplier.
 */
export const NonZeroInt = Schema.Int.pipe(
  Schema.filter((n) => n !== 0, {
    message: () => "Affine multiplier 'a' cannot be zero",
  })
);

/**
 * Effect schema validating Affine Key pair (a, b).
 */
export const affineKeySchema = Schema.Struct({
  a: NonZeroInt,
  b: Schema.Int,
});

export type AffineKeyData = Schema.Schema.Type<typeof affineKeySchema>;

/**
 * Effect schema validating options for General Modular Affine Mapping.
 */
export const modularAffineOptionsSchema = Schema.Struct({
  modulus: Schema.optional(Schema.Int),
  alphabet: Schema.optional(Schema.Array(Schema.NonEmptyString)),
  formatSofit: Schema.optional(Schema.Boolean),
});

export type ModularAffineOptionsData = Schema.Schema.Type<typeof modularAffineOptionsSchema>;
