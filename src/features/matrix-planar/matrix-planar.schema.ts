/**
 * @file matrix-planar.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Matrix Planar & Tensor Engine boundary layer.
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

/**
 * Validates a 0-indexed Cartesian coordinate [row, col].
 */
export const Coordinate2DSchema = Schema.Tuple(
  Schema.NonNegativeInt,
  Schema.NonNegativeInt
);

export type Coordinate2DInput = Schema.Schema.Type<typeof Coordinate2DSchema>;

/**
 * Generic factory for 2D matrix schemas.
 */
export const Matrix2DSchema = <A, I, R>(itemSchema: Schema.Schema<A, I, R>) =>
  Schema.Array(Schema.Array(itemSchema));

/**
 * Validates dimension geometry classification type.
 */
export const DimensionGeometryTypeSchema = Schema.Literal(
  "Square2D",
  "Cube3D",
  "LatticeOdd"
);

/**
 * Validates dimension geometry metadata.
 */
export const DimensionGeometryInfoSchema = Schema.Struct({
  type: DimensionGeometryTypeSchema,
  dimension: Schema.Number,
  length: Schema.Number,
  isSquare: Schema.Boolean,
  isCube: Schema.Boolean,
});

export type DimensionGeometryInfoInput = Schema.Schema.Type<
  typeof DimensionGeometryInfoSchema
>;

/**
 * Validates parameter for dimension geometry classification.
 */
export const ClassifyDimensionGeometryParamsSchema = Schema.Struct({
  length: Schema.Number,
});

export type ClassifyDimensionGeometryParamsInput = Schema.Schema.Type<
  typeof ClassifyDimensionGeometryParamsSchema
>;

/**
 * Validates parameters for uncial Greek text normalization.
 */
export const NormalizeUncialGreekParamsSchema = Schema.Struct({
  text: Schema.optional(Schema.String),
  rawText: Schema.optional(Schema.String),
});

/**
 * Validates extracted square segment record.
 */
export const SquareSegmentSchema = Schema.Struct({
  text: Schema.String,
  length: Schema.Number,
  dimension: Schema.Number,
  isExactSquare: Schema.Boolean,
});

/**
 * Validates parameters for square segment extraction.
 */
export const ExtractSquareSegmentParamsSchema = Schema.Struct({
  text: Schema.String,
  dimension: Schema.optional(Schema.Number),
});

/**
 * Validates parameters for square matrix creation.
 */
export const CreateSquareMatrixParamsSchema = Schema.Struct({
  sequence: Schema.Union(Schema.Array(Schema.Unknown), Schema.String),
  dimension: Schema.optional(Schema.Number),
});

/**
 * Validates mirror matrix axis.
 */
export const MirrorMatrixAxisSchema = Schema.Literal(
  "horizontal",
  "vertical",
  "both",
  "none"
);

/**
 * Validates parameters for matrix reflection.
 */
export const MirrorMatrixParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Unknown)),
  axis: Schema.optional(MirrorMatrixAxisSchema),
});

/**
 * Validates numerical grid language choice.
 */
export const NumericalGridLanguageSchema = Schema.Literal("greek", "hebrew");

/**
 * Validates parameters for converting matrix to numerical grid.
 */
export const MatrixToNumericalGridParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.String)),
  language: Schema.optional(NumericalGridLanguageSchema),
});

/**
 * Validates numerical grid result with invariants.
 */
export const NumericalGridResultSchema = Schema.Struct({
  grid: Schema.Array(Schema.Array(Schema.Number)),
  rowSums: Schema.Array(Schema.Number),
  colSums: Schema.Array(Schema.Number),
  mainDiagonalSum: Schema.Number,
  antiDiagonalSum: Schema.Number,
  totalSum: Schema.Number,
});

/**
 * Validates parameters for numerical grid to Hebrew matrix conversion.
 */
export const NumericalGridToHebrewMatrixParamsSchema = Schema.Struct({
  numGrid: Schema.Array(Schema.Array(Schema.Number)),
});

/**
 * Validates parameters for matrix multiplication.
 */
export const MatrixMultiplyParamsSchema = Schema.Struct({
  a: Schema.Array(Schema.Array(Schema.Number)),
  b: Schema.Array(Schema.Array(Schema.Number)),
});

/**
 * Validates parameters for matrix-vector multiplication.
 */
export const MatrixVectorMultiplyParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Number)),
  vector: Schema.Array(Schema.Number),
});

/**
 * Validates parameters for bilinear sum.
 */
export const BilinearSumParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Number)),
  rowWeights: Schema.optional(Schema.Array(Schema.Number)),
  colWeights: Schema.optional(Schema.Array(Schema.Number)),
});

/**
 * Validates parameters for trace operator.
 */
export const TraceParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Number)),
});

/**
 * Validates parameters for antitrace operator.
 */
export const AntiTraceParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Number)),
});

/**
 * Validates permutation exchange axis.
 */
export const PermutationExchangeAxisSchema = Schema.Literal(
  "horizontal",
  "vertical",
  "both"
);

/**
 * Validates parameters for permutation exchange.
 */
export const PermutationExchangeParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Number)),
  axis: PermutationExchangeAxisSchema,
});

/**
 * Validates parameters for projection slice operator.
 */
export const ProjectionSliceParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Number)),
  coordinates: Schema.Array(Coordinate2DSchema),
});

/**
 * Validates parameters for Hadamard element-wise product.
 */
export const HadamardProductParamsSchema = Schema.Struct({
  a: Schema.Array(Schema.Array(Schema.Number)),
  b: Schema.Array(Schema.Array(Schema.Number)),
});

/**
 * Validates parameters for modular matrix multiplication.
 */
export const ModularMatrixMultiplyParamsSchema = Schema.Struct({
  a: Schema.Array(Schema.Array(Schema.Number)),
  b: Schema.Array(Schema.Array(Schema.Number)),
  modulus: Schema.Int.pipe(Schema.greaterThan(1)),
});

/**
 * Validates parameters for modular matrix inverse.
 */
export const ModularMatrixInverseParamsSchema = Schema.Struct({
  matrix: Schema.Array(Schema.Array(Schema.Number)),
  modulus: Schema.Int.pipe(Schema.greaterThan(1)),
});
