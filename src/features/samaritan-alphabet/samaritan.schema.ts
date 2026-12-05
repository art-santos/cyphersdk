/**
 * @file samaritan.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * the Samaritan Alphabet & Script Transliteration subsystem.
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

/**
 * Validates input string or record for conversion into Samaritan script.
 */
export const ConvertToSamaritanInputSchema = Schema.Union(
  Schema.String,
  Schema.Struct({
    text: Schema.String,
  })
);

/**
 * Inferred type for conversion input.
 */
export type ConvertToSamaritanInput = Schema.Schema.Type<typeof ConvertToSamaritanInputSchema>;

/**
 * Validates input for 2D matrix transformation to Samaritan script.
 */
export const SamaritanMatrixInputSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.String)),
});

/**
 * Inferred type for matrix input.
 */
export type SamaritanMatrixInput = Schema.Schema.Type<typeof SamaritanMatrixInputSchema>;
