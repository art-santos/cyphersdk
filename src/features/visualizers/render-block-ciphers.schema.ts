/**
 * @file render-block-ciphers.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for TB-173
 * Playfair Rectangle Corner Swap & Hill Modular Dot-Product Visualizers.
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
 * Validates a rectangular, non-empty 2D array of character symbols representing a Playfair key grid.
 */
export const PlayfairGridSchema = Schema.Array(
  Schema.Array(Schema.String).pipe(Schema.minItems(1))
).pipe(
  Schema.minItems(1),
  Schema.filter(
    (grid) => {
      const firstLen = grid[0]?.length ?? 0;
      return firstLen > 0 && grid.every((row) => row.length === firstLen);
    },
    {
      message: () => "Playfair grid must be rectangular with non-empty, equal-length rows",
    }
  )
);

/**
 * Inferred type for validated Playfair grid.
 */
export type ValidatedPlayfairGrid = Schema.Schema.Type<typeof PlayfairGridSchema>;

/**
 * Validates Playfair geometric substitution rule.
 */
export const PlayfairRuleSchema = Schema.Literal(
  "rectangle",
  "same-row",
  "same-column"
);

/**
 * Inferred type for Playfair rule.
 */
export type ValidatedPlayfairRule = Schema.Schema.Type<typeof PlayfairRuleSchema>;

/**
 * Validates Playfair visual role.
 */
export const PlayfairRoleSchema = Schema.Literal(
  "plaintext-1",
  "plaintext-2",
  "ciphertext-1",
  "ciphertext-2",
  "rectangle-boundary",
  "neutral"
);

/**
 * Inferred type for Playfair role.
 */
export type ValidatedPlayfairRole = Schema.Schema.Type<typeof PlayfairRoleSchema>;

/**
 * Validates Playfair cell styling color specification.
 */
export const PlayfairCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/**
 * Inferred type for Playfair cell color.
 */
export type ValidatedPlayfairCellColor = Schema.Schema.Type<typeof PlayfairCellColorSchema>;

/**
 * Validates Playfair palette.
 */
export const PlayfairVisualizerPaletteSchema = Schema.Struct({
  plaintext1: PlayfairCellColorSchema,
  plaintext2: PlayfairCellColorSchema,
  ciphertext1: PlayfairCellColorSchema,
  ciphertext2: PlayfairCellColorSchema,
  rectangleBox: PlayfairCellColorSchema,
  neutral: PlayfairCellColorSchema,
});

/**
 * Inferred type for Playfair palette.
 */
export type ValidatedPlayfairVisualizerPalette = Schema.Schema.Type<typeof PlayfairVisualizerPaletteSchema>;

/**
 * Partial Playfair palette schema for user overrides.
 */
export const PartialPlayfairPaletteSchema = Schema.partialWith(PlayfairVisualizerPaletteSchema, {
  exact: true,
});

/**
 * Validates Playfair rendering options.
 */
export const RenderPlayfairOptionsSchema = Schema.Struct({
  mode: Schema.optional(Schema.Literal("encrypt", "decrypt")),
  enableAnsi: Schema.optional(Schema.Boolean),
  cellWidth: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  showCoordinates: Schema.optional(Schema.Boolean),
  showLegend: Schema.optional(Schema.Boolean),
  customPalette: Schema.optional(PartialPlayfairPaletteSchema),
});

/**
 * Inferred type for RenderPlayfairOptions.
 */
export type ValidatedRenderPlayfairOptions = Schema.Schema.Type<typeof RenderPlayfairOptionsSchema>;

/**
 * Validates Hill input vector (1D array of numbers).
 */
export const HillVectorSchema = Schema.Array(Schema.Number).pipe(Schema.minItems(1));

/**
 * Inferred type for Hill vector.
 */
export type ValidatedHillVector = Schema.Schema.Type<typeof HillVectorSchema>;

/**
 * Validates Hill key matrix (square n x n array of numbers).
 */
export const HillKeyMatrixSchema = Schema.Array(
  Schema.Array(Schema.Number).pipe(Schema.minItems(1))
).pipe(
  Schema.minItems(1),
  Schema.filter(
    (mat) => {
      const n = mat.length;
      return n > 0 && mat.every((row) => row.length === n);
    },
    {
      message: () => "Hill key matrix must be a non-empty square n x n matrix",
    }
  )
);

/**
 * Inferred type for Hill key matrix.
 */
export type ValidatedHillKeyMatrix = Schema.Schema.Type<typeof HillKeyMatrixSchema>;

/**
 * Validates Hill cell styling color specification.
 */
export const HillCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/**
 * Inferred type for Hill cell color.
 */
export type ValidatedHillCellColor = Schema.Schema.Type<typeof HillCellColorSchema>;

/**
 * Validates Hill palette.
 */
export const HillVisualizerPaletteSchema = Schema.Struct({
  vectorP: HillCellColorSchema,
  matrixK: HillCellColorSchema,
  activeColumn: HillCellColorSchema,
  productTerm: HillCellColorSchema,
  bias: HillCellColorSchema,
  resultC: HillCellColorSchema,
  header: HillCellColorSchema,
});

/**
 * Inferred type for Hill palette.
 */
export type ValidatedHillVisualizerPalette = Schema.Schema.Type<typeof HillVisualizerPaletteSchema>;

/**
 * Partial Hill palette schema for user overrides.
 */
export const PartialHillPaletteSchema = Schema.partialWith(HillVisualizerPaletteSchema, {
  exact: true,
});

/**
 * Validates Hill rendering options.
 */
export const RenderHillOptionsSchema = Schema.Struct({
  modulus: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  bias: Schema.optional(Schema.Array(Schema.Number)),
  alphabet: Schema.optional(Schema.Array(Schema.String)),
  enableAnsi: Schema.optional(Schema.Boolean),
  showFormula: Schema.optional(Schema.Boolean),
  showLegend: Schema.optional(Schema.Boolean),
  activeColumnIndex: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.nonNegative())),
  cellWidth: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  customPalette: Schema.optional(PartialHillPaletteSchema),
});

/**
 * Inferred type for RenderHillOptions.
 */
export type ValidatedRenderHillOptions = Schema.Schema.Type<typeof RenderHillOptionsSchema>;
