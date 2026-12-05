/**
 * @file Executable Deciphering Recipes Facade Barrel
 * @module @geometry/matrix-sdk/recipes
 *
 * ## The 50-Step Deciphering Lifecycle: Step 48 (Executable Deciphering Recipes Facade Barrel)
 *
 * The Executable Deciphering Recipes subsystem provides a declarative, version-controlled,
 * and cryptographically verifiable framework for historical cryptanalysis workflows. It enables
 * multi-step matrix cipher transformations (Atbash, Albam, Caesar, Scytale, columnar transposition,
 * rotor permutations) to be authored, serialized, transported, and executed deterministically
 * across offline environments.
 *
 * ### Mathematical Foundations: Ring $\mathbb{Z}/22\mathbb{Z}$ Preservation
 *
 * All transformations and modular arithmetic operations preserve the canonical 22-letter
 * Hebrew alphabet space as a quotient ring:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Mathematical invariants asserted across recipe stages include:
 * 1. **Grand Total Invariant:** $\Sigma = \sum_{i,j} M_{i,j} = 3916$
 * 2. **Unimodular Determinant:** $\det(M) = \pm 1$
 * 3. **Frobenius Velocity Convergence:** $\|M_k - M_{k-1}\|_F \le \epsilon$
 *
 * ### Subsystem Architecture
 *
 * This facade serves as the single public entry point for:
 * - **Schema & Validation:** Declarative Effect Schemas with compile-time type extraction.
 * - **Dynamic Pipeline Execution:** Functional and class-based executors with step-by-step audit logging.
 * - **Serialization & Integrity:** Deterministic canonical JSON encoding with SHA-256 envelopes.
 * - **High-Level Workflow Orchestration:** One-line parse $\to$ envelope $\to$ execute pipelines.
 *
 * @example
 * ```typescript
 * import {
 *   parseDecipheringRecipe,
 *   exportRecipeToEnvelope,
 *   importRecipeFromEnvelope,
 *   executeRecipe,
 *   type DecipheringRecipe,
 * } from "@geometry/matrix-sdk/recipes";
 *
 * // 1. Author raw recipe
 * const raw = {
 *   schemaVersion: "1.0.0",
 *   id: "recipe-01",
 *   name: "Single Step Shift Pipeline",
 *   steps: [{ stepNumber: 1, operation: "singlestepshift", parameters: { shift: 3 } }],
 * };
 *
 * // 2. Validate, envelope, and execute
 * const recipe: DecipheringRecipe = parseDecipheringRecipe(raw);
 * const envelope = exportRecipeToEnvelope(recipe);
 * const rehydrated = importRecipeFromEnvelope(envelope);
 * const result = await executeRecipe(rehydrated, [[0, 1], [2, 3]]);
 * console.log(result.finalMatrix); // [[3, 4], [5, 6]]
 * ```
 */

// IMPLEMENTER INSTRUCTIONS:
// 1. Maintain clean namespace re-export discipline with zero state pollution.
// 2. Do not introduce circular dependencies between sub-quads.
// 3. Keep strict zero-any governance and zero TypeScript suppressions.

// ============================================================================
// 1. Deciphering Recipe Schemas, Validators, and Types (TB-123)
// ============================================================================

export {
  DecipheringRecipeSchema,
  RecipeAssertionSchema,
  RecipeSchemaParseError,
  RecipeStepSchema,
  deepFreeze,
  mod22,
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  type DecipheringRecipe,
  type ParseDecipheringRecipeFn,
  type RecipeAssertion,
  type RecipeStep,
  type RecipeValidationResult,
  type ValidateDecipheringRecipeFn,
} from "./deciphering-recipe-schema/index.ts";

// ============================================================================
// 2. Dynamic Pipeline Recipe Executor (TB-124)
// ============================================================================

export {
  RecipeAssertionError,
  RecipeExecutionError,
  RecipeExecutor,
  computeDeterminant,
  computeFrobeniusDifference,
  computeGrandTotal,
  computeTrace,
  executeRecipe,
  rotateMatrix,
  safeMod,
  transposeMatrix,
  type ExecuteRecipeFn,
  type OperationHandler,
  type RecipeExecutionResult,
  type RecipeExecutorInterface,
  type RecipeExecutorOptions,
  type StepExecutionRecord,
} from "./recipe-executor/index.ts";

// ============================================================================
// 3. Cryptographic Serialization & File Storage Envelopes (TB-125)
// ============================================================================

export {
  RecipeIntegrityError,
  canonicalJsonStringify,
  computeRecipeHash,
  exportRecipeToEnvelope,
  exportRecipeToFile,
  importRecipeFromEnvelope,
  importRecipeFromFile,
  type ComputeRecipeHashFn,
  type ExportedRecipeEnvelope,
  type ExportRecipeToEnvelopeFn,
  type ExportRecipeToFileFn,
  type ImportRecipeFromEnvelopeFn,
  type ImportRecipeFromFileFn,
} from "./recipe-export-import/index.ts";

// ============================================================================
// 4. Consolidated Facade Orchestration Helpers & Types (TB-126)
// ============================================================================

export {
  executeRecipeWorkflow,
  recipesFacade,
} from "./recipes-facade.ts";

export type {
  ExecuteRecipeWorkflowFn,
  ExecuteWorkflowOptions,
  ExecuteWorkflowResult,
  RecipesFacadeInterface,
} from "./recipes-facade.types.ts";
