/**
 * @file tiledb-matrix.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining
 * boundary propositions for TileDB dense matrices, subarray ranges, and version info.
 *
 * Rules: Zero business logic. Strict Effect Schema specifications.
 */

import { Schema } from "effect";

/**
 * Effect schema validating 2D matrix dimensions.
 */
export const MatrixDimensions2DSchema = Schema.Struct({
  rows: Schema.Number,
  cols: Schema.Number,
});

/**
 * Effect schema validating TileDB creation options.
 */
export const CreateTileDBDenseMatrixOptionsSchema = Schema.Struct({
  uri: Schema.String,
  rows: Schema.Number,
  cols: Schema.Number,
  tileConfig: Schema.optional(
    Schema.Struct({
      rowTile: Schema.optional(Schema.Number),
      colTile: Schema.optional(Schema.Number),
    })
  ),
});

/**
 * Effect schema validating subarray slice ranges.
 */
export const MatrixSubarrayRangeSchema = Schema.Struct({
  rowStart: Schema.Number,
  rowEnd: Schema.Number,
  colStart: Schema.Number,
  colEnd: Schema.Number,
});

/**
 * Effect schema validating TileDB version metadata.
 */
export const TileDBVersionInfoSchema = Schema.Struct({
  major: Schema.Number,
  minor: Schema.Number,
  patch: Schema.Number,
  versionString: Schema.String,
});

/**
 * Effect schema validating TileDB matrix metadata.
 */
export const TileDBMatrixMetadataSchema = Schema.Struct({
  uri: Schema.String,
  dimensions: MatrixDimensions2DSchema,
  cellCount: Schema.Number,
  byteSize: Schema.Number,
});
