/**
 * Barrel export for RecipeExecutor (TB-124 Dynamic Deciphering Recipe Pipeline Executor Quad).
 *
 * Exposes the pure functional pipeline executor, the object-oriented RecipeExecutor class,
 * associated domain error tags, and type contracts.
 *
 * @module @geometry/matrix-sdk/recipes/recipe-executor
 */

export {
  RecipeExecutor,
  executeRecipe,
  safeMod,
  computeGrandTotal,
  computeDeterminant,
  computeTrace,
  computeFrobeniusDifference,
  transposeMatrix,
  rotateMatrix,
} from "./recipe-executor.ts";

export {
  RecipeExecutionError,
  RecipeAssertionError,
  type StepExecutionRecord,
  type RecipeExecutionResult,
  type RecipeExecutorOptions,
  type OperationHandler,
  type RecipeExecutorInterface,
  type ExecuteRecipeFn,
} from "./recipe-executor.types.ts";
