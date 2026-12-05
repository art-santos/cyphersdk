/**
 * @file pattern-discovery.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Pattern Discovery & Negative Elimination Sieve boundary layer (TB-182).
 *
 * Rules: Zero business logic. Exports inferred TypeScript types. Zero suppressions.
 */

import { Schema } from "effect";

/**
 * Effect Schema for 4-tier cryptographic confidence hierarchy:
 * 1: Linear Rays, 2: Serpent Ribbon, 3: Symmetrical Polygons, 4: ELS Skips.
 */
export const PrecedenceTierSchema = Schema.Literal(1, 2, 3, 4);
export type PrecedenceTierDecoded = Schema.Schema.Type<typeof PrecedenceTierSchema>;

/**
 * Effect Schema for 0-indexed Cartesian coordinate tuple [row, col].
 */
export const CoordinateTupleSchema = Schema.Tuple(Schema.Number, Schema.Number);
export type CoordinateTupleDecoded = Schema.Schema.Type<typeof CoordinateTupleSchema>;

/**
 * Effect Schema for 0-indexed Cartesian coordinate object { row, col }.
 */
export const MatrixCoordinateSchema = Schema.Struct({
  row: Schema.Number,
  col: Schema.Number,
});
export type MatrixCoordinateDecoded = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Effect Schema for flexible coordinate representation (tuple or struct).
 */
export const MatrixCoordinateInputSchema = Schema.Union(
  CoordinateTupleSchema,
  MatrixCoordinateSchema
);
export type MatrixCoordinateInputDecoded = Schema.Schema.Type<
  typeof MatrixCoordinateInputSchema
>;

/**
 * Effect Schema for candidate lemma card tracked across deciphering lifecycle.
 */
export const LemmaCardSchema = Schema.Struct({
  id: Schema.String,
  word: Schema.String,
  coordinates: Schema.Array(MatrixCoordinateInputSchema),
  gematria: Schema.Number,
  tier: Schema.optional(PrecedenceTierSchema),
});
export type LemmaCardDecoded = Schema.Schema.Type<typeof LemmaCardSchema>;

/**
 * Effect Schema for trash elimination request.
 */
export const TrashDumpRequestSchema = Schema.Struct({
  id: Schema.String,
  reason: Schema.String,
});
export type TrashDumpRequestDecoded = Schema.Schema.Type<typeof TrashDumpRequestSchema>;

/**
 * Effect Schema for discarded trash audit item.
 */
export const TrashItemSchema = Schema.Struct({
  card: LemmaCardSchema,
  reason: Schema.String,
  timestamp: Schema.Number,
});
export type TrashItemDecoded = Schema.Schema.Type<typeof TrashItemSchema>;

/**
 * Effect Schema for keystone junction detector configuration options.
 */
export const KeystoneOptionsSchema = Schema.Struct({
  minDegree: Schema.optional(Schema.Number),
});
export type KeystoneOptionsDecoded = Schema.Schema.Type<typeof KeystoneOptionsSchema>;

/**
 * Effect Schema for keystone nodal intersection hub.
 */
export const KeystoneJunctionSchema = Schema.Struct({
  coordinate: CoordinateTupleSchema,
  degree: Schema.Number,
  intersectingCardIds: Schema.Array(Schema.String),
});
export type KeystoneJunctionDecoded = Schema.Schema.Type<typeof KeystoneJunctionSchema>;

/**
 * Effect Schema for circuit inversion matcher options.
 */
export const InversionMatcherOptionsSchema = Schema.Struct({
  gridDimensions: Schema.Tuple(Schema.Number, Schema.Number),
  modulus: Schema.optional(Schema.Number),
});
export type InversionMatcherOptionsDecoded = Schema.Schema.Type<
  typeof InversionMatcherOptionsSchema
>;

/**
 * Effect Schema for matched 180° central inversion pair.
 */
export const InversionPairSchema = Schema.Struct({
  primaryCard: LemmaCardSchema,
  invertedCard: LemmaCardSchema,
  isExactSumMatch: Schema.Boolean,
  isModuloMatch: Schema.Boolean,
  sumDelta: Schema.Number,
});
export type InversionPairDecoded = Schema.Schema.Type<typeof InversionPairSchema>;

/**
 * Effect Schema for coordinate path within working pattern template.
 */
export const PatternTemplatePathSchema = Schema.Struct({
  id: Schema.String,
  coordinates: Schema.Array(CoordinateTupleSchema),
  expectedGematria: Schema.optional(Schema.Number),
});
export type PatternTemplatePathDecoded = Schema.Schema.Type<
  typeof PatternTemplatePathSchema
>;

/**
 * Effect Schema for reusable working pattern template.
 */
export const WorkingPatternTemplateSchema = Schema.Struct({
  id: Schema.String,
  dimensions: Schema.Tuple(Schema.Number, Schema.Number),
  paths: Schema.Array(PatternTemplatePathSchema),
  keystones: Schema.Array(CoordinateTupleSchema),
  totalPathCount: Schema.Number,
});
export type WorkingPatternTemplateDecoded = Schema.Schema.Type<
  typeof WorkingPatternTemplateSchema
>;

/**
 * Effect Schema for core algebraic invariants verification report.
 */
export const AlgebraicInvariantsReportSchema = Schema.Struct({
  grandTotal: Schema.Number,
  fourCornersSum: Schema.Number,
  mainDiagonalTrace: Schema.Number,
  antiDiagonalTrace: Schema.Number,
  rowSums: Schema.Array(Schema.Number),
  colSums: Schema.Array(Schema.Number),
  outerWallSum: Schema.Number,
  innerThroneSum: Schema.Number,
  determinant: Schema.Number,
  modularDeterminantZ22: Schema.Number,
  isGrandTotalPreserved: Schema.Boolean,
  isCornersCoupled: Schema.Boolean,
  isAntiDiagonalCoupled: Schema.Boolean,
  isPoleRotatedCongruent: Schema.Boolean,
});
export type AlgebraicInvariantsReportDecoded = Schema.Schema.Type<
  typeof AlgebraicInvariantsReportSchema
>;

/**
 * Effect Schema for number-theoretic harmonies and Fibonacci relationships report.
 */
export const NumberTheoreticHarmoniesReportSchema = Schema.Struct({
  grandTotal: Schema.Number,
  fibonacci11: Schema.Number,
  factor44xF11: Schema.Number,
  triangular88: Schema.Number,
  fibonacci19: Schema.Number,
  eulerianCircuitGematria: Schema.Number,
  primeDifference37: Schema.Number,
  primeFactors: Schema.Array(Schema.Number),
  residueZ22: Schema.Number,
});
export type NumberTheoreticHarmoniesReportDecoded = Schema.Schema.Type<
  typeof NumberTheoreticHarmoniesReportSchema
>;

/**
 * Effect Schema for polygonal symmetry element.
 */
export const PolygonSymmetrySchema = Schema.Struct({
  type: Schema.Literal("triangle", "diamond", "chevron", "spiral", "central-inversion"),
  description: Schema.String,
  symmetryScore: Schema.Number,
  coordinates: Schema.Array(CoordinateTupleSchema),
});
export type PolygonSymmetryDecoded = Schema.Schema.Type<typeof PolygonSymmetrySchema>;

/**
 * Effect Schema for polygon symmetries analysis report.
 */
export const PolygonSymmetryReportSchema = Schema.Struct({
  symmetries: Schema.Array(PolygonSymmetrySchema),
  symmetryBalanceScore: Schema.Number,
});
export type PolygonSymmetryReportDecoded = Schema.Schema.Type<
  typeof PolygonSymmetryReportSchema
>;

/**
 * Effect Schema for Eulerian circuit validation result.
 */
export const EulerianCircuitValidationSchema = Schema.Struct({
  isClosedLoop: Schema.Boolean,
  nodeCount: Schema.Number,
  totalGematria: Schema.Number,
  origin: CoordinateTupleSchema,
  terminal: CoordinateTupleSchema,
  isChebyshevContinuous: Schema.Boolean,
  maxStepDistance: Schema.Number,
});
export type EulerianCircuitValidationDecoded = Schema.Schema.Type<
  typeof EulerianCircuitValidationSchema
>;

/**
 * Effect Schema for confidence tier classification.
 */
export const ConfidenceTierSchema = Schema.Literal("GOLD", "SILVER", "BRONZE", "REJECTED");
export type ConfidenceTierDecoded = Schema.Schema.Type<typeof ConfidenceTierSchema>;

/**
 * Effect Schema for unified cipher fingerprint.
 */
export const CipherFingerprintSchema = Schema.Struct({
  id: Schema.String,
  timestamp: Schema.Number,
  algebraicSignature: Schema.String,
  geometricSignature: Schema.String,
  grandTotal: Schema.Number,
  fourCornersSum: Schema.Number,
  antiDiagonalTrace: Schema.Number,
  maxKeystoneDegree: Schema.Number,
  hasEulerianCircuit: Schema.Boolean,
  symmetryBalanceScore: Schema.Number,
  compositeScore: Schema.Number,
  isAuthentic: Schema.Boolean,
  confidenceTier: ConfidenceTierSchema,
});
export type CipherFingerprintDecoded = Schema.Schema.Type<typeof CipherFingerprintSchema>;
