/**
 * High-level orchestration helpers and consolidated logic for Executable Deciphering Recipes.
 *
 * Provides the unified facade implementation, exposing convenience workflows and
 * re-exporting core capabilities across schema validation, dynamic execution,
 * and cryptographic serialization.
 *
 * @module @geometry/matrix-sdk/recipes/facade
 */

import {
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  type DecipheringRecipe,
} from "./deciphering-recipe-schema/index.ts";
import {
  RecipeExecutor,
  executeRecipe,
  type RecipeExecutionResult,
} from "./recipe-executor/index.ts";
import {
  computeRecipeHash,
  exportRecipeToEnvelope,
  exportRecipeToFile,
  importRecipeFromEnvelope,
  importRecipeFromFile,
  type ExportedRecipeEnvelope,
} from "./recipe-export-import/index.ts";
import type {
  ExecuteRecipeWorkflowFn,
  ExecuteWorkflowOptions,
  ExecuteWorkflowResult,
  RecipesFacadeInterface,
} from "./recipes-facade.types.ts";

/**
 * Orchestrates a complete end-to-end deciphering recipe lifecycle workflow:
 * 1. Validates and parses untrusted input into a frozen `DecipheringRecipe`.
 * 2. Generates a tamper-evident `ExportedRecipeEnvelope` with SHA-256 verification.
 * 3. Executes the multi-step transformation pipeline against the initial matrix.
 *
 * Mathematical Guarantee:
 * Every transformation preserves the underlying alphabet ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(S \times R \times C)$ where $S$ is step count and $R \times C$ is matrix dimension.
 * - Space Complexity: $O(S \times R \times C)$ for immutable step-by-step history retention.
 *
 * @param recipeInput Raw untrusted recipe object or JSON structure.
 * @param initialMatrix 2D numerical input matrix to transform.
 * @param options Optional executor configuration (step limits, trace logging).
 * @returns Consolidated record containing validated recipe, cryptographic envelope, and execution results.
 * @throws {RecipeSchemaParseError} If the recipe input fails schema validation.
 * @throws {RecipeExecutionError} If any step operation fails during transformation.
 * @throws {RecipeAssertionError} If any invariant assertion is violated.
 *
 * @example
 * ```typescript
 * const { recipe, envelope, execution } = await executeRecipeWorkflow(
 *   {
 *     schemaVersion: "1.0.0",
 *     id: "sample-workflow",
 *     name: "Sample Workflow",
 *     steps: [{ stepNumber: 1, operation: "singlestepshift", parameters: { shift: 3 } }],
 *   },
 *   [[0, 1], [2, 3]]
 * );
 * console.log(execution.finalMatrix); // [[3, 4], [5, 6]]
 * ```
 */
export const executeRecipeWorkflow: ExecuteRecipeWorkflowFn = async (
  recipeInput: unknown,
  initialMatrix: readonly (readonly number[])[],
  options?: ExecuteWorkflowOptions
): Promise<ExecuteWorkflowResult> => {
  const recipe: DecipheringRecipe = parseDecipheringRecipe(recipeInput);
  const envelope: ExportedRecipeEnvelope = exportRecipeToEnvelope(recipe);
  const execution: RecipeExecutionResult = await executeRecipe(recipe, initialMatrix, options);

  const result: ExecuteWorkflowResult = Object.freeze({
    recipe,
    envelope,
    execution,
  });

  return result;
};

/**
 * Singleton instance of RecipesFacadeInterface providing a consolidated object namespace.
 */
export const recipesFacade: RecipesFacadeInterface = Object.freeze({
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  executeRecipe,
  computeRecipeHash,
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  exportRecipeToFile,
  importRecipeFromFile,
});

// Re-export Schema Implementation
export {
  deepFreeze,
  mod22,
  parseDecipheringRecipe,
  validateDecipheringRecipe,
} from "./deciphering-recipe-schema/index.ts";

// Re-export Executor Implementation
export {
  RecipeExecutor,
  computeDeterminant,
  computeFrobeniusDifference,
  computeGrandTotal,
  computeTrace,
  executeRecipe,
  rotateMatrix,
  safeMod,
  transposeMatrix,
} from "./recipe-executor/index.ts";

// Re-export Serialization Implementation
export {
  canonicalJsonStringify,
  computeRecipeHash,
  exportRecipeToEnvelope,
  exportRecipeToFile,
  importRecipeFromEnvelope,
  importRecipeFromFile,
} from "./recipe-export-import/index.ts";
