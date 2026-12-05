/**
 * @file render-work-isolation.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * Luminance-Driven Work Isolation (100% Active Spotlight vs 30% Dimmed Slate).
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
    message: () => "Must be a valid 3-character or 6-character hex color code (e.g., '#090D16' or '#334155')",
  })
);

/**
 * Inferred type for validated hex color string.
 */
export type HexColor = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates a 0-indexed non-negative 2D Cartesian matrix coordinate `[row, col]`.
 */
export const MatrixCoordinateSchema = Schema.Tuple(
  Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  Schema.Number.pipe(Schema.int(), Schema.nonNegative())
);

/**
 * Inferred type for validated matrix coordinate.
 */
export type MatrixCoordinate = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Validates the topological role assigned under work isolation.
 */
export const WorkIsolationRoleSchema = Schema.Literal(
  "spotlight",
  "dimmed",
  "keystone",
  "sanctuary"
);

/**
 * Inferred type for validated work isolation role.
 */
export type WorkIsolationRole = Schema.Schema.Type<typeof WorkIsolationRoleSchema>;

/**
 * Validates 24-bit TrueColor styling specification for a cell.
 */
export const WorkIsolationCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/**
 * Inferred type for cell color styling.
 */
export type WorkIsolationCellColor = Schema.Schema.Type<typeof WorkIsolationCellColorSchema>;

/**
 * Validates full work isolation color palette.
 */
export const WorkIsolationPaletteSchema = Schema.Struct({
  spotlight: WorkIsolationCellColorSchema,
  dimmed: WorkIsolationCellColorSchema,
  keystone: WorkIsolationCellColorSchema,
  sanctuary: WorkIsolationCellColorSchema,
});

/**
 * Inferred type for work isolation palette.
 */
export type WorkIsolationPalette = Schema.Schema.Type<typeof WorkIsolationPaletteSchema>;

/**
 * Validates a rectangular bounding box window.
 */
export const MatrixBoundingBoxSchema = Schema.Struct({
  minRow: Schema.Number.pipe(Schema.int()),
  maxRow: Schema.Number.pipe(Schema.int()),
  minCol: Schema.Number.pipe(Schema.int()),
  maxCol: Schema.Number.pipe(Schema.int()),
});

/**
 * Inferred type for matrix bounding box.
 */
export type MatrixBoundingBox = Schema.Schema.Type<typeof MatrixBoundingBoxSchema>;

/**
 * Partial palette schema for user overrides.
 */
export const PartialWorkIsolationPaletteSchema = Schema.partialWith(WorkIsolationPaletteSchema, { exact: true });

/**
 * Inferred type for partial work isolation palette.
 */
export type PartialWorkIsolationPalette = Schema.Schema.Type<typeof PartialWorkIsolationPaletteSchema>;

/**
 * Validates render configuration options for work isolation.
 */
export const RenderWorkIsolationOptionsSchema = Schema.Struct({
  enableAnsi: Schema.optional(Schema.Boolean),
  cellWidth: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  showCoordinates: Schema.optional(Schema.Boolean),
  showLegend: Schema.optional(Schema.Boolean),
  showStatusBadge: Schema.optional(Schema.Boolean),
  customPalette: Schema.optional(PartialWorkIsolationPaletteSchema),
  dimmedFactor: Schema.optional(Schema.Number.pipe(Schema.between(0, 1))),
  spotlightFactor: Schema.optional(Schema.Number.pipe(Schema.between(0, 1))),
  highlightKeystone: Schema.optional(Schema.Boolean),
  keystoneCoordinate: Schema.optional(MatrixCoordinateSchema),
  highlightSanctuary: Schema.optional(Schema.Boolean),
  sanctuaryCoordinates: Schema.optional(Schema.Array(MatrixCoordinateSchema)),
  activeCoordinates: Schema.optional(Schema.Array(MatrixCoordinateSchema)),
  activeWindow: Schema.optional(MatrixBoundingBoxSchema),
  activeMask: Schema.optional(Schema.Array(Schema.Array(Schema.Boolean))),
  fallbackChar: Schema.optional(Schema.String),
  wrapToroidal: Schema.optional(Schema.Boolean),
});

/**
 * Inferred type for render work isolation options.
 */
export type RenderWorkIsolationOptions = Schema.Schema.Type<typeof RenderWorkIsolationOptionsSchema>;
