/**
 * @file hagelin-pin-drum.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * TB-172 Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table Visualizer.
 *
 * Curry-Howard Role: The I/O Propositions
 * Rules: Zero business logic. Pure Effect schema declarations and inferred types.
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
      "Must be a valid 3-character or 6-character hex color code (e.g., '#064E3B' or '#10B981')",
  })
);

/** Inferred type for validated hex color string. */
export type HexColor = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates 24-bit TrueColor styling specification for visual table elements.
 */
export const HagelinCellColorSchema = Schema.Struct({
  bg: Schema.optional(HexColorSchema),
  fg: Schema.optional(HexColorSchema),
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/** Inferred type for cell color styling. */
export type HagelinCellColor = Schema.Schema.Type<typeof HagelinCellColorSchema>;

/**
 * Validates the comprehensive Hagelin TrueColor palette.
 */
export const HagelinPinDrumPaletteSchema = Schema.Struct({
  engagedLug: HagelinCellColorSchema,
  unengagedLug: HagelinCellColorSchema,
  emptySlot: HagelinCellColorSchema,
  activePin: HagelinCellColorSchema,
  inactivePin: HagelinCellColorSchema,
  actuatedBar: HagelinCellColorSchema,
  inactiveBar: HagelinCellColorSchema,
  header: HagelinCellColorSchema,
});

/** Inferred type for Hagelin palette. */
export type HagelinPinDrumPalette = Schema.Schema.Type<
  typeof HagelinPinDrumPaletteSchema
>;

/**
 * Partial palette schema for user styling overrides.
 */
export const PartialHagelinPinDrumPaletteSchema = Schema.partialWith(
  HagelinPinDrumPaletteSchema,
  { exact: true }
);

/** Inferred type for partial palette. */
export type PartialHagelinPinDrumPalette = Schema.Schema.Type<
  typeof PartialHagelinPinDrumPaletteSchema
>;

/**
 * Validates specification for an individual pin-wheel.
 */
export const PinWheelDefinitionSchema = Schema.Struct({
  size: Schema.Number.pipe(Schema.int(), Schema.positive()),
  activePins: Schema.Array(Schema.Boolean),
  initialPosition: Schema.optional(Schema.Number.pipe(Schema.int())),
});

/** Inferred type for pin-wheel definition. */
export type PinWheelDefinition = Schema.Schema.Type<
  typeof PinWheelDefinitionSchema
>;

/**
 * Validates specification for a movable lug bar on the cylindrical drum.
 */
export const DrumBarDefinitionSchema = Schema.Struct({
  lugs: Schema.Array(Schema.Number.pipe(Schema.int(), Schema.nonNegative())),
});

/** Inferred type for drum bar definition. */
export type DrumBarDefinition = Schema.Schema.Type<
  typeof DrumBarDefinitionSchema
>;

/**
 * Validates configuration options for Hagelin pin-drum simulation and visualizer rendering.
 */
export const HagelinPinDrumOptionsSchema = Schema.Struct({
  wheels: Schema.optional(Schema.Array(PinWheelDefinitionSchema)),
  bars: Schema.optional(Schema.Array(DrumBarDefinitionSchema)),
  initialPositions: Schema.optional(
    Schema.Array(Schema.Number.pipe(Schema.int()))
  ),
  alphabet: Schema.optional(Schema.Array(Schema.String)),
  alphabetSize: Schema.optional(
    Schema.Number.pipe(Schema.int(), Schema.positive())
  ),
  enableAnsi: Schema.optional(Schema.Boolean),
  maxVisibleBars: Schema.optional(
    Schema.Number.pipe(Schema.int(), Schema.positive())
  ),
  showPinBank: Schema.optional(Schema.Boolean),
  showLugTable: Schema.optional(Schema.Boolean),
  showStepSummary: Schema.optional(Schema.Boolean),
  showBorders: Schema.optional(Schema.Boolean),
  customPalette: Schema.optional(PartialHagelinPinDrumPaletteSchema),
  cipherMode: Schema.optional(Schema.Literal("beaufort", "vigenere")),
});

/** Inferred type for configuration options. */
export type HagelinPinDrumOptions = Schema.Schema.Type<
  typeof HagelinPinDrumOptionsSchema
>;
