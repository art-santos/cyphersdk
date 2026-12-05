/**
 * @file dual.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Dual-API
 * arity specifications and DevEx inspection reports.
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

/**
 * Validates dual function integer arities.
 * Must be an integer greater than or equal to 2.
 */
export const DualAritySchema = Schema.Int.pipe(
  Schema.greaterThanOrEqualTo(2)
);

export type DualArityInput = Schema.Schema.Type<typeof DualAritySchema>;

/**
 * Validates the metadata structure of a DualFunction inspection report.
 */
export const DualInspectionSchema = Schema.Struct({
  name: Schema.String,
  arity: Schema.Union(DualAritySchema, Schema.Literal("predicate")),
  isPredicate: Schema.Boolean,
  mode: Schema.Literal("dual"),
});

export type DualInspectionInput = Schema.Schema.Type<typeof DualInspectionSchema>;
