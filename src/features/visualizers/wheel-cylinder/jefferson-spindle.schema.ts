/**
 * @file jefferson-spindle.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * TB-171 Jefferson Spindle Multi-Disk Cylinder Visualizer with Cyan/Magenta Bands.
 *
 * Curry-Howard Role: The I/O Propositions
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
    message: () =>
      "Must be a valid 3-character or 6-character hex color code (e.g., '#082F49' or '#38BDF8')",
  })
);

/** Inferred type for validated hex color string. */
export type HexColor = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates the functional role assigned to a cylinder row band.
 */
export const JeffersonBandRoleSchema = Schema.Literal(
  "plain-cyan",
  "cipher-magenta",
  "ambient-slate",
  "axle-core"
);

/** Inferred type for validated band role. */
export type JeffersonBandRole = Schema.Schema.Type<
  typeof JeffersonBandRoleSchema
>;

/**
 * Validates 24-bit TrueColor styling specification for a spindle disk cell.
 */
export const JeffersonDiskCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/** Inferred type for cell color styling. */
export type JeffersonDiskCellColor = Schema.Schema.Type<
  typeof JeffersonDiskCellColorSchema
>;

/**
 * Validates full Jefferson Spindle color palette.
 */
export const JeffersonSpindlePaletteSchema = Schema.Struct({
  guidePlain: JeffersonDiskCellColorSchema,
  cipherOffset: JeffersonDiskCellColorSchema,
  ambientRow: JeffersonDiskCellColorSchema,
  spindleAxle: JeffersonDiskCellColorSchema,
  collarBearing: JeffersonDiskCellColorSchema,
});

/** Inferred type for Jefferson Spindle palette. */
export type JeffersonSpindlePalette = Schema.Schema.Type<
  typeof JeffersonSpindlePaletteSchema
>;

/**
 * Partial palette schema for user overrides.
 */
export const PartialJeffersonSpindlePaletteSchema = Schema.partialWith(
  JeffersonSpindlePaletteSchema,
  { exact: true }
);

/** Inferred type for partial Jefferson Spindle palette. */
export type PartialJeffersonSpindlePalette = Schema.Schema.Type<
  typeof PartialJeffersonSpindlePaletteSchema
>;

/**
 * Validates configuration options for Jefferson Spindle cylinder rendering and rotation.
 */
export const JeffersonSpindleOptionsSchema = Schema.Struct({
  disks: Schema.optional(Schema.Array(Schema.Array(Schema.String))),
  diskOrder: Schema.optional(
    Schema.Array(Schema.Number.pipe(Schema.int(), Schema.nonNegative()))
  ),
  alphabet: Schema.optional(Schema.Array(Schema.String)),
  rotations: Schema.optional(Schema.Array(Schema.Number.pipe(Schema.int()))),
  plaintext: Schema.optional(Schema.String),
  offset: Schema.optional(Schema.Number.pipe(Schema.int())),
  guideRow: Schema.optional(
    Schema.Number.pipe(Schema.int(), Schema.nonNegative())
  ),
  visibleRows: Schema.optional(
    Schema.Number.pipe(Schema.int(), Schema.positive())
  ),
  enableAnsi: Schema.optional(Schema.Boolean),
  cellWidth: Schema.optional(
    Schema.Number.pipe(Schema.int(), Schema.positive())
  ),
  showAxle: Schema.optional(Schema.Boolean),
  showDiskIndices: Schema.optional(Schema.Boolean),
  showRowLabels: Schema.optional(Schema.Boolean),
  showBorders: Schema.optional(Schema.Boolean),
  customPalette: Schema.optional(PartialJeffersonSpindlePaletteSchema),
});

/** Inferred type for configuration options. */
export type JeffersonSpindleOptions = Schema.Schema.Type<
  typeof JeffersonSpindleOptionsSchema
>;
