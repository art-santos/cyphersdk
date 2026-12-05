/**
 * @file render-seal-projections.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for TB-175
 * 3D Cube Slices & 4D Tesseract Temple Partition Visualizers.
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
    message: () => "Must be a valid 3-character or 6-character hex color code (e.g., '#1E3A8A' or '#FDE68A')",
  })
);

/**
 * Inferred type for validated hex color string.
 */
export type HexColor = Schema.Schema.Type<typeof HexColorSchema>;

/**
 * Validates a 0-indexed non-negative 3D Cartesian tensor coordinate `[z, y, x]`.
 */
export const CubeCoordinateSchema = Schema.Tuple(
  Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  Schema.Number.pipe(Schema.int(), Schema.nonNegative())
);

/**
 * Inferred type for validated 3D cube coordinate.
 */
export type ValidatedCubeCoordinate = Schema.Schema.Type<typeof CubeCoordinateSchema>;

/**
 * Validates a 0-indexed non-negative 2D Cartesian matrix coordinate `[row, col]`.
 */
export const MatrixCoordinateSchema = Schema.Tuple(
  Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  Schema.Number.pipe(Schema.int(), Schema.nonNegative())
);

/**
 * Inferred type for validated 2D matrix coordinate.
 */
export type ValidatedMatrixCoordinate = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Validates a 4D vector representation `{ x, y, z, w }`.
 */
export const Vector4DSchema = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  z: Schema.Number,
  w: Schema.Number,
});

/**
 * Inferred type for validated 4D vector.
 */
export type ValidatedVector4D = Schema.Schema.Type<typeof Vector4DSchema>;

/**
 * Validates visual and operational cell role.
 */
export const SealCellRoleSchema = Schema.Literal(
  "centroid",
  "space-diagonal",
  "inner-sanctuary",
  "outer-wall",
  "keystone",
  "neutral"
);

/**
 * Inferred type for validated cell role.
 */
export type ValidatedSealCellRole = Schema.Schema.Type<typeof SealCellRoleSchema>;

/**
 * Validates 24-bit TrueColor styling specification.
 */
export const SealCellColorSchema = Schema.Struct({
  bg: HexColorSchema,
  fg: HexColorSchema,
  bold: Schema.optional(Schema.Boolean),
  dim: Schema.optional(Schema.Boolean),
  symbol: Schema.optional(Schema.String),
});

/**
 * Inferred type for validated cell color.
 */
export type ValidatedSealCellColor = Schema.Schema.Type<typeof SealCellColorSchema>;

/**
 * Validates comprehensive dual-seal visualizer palette.
 */
export const SealVisualizerPaletteSchema = Schema.Struct({
  innerSanctuary: SealCellColorSchema,
  outerWall: SealCellColorSchema,
  keystoneTav: SealCellColorSchema,
  cubeCentroid: SealCellColorSchema,
  spaceDiagonal: SealCellColorSchema,
  neutral: SealCellColorSchema,
  satisfied: SealCellColorSchema,
  violated: SealCellColorSchema,
});

/**
 * Inferred type for validated palette.
 */
export type ValidatedSealVisualizerPalette = Schema.Schema.Type<typeof SealVisualizerPaletteSchema>;

/**
 * Partial seal palette schema for custom user overrides.
 */
export const PartialSealVisualizerPaletteSchema = Schema.partialWith(SealVisualizerPaletteSchema, {
  exact: true,
});

/**
 * Validates temple partition mode.
 */
export const TemplePartitionModeSchema = Schema.Literal(
  "canonical",
  "paschal-lamb",
  "colophon-seal"
);

/**
 * Validates visualizer configuration options.
 */
export const RenderSealProjectionsOptionsSchema = Schema.Struct({
  enableAnsi: Schema.optional(Schema.Boolean),
  includeDiagonals: Schema.optional(Schema.Boolean),
  cellWidth: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
  showMod22: Schema.optional(Schema.Boolean),
  mode: Schema.optional(TemplePartitionModeSchema),
  customPalette: Schema.optional(PartialSealVisualizerPaletteSchema),
  cube: Schema.optional(Schema.Array(Schema.Array(Schema.Array(Schema.String)))),
  numericCube: Schema.optional(Schema.Array(Schema.Array(Schema.Array(Schema.Number)))),
  matrix: Schema.optional(Schema.Array(Schema.Array(Schema.String))),
  numGrid: Schema.optional(Schema.Array(Schema.Array(Schema.Number))),
});

/**
 * Inferred type for validated render options.
 */
export type ValidatedRenderSealProjectionsOptions = Schema.Schema.Type<
  typeof RenderSealProjectionsOptionsSchema
>;

/**
 * Validates individual 3D cube cell render info.
 */
export const CubeCellRenderInfoSchema = Schema.Struct({
  coordinate: CubeCoordinateSchema,
  char: Schema.String,
  value: Schema.Number,
  valueMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  role: SealCellRoleSchema,
  isCentroid: Schema.Boolean,
  isDiagonal: Schema.Boolean,
  color: SealCellColorSchema,
});

/**
 * Validates space diagonal info.
 */
export const CubeSpaceDiagonalInfoSchema = Schema.Struct({
  name: Schema.String,
  coordinates: Schema.Array(CubeCoordinateSchema),
  chars: Schema.Array(Schema.String),
  values: Schema.Array(Schema.Number),
  sum: Schema.Number,
  sumMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  formula: Schema.String,
});

/**
 * Validates 3D cube layer sums.
 */
export const CubeLayerSumsSchema = Schema.Struct({
  layer0: Schema.Number,
  layer1: Schema.Number,
  layer2: Schema.Number,
  grandTotal: Schema.Number,
  layers: Schema.Tuple(Schema.Number, Schema.Number, Schema.Number),
  total: Schema.Number,
  layer0Mod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  layer1Mod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  layer2Mod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  grandTotalMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
});

/**
 * Validates individual layer render info.
 */
export const CubeLayerRenderInfoSchema = Schema.Struct({
  layerIndex: Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  title: Schema.String,
  cells: Schema.Array(CubeCellRenderInfoSchema),
  layerSum: Schema.Number,
  layerSumMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  asciiGrid: Schema.String,
});

/**
 * Validates CubeSlicesOutput data structure.
 */
export const CubeSlicesOutputSchema = Schema.Struct({
  raw: Schema.String,
  plainText: Schema.String,
  layers: Schema.Array(CubeLayerRenderInfoSchema),
  layerSums: CubeLayerSumsSchema,
  centroid: CubeCellRenderInfoSchema,
  spaceDiagonals: Schema.Array(CubeSpaceDiagonalInfoSchema),
  options: RenderSealProjectionsOptionsSchema,
});

/**
 * Validates temple partition zone.
 */
export const TemplePartitionZoneSchema = Schema.Struct({
  zone: Schema.Literal("innerSanctuary", "outerWall"),
  title: Schema.String,
  coordinates: Schema.Array(MatrixCoordinateSchema),
  indices: Schema.Array(Schema.Number.pipe(Schema.int(), Schema.nonNegative())),
  chars: Schema.Array(Schema.String),
  rawSum: Schema.Number,
  keterTransfer: Schema.Number,
  consecratedSum: Schema.Number,
  sumMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  centroid: Vector4DSchema,
});

/**
 * Validates tesseract cubic hyper-facet.
 */
export const TesseractHyperFacetSchema = Schema.Struct({
  axis: Schema.Literal("X", "Y", "Z", "W"),
  sign: Schema.Number,
  label: Schema.String,
  vertexIndices: Schema.Array(Schema.Number.pipe(Schema.int(), Schema.nonNegative())),
});

/**
 * Validates temple cell render info.
 */
export const TempleCellRenderInfoSchema = Schema.Struct({
  coordinate: MatrixCoordinateSchema,
  index: Schema.Number.pipe(Schema.int(), Schema.nonNegative()),
  char: Schema.String,
  value: Schema.Number,
  valueMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  zone: Schema.Literal("innerSanctuary", "outerWall"),
  isKeystone: Schema.Boolean,
  color: SealCellColorSchema,
  symbol: Schema.optional(Schema.String),
});

/**
 * Validates TesseractTempleOutput data structure.
 */
export const TesseractTempleOutputSchema = Schema.Struct({
  raw: Schema.String,
  plainText: Schema.String,
  innerSanctuary: TemplePartitionZoneSchema,
  outerWall: TemplePartitionZoneSchema,
  keystone: TempleCellRenderInfoSchema,
  grandTotalSum: Schema.Number,
  grandTotalMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  isConserved: Schema.Boolean,
  hyperFacets: Schema.Array(TesseractHyperFacetSchema),
  cells: Schema.Array(TempleCellRenderInfoSchema),
  mode: TemplePartitionModeSchema,
  options: RenderSealProjectionsOptionsSchema,
});

/**
 * Validates DualSealProjectionsOutput data structure.
 */
export const DualSealProjectionsOutputSchema = Schema.Struct({
  raw: Schema.String,
  plainText: Schema.String,
  cube: CubeSlicesOutputSchema,
  tesseract: TesseractTempleOutputSchema,
  combinedEnergySum: Schema.Number,
  combinedEnergyMod22: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0), Schema.lessThan(22)),
  isCombinedEnergyConserved: Schema.Boolean,
  options: RenderSealProjectionsOptionsSchema,
});
