/**
 * @file theme.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for 24-bit TrueColor parsing,
 * ANSI text styling, padding configurations, and theme palette specifications.
 *
 * Rules: Zero business logic. Pure schema declarations and inferred types.
 */

import { Schema } from "effect";

/**
 * Regular expression validating 3-digit and 6-digit hexadecimal color codes with optional leading hash.
 */
export const HEX_COLOR_PATTERN = /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/**
 * Validates a 3-character or 6-character hexadecimal color string.
 */
export const HexColorSchema = Schema.String.pipe(
  Schema.pattern(HEX_COLOR_PATTERN, {
    message: () => "Must be a valid 3-character or 6-character hex color code (e.g., '#FF8000' or '#F0A')",
  })
);

/**
 * Inferred type for validated hex color string.
 */
export type HexColor = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates an integer RGB channel scalar within [0, 255].
 */
export const RgbChannelSchema = Schema.Number.pipe(
  Schema.int(),
  Schema.between(0, 255)
);

/**
 * Inferred type for validated RGB channel scalar.
 */
export type RgbChannel = Schema.Schema.Type<typeof RgbChannelSchema>;

/**
 * Validates a 3-element numeric RGB tuple `[r, g, b]`.
 */
export const RgbColorTupleSchema = Schema.Tuple(
  RgbChannelSchema,
  RgbChannelSchema,
  RgbChannelSchema
);

/**
 * Inferred type for validated RGB tuple.
 */
export type RgbColorTuple = Schema.Schema.Type<typeof RgbColorTupleSchema>;

/**
 * Validates a discrete RGB color record `{ r, g, b }`.
 */
export const RgbColorRecordSchema = Schema.Struct({
  r: RgbChannelSchema,
  g: RgbChannelSchema,
  b: RgbChannelSchema,
});

/**
 * Inferred type for validated RGB record.
 */
export type RgbColorRecord = Schema.Schema.Type<typeof RgbColorRecordSchema>;

/**
 * Validates polymorphic RGB color input representation.
 */
export const RgbInputSchema = Schema.Union(
  HexColorSchema,
  RgbColorTupleSchema,
  RgbColorRecordSchema
);

/**
 * Inferred type for polymorphic RGB input.
 */
export type RgbInput = Schema.Schema.Type<typeof RgbInputSchema>;

/**
 * Validates ANSI text styling options.
 */
export const AnsiStyleOptionsSchema = Schema.Struct({
  color: Schema.optional(Schema.Union(HexColorSchema, RgbColorRecordSchema)),
  background: Schema.optional(Schema.Union(HexColorSchema, RgbColorRecordSchema)),
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  italic: Schema.optional(Schema.Boolean),
  underline: Schema.optional(Schema.Boolean),
  inverse: Schema.optional(Schema.Boolean),
});

/**
 * Inferred type for ANSI styling options.
 */
export type AnsiStyleOptions = Schema.Schema.Type<typeof AnsiStyleOptionsSchema>;

/**
 * Validates padding alignment specification.
 */
export const PaddingAlignmentSchema = Schema.Literal("left", "right", "center");

/**
 * Inferred type for padding alignment.
 */
export type PaddingAlignment = Schema.Schema.Type<typeof PaddingAlignmentSchema>;

/**
 * Validates ANSI string padding and alignment configuration.
 */
export const AnsiPaddingOptionsSchema = Schema.Struct({
  width: Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  align: Schema.optional(PaddingAlignmentSchema),
  padChar: Schema.optional(Schema.String),
  truncate: Schema.optional(Schema.Boolean),
});

/**
 * Inferred type for ANSI padding options.
 */
export type AnsiPaddingOptions = Schema.Schema.Type<typeof AnsiPaddingOptionsSchema>;

/**
 * Validates a complete theme color palette specification.
 */
export const ThemePaletteSchema = Schema.Struct({
  name: Schema.String,
  colors: Schema.Record({ key: Schema.String, value: HexColorSchema }),
  ringAlphabetColors: Schema.Array(HexColorSchema),
});

/**
 * Inferred type for theme color palette.
 */
export type ThemePalette = Schema.Schema.Type<typeof ThemePaletteSchema>;

