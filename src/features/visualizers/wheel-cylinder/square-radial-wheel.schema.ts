/**
 * @file square-radial-wheel.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter).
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
    message: () => "Must be a valid 3-character or 6-character hex color code (e.g., '#082F49' or '#38BDF8')",
  })
);

/** Inferred type for validated hex color string. */
export type HexColor = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates a 0-indexed non-negative 2D Cartesian matrix coordinate `[row, col]`.
 */
export const MatrixCoordinateSchema = Schema.Tuple(
  Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  Schema.Number.pipe(Schema.int(), Schema.nonNegative())
);

/** Inferred type for validated matrix coordinate. */
export type MatrixCoordinate = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Validates a 0-indexed sector index on the 22-cell perimeter rim [0, 21].
 */
export const SectorIndexSchema = Schema.Number.pipe(
  Schema.int(),
  Schema.between(0, 21)
);

/** Inferred type for validated sector index. */
export type SectorIndex = Schema.Schema.Type<typeof SectorIndexSchema>;

/**
 * Validates arbitrary integer stepping offset in Ring Z/22Z.
 */
export const WheelOffsetSchema = Schema.Number.pipe(Schema.int());

/** Inferred type for validated wheel offset. */
export type WheelOffset = Schema.Schema.Type<typeof WheelOffsetSchema>;

/**
 * Validates the topological role assigned to a wheel cell.
 */
export const WheelRoleSchema = Schema.Literal(
  "active-contact",
  "corner",
  "perimeter",
  "interior-hub",
  "spindle-axle"
);

/** Inferred type for validated wheel role. */
export type WheelRole = Schema.Schema.Type<typeof WheelRoleSchema>;

/**
 * Validates 24-bit TrueColor styling specification for a radial wheel cell.
 */
export const SquareRadialWheelCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/** Inferred type for cell color styling. */
export type SquareRadialWheelCellColor = Schema.Schema.Type<
  typeof SquareRadialWheelCellColorSchema
>;

/**
 * Validates full radial wheel color palette.
 */
export const SquareRadialWheelPaletteSchema = Schema.Struct({
  activeContact: SquareRadialWheelCellColorSchema,
  perimeterSector: SquareRadialWheelCellColorSchema,
  cornerSector: SquareRadialWheelCellColorSchema,
  interiorHub: SquareRadialWheelCellColorSchema,
  spindleAxle: SquareRadialWheelCellColorSchema,
});

/** Inferred type for radial wheel palette. */
export type SquareRadialWheelPalette = Schema.Schema.Type<
  typeof SquareRadialWheelPaletteSchema
>;

/**
 * Partial palette schema for user overrides.
 */
export const PartialSquareRadialWheelPaletteSchema = Schema.partialWith(
  SquareRadialWheelPaletteSchema,
  { exact: true }
);

/** Inferred type for partial radial wheel palette. */
export type PartialSquareRadialWheelPalette = Schema.Schema.Type<
  typeof PartialSquareRadialWheelPaletteSchema
>;

/**
 * Validates configuration options for square radial wheel rendering and stepping.
 */
export const SquareRadialWheelOptionsSchema = Schema.Struct({
  offset: Schema.optional(WheelOffsetSchema),
  activeContactSector: Schema.optional(SectorIndexSchema),
  alphabet: Schema.optional(Schema.Array(Schema.String)),
  enableAnsi: Schema.optional(Schema.Boolean),
  cellWidth: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  showCoordinates: Schema.optional(Schema.Boolean),
  showBorder: Schema.optional(Schema.Boolean),
  customPalette: Schema.optional(PartialSquareRadialWheelPaletteSchema),
  hubLabel: Schema.optional(Schema.String),
});

/** Inferred type for configuration options. */
export type SquareRadialWheelOptions = Schema.Schema.Type<
  typeof SquareRadialWheelOptionsSchema
>;
