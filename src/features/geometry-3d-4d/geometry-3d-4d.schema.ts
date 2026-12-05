/**
 * @file geometry-3d-4d.schema.ts
 * @description Boundary validation schemas for 3D and 4D spatial geometry.
 *
 * Implements strict Effect Schemas for tensor coordinates, layer sums,
 * and hypercube facet partitions. Zero business logic.
 */

import { Schema } from "effect";

/**
 * Effect Schema for a 3D coordinate.
 */
export const Cube3DCoordinateSchema = Schema.Struct({
  z: Schema.Number,
  y: Schema.Number,
  x: Schema.Number,
});

/**
 * Effect Schema for 3D Cube Layer Sums.
 */
export const Cube3DLayerSumsSchema = Schema.Struct({
  layer0: Schema.Number,
  layer1: Schema.Number,
  layer2: Schema.Number,
  grandTotal: Schema.Number,
});

/**
 * Effect Schema for a directed space diagonal.
 */
export const SpaceDiagonalInfoSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  sum: Schema.Number,
  chars: Schema.Array(Schema.String),
  characters: Schema.Array(Schema.String),
  path: Schema.String,
  word: Schema.String,
  length: Schema.Number,
  coordinates: Schema.Array(Cube3DCoordinateSchema),
  values: Schema.Array(Schema.Number),
  numericalSequence: Schema.String,
  direction: Schema.Literal("FORWARD", "REVERSE"),
  axis: Schema.Number,
});

/**
 * Effect Schema for 3D Space Diagonals evaluation.
 */
export const SpaceDiagonalsResultSchema = Schema.Array(SpaceDiagonalInfoSchema);

/**
 * Effect Schema for a 4D Cartesian vector.
 */
export const Vector4DSchema = Schema.Tuple(
  Schema.Number,
  Schema.Number,
  Schema.Number,
  Schema.Number
);

/**
 * Effect Schema for a 4D Tesseract vertex.
 */
export const TesseractVertex4DSchema = Schema.Struct({
  index: Schema.optional(Schema.Number),
  coords: Vector4DSchema,
  char: Schema.String,
  value: Schema.Number,
  binaryCoords: Schema.optional(Schema.String),
});

/**
 * Effect Schema for the Keystone Hyper-Cross result.
 */
export const KeystoneHyperCrossResultSchema = Schema.Struct({
  keystoneIndex: Schema.Number,
  keystoneCoords: Vector4DSchema,
  keystoneChar: Schema.String,
  keystoneValue: Schema.Number,
  degree: Schema.Number,
  neighborIndices: Schema.Array(Schema.Number),
  neighborChars: Schema.Array(Schema.String),
  neighborValues: Schema.Array(Schema.Number),
  neighborSum: Schema.Number,
  totalHyperCrossSum: Schema.Number,
  totalSum: Schema.Number,
  isCubeOfEleven: Schema.Boolean,
  isHyperCrossCube: Schema.Boolean,
});
