/**
 * @file recipe.schema.ts
 * @description Boundary validation propositions and schema contracts for Deciphering Recipes.
 *
 * Implements strict Effect Schemas for data entering and exiting the boundary layer.
 * Zero business logic.
 */

import { Schema } from "effect";

/**
 * Thrown when an untrusted payload violates DecipheringRecipe schema constraints.
 */
export class RecipeSchemaParseError extends Schema.TaggedError<RecipeSchemaParseError>()(
  "RecipeSchemaParseError",
  {
    recipeId: Schema.optional(Schema.String),
    validationErrors: Schema.Array(Schema.String),
    message: Schema.String,
  }
) {}

/**
 * Thrown when an operational step fails execution within the transformation pipeline.
 */
export class RecipeExecutionError extends Schema.TaggedError<RecipeExecutionError>()(
  "RecipeExecutionError",
  {
    recipeId: Schema.String,
    stepNumber: Schema.Number,
    operation: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Thrown when an intermediate or post-pipeline invariant assertion is violated.
 */
export class RecipeAssertionError extends Schema.TaggedError<RecipeAssertionError>()(
  "RecipeAssertionError",
  {
    recipeId: Schema.String,
    stepNumber: Schema.Number,
    assertionType: Schema.String,
    expected: Schema.Union(Schema.Number, Schema.String),
    actual: Schema.Union(Schema.Number, Schema.String),
    message: Schema.String,
  }
) {}

/**
 * Thrown when a recipe envelope hash fails cryptographic integrity verification.
 */
export class RecipeIntegrityError extends Schema.TaggedError<RecipeIntegrityError>()(
  "RecipeIntegrityError",
  {
    recipeId: Schema.String,
    expectedHash: Schema.String,
    actualHash: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Effect Schema for an individual operational transformation step.
 */
export const RecipeStepSchema = Schema.Struct({
  /** 1-based sequential step index. */
  stepNumber: Schema.Number,
  /** Canonical name of the cipher operation. */
  operation: Schema.String,
  /** Parameter map passed to the transformation handler. */
  parameters: Schema.Record({ key: Schema.String, value: Schema.Unknown }),
  /** Optional target alphabet system. */
  targetAlphabet: Schema.optional(Schema.Literal("hebrew", "greek", "latin")),
  /** Modular base ring (default 22). */
  modulus: Schema.optional(Schema.Number),
  /** Human-readable description. */
  description: Schema.optional(Schema.String),
});

/**
 * Effect Schema for an invariant assertion.
 */
export const RecipeAssertionSchema = Schema.Struct({
  /** Mathematical property asserted. */
  type: Schema.Literal("grandTotal", "determinant", "frobeniusVelocityMax", "exactSubstring", "trace"),
  /** Target expected scalar or string. */
  expectedValue: Schema.Union(Schema.Number, Schema.String),
  /** Optional numerical tolerance. */
  tolerance: Schema.optional(Schema.Number),
});

/**
 * Master Effect Schema for an executable Deciphering Recipe.
 */
export const DecipheringRecipeSchema = Schema.Struct({
  /** Schema specification version, strictly "1.0.0". */
  schemaVersion: Schema.Literal("1.0.0"),
  /** Unique machine identifier. */
  id: Schema.String.pipe(Schema.minLength(1)),
  /** Human-readable title. */
  name: Schema.String.pipe(Schema.minLength(1)),
  /** Detailed description. */
  description: Schema.optional(Schema.String),
  /** Author or origin. */
  author: Schema.optional(Schema.String),
  /** Base modulus ring. */
  initialModulus: Schema.optional(Schema.Number),
  /** Non-empty transformation sequence. */
  steps: Schema.NonEmptyArray(RecipeStepSchema),
  /** Optional suite of assertions. */
  assertions: Schema.optional(Schema.Array(RecipeAssertionSchema)),
  /** Optional tags. */
  tags: Schema.optional(Schema.Array(Schema.String)),
});

/**
 * Effect Schema for an exported cryptographic recipe envelope.
 */
export const ExportedRecipeEnvelopeSchema = Schema.Struct({
  /** Canonical envelope format identifier. */
  format: Schema.Literal("geometry-matrix-recipe-v1"),
  /** Hex-encoded SHA-256 digest. */
  sha256: Schema.String.pipe(Schema.pattern(/^[0-9a-f]{64}$/i)),
  /** ISO-8601 UTC creation timestamp. */
  exportedAt: Schema.String,
  /** Nested deciphering recipe. */
  recipe: DecipheringRecipeSchema,
});
