import { Schema } from "effect";

/**
 * Thrown when JSON recipe fails schema validation.
 *
 * Encapsulates validation failures encountered during rehydration of an untrusted
 * JSON recipe payload into a formal `DecipheringRecipe` domain model.
 *
 * Mathematical Invariant:
 * $$\exists e \in \mathcal{E}_{\text{validation}} \iff \neg \text{isValid}(\mathcal{R})$$
 *
 * @example
 * ```typescript
 * throw new RecipeSchemaParseError({
 *   recipeId: "recipe-atbash-01",
 *   validationErrors: ["steps: is missing or empty"],
 *   message: "Recipe failed schema validation: steps: is missing or empty",
 * });
 * ```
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
 * Effect Schema for a single operational step in a deciphering recipe.
 *
 * Defines an individual transformation step within the multi-stage deciphering workflow.
 * Each step specifies an operation identifier, dynamic configuration parameters,
 * optional modular base ring preservation ($\mathbb{Z}/m\mathbb{Z}$), and alphabet bounds.
 *
 * Algorithmic Complexity:
 * - Parsing/Validation: $O(P)$ where $P$ is parameter field cardinality.
 */
export const RecipeStepSchema = Schema.Struct({
  /** 1-based sequential step index. */
  stepNumber: Schema.Number,
  /** Canonical descriptive operational name of the cipher transform. */
  operation: Schema.String,
  /** Parameter key-value record passed to the transform. */
  parameters: Schema.Record({ key: Schema.String, value: Schema.Unknown }),
  /** Target alphabet for the operation. */
  targetAlphabet: Schema.optional(Schema.Literal("hebrew", "greek", "latin")),
  /** Modulus ring base (default 22 for Hebrew). */
  modulus: Schema.optional(Schema.Number),
  /** Human-readable explanation of this step. */
  description: Schema.optional(Schema.String),
});

/**
 * Strongly typed representation of an individual operational step in a deciphering recipe.
 */
export type RecipeStep = Schema.Schema.Type<typeof RecipeStepSchema>;

/**
 * Effect Schema for an invariant assertion executed post-step or post-pipeline.
 *
 * Asserts that the intermediate or final matrix state adheres to historical,
 * numerical, or paleographic invariants (e.g. Grand Total $\Sigma = 3916$,
 * Unimodular Determinant $\det(M) = \pm 1$, or Frobenius Velocity convergence).
 *
 * Algorithmic Complexity:
 * - Validation Complexity: $O(1)$.
 */
export const RecipeAssertionSchema = Schema.Struct({
  /** Type of mathematical invariant to assert. */
  type: Schema.Literal("grandTotal", "determinant", "frobeniusVelocityMax", "exactSubstring", "trace"),
  /** Expected value (numeric sum or string substring). */
  expectedValue: Schema.Union(Schema.Number, Schema.String),
  /** Numerical tolerance for floating-point metrics (default 1e-6). */
  tolerance: Schema.optional(Schema.Number),
});

/**
 * Strongly typed representation of an invariant assertion within a deciphering recipe.
 */
export type RecipeAssertion = Schema.Schema.Type<typeof RecipeAssertionSchema>;

/**
 * Master Effect Schema for an executable Deciphering Recipe.
 *
 * Models a declarative, version-controlled specification of a multi-stage
 * deciphering workflow for offline cryptanalysis and matrix transformations.
 *
 * Mathematical Properties:
 * - Non-empty transformation sequence: $|\mathcal{S}| \ge 1$.
 * - Ring preservation across Hebrew letter spaces: $\mathbb{Z}/22\mathbb{Z}$.
 * - Invariant assertions validated against matrix ground truths.
 *
 * Algorithmic Complexity:
 * - Parsing & Validation: $O(S)$ where $S = |\text{steps}|$.
 *
 * @example
 * ```typescript
 * const recipe = parseDecipheringRecipe({
 *   schemaVersion: "1.0.0",
 *   id: "recipe-isaiah-atbash",
 *   name: "Isaiah Atbash Inversion",
 *   steps: [{
 *     stepNumber: 1,
 *     operation: "albamReciprocalSubstitution",
 *     parameters: { alphabet: "hebrew-22" }
 *   }]
 * });
 * ```
 */
export const DecipheringRecipeSchema = Schema.Struct({
  /** Semantic version of recipe schema (strictly "1.0.0"). */
  schemaVersion: Schema.Literal("1.0.0"),
  /** Unique UUID or slug of the recipe. */
  id: Schema.String,
  /** Descriptive name of the recipe. */
  name: Schema.String,
  /** Author or discoverer of the recipe. */
  author: Schema.optional(Schema.String),
  /** High-level description of the workflow. */
  description: Schema.optional(Schema.String),
  /** Historical cipher classification. */
  targetCipherType: Schema.optional(Schema.String),
  /** Ordered, non-empty list of transformation steps. */
  steps: Schema.NonEmptyArray(RecipeStepSchema),
  /** Optional invariant assertions evaluated during or after execution. */
  assertions: Schema.optional(Schema.Array(RecipeAssertionSchema)),
  /** ISO timestamp when recipe was authored. */
  createdAt: Schema.optional(Schema.String),
});

/**
 * Strongly typed representation of an executable Deciphering Recipe.
 */
export type DecipheringRecipe = Schema.Schema.Type<typeof DecipheringRecipeSchema>;

/**
 * Validation summary descriptor providing a non-throwing audit result.
 */
export interface RecipeValidationResult {
  /** True if the input fully conforms to DecipheringRecipeSchema; false otherwise. */
  readonly isValid: boolean;
  /** Detailed array of failure messages when isValid is false, or empty array when valid. */
  readonly errors: readonly string[];
}

/**
 * Parses and validates raw untrusted input against DecipheringRecipeSchema.
 * Throws `RecipeSchemaParseError` upon validation failure.
 */
export type ParseDecipheringRecipeFn = (input: unknown) => DecipheringRecipe;

/**
 * Validates raw input returning a non-throwing validation summary.
 */
export type ValidateDecipheringRecipeFn = (input: unknown) => RecipeValidationResult;
