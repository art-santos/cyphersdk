/**
 * @file temple-keystone.schema.ts
 * @description Boundary validation schemas for Temple Architecture & Keystone Subsystem (TB-178).
 *
 * Implements strict Effect Schemas defining data entering and exiting the boundary layer:
 * - Matrix coordinates and tuples
 * - Temple architectural zones, cells, and liturgical phrases
 * - Temple decomposition partition results
 * - Keystone radiance vectors and results
 * - Canonical covenant words and filtering parameters
 *
 * Zero business logic. Zero type-checking suppressions.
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
 * Effect Schema for alternate coordinate { r, c }.
 */
export const MatrixCoordinateAltSchema = Schema.Struct({
  r: Schema.Number,
  c: Schema.Number,
});

export type MatrixCoordinateAltDecoded = Schema.Schema.Type<typeof MatrixCoordinateAltSchema>;

/**
 * Effect Schema for coordinate tuple [row, col].
 */
export const CoordinateTupleSchema = Schema.Tuple(Schema.Number, Schema.Number);

export type CoordinateTupleDecoded = Schema.Schema.Type<typeof CoordinateTupleSchema>;

/**
 * Effect Schema for flexible coordinate representation.
 */
export const MatrixCoordinateInputSchema = Schema.Union(
  MatrixCoordinateSchema,
  CoordinateTupleSchema,
  MatrixCoordinateAltSchema
);

export type MatrixCoordinateInputDecoded = Schema.Schema.Type<typeof MatrixCoordinateInputSchema>;

/**
 * Effect Schema for Temple architectural zone classification.
 */
export const TempleZoneSchema = Schema.Literal("outerWall", "innerSanctuary");

export type TempleZoneDecoded = Schema.Schema.Type<typeof TempleZoneSchema>;

/**
 * Effect Schema for an individual cell in the Temple architecture.
 */
export const TempleCellSchema = Schema.Struct({
  coord: MatrixCoordinateSchema,
  row: Schema.Number,
  col: Schema.Number,
  char: Schema.String,
  value: Schema.Number,
  zone: TempleZoneSchema,
  gateIndex: Schema.optional(Schema.Number),
});

export type TempleCellDecoded = Schema.Schema.Type<typeof TempleCellSchema>;

/**
 * Effect Schema for a word in a Temple liturgical phrase.
 */
export const TemplePhraseWordSchema = Schema.Struct({
  word: Schema.String,
  transliteration: Schema.String,
  translation: Schema.String,
  gematria: Schema.Number,
  calculation: Schema.String,
  coordinates: Schema.optional(Schema.Array(MatrixCoordinateSchema)),
});

export type TemplePhraseWordDecoded = Schema.Schema.Type<typeof TemplePhraseWordSchema>;

/**
 * Effect Schema for a Temple liturgical phrase summary.
 */
export const TemplePhraseSummarySchema = Schema.Struct({
  text: Schema.String,
  translation: Schema.String,
  scripturalReference: Schema.String,
  gematria: Schema.Number,
  words: Schema.Array(TemplePhraseWordSchema),
  hermeneuticSignificance: Schema.String,
});

export type TemplePhraseSummaryDecoded = Schema.Schema.Type<typeof TemplePhraseSummarySchema>;

/**
 * Effect Schema for a Temple zone partition.
 */
export const TempleZonePartitionSchema = Schema.Struct({
  zone: TempleZoneSchema,
  coordinates: Schema.Array(MatrixCoordinateSchema),
  cells: Schema.Array(TempleCellSchema),
  rawSum: Schema.Number,
  keterTransfer: Schema.Number,
  consecratedSum: Schema.Number,
  phrase: Schema.String,
  phraseGematria: Schema.Number,
  phraseSummary: TemplePhraseSummarySchema,
});

export type TempleZonePartitionDecoded = Schema.Schema.Type<typeof TempleZonePartitionSchema>;

/**
 * Effect Schema for complete Temple partition result.
 */
export const TemplePartitionResultSchema = Schema.Struct({
  outerWall: TempleZonePartitionSchema,
  innerSanctuary: TempleZonePartitionSchema,
  rawTotalSum: Schema.Number,
  isRawInvariantValid: Schema.Boolean,
  keterTransfer: Schema.Number,
  consecratedTotalSum: Schema.Number,
  isConsecratedInvariantValid: Schema.Boolean,
  allCells: Schema.Array(TempleCellSchema),
});

export type TemplePartitionResultDecoded = Schema.Schema.Type<typeof TemplePartitionResultSchema>;

/**
 * Effect Schema for decomposeTempleStructure parameters.
 */
export const DecomposeTempleStructureParamsSchema = Schema.Struct({
  matrix: Schema.optional(Schema.Array(Schema.Array(Schema.String))),
  numGrid: Schema.optional(Schema.Array(Schema.Array(Schema.Number))),
});

export type DecomposeTempleStructureParamsDecoded = Schema.Schema.Type<
  typeof DecomposeTempleStructureParamsSchema
>;

/**
 * Effect Schema for formatTempleReport parameters.
 */
export const FormatTempleReportParamsSchema = Schema.Struct({
  partition: TemplePartitionResultSchema,
});

export type FormatTempleReportParamsDecoded = Schema.Schema.Type<
  typeof FormatTempleReportParamsSchema
>;

/**
 * Effect Schema for a canonical covenant keystone word.
 */
export const CanonicalKeystoneWordSchema = Schema.Struct({
  word: Schema.String,
  lemma: Schema.String,
  transliteration: Schema.String,
  meaning: Schema.String,
  gematria: Schema.Number,
  gematriaSum: Schema.Number,
  coordinates: Schema.Array(MatrixCoordinateSchema),
  trajectory: Schema.String,
  scripturalReference: Schema.optional(Schema.String),
  notes: Schema.optional(Schema.String),
});

export type CanonicalKeystoneWordDecoded = Schema.Schema.Type<typeof CanonicalKeystoneWordSchema>;

/**
 * Effect Schema for a Keystone vector radiance entry.
 */
export const KeystoneRadianceVectorSchema = Schema.Struct({
  coord: MatrixCoordinateSchema,
  char: Schema.String,
  value: Schema.Number,
  deltaRow: Schema.Number,
  deltaCol: Schema.Number,
  dr: Schema.Number,
  dc: Schema.Number,
  distance: Schema.Number,
  screenAngle: Schema.Number,
  mathAngle: Schema.Number,
  normalized: Schema.Struct({
    deltaRow: Schema.Number,
    deltaCol: Schema.Number,
    dr: Schema.Number,
    dc: Schema.Number,
  }),
  weightedVector: Schema.Struct({
    deltaRow: Schema.Number,
    deltaCol: Schema.Number,
    dr: Schema.Number,
    dc: Schema.Number,
  }),
});

export type KeystoneRadianceVectorDecoded = Schema.Schema.Type<typeof KeystoneRadianceVectorSchema>;

/**
 * Effect Schema for complete Keystone vector radiance result.
 */
export const KeystoneRadianceResultSchema = Schema.Struct({
  keystoneCoord: MatrixCoordinateSchema,
  keystoneChar: Schema.String,
  keystoneValue: Schema.Number,
  vectors: Schema.Array(KeystoneRadianceVectorSchema),
  minDistance: Schema.Number,
  maxDistance: Schema.Number,
  averageDistance: Schema.Number,
  netVector: Schema.Struct({
    deltaRow: Schema.Number,
    deltaCol: Schema.Number,
    dr: Schema.Number,
    dc: Schema.Number,
    y: Schema.Number,
    x: Schema.Number,
    magnitude: Schema.Number,
  }),
  weightedNetVector: Schema.Struct({
    deltaRow: Schema.Number,
    deltaCol: Schema.Number,
    dr: Schema.Number,
    dc: Schema.Number,
    y: Schema.Number,
    x: Schema.Number,
    magnitude: Schema.Number,
  }),
});

export type KeystoneRadianceResultDecoded = Schema.Schema.Type<typeof KeystoneRadianceResultSchema>;

/**
 * Effect Schema for calculateKeystoneRadiance parameters.
 */
export const CalculateKeystoneRadianceParamsSchema = Schema.Struct({
  matrix: Schema.optional(Schema.Array(Schema.Array(Schema.String))),
  numGrid: Schema.optional(Schema.Array(Schema.Array(Schema.Number))),
  keystoneCoord: Schema.optional(MatrixCoordinateSchema),
});

export type CalculateKeystoneRadianceParamsDecoded = Schema.Schema.Type<
  typeof CalculateKeystoneRadianceParamsSchema
>;

/**
 * Effect Schema for filterKeystoneWordPaths parameters.
 */
export const FilterKeystoneWordPathsParamsSchema = Schema.Struct({
  wordPaths: Schema.Array(
    Schema.Struct({
      coordinates: Schema.optional(Schema.Array(MatrixCoordinateInputSchema)),
    })
  ),
  keystoneCoord: Schema.optional(MatrixCoordinateInputSchema),
});

export type FilterKeystoneWordPathsParamsDecoded = Schema.Schema.Type<
  typeof FilterKeystoneWordPathsParamsSchema
>;

/**
 * Effect Schema for formatKeystoneReport parameters.
 */
export const FormatKeystoneReportParamsSchema = Schema.Struct({
  radiance: KeystoneRadianceResultSchema,
  words: Schema.optional(Schema.Array(CanonicalKeystoneWordSchema)),
});

export type FormatKeystoneReportParamsDecoded = Schema.Schema.Type<
  typeof FormatKeystoneReportParamsSchema
>;
