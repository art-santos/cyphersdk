import { R as RecipeExecutorOptions, D as DecipheringRecipe, E as ExportedRecipeEnvelope, a as RecipeExecutionResult, P as ParseDecipheringRecipeFn, V as ValidateDecipheringRecipeFn, b as ExecuteRecipeFn, C as ComputeRecipeHashFn, c as ExportRecipeToEnvelopeFn, I as ImportRecipeFromEnvelopeFn, d as ExportRecipeToFileFn, e as ImportRecipeFromFileFn } from './recipe-export-import-k5Afp4Qs.cjs';
export { f as DecipheringRecipeSchema, O as OperationHandler, g as RecipeAssertion, h as RecipeAssertionError, i as RecipeAssertionSchema, j as RecipeExecutionError, k as RecipeExecutor, l as RecipeExecutorInterface, m as RecipeIntegrityError, n as RecipeSchemaParseError, o as RecipeStep, p as RecipeStepSchema, q as RecipeValidationResult, S as StepExecutionRecord, r as canonicalJsonStringify, s as computeDeterminant, t as computeFrobeniusDifference, u as computeGrandTotal, v as computeRecipeHash, w as computeTrace, x as deepFreeze, y as executeRecipe, z as exportRecipeToEnvelope, A as exportRecipeToFile, B as importRecipeFromEnvelope, F as importRecipeFromFile, G as mod22, H as parseDecipheringRecipe, J as rotateMatrix, K as safeMod, L as transposeMatrix, M as validateDecipheringRecipe } from './recipe-export-import-k5Afp4Qs.cjs';
import 'effect';

/**
 * Type contracts and domain interfaces for the Executable Deciphering Recipes Subsystem Facade.
 *
 * Consolidates all schema types, pipeline execution interfaces, serialization envelopes,
 * and error signatures into a unified public type module.
 *
 * @module @geometry/matrix-sdk/recipes/types
 */

/**
 * Consolidated public facade interface providing unified developer access to all
 * recipe validation, execution, and serialization capabilities.
 */
interface RecipesFacadeInterface {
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
interface ExecuteWorkflowOptions extends RecipeExecutorOptions {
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
interface ExecuteWorkflowResult {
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
type ExecuteRecipeWorkflowFn = (recipeInput: unknown, initialMatrix: readonly (readonly number[])[], options?: ExecuteWorkflowOptions) => Promise<ExecuteWorkflowResult>;

/**
 * High-level orchestration helpers and consolidated logic for Executable Deciphering Recipes.
 *
 * Provides the unified facade implementation, exposing convenience workflows and
 * re-exporting core capabilities across schema validation, dynamic execution,
 * and cryptographic serialization.
 *
 * @module @geometry/matrix-sdk/recipes/facade
 */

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
declare const executeRecipeWorkflow: ExecuteRecipeWorkflowFn;
/**
 * Singleton instance of RecipesFacadeInterface providing a consolidated object namespace.
 */
declare const recipesFacade: RecipesFacadeInterface;

export { ComputeRecipeHashFn, DecipheringRecipe, ExecuteRecipeFn, type ExecuteRecipeWorkflowFn, type ExecuteWorkflowOptions, type ExecuteWorkflowResult, ExportRecipeToEnvelopeFn, ExportRecipeToFileFn, ExportedRecipeEnvelope, ImportRecipeFromEnvelopeFn, ImportRecipeFromFileFn, ParseDecipheringRecipeFn, RecipeExecutionResult, RecipeExecutorOptions, type RecipesFacadeInterface, ValidateDecipheringRecipeFn, executeRecipeWorkflow, recipesFacade };
