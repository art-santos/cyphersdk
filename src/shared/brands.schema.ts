/**
 * @file brands.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Branded Nominal
 * Types for Domain Integers (RingOrdinal, GematriaValue, MatrixDimension) and DevEx inspection reports.
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";
import type {
  BrandType,
  DomainIntegerInspectionJson,
  GematriaValue,
  MatrixDimension,
  RingOrdinal,
} from "./brands.models.ts";

/**
 * Validates an integer within the residue bounds $[0, 21]$ of Quotient Ring $\mathbb{Z}/22\mathbb{Z}$.
 * Emits a branded nominal `RingOrdinal` upon successful decoding.
 */
export const RingOrdinalSchema = Schema.Int.pipe(
  Schema.between(0, 21),
  Schema.brand("RingOrdinal")
) as unknown as Schema.Schema<RingOrdinal, number>;

export type RingOrdinalInput = Schema.Schema.Type<typeof RingOrdinalSchema>;

/**
 * Validates a non-negative integer representing Hebrew gematria or Greek isopsephy numerical value.
 * Emits a branded nominal `GematriaValue` upon successful decoding.
 */
export const GematriaValueSchema = Schema.NonNegativeInt.pipe(
  Schema.brand("GematriaValue")
) as unknown as Schema.Schema<GematriaValue, number>;

export type GematriaValueInput = Schema.Schema.Type<typeof GematriaValueSchema>;

/**
 * Validates a positive integer greater than or equal to 1 representing matrix dimensions.
 * Emits a branded nominal `MatrixDimension` upon successful decoding.
 */
export const MatrixDimensionSchema = Schema.Int.pipe(
  Schema.greaterThanOrEqualTo(1),
  Schema.brand("MatrixDimension")
) as unknown as Schema.Schema<MatrixDimension, number>;

export type MatrixDimensionInput = Schema.Schema.Type<typeof MatrixDimensionSchema>;

/**
 * Validates domain integer nominal brand discriminator strings.
 */
export const BrandTypeSchema = Schema.Literal(
  "RingOrdinal",
  "GematriaValue",
  "MatrixDimension"
);

export type BrandTypeInput = Schema.Schema.Type<typeof BrandTypeSchema>;

/**
 * Validates the metadata structure of a DomainInteger inspection report.
 */
export const DomainIntegerInspectionSchema = Schema.Struct({
  value: Schema.Int,
  brand: BrandTypeSchema,
  isValid: Schema.Boolean,
  ringResidue: Schema.Int,
  binary: Schema.String,
  hex: Schema.String,
}) as unknown as Schema.Schema<DomainIntegerInspectionJson, DomainIntegerInspectionJson>;

export type DomainIntegerInspectionInput = Schema.Schema.Type<typeof DomainIntegerInspectionSchema>;
