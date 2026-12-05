/**
 * @file recipe.models.ts
 * @description Axiomatic type definitions for the Deciphering Recipes subsystem.
 *
 * All models enforce deep immutability and define formal data shapes for
 * multi-step matrix cipher transformations in quotient ring $\mathbb{Z}/22\mathbb{Z}$.
 * Zero runtime code. Zero external dependencies.
 */

/**
 * Representation of a single transformation step in a deciphering recipe.
 */
export interface RecipeStep {
  /** 1-based sequential step index. */
  readonly stepNumber: number;
  /** Canonical name of the cipher operation (e.g. "singlestepshift", "atbash"). */
  readonly operation: string;
  /** Parameter map passed to the transformation handler. */
  readonly parameters: Readonly<Record<string, unknown>>;
  /** Optional target alphabet system. */
  readonly targetAlphabet?: "hebrew" | "greek" | "latin";
  /** Modular base ring (defaults to 22 for Hebrew). */
  readonly modulus?: number;
  /** Human-readable explanation of this step. */
  readonly description?: string;
}

/**
 * Invariant assertion validated post-step or post-pipeline.
 */
export interface RecipeAssertion {
  /** Mathematical invariant property to assert. */
  readonly type: "grandTotal" | "determinant" | "frobeniusVelocityMax" | "exactSubstring" | "trace";
  /** Ground truth target value. */
  readonly expectedValue: number | string;
  /** Numerical tolerance for floating-point calculations. */
  readonly tolerance?: number;
}

/**
 * Version-controlled declarative specification of a multi-stage deciphering recipe.
 */
export interface DecipheringRecipe {
  /** Schema specification version, strictly "1.0.0". */
  readonly schemaVersion: string;
  /** Unique machine identifier of the recipe. */
  readonly id: string;
  /** Human-readable display title. */
  readonly name: string;
  /** Detailed paleographic or operational overview. */
  readonly description?: string;
  /** Originating author or cipher research group. */
  readonly author?: string;
  /** Base alphabet modulus ring. */
  readonly initialModulus?: number;
  /** Non-empty array of transformation steps ($|\mathcal{S}| \ge 1$). */
  readonly steps: readonly RecipeStep[];
  /** Optional suite of mathematical invariant assertions. */
  readonly assertions?: readonly RecipeAssertion[];
  /** Categorical discovery tags. */
  readonly tags?: readonly string[];
}

/**
 * Detailed diagnostic trace record for a single executed recipe step.
 */
export interface StepExecutionRecord {
  /** 1-based step sequence index. */
  readonly stepNumber: number;
  /** Applied operation descriptor. */
  readonly operation: string;
  /** State of matrix prior to transformation. */
  readonly inputMatrix: readonly (readonly number[])[];
  /** State of matrix following transformation. */
  readonly outputMatrix: readonly (readonly number[])[];
  /** Execution elapsed time in milliseconds. */
  readonly durationMs: number;
}

/**
 * Terminal execution output of a multi-step deciphering recipe.
 */
export interface RecipeExecutionResult {
  /** Identifier of the executed recipe. */
  readonly recipeId: string;
  /** Descriptive human-readable name of the executed recipe. */
  readonly recipeName: string;
  /** Final transformed matrix state in Ring $\mathbb{Z}/22\mathbb{Z}$. */
  readonly finalMatrix: readonly (readonly number[])[];
  /** Complete historical trajectory of step-by-step transformations. */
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
 * Tamper-evident cryptographic envelope for sharing serialized recipes.
 */
export interface ExportedRecipeEnvelope {
  /** Canonical envelope format identifier. */
  readonly format: "geometry-matrix-recipe-v1";
  /** 64-character lowercase hexadecimal SHA-256 digest of the canonicalized recipe payload. */
  readonly sha256: string;
  /** Canonical ISO-8601 creation timestamp. */
  readonly exportedAt: string;
  /** Deeply frozen recipe domain object. */
  readonly recipe: DecipheringRecipe;
}

/**
 * Pre-flight audit outcome for untrusted recipe validation.
 */
export interface RecipeValidationResult {
  /** True if recipe satisfies all schema constraints. */
  readonly isValid: boolean;
  /** Readonly list of descriptive error strings if validation failed. */
  readonly errors: readonly string[];
}

/**
 * Configuration options for the recipe execution engine.
 */
export interface RecipeExecutorOptions {
  /** Whether to halt execution upon first assertion failure. */
  readonly stopOnAssertionFailure?: boolean;
  /** Maximum allowable step count. */
  readonly maxSteps?: number;
  /** Whether to capture intermediate diagnostic traces. */
  readonly enableTraceLogging?: boolean;
}

/**
 * Input configuration options for high-level workflow orchestration.
 */
export interface ExecuteWorkflowOptions extends RecipeExecutorOptions {}

/**
 * Consolidated outcome of an end-to-end recipe workflow.
 */
export interface ExecuteWorkflowResult {
  /** Parsed and validated recipe domain model. */
  readonly recipe: DecipheringRecipe;
  /** Cryptographic tamper-evident envelope. */
  readonly envelope: ExportedRecipeEnvelope;
  /** Final execution results and matrix snapshots. */
  readonly execution: RecipeExecutionResult;
}
