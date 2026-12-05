import { Schema } from "effect";
import type { DecipheringRecipe, RecipeStep } from "../deciphering-recipe-schema/deciphering-recipe-schema.types.ts";

/**
 * Thrown when an operational transform fails during recipe execution.
 *
 * Encapsulates pipeline dispatch and operational failures encountered during
 * the transformation of intermediate matrix states.
 *
 * Mathematical Invariant:
 * $$\exists e \in \mathcal{E}_{\text{execution}} \iff \neg \text{isExecutable}(T_k, M_{k-1})$$
 *
 * @example
 * ```typescript
 * throw new RecipeExecutionError({
 *   recipeId: "recipe-affine-01",
 *   stepNumber: 2,
 *   operation: "unknownTransform",
 *   message: "Unknown or unregistered operation: 'unknownTransform' at step 2",
 * });
 * ```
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
 * Thrown when a recipe assertion fails against intermediate or final matrix state.
 *
 * Encapsulates invariant violations when evaluating mathematical, numerical, or
 * paleographic assertions (e.g. Grand Total $\Sigma = 3916$, Determinant $\det(M) = \pm 1$,
 * or Frobenius Velocity thresholds).
 *
 * Mathematical Invariant:
 * $$\text{AssertionError} \iff |\text{actual} - \text{expected}| > \epsilon$$
 *
 * @example
 * ```typescript
 * throw new RecipeAssertionError({
 *   recipeId: "recipe-isaiah-atbash",
 *   stepNumber: 3,
 *   assertionType: "grandTotal",
 *   expected: 3916,
 *   actual: 3920,
 *   message: "Assertion 'grandTotal' failed: expected 3916, received 3920",
 * });
 * ```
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
 * Snapshot of a single step execution within the recipe pipeline.
 *
 * Records intermediate matrix states before and after the operational transform,
 * along with wall-clock execution duration in milliseconds.
 *
 * Mathematical Model:
 * $$M_k = T_k(M_{k-1}, \theta_k) \pmod m$$
 */
export interface StepExecutionRecord {
  /** Sequential 1-based step number. */
  readonly stepNumber: number;
  /** Name of the executed cryptographic or geometric operation. */
  readonly operation: string;
  /** Input matrix prior to step transform. */
  readonly inputMatrix: readonly (readonly number[])[];
  /** Output matrix produced by step transform. */
  readonly outputMatrix: readonly (readonly number[])[];
  /** Execution wall time in milliseconds. */
  readonly durationMs: number;
}

/**
 * Comprehensive execution summary and result payload.
 *
 * Encapsulates the entire lifecycle output of executing a `DecipheringRecipe`,
 * including intermediate snapshots, final matrix state, performance metrics,
 * and invariant validation status.
 */
export interface RecipeExecutionResult {
  /** Identifier of the executed recipe. */
  readonly recipeId: string;
  /** Descriptive human-readable name of the executed recipe. */
  readonly recipeName: string;
  /** Final matrix state after completing all pipeline steps. */
  readonly finalMatrix: readonly (readonly number[])[];
  /** Ordered history of intermediate step execution snapshots. */
  readonly stepRecords: readonly StepExecutionRecord[];
  /** Cumulative execution wall time across all steps in milliseconds. */
  readonly totalDurationMs: number;
  /** True if all defined assertions passed successfully. */
  readonly assertionsPassed: boolean;

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * Execution options for RecipeExecutor.
 */
export interface RecipeExecutorOptions {
  /**
   * If true, halts execution upon first assertion failure (default: true).
   * If false, execution continues and `assertionsPassed` is marked false.
   */
  readonly stopOnAssertionFailure?: boolean;
  /**
   * Custom maximum steps threshold.
   */
  readonly maxSteps?: number;
  /**
   * Whether to enable console diagnostic trace logging.
   */
  readonly enableTraceLogging?: boolean;
}

/**
 * Operation handler function signature for extensible transform dispatcher.
 *
 * Maps an input numerical matrix in Ring $\mathbb{Z}/m\mathbb{Z}$ to an output matrix
 * according to step parameters.
 */
export type OperationHandler = (
  matrix: readonly (readonly number[])[],
  parameters: Readonly<Record<string, unknown>>,
  step: RecipeStep
) => readonly (readonly number[])[];

/**
 * Interface contract for RecipeExecutor.
 */
export interface RecipeExecutorInterface {
  /**
   * Executes a deciphering recipe across an input numerical matrix.
   *
   * @param recipe Declarative deciphering recipe definition.
   * @param inputMatrix Input numerical 2D matrix.
   * @param options Execution control options.
   * @returns Comprehensive execution result snapshot.
   */
  execute(
    recipe: DecipheringRecipe,
    inputMatrix: readonly (readonly number[])[],
    options?: RecipeExecutorOptions
  ): Promise<RecipeExecutionResult>;
}

/**
 * Pure standalone recipe execution function type.
 */
export type ExecuteRecipeFn = (
  recipe: DecipheringRecipe,
  inputMatrix: readonly (readonly number[])[],
  options?: RecipeExecutorOptions
) => Promise<RecipeExecutionResult>;
