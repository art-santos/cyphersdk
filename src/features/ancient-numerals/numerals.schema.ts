/**
 * @file numerals.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for ancient numerals.
 * Exports inferred TypeScript types.
 *
 * Rules: Zero business logic.
 */

import { Schema } from "effect";

/**
 * Validates options for Hebrew numeral conversion.
 */
export const HebrewOptionsSchema = Schema.Struct({
  punctuation: Schema.optional(Schema.Boolean),
  useFinalLettersForHundreds: Schema.optional(Schema.Boolean),
  special1516: Schema.optional(Schema.Boolean),
});

/**
 * Inferred type for Hebrew options.
 */
export type HebrewOptionsInput = Schema.Schema.Type<typeof HebrewOptionsSchema>;

/**
 * Validates options for Greek numeral conversion.
 */
export const GreekOptionsSchema = Schema.Struct({
  punctuation: Schema.optional(Schema.Boolean),
});

/**
 * Inferred type for Greek options.
 */
export type GreekOptionsInput = Schema.Schema.Type<typeof GreekOptionsSchema>;

/**
 * Validates input for Hebrew gematria decoding.
 */
export const FromHebrewInputSchema = Schema.Union(
  Schema.String,
  Schema.Struct({ text: Schema.String })
);

/**
 * Inferred type for Hebrew decoding input.
 */
export type FromHebrewInput = Schema.Schema.Type<typeof FromHebrewInputSchema>;

/**
 * Validates input for Greek isopsephy decoding.
 */
export const FromGreekInputSchema = Schema.Union(
  Schema.String,
  Schema.Struct({ text: Schema.String })
);

/**
 * Inferred type for Greek decoding input.
 */
export type FromGreekInput = Schema.Schema.Type<typeof FromGreekInputSchema>;

/**
 * Validates input for Hebrew encoding.
 */
export const ToHebrewInputSchema = Schema.Union(
  Schema.Int,
  Schema.Struct({
    num: Schema.Int,
    options: Schema.optional(HebrewOptionsSchema),
  })
);

/**
 * Inferred type for Hebrew encoding input.
 */
export type ToHebrewInput = Schema.Schema.Type<typeof ToHebrewInputSchema>;

/**
 * Validates input for Greek encoding.
 */
export const ToGreekInputSchema = Schema.Union(
  Schema.Int,
  Schema.Struct({
    num: Schema.Int,
    options: Schema.optional(GreekOptionsSchema),
  })
);

/**
 * Inferred type for Greek encoding input.
 */
export type ToGreekInput = Schema.Schema.Type<typeof ToGreekInputSchema>;
