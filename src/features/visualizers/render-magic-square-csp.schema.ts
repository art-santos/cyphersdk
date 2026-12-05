/**
 * @file render-magic-square-csp.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for TB-174
 * Magic Square Step Fill & CSP Backtracking State Visualizer.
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
    message: () => "Must be a valid 3-character or 6-character hex color code (e.g., '#065F46' or '#FDE68A')",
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
 * Validates visual and operational cell role in CSP solving.
 */
export const CspCellRoleSchema = Schema.Literal(
  "fixed-seal",
  "assigned",
  "active-step",
  "backtracked",
  "unassigned"
);

/**
 * Inferred type for validated CSP cell role.
 */
export type ValidatedCspCellRole = Schema.Schema.Type<typeof CspCellRoleSchema>;

/**
 * Validates operational action taken in CSP search step.
 */
export const CspStepActionSchema = Schema.Literal(
  "seal",
  "assign",
  "forward-check",
  "unit-propagate",
  "backtrack",
  "conflict",
  "solved"
);

/**
 * Inferred type for validated CSP step action.
 */
export type ValidatedCspStepAction = Schema.Schema.Type<typeof CspStepActionSchema>;

/**
 * Validates 24-bit TrueColor cell styling specification.
 */
export const CspCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/**
 * Inferred type for validated cell color.
 */
export type ValidatedCspCellColor = Schema.Schema.Type<typeof CspCellColorSchema>;

/**
 * Validates comprehensive CSP visualizer palette.
 */
export const MagicSquareCspPaletteSchema = Schema.Struct({
  fixedSeal: CspCellColorSchema,
  assigned: CspCellColorSchema,
  activeStep: CspCellColorSchema,
  backtracked: CspCellColorSchema,
  unassigned: CspCellColorSchema,
  satisfiedLine: CspCellColorSchema,
  pendingLine: CspCellColorSchema,
  violatedLine: CspCellColorSchema,
  header: CspCellColorSchema,
});

/**
 * Inferred type for validated palette.
 */
export type ValidatedMagicSquareCspPalette = Schema.Schema.Type<typeof MagicSquareCspPaletteSchema>;

/**
 * Validates fixed cell specification.
 */
export const CspFixedCellSchema = Schema.Struct({
  coord: MatrixCoordinateSchema,
  value: Schema.Number.pipe(Schema.int()),
  label: Schema.optional(Schema.String),
});

/**
 * Inferred type for validated fixed cell.
 */
export type ValidatedCspFixedCell = Schema.Schema.Type<typeof CspFixedCellSchema>;

/**
 * Validates chronological step record in magic square CSP solving.
 */
export const MagicSquareCspStepSchema = Schema.Struct({
  stepNumber: Schema.Number.pipe(Schema.int(), Schema.positive()),
  action: CspStepActionSchema,
  coordinate: MatrixCoordinateSchema,
  value: Schema.NullOr(Schema.Number.pipe(Schema.int())),
  domainRemaining: Schema.optional(Schema.Array(Schema.Number.pipe(Schema.int()))),
  notes: Schema.optional(Schema.String),
});

/**
 * Inferred type for validated CSP step.
 */
export type ValidatedMagicSquareCspStep = Schema.Schema.Type<typeof MagicSquareCspStepSchema>;

/**
 * Partial CSP palette schema for custom user overrides.
 */
export const PartialMagicSquareCspPaletteSchema = Schema.partialWith(MagicSquareCspPaletteSchema, {
  exact: true,
});

/**
 * Validates visualizer configuration options.
 */
export const RenderMagicSquareCspOptionsSchema = Schema.Struct({
  enableAnsi: Schema.optional(Schema.Boolean),
  cellWidth: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  showConstraints: Schema.optional(Schema.Boolean),
  showDomain: Schema.optional(Schema.Boolean),
  showLegend: Schema.optional(Schema.Boolean),
  showMod22: Schema.optional(Schema.Boolean),
  customPalette: Schema.optional(PartialMagicSquareCspPaletteSchema),
});

/**
 * Inferred type for validated render options.
 */
export type ValidatedRenderMagicSquareCspOptions = Schema.Schema.Type<
  typeof RenderMagicSquareCspOptionsSchema
>;

/**
 * Validates entire immutable magic square CSP state object.
 */
export const MagicSquareCspStateSchema = Schema.Struct({
  order: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(3)),
  targetSum: Schema.Number.pipe(Schema.int(), Schema.positive()),
  grid: Schema.Array(Schema.Array(Schema.NullOr(Schema.Number.pipe(Schema.int())))),
  cellRoles: Schema.Array(Schema.Array(CspCellRoleSchema)),
  fixedCells: Schema.Array(CspFixedCellSchema),
  currentStepNumber: Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  totalSteps: Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  backtrackCount: Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  activeCoordinate: Schema.optional(MatrixCoordinateSchema),
  lastAction: Schema.optional(CspStepActionSchema),
  candidateDomains: Schema.optional(
    Schema.Array(Schema.Array(Schema.Array(Schema.Number.pipe(Schema.int()))))
  ),
});

/**
 * Inferred type for validated CSP state.
 */
export type ValidatedMagicSquareCspState = Schema.Schema.Type<typeof MagicSquareCspStateSchema>;
