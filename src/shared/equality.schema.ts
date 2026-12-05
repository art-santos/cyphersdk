/**
 * @file equality.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * Value Semantics options, equality inspections, and structural hash reports.
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";
import type {
  EqualityInspectionJson,
  EqualityOptions,
  HashInspectionJson,
} from "./equality.models.ts";

/**
 * Validates optional equality configuration parameters.
 */
export const EqualityOptionsSchema = Schema.Struct({
  ringModulo: Schema.optional(Schema.Int.pipe(Schema.greaterThanOrEqualTo(1))),
  epsilon: Schema.optional(Schema.Number.pipe(Schema.greaterThanOrEqualTo(0))),
  strictPrototypes: Schema.optional(Schema.Boolean),
}) as unknown as Schema.Schema<EqualityOptions, EqualityOptions>;

export type EqualityOptionsInput = Schema.Schema.Type<typeof EqualityOptionsSchema>;

/**
 * Validates the metadata structure of an Equality inspection report.
 */
export const EqualityInspectionSchema = Schema.Struct({
  areEqual: Schema.Boolean,
  areRingEquivalent: Schema.Boolean,
  leftType: Schema.String,
  rightType: Schema.String,
  leftHash: Schema.Int,
  rightHash: Schema.Int,
  ringModulo: Schema.optional(Schema.Int),
}) as unknown as Schema.Schema<EqualityInspectionJson, EqualityInspectionJson>;

export type EqualityInspectionInput = Schema.Schema.Type<typeof EqualityInspectionSchema>;

/**
 * Validates the metadata structure of a Hash inspection report.
 */
export const HashInspectionSchema = Schema.Struct({
  valueType: Schema.String,
  hashCode: Schema.Int,
  hexHash: Schema.String,
  binaryHash: Schema.String,
  ringResidue22: Schema.optional(Schema.Int),
}) as unknown as Schema.Schema<HashInspectionJson, HashInspectionJson>;

export type HashInspectionInput = Schema.Schema.Type<typeof HashInspectionSchema>;
