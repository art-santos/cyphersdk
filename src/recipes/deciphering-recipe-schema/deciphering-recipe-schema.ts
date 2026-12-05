import { Either, ParseResult, Schema } from "effect";
import {
  DecipheringRecipeSchema,
  RecipeSchemaParseError,
  type DecipheringRecipe,
  type RecipeValidationResult,
} from "./deciphering-recipe-schema.types.ts";

/**
 * Canonical modulo reduction over the 22-letter Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 * Ensures that all numerical residues remain strictly bounded within $[0, 21]$.
 *
 * Mathematical Definition:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant time arithmetic.
 * - Space Complexity: $O(1)$ auxiliary space.
 *
 * @param n Any integer coordinate, letter index, or scalar shift.
 * @returns Bounded residue in the set $\{0, 1, \dots, 21\}$.
 *
 * @example
 * ```typescript
 * const residue = mod22(-5); // 17
 * const wrapped = mod22(22); // 0
 * ```
 */
export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Recursively freezes an object and all nested properties/arrays to enforce deep immutability.
 *
 * Prevents downstream consumers or pipeline runners from accidentally mutating
 * serialized recipe steps, parameter dictionaries, or assertion configurations.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(V)$ where $V$ is total object nodes and array elements.
 * - Space Complexity: $O(D)$ recursion depth where $D$ is maximum tree depth.
 *
 * @param obj Target data structure or primitive value.
 * @returns Deeply frozen reference to the input object.
 *
 * @example
 * ```typescript
 * const frozen = deepFreeze({ a: { b: 42 } });
 * Object.isFrozen(frozen.a); // true
 * ```
 */
export function deepFreeze<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  Object.freeze(obj);
  for (const key of Reflect.ownKeys(obj)) {
    const val = (obj as Record<string | symbol, unknown>)[key];
    if (val !== null && typeof val === "object" && !Object.isFrozen(val)) {
      deepFreeze(val);
    }
  }
  return obj;
}

/**
 * Extracts and formats error issues from an Effect schema parse error.
 *
 * @param parseError Effect ParseError instance.
 * @returns Readonly array of human-readable error descriptions.
 */
function formatParseIssues(parseError: ParseResult.ParseError): readonly string[] {
  const issues = ParseResult.ArrayFormatter.formatErrorSync(parseError);
  return Object.freeze(
    issues.map((issue) => {
      const path = issue.path.join(".");
      return path.length > 0 ? `[${path}] ${issue.message}` : issue.message;
    })
  );
}

/**
 * Safely extracts recipe ID string from an untrusted input payload if present.
 *
 * @param input Unknown raw candidate object.
 * @returns String ID if found, otherwise undefined.
 */
function extractRecipeId(input: unknown): string | undefined {
  if (
    typeof input === "object" &&
    input !== null &&
    "id" in input &&
    typeof (input as Record<string, unknown>).id === "string"
  ) {
    return (input as Record<string, unknown>).id as string;
  }
  return undefined;
}

/**
 * Parses and validates raw untrusted JSON input against `DecipheringRecipeSchema`.
 *
 * Mathematical & Architectural Guarantees:
 * - Validates schemaVersion is strictly "1.0.0".
 * - Ensures steps is a non-empty array: $|\mathcal{S}| \ge 1$.
 * - Enforces parameter dictionaries are structured objects.
 * - Freezes output deeply via `deepFreeze()` before returning.
 * - Throws strongly-typed `RecipeSchemaParseError` with diagnostic messages on failure.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(S \cdot P)$ where $S$ is step count and $P$ is parameter complexity.
 * - Space Complexity: $O(S \cdot P)$ to hold parsed frozen structures.
 *
 * @param input Untrusted raw JSON or dictionary payload.
 * @returns Validated, deeply frozen `DecipheringRecipe` domain model.
 * @throws {RecipeSchemaParseError} When payload violates schema structure or invariant bounds.
 *
 * @example
 * ```typescript
 * const raw = {
 *   schemaVersion: "1.0.0",
 *   id: "recipe-isaiah-atbash",
 *   name: "Isaiah Atbash Inversion",
 *   steps: [
 *     {
 *       stepNumber: 1,
 *       operation: "albamReciprocalSubstitution",
 *       parameters: { alphabet: "hebrew-22" },
 *     },
 *   ],
 * };
 *
 * const recipe = parseDecipheringRecipe(raw);
 * console.log(recipe.name); // "Isaiah Atbash Inversion"
 * console.log(Object.isFrozen(recipe)); // true
 * ```
 */
export function parseDecipheringRecipe(input: unknown): DecipheringRecipe {
  const result = Schema.decodeUnknownEither(DecipheringRecipeSchema)(input);

  if (Either.isLeft(result)) {
    const validationErrors = formatParseIssues(result.left);
    const recipeId = extractRecipeId(input);
    const message = `DecipheringRecipe validation failed: ${validationErrors.join("; ")}`;

    throw new RecipeSchemaParseError({
      recipeId,
      validationErrors: validationErrors as string[],
      message,
    });
  }

  return deepFreeze(result.right);
}

/**
 * Audits untrusted raw JSON input against `DecipheringRecipeSchema` returning a non-throwing result.
 *
 * Useful for pre-flight validation checks, form inputs, and batch recipe discovery pipelines
 * where throwing exceptions would disrupt loop processing.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(S \cdot P)$ where $S$ is step count and $P$ is parameter complexity.
 * - Space Complexity: $O(S \cdot P)$ for validation issue accumulation.
 *
 * @param input Untrusted raw JSON or dictionary payload.
 * @returns `RecipeValidationResult` object with `isValid` boolean and readonly `errors` list.
 *
 * @example
 * ```typescript
 * const result = validateDecipheringRecipe({ schemaVersion: "2.0.0" });
 * if (!result.isValid) {
 *   console.error("Errors:", result.errors);
 * }
 * ```
 */
export function validateDecipheringRecipe(input: unknown): RecipeValidationResult {
  const result = Schema.decodeUnknownEither(DecipheringRecipeSchema)(input);

  if (Either.isLeft(result)) {
    return {
      isValid: false,
      errors: formatParseIssues(result.left),
    };
  }

  return {
    isValid: true,
    errors: Object.freeze([]),
  };
}
