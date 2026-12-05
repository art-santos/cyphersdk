/**
 * @file render-word-trajectory.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Arrow-Free
 * Color Trajectory Rendering across matrix coordinates.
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
    message: () => "Must be a valid 3-character or 6-character hex color code (e.g., '#065F46' or '#F0A')",
  })
);

/**
 * Inferred type for validated hex color string.
 */
export type HexColor = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates a 0-indexed non-negative 2D Cartesian matrix coordinate `[row, col]`.
 */
export const CoordinateSchema = Schema.Tuple(
  Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  Schema.Number.pipe(Schema.int(), Schema.nonNegative())
);

/**
 * Inferred type for validated coordinate.
 */
export type Coordinate = Schema.Schema.Type<typeof CoordinateSchema>;

/**
 * Validates the topological role of a trajectory cell.
 */
export const TrajectoryRoleSchema = Schema.Literal(
  "start",
  "body",
  "end",
  "intersection"
);

/**
 * Inferred type for validated trajectory role.
 */
export type TrajectoryRole = Schema.Schema.Type<typeof TrajectoryRoleSchema>;

/**
 * Validates 24-bit TrueColor styling specification and badge symbol for a cell.
 */
export const TrajectoryCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  symbol: Schema.String,
  bold: Schema.optional(Schema.Boolean),
  label: Schema.optional(Schema.String),
});

/**
 * Inferred type for trajectory cell color specification.
 */
export type TrajectoryCellColor = Schema.Schema.Type<typeof TrajectoryCellColorSchema>;

/**
 * Validates the full trajectory color palette (Start, Body, End, Intersection).
 */
export const TrajectoryPaletteSchema = Schema.Struct({
  start: TrajectoryCellColorSchema,
  body: TrajectoryCellColorSchema,
  end: TrajectoryCellColorSchema,
  intersection: TrajectoryCellColorSchema,
});

/**
 * Inferred type for trajectory palette.
 */
export type TrajectoryPalette = Schema.Schema.Type<typeof TrajectoryPaletteSchema>;

/**
 * Validates word trajectory entity.
 */
export const WordTrajectorySchema = Schema.Struct({
  id: Schema.NonEmptyString,
  word: Schema.NonEmptyString,
  path: Schema.Array(CoordinateSchema).pipe(Schema.minItems(1)),
  gematria: Schema.optional(Schema.Number),
  tier: Schema.optional(Schema.Literal(1, 2, 3, 4)),
  direction: Schema.optional(Schema.String),
});

/**
 * Inferred type for word trajectory.
 */
export type WordTrajectory = Schema.Schema.Type<typeof WordTrajectorySchema>;

/**
 * Validates background cell color configuration for non-trajectory positions.
 */
export const BackgroundCellColorConfigSchema = Schema.Struct({
  bg: Schema.optional(HexColorSchema),
  fg: Schema.optional(HexColorSchema),
});

/**
 * Inferred type for background cell color configuration.
 */
export type BackgroundCellColorConfig = Schema.Schema.Type<typeof BackgroundCellColorConfigSchema>;

/**
 * Partial trajectory palette schema for user overrides.
 */
export const PartialTrajectoryPaletteSchema = Schema.partialWith(TrajectoryPaletteSchema, { exact: true });

/**
 * Validates render configuration options for word trajectories.
 */
export const RenderTrajectoryOptionsSchema = Schema.Struct({
  enableAnsi: Schema.optional(Schema.Boolean),
  showSymbols: Schema.optional(Schema.Boolean),
  showCoordinates: Schema.optional(Schema.Boolean),
  showLegend: Schema.optional(Schema.Boolean),
  cellWidth: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  customPalette: Schema.optional(PartialTrajectoryPaletteSchema),
  backgroundCell: Schema.optional(BackgroundCellColorConfigSchema),
  fallbackChar: Schema.optional(Schema.String),
});

/**
 * Inferred type for render trajectory options.
 */
export type RenderTrajectoryOptions = Schema.Schema.Type<typeof RenderTrajectoryOptionsSchema>;
