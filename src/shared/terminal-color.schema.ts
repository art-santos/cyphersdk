/**
 * @file terminal-color.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for terminal color inputs,
 * ANSI truecolor representations, and formatting options.
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

/**
 * Validates an 8-bit color channel scalar integer in [0, 255].
 */
export const RgbChannelSchema = Schema.Int.pipe(
  Schema.between(0, 255)
);

export type RgbChannelInput = Schema.Schema.Type<typeof RgbChannelSchema>;

/**
 * Validates hex color strings (3 or 6 hex digits, optional leading #).
 */
export const HexColorSchema = Schema.String.pipe(
  Schema.pattern(/^(?:#)?[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?$/)
);

export type HexColorInput = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates RGB tuple [r, g, b].
 */
export const RgbTupleSchema = Schema.Tuple(
  RgbChannelSchema,
  RgbChannelSchema,
  RgbChannelSchema
);

export type RgbTupleInput = Schema.Schema.Type<typeof RgbTupleSchema>;

/**
 * Validates discrete { r, g, b } record.
 */
export const RgbRecordSchema = Schema.Struct({
  r: RgbChannelSchema,
  g: RgbChannelSchema,
  b: RgbChannelSchema,
});

export type RgbRecordInput = Schema.Schema.Type<typeof RgbRecordSchema>;

/**
 * Validates polymorphic RGB input (hex string, tuple, or record).
 */
export const RgbInputSchema = Schema.Union(
  HexColorSchema,
  RgbTupleSchema,
  RgbRecordSchema
);

export type RgbInputType = Schema.Schema.Type<typeof RgbInputSchema>;

/**
 * Validates ANSI right-padding parameters.
 */
export const PadRightAnsiOptionsSchema = Schema.Struct({
  targetWidth: Schema.NonNegativeInt,
  padChar: Schema.optional(Schema.String),
});

export type PadRightAnsiOptionsInput = Schema.Schema.Type<typeof PadRightAnsiOptionsSchema>;
