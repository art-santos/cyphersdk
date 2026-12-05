/**
 * @file brand-types.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * Type-Level Regression Tests, nominal brands, and typecheck gate reports.
 *
 * Rules:
 * - Zero business logic.
 * - Strict Schema definitions using Effect (`import { Schema } from "effect"`).
 * - Exports inferred TypeScript types.
 * - Zero `: any` and zero type suppressions.
 */

import { Schema } from "effect";
import type {
  BrandKind,
  DeterminantResidue,
  GridCoord,
  TypeAssertionCategory,
  TypeAssertionRecord,
  TypeCheckGateReport,
  TypecheckGateConfig,
  TypeLevelRingInvariants,
} from "./brand-types.models.ts";

/**
 * Validates a zero-indexed matrix coordinate integer strictly bounded in $[0, 3]$.
 * Emits a branded nominal `GridCoord` upon decoding.
 */
export const GridCoordSchema = Schema.Int.pipe(
  Schema.between(0, 3),
  Schema.brand("GridCoord")
) as unknown as Schema.Schema<GridCoord, number>;

export type GridCoordInput = Schema.Schema.Type<typeof GridCoordSchema>;

/**
 * Validates a modular matrix determinant residue strictly bounded in $[0, 21]$.
 * Emits a branded nominal `DeterminantResidue` upon decoding.
 */
export const DeterminantResidueSchema = Schema.Int.pipe(
  Schema.between(0, 21),
  Schema.brand("DeterminantResidue")
) as unknown as Schema.Schema<DeterminantResidue, number>;

export type DeterminantResidueInput = Schema.Schema.Type<typeof DeterminantResidueSchema>;

/**
 * Validates nominal brand classification discriminator literals.
 */
export const BrandKindSchema = Schema.Literal(
  "RingOrdinal",
  "GematriaValue",
  "MatrixDimension",
  "GridCoord",
  "DeterminantResidue"
) as unknown as Schema.Schema<BrandKind, BrandKind>;

export type BrandKindInput = Schema.Schema.Type<typeof BrandKindSchema>;

/**
 * Validates type-level assertion category names.
 */
export const TypeAssertionCategorySchema = Schema.Literal(
  "nominal-brand",
  "ring-invariant",
  "schema-type",
  "subpath-type"
) as unknown as Schema.Schema<TypeAssertionCategory, TypeAssertionCategory>;

export type TypeAssertionCategoryInput = Schema.Schema.Type<typeof TypeAssertionCategorySchema>;

/**
 * Validates individual type-level assertion results.
 */
export const TypeAssertionRecordSchema = Schema.Struct({
  label: Schema.String,
  category: TypeAssertionCategorySchema,
  passed: Schema.Boolean,
  expectedType: Schema.String,
  actualType: Schema.String,
  message: Schema.optional(Schema.String),
}) as unknown as Schema.Schema<TypeAssertionRecord, TypeAssertionRecord>;

export type TypeAssertionRecordInput = Schema.Schema.Type<typeof TypeAssertionRecordSchema>;

/**
 * Validates configuration parameters for typecheck gate execution.
 */
export const TypecheckGateConfigSchema = Schema.Struct({
  strictBrands: Schema.Boolean,
  verifyRingInvariants: Schema.Boolean,
  verbose: Schema.optional(Schema.Boolean),
}) as unknown as Schema.Schema<TypecheckGateConfig, TypecheckGateConfig>;

export type TypecheckGateConfigInput = Schema.Schema.Type<typeof TypecheckGateConfigSchema>;

/**
 * Validates Ring Z/22Z grand matrix invariant mathematical constants.
 */
export const TypeLevelRingInvariantsSchema = Schema.Struct({
  grandTotal: Schema.Literal(3916),
  cornerSum: Schema.Literal(1690),
  antiDiagonalSum: Schema.Literal(92),
  mainDiagonalTrace: Schema.Literal(1720),
  grandTotalMod22: Schema.Literal(0),
  ringModulus: Schema.Literal(22),
}) as unknown as Schema.Schema<TypeLevelRingInvariants, TypeLevelRingInvariants>;

export type TypeLevelRingInvariantsInput = Schema.Schema.Type<typeof TypeLevelRingInvariantsSchema>;

/**
 * Validates the serialized output report of a typecheck gate execution.
 */
export const TypeCheckGateReportSchema = Schema.Struct({
  status: Schema.Literal("pass", "fail"),
  testsRun: Schema.Int,
  passedAssertions: Schema.Int,
  failedAssertions: Schema.Int,
  details: Schema.Array(TypeAssertionRecordSchema),
  ringModuloInvariantsValid: Schema.Boolean,
});

export type TypeCheckGateReportSchemaType = Schema.Schema.Type<typeof TypeCheckGateReportSchema>;
