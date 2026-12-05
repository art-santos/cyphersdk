/**
 * Type contracts and domain interfaces for the Executable Deciphering Recipes Subsystem Facade.
 *
 * Consolidates all schema types, pipeline execution interfaces, serialization envelopes,
 * and error signatures into a unified public type module.
 *
 * @module @geometry/matrix-sdk/recipes/types
 */

// Re-export Schema Types & Error
export {
  DecipheringRecipeSchema,
  RecipeAssertionSchema,
  RecipeSchemaParseError,
  RecipeStepSchema,
  type DecipheringRecipe,
  type ParseDecipheringRecipeFn,
  type RecipeAssertion,
  type RecipeStep,
  type RecipeValidationResult,
  type ValidateDecipheringRecipeFn,
} from "./deciphering-recipe-schema/index.ts";

// Re-export Executor Types & Errors
export {
  RecipeAssertionError,
  RecipeExecutionError,
  type ExecuteRecipeFn,
  type OperationHandler,
  type RecipeExecutionResult,
  type RecipeExecutorInterface,
  type RecipeExecutorOptions,
  type StepExecutionRecord,
} from "./recipe-executor/index.ts";

// Re-export Export/Import Serialization Types & Error
export {
  RecipeIntegrityError,
  type ComputeRecipeHashFn,
  type ExportedRecipeEnvelope,
  type ExportRecipeToEnvelopeFn,
  type ExportRecipeToFileFn,
  type ImportRecipeFromEnvelopeFn,
  type ImportRecipeFromFileFn,
} from "./recipe-export-import/index.ts";

import type {
  DecipheringRecipe,
  ParseDecipheringRecipeFn,
  RecipeValidationResult,
  ValidateDecipheringRecipeFn,
} from "./deciphering-recipe-schema/index.ts";
import type {
  ExecuteRecipeFn,
  RecipeExecutionResult,
  RecipeExecutorInterface,
  RecipeExecutorOptions,
} from "./recipe-executor/index.ts";
import type {
  ComputeRecipeHashFn,
  ExportedRecipeEnvelope,
  ExportRecipeToEnvelopeFn,
  ExportRecipeToFileFn,
  ImportRecipeFromEnvelopeFn,
  ImportRecipeFromFileFn,
} from "./recipe-export-import/index.ts";

/**
 * Consolidated public facade interface providing unified developer access to all
 * recipe validation, execution, and serialization capabilities.
 */
export interface RecipesFacadeInterface {
  /**
   * Parses and validates raw untrusted input against DecipheringRecipeSchema.
   * Throws `RecipeSchemaParseError` upon validation failure.
   */
  readonly parseDecipheringRecipe: ParseDecipheringRecipeFn;

  /**
   * Validates raw untrusted input against DecipheringRecipeSchema without throwing.
   */
  readonly validateDecipheringRecipe: ValidateDecipheringRecipeFn;

  /**
   * Executes a deciphering recipe against an initial 2D numerical matrix.
   */
  readonly executeRecipe: ExecuteRecipeFn;

  /**
   * Computes a deterministic canonical SHA-256 hash for a deciphering recipe.
   */
  readonly computeRecipeHash: ComputeRecipeHashFn;

  /**
   * Serializes a validated deciphering recipe into a tamper-evident cryptographic envelope.
   */
  readonly exportRecipeToEnvelope: ExportRecipeToEnvelopeFn;

  /**
   * Rehydrates and cryptographically validates a deciphering recipe from an envelope.
   */
  readonly importRecipeFromEnvelope: ImportRecipeFromEnvelopeFn;

  /**
   * Serializes and writes an exported recipe envelope to disk.
   */
  readonly exportRecipeToFile: ExportRecipeToFileFn;

  /**
   * Reads and rehydrates a recipe envelope from a JSON file on disk.
   */
  readonly importRecipeFromFile: ImportRecipeFromFileFn;
}

/**
 * High-level orchestration options for end-to-end recipe workflow execution.
 */
export interface ExecuteWorkflowOptions extends RecipeExecutorOptions {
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
 * High-level result record of an orchestrated end-to-end recipe workflow execution.
 */
export interface ExecuteWorkflowResult {
  /**
   * Validated deciphering recipe model.
   */
  readonly recipe: DecipheringRecipe;

  /**
   * Cryptographic envelope containing the recipe.
   */
  readonly envelope: ExportedRecipeEnvelope;

  /**
   * Execution result across all transformation steps and assertions.
   */
  readonly execution: RecipeExecutionResult;
}

/**
 * Orchestrated functional workflow function signature.
 */
export type ExecuteRecipeWorkflowFn = (
  recipeInput: unknown,
  initialMatrix: readonly (readonly number[])[],
  options?: ExecuteWorkflowOptions
) => Promise<ExecuteWorkflowResult>;
