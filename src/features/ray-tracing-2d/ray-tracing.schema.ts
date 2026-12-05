/**
 * @file ray-tracing.schema.ts
 * @description Boundary validation schemas for 2D Ray Tracing & Geometric Optics (TB-177).
 *
 * Implements strict Effect Schemas for Cartesian coordinates, triangle geometry types,
 * geometric rays, trajectory parameters, and cipher options. Zero business logic.
 */

import { Schema } from "effect";

/**
 * Effect Schema for a 2D matrix coordinate $(row, col)$.
 */
export const MatrixCoordinateSchema = Schema.Struct({
  row: Schema.Number,
  col: Schema.Number,
});

export type MatrixCoordinateDecoded = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Effect Schema for 3-point triangle classification categories.
 */
export const TriangleGeometryTypeSchema = Schema.Literal(
  "RIGHT_ANGLED_CHEVRON",
  "KNIGHTS_LEAP_TRIANGLE",
  "ISOSCELES_TRIANGLE",
  "SCALENE_TRIANGLE"
);

export type TriangleGeometryTypeDecoded = Schema.Schema.Type<typeof TriangleGeometryTypeSchema>;

/**
 * Effect Schema for 3-point triangle geometry metrics.
 */
export const TriangleGeometrySchema = Schema.Struct({
  type: TriangleGeometryTypeSchema,
  label: Schema.String,
  apexIndex: Schema.Number,
  apexCoordinate: MatrixCoordinateSchema,
  leg1Vector: Schema.Tuple(Schema.Number, Schema.Number),
  leg2Vector: Schema.Tuple(Schema.Number, Schema.Number),
  leg1Length: Schema.Number,
  leg2Length: Schema.Number,
  apexAngleDegrees: Schema.Number,
});

export type TriangleGeometryDecoded = Schema.Schema.Type<typeof TriangleGeometrySchema>;

/**
 * Effect Schema for parameter record of triangle classification.
 */
export const ClassifyTriangleGeometryParamsSchema = Schema.Struct({
  v1: MatrixCoordinateSchema,
  v2: MatrixCoordinateSchema,
  v3: MatrixCoordinateSchema,
});

export type ClassifyTriangleGeometryParamsDecoded = Schema.Schema.Type<
  typeof ClassifyTriangleGeometryParamsSchema
>;

/**
 * Effect Schema for parameter record of Hebrew orthography normalization.
 */
export const NormalizeHebrewOrthographyParamsSchema = Schema.Struct({
  word: Schema.String,
});

export type NormalizeHebrewOrthographyParamsDecoded = Schema.Schema.Type<
  typeof NormalizeHebrewOrthographyParamsSchema
>;

/**
 * Effect Schema for algorithmic category of geometric rays.
 */
export const AlgorithmTypeSchema = Schema.Literal(
  "STRAIGHT_RAY",
  "LINEAR_RAY",
  "BOUSTROPHEDON_RIBBON",
  "SPIRAL_PERIMETER",
  "EQUIDISTANT_SKIP",
  "ELS_SKIP",
  "DIAMOND_RHOMBUS",
  "DIAMOND_SYMMETRY",
  "GEOMETRIC_TRIANGLE",
  "DISCRETE_TRIANGLE"
);

export type AlgorithmTypeDecoded = Schema.Schema.Type<typeof AlgorithmTypeSchema>;

/**
 * Effect Schema for ray directional orientation.
 */
export const RayDirectionSchema = Schema.Literal(
  "HORIZONTAL_LTR",
  "HORIZONTAL_RTL",
  "VERTICAL_TTB",
  "VERTICAL_BTT",
  "MAIN_DIAG_DOWN",
  "MAIN_DIAG_UP",
  "ANTI_DIAG_DOWN",
  "ANTI_DIAG_UP",
  "OFFSET_DIAG_DOWN_RIGHT",
  "OFFSET_DIAG_UP_LEFT",
  "OFFSET_DIAG_DOWN_LEFT",
  "OFFSET_DIAG_UP_RIGHT",
  "BOUSTROPHEDON_SERPENT",
  "SPIRAL_PERIMETER",
  "EQUIDISTANT_SKIP",
  "DIAMOND_RHOMBUS",
  "GEOMETRIC_TRIANGLE",
  "LTR",
  "RTL"
);

export type RayDirectionDecoded = Schema.Schema.Type<typeof RayDirectionSchema>;

/**
 * Effect Schema for a single geometric ray.
 */
export const GeometricRaySchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  direction: RayDirectionSchema,
  algorithmType: AlgorithmTypeSchema,
  triangleGeometry: Schema.optional(TriangleGeometrySchema),
  coordinates: Schema.Array(MatrixCoordinateSchema),
  characters: Schema.Array(Schema.String),
  text: Schema.String,
  values: Schema.Array(Schema.Number),
  gematriaSum: Schema.Number,
});

export type GeometricRayDecoded = Schema.Schema.Type<typeof GeometricRaySchema>;

/**
 * Effect Schema for straight ray tracing parameters.
 */
export const TraceGeometricRaysParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.String)),
  language: Schema.optional(Schema.Literal("hebrew", "greek")),
});

export type TraceGeometricRaysParamsDecoded = Schema.Schema.Type<
  typeof TraceGeometricRaysParamsSchema
>;

/**
 * Effect Schema for cipher options.
 */
export const CipherOptionsSchema = Schema.Struct({
  dimension: Schema.optional(Schema.Number),
  mirrorAxis: Schema.optional(
    Schema.Literal("horizontal", "vertical", "both", "none")
  ),
  minWordLength: Schema.optional(Schema.Number),
  maxWordLength: Schema.optional(Schema.Number),
  includeBoustrophedon: Schema.optional(Schema.Boolean),
  includeSpiral: Schema.optional(Schema.Boolean),
  includeEls: Schema.optional(Schema.Boolean),
  includeDiamond: Schema.optional(Schema.Boolean),
  includeTriangles: Schema.optional(Schema.Boolean),
});

export type CipherOptionsDecoded = Schema.Schema.Type<typeof CipherOptionsSchema>;

/**
 * Effect Schema for Lexicon match summary.
 */
export const LexiconMatchSummarySchema = Schema.Struct({
  strongNumber: Schema.NullOr(Schema.String),
  lemma: Schema.String,
  definition: Schema.String,
  language: Schema.Literal("hebrew", "aramaic", "greek"),
  source: Schema.String,
});

export type LexiconMatchSummaryDecoded = Schema.Schema.Type<
  typeof LexiconMatchSummarySchema
>;

/**
 * Effect Schema for extracted word path along a ray.
 */
export const ExtractedWordPathSchema = Schema.Struct({
  word: Schema.String,
  orthographicWord: Schema.String,
  length: Schema.Number,
  rayId: Schema.String,
  rayName: Schema.String,
  direction: RayDirectionSchema,
  algorithmType: AlgorithmTypeSchema,
  triangleGeometry: Schema.optional(TriangleGeometrySchema),
  coordinates: Schema.Array(MatrixCoordinateSchema),
  values: Schema.Array(Schema.Number),
  gematriaSum: Schema.Number,
  numericalSequence: Schema.String,
  semanticCluster: Schema.optional(Schema.String),
  hebrewMatches: Schema.Array(LexiconMatchSummarySchema),
  aramaicMatches: Schema.Array(LexiconMatchSummarySchema),
  greekMatches: Schema.optional(Schema.Array(LexiconMatchSummarySchema)),
  hasDictionaryMatch: Schema.Boolean,
});

export type ExtractedWordPathDecoded = Schema.Schema.Type<
  typeof ExtractedWordPathSchema
>;

/**
 * Effect Schema for running the square geometric cipher.
 */
export const RunSquareGeometricCipherParamsSchema = Schema.Struct({
  rawText: Schema.String,
  options: Schema.optional(CipherOptionsSchema),
});

export type RunSquareGeometricCipherParamsDecoded = Schema.Schema.Type<
  typeof RunSquareGeometricCipherParamsSchema
>;
