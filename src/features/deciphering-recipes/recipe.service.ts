/**
 * @file recipe.service.ts
 * @description Constructive proof and execution engine for Deciphering Recipes.
 *
 * Implements deterministic transformation pipelines over Ring $\mathbb{Z}/22\mathbb{Z}$,
 * cryptographic envelope hashing, schema validation, and invariant assertion checks.
 */

import { safeMod22 } from "../../shared/ring-z22z.ts";
import { deepFreeze } from "../../shared/deep-freeze.ts";
import {
  parseDecipheringRecipe as baseParseRecipe,
  validateDecipheringRecipe as baseValidateRecipe,
} from "../../recipes/deciphering-recipe-schema/deciphering-recipe-schema.ts";
import {
  executeRecipe as baseExecuteRecipe,
} from "../../recipes/recipe-executor/recipe-executor.ts";
import {
  exportRecipeToEnvelope as baseExportEnvelope,
  importRecipeFromEnvelope as baseImportEnvelope,
  computeRecipeHash as baseComputeHash,
} from "../../recipes/recipe-export-import/recipe-export-import.ts";
import type {
  DecipheringRecipe,
  ExportedRecipeEnvelope,
  RecipeExecutionResult,
  RecipeExecutorOptions,
  RecipeValidationResult,
} from "./recipe.models.ts";

/**
 * Computes canonical Euclidean modulo residue in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Enforces the non-negative bounded invariant:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Arbitrary integer coordinate, gematria value, or scalar shift.
 * @returns Non-negative residue in $[0, 21]$.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { mod22 } from "./recipe.service.ts";
 *
 * console.log(mod22(-3)); // 19
 * console.log(mod22(22)); // 0
 * ```
 */
export function mod22(n: number): number {
  return safeMod22(n);
}

/**
 * Validates and parses untrusted raw recipe input into a validated, deeply frozen DecipheringRecipe.
 *
 * Mathematical & Architectural Guarantees:
 * - Schema version must be strictly "1.0.0".
 * - Step sequence must be non-empty ($|\mathcal{S}| \ge 1$).
 * - Deep immutability enforced on output.
 *
 * @param input Raw untrusted JSON payload or object.
 * @returns Validated, deeply frozen DecipheringRecipe.
 * @throws {RecipeSchemaParseError} If schema validation fails.
 *
 * @complexity $O(S)$ where $S$ is step count.
 *
 * @example
 * ```typescript
 * import { parseDecipheringRecipe } from "./recipe.service.ts";
 *
 * const recipe = parseDecipheringRecipe({
 *   schemaVersion: "1.0.0",
 *   id: "rec-01",
 *   name: "Atbash Inversion",
 *   steps: [{ stepNumber: 1, operation: "singlestepshift", parameters: { shift: 1 } }]
 * });
 * console.log(recipe.id); // "rec-01"
 * ```
 */
export function parseDecipheringRecipe(input: unknown): DecipheringRecipe {
  return baseParseRecipe(input) as unknown as DecipheringRecipe;
}

/**
 * Validates an untrusted recipe payload without throwing an exception.
 *
 * @param input Raw untrusted payload.
 * @returns Validation outcome with boolean flag and diagnostic error messages.
 *
 * @complexity $O(S)$ where $S$ is step count.
 *
 * @example
 * ```typescript
 * import { validateDecipheringRecipe } from "./recipe.service.ts";
 *
 * const audit = validateDecipheringRecipe({ schemaVersion: "invalid" });
 * console.log(audit.isValid); // false
 * ```
 */
export function validateDecipheringRecipe(input: unknown): RecipeValidationResult {
  const result = baseValidateRecipe(input);
  return {
    isValid: result.isValid,
    errors: result.errors,
  };
}

/**
 * Computes the deterministic SHA-256 cryptographic digest of a DecipheringRecipe.
 *
 * Follows RFC 8785 JSON Canonicalization Scheme (JCS) before hashing.
 *
 * @param recipe Validated recipe domain model.
 * @returns 64-character lowercase hexadecimal SHA-256 hash.
 *
 * @complexity $O(N)$ where $N$ is canonical string length.
 *
 * @example
 * ```typescript
 * import { computeRecipeHash } from "./recipe.service.ts";
 *
 * const hash = computeRecipeHash(recipe);
 * console.log(hash.length); // 64
 * ```
 */
export function computeRecipeHash(recipe: DecipheringRecipe): string {
  return baseComputeHash(recipe as Parameters<typeof baseComputeHash>[0]);
}

/**
 * Packages a validated deciphering recipe into a tamper-evident ExportedRecipeEnvelope.
 *
 * Computes a SHA-256 cryptographic checksum and stamps creation timestamp.
 *
 * @param recipe Validated recipe domain model.
 * @returns Deeply frozen cryptographic envelope.
 *
 * @complexity $O(N)$ where $N$ is recipe serialization size.
 *
 * @example
 * ```typescript
 * import { exportRecipeToEnvelope } from "./recipe.service.ts";
 *
 * const env = exportRecipeToEnvelope(recipe);
 * console.log(env.envelopeVersion); // "1.0.0"
 * ```
 */
export function exportRecipeToEnvelope(recipe: DecipheringRecipe): ExportedRecipeEnvelope {
  return baseExportEnvelope(recipe as Parameters<typeof baseExportEnvelope>[0]) as unknown as ExportedRecipeEnvelope;
}

/**
 * Imports and cryptographically verifies an ExportedRecipeEnvelope.
 *
 * Guarantees that the contained recipe has not been tampered with by recomputing
 * its SHA-256 digest and matching against the envelope header.
 *
 * @param envelope Untrusted envelope payload.
 * @returns Rehydrated, verified, and deeply frozen DecipheringRecipe.
 * @throws {RecipeIntegrityError} If hash verification fails.
 * @throws {RecipeSchemaParseError} If envelope format is invalid.
 *
 * @complexity $O(N)$ where $N$ is recipe serialization size.
 *
 * @example
 * ```typescript
 * import { importRecipeFromEnvelope } from "./recipe.service.ts";
 *
 * const recipe = importRecipeFromEnvelope(envelope);
 * console.log(recipe.name);
 * ```
 */
export function importRecipeFromEnvelope(envelope: unknown): DecipheringRecipe {
  return baseImportEnvelope(envelope) as unknown as DecipheringRecipe;
}

/**
 * Executes an executable deciphering recipe pipeline against an initial matrix.
 *
 * Guarantees:
 * - Deterministic transformation application preserving ring arithmetic:
 *   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 * - Invariant assertion verification post-execution.
 * - Complete audit trail with step history snapshots.
 *
 * @param recipe Validated deciphering recipe.
 * @param initialMatrix 2D numerical input matrix.
 * @param options Optional executor limits and trace configuration.
 * @returns Complete execution record with transformed final matrix and step metrics.
 *
 * @complexity $O(S \times R \times C)$ where $S$ is step count and $R \times C$ is matrix dimensions.
 *
 * @example
 * ```typescript
 * import { executeRecipe } from "./recipe.service.ts";
 *
 * const result = await executeRecipe(recipe, [[0, 1], [2, 3]]);
 * console.log(result.success); // true
 * ```
 */
export async function executeRecipe(
  recipe: DecipheringRecipe,
  initialMatrix: readonly (readonly number[])[],
  options?: RecipeExecutorOptions
): Promise<RecipeExecutionResult> {
  const res = await baseExecuteRecipe(
    recipe as Parameters<typeof baseExecuteRecipe>[0],
    initialMatrix,
    options
  );
  return deepFreeze(res as unknown as RecipeExecutionResult);
}
