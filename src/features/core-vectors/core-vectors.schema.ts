/**
 * @file core-vectors.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the core vectors boundary layer. Exports inferred TypeScript types.
 *
 * Rules: Zero business logic.
 */

import { Schema } from "effect";

/**
 * Validates a 0-indexed Cartesian coordinate [row, col].
 */
export const CoordinateSchema = Schema.Tuple(
  Schema.NonNegativeInt,
  Schema.NonNegativeInt
);

/**
 * Inferred type for Coordinate from schema.
 */
export type CoordinateInput = Schema.Schema.Type<typeof CoordinateSchema>;

/**
 * Validates 2D numeric matrix input.
 */
export const GridDataSchema = Schema.Array(Schema.Array(Schema.Number));

/**
 * Inferred type for GridData from schema.
 */
export type GridDataInput = Schema.Schema.Type<typeof GridDataSchema>;

/**
 * Validates 1D numeric array input for CipherWord creation.
 */
export const CipherWordInputSchema = Schema.Array(Schema.Int);

/**
 * Inferred type for CipherWord input.
 */
export type CipherWordInput = Schema.Schema.Type<typeof CipherWordInputSchema>;

/**
 * Validates 2D numeric array or string array for WordGroup.
 */
export const WordGroupInputSchema = Schema.Union(
  Schema.Array(Schema.Array(Schema.Int)),
  Schema.Array(Schema.String)
);

/**
 * Inferred type for WordGroup input.
 */
export type WordGroupInput = Schema.Schema.Type<typeof WordGroupInputSchema>;

/**
 * Validates string or matrix object for Phrase creation.
 */
export const PhraseInputSchema = Schema.Union(
  Schema.String,
  Schema.Struct({
    text: Schema.String,
    matrix: Schema.Array(Schema.Array(Schema.Int)),
  })
);

/**
 * Inferred type for Phrase input.
 */
export type PhraseInput = Schema.Schema.Type<typeof PhraseInputSchema>;

/**
 * Validates Ring Z/22Z ordinal scalar.
 */
export const RingOrdinalSchema = Schema.Int;

/**
 * Inferred type for RingOrdinal from schema.
 */
export type RingOrdinalInput = Schema.Schema.Type<typeof RingOrdinalSchema>;
