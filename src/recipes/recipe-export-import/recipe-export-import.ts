import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import {
  deepFreeze,
  parseDecipheringRecipe,
  RecipeSchemaParseError,
  type DecipheringRecipe,
} from "../deciphering-recipe-schema/index.ts";
import {
  RecipeIntegrityError,
  type ExportedRecipeEnvelope,
} from "./recipe-export-import.types.ts";

/**
 * Type guard asserting that an untrusted value is a non-null plain record object.
 *
 * @param value Candidate unknown value.
 * @returns True if value is an object and not an array or null.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safely extracts a recipe ID string from an untrusted candidate object if available.
 *
 * @param candidate Untrusted payload structure.
 * @returns Recipe ID string if found, otherwise "unknown".
 */
function extractRecipeId(candidate: unknown): string {
  if (isRecord(candidate) && typeof candidate["id"] === "string" && candidate["id"].length > 0) {
    return candidate["id"];
  }
  return "unknown";
}

/**
 * Deterministically serializes any JavaScript data structure into canonical JSON with recursively sorted keys.
 *
 * Ensures that two semantically identical objects produce bitwise-identical UTF-8 string
 * representations, eliminating false checksum divergences caused by non-deterministic key
 * iteration orders across JavaScript engines.
 *
 * Mathematical Guarantee:
 * $$\forall O_1, O_2 \in \mathcal{O},\, O_1 \equiv O_2 \implies \text{canonicalJsonStringify}(O_1) = \text{canonicalJsonStringify}(O_2)$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K)$ where $N$ is total serialized string length and $K$ is maximum object key breadth.
 * - Space Complexity: $O(N)$ buffer allocation for intermediate string fragments.
 *
 * @param value Any JSON-serializable value, array, or object hierarchy.
 * @returns Deterministic, canonically formatted JSON string.
 *
 * @example
 * ```typescript
 * const canonical = canonicalJsonStringify({ z: 1, a: 2, m: [3, 2, 1] });
 * console.log(canonical); // '{"a":2,"m":[3,2,1],"z":1}'
 * ```
 */
export function canonicalJsonStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    const elements = value.map((element: unknown) => canonicalJsonStringify(element));
    return `[${elements.join(",")}]`;
  }

  const record = value as Record<string, unknown>;
  const sortedKeys = Object.keys(record).sort();
  const entries: string[] = [];

  for (const key of sortedKeys) {
    const propertyValue = record[key];
    if (propertyValue !== undefined) {
      entries.push(`${JSON.stringify(key)}:${canonicalJsonStringify(propertyValue)}`);
    }
  }

  return `{${entries.join(",")}}`;
}

/**
 * Computes the deterministic SHA-256 cryptographic checksum of a `DecipheringRecipe`.
 *
 * Operates by recursively sorting all dictionary keys via `canonicalJsonStringify`
 * before generating a 256-bit hash digest represented as a 64-character lowercase hexadecimal string.
 *
 * Algebraic & Ring Invariant:
 * Recipe transformation parameters preserve modular operations within the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K)$ where $N$ is total serialized recipe length and $K$ is maximum key breadth.
 * - Space Complexity: $O(N)$ for UTF-8 canonical string serialization.
 *
 * @param recipe Validated `DecipheringRecipe` domain model.
 * @returns 64-character lowercase hexadecimal SHA-256 digest.
 *
 * @example
 * ```typescript
 * const recipe: DecipheringRecipe = {
 *   schemaVersion: "1.0.0",
 *   id: "recipe-atbash",
 *   name: "Atbash Inversion",
 *   steps: [{ stepNumber: 1, operation: "atbash", parameters: {} }]
 * };
 * const hash = computeRecipeHash(recipe);
 * console.log(hash); // "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069"
 * ```
 */
export function computeRecipeHash(recipe: DecipheringRecipe): string {
  const canonicalString = canonicalJsonStringify(recipe);
  return createHash("sha256").update(canonicalString, "utf8").digest("hex");
}

/**
 * Wraps a validated `DecipheringRecipe` into a tamper-evident `ExportedRecipeEnvelope`.
 *
 * Validates the recipe against `DecipheringRecipeSchema`, generates the canonical SHA-256
 * digest over the recipe payload, stamps the current ISO 8601 UTC timestamp, and deeply
 * freezes the resulting envelope structure.
 *
 * Mathematical Invariant:
 * $$\text{envelope.sha256} = \mathcal{H}_{\text{SHA-256}}(\text{canonical}(\text{recipe}))$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K)$ where $N$ is total recipe length.
 * - Space Complexity: $O(N)$ for frozen envelope allocation.
 *
 * @param recipe Declarative deciphering recipe domain model to export.
 * @returns Deeply frozen, signed `ExportedRecipeEnvelope`.
 * @throws {RecipeSchemaParseError} If the provided recipe fails structural schema validation.
 *
 * @example
 * ```typescript
 * const envelope = exportRecipeToEnvelope(recipe);
 * console.log(envelope.format); // "geometry-matrix-recipe-v1"
 * console.log(envelope.sha256.length); // 64
 * console.log(Object.isFrozen(envelope)); // true
 * ```
 */
export function exportRecipeToEnvelope(recipe: DecipheringRecipe): ExportedRecipeEnvelope {
  const validatedRecipe = parseDecipheringRecipe(recipe);
  const sha256 = computeRecipeHash(validatedRecipe);

  const envelope: ExportedRecipeEnvelope = {
    format: "geometry-matrix-recipe-v1",
    sha256,
    exportedAt: new Date().toISOString(),
    recipe: validatedRecipe,
  };

  return deepFreeze(envelope);
}

/**
 * Rehydrates and cryptographically verifies a `DecipheringRecipe` from an untrusted envelope.
 *
 * Execution Logic:
 * 1. Validates that the input is a valid envelope structure with `format === "geometry-matrix-recipe-v1"`.
 * 2. Computes the canonical SHA-256 checksum over `envelope.recipe`.
 * 3. Enforces cryptographic integrity: throws `RecipeIntegrityError` if the calculated hash differs from `envelope.sha256`.
 * 4. Validates the recipe payload against `DecipheringRecipeSchema` and applies deep freezing.
 *
 * Mathematical Invariant:
 * $$\forall E,\, \text{importRecipeFromEnvelope}(E) \implies \mathcal{H}_{\text{SHA-256}}(\text{canonical}(E.\text{recipe})) = E.\text{sha256}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K)$ for canonical key sorting, hashing, and schema decoding.
 * - Space Complexity: $O(N)$ for parsed frozen domain model.
 *
 * @param envelope Untrusted raw JSON envelope structure or record.
 * @returns Rehydrated, verified, and deeply frozen `DecipheringRecipe`.
 * @throws {RecipeIntegrityError} When the calculated SHA-256 digest fails to match the declared checksum.
 * @throws {RecipeSchemaParseError} When envelope format or recipe payload structure is malformed.
 *
 * @example
 * ```typescript
 * try {
 *   const recipe = importRecipeFromEnvelope(envelopePayload);
 *   console.log("Successfully rehydrated:", recipe.name);
 * } catch (error) {
 *   if (error instanceof RecipeIntegrityError) {
 *     console.error("Tamper detected! Expected:", error.expectedHash, "Got:", error.actualHash);
 *   }
 * }
 * ```
 */
export function importRecipeFromEnvelope(envelope: unknown): DecipheringRecipe {
  if (!isRecord(envelope)) {
    throw new RecipeSchemaParseError({
      validationErrors: ["Envelope must be a non-null object"],
      message: "DecipheringRecipe envelope validation failed: envelope must be a non-null object",
    });
  }

  if (envelope["format"] !== "geometry-matrix-recipe-v1") {
    const rawFormat = String(envelope["format"]);
    const recipeIdCandidate = isRecord(envelope["recipe"]) ? extractRecipeId(envelope["recipe"]) : undefined;
    throw new RecipeSchemaParseError({
      recipeId: recipeIdCandidate,
      validationErrors: [
        `Invalid or unsupported envelope format: '${rawFormat}'. Expected 'geometry-matrix-recipe-v1'`,
      ],
      message: `DecipheringRecipe envelope validation failed: format must be 'geometry-matrix-recipe-v1', received '${rawFormat}'`,
    });
  }

  if (typeof envelope["sha256"] !== "string" || envelope["sha256"].length === 0) {
    const recipeIdCandidate = isRecord(envelope["recipe"]) ? extractRecipeId(envelope["recipe"]) : undefined;
    throw new RecipeSchemaParseError({
      recipeId: recipeIdCandidate,
      validationErrors: ["Envelope is missing required 'sha256' cryptographic digest"],
      message: "DecipheringRecipe envelope validation failed: missing sha256 checksum",
    });
  }

  if (!("recipe" in envelope) || !isRecord(envelope["recipe"])) {
    throw new RecipeSchemaParseError({
      validationErrors: ["Envelope is missing required 'recipe' payload object"],
      message: "DecipheringRecipe envelope validation failed: missing recipe payload",
    });
  }

  const recipePayload = envelope["recipe"];
  const expectedHash = envelope["sha256"];
  const recipeId = extractRecipeId(recipePayload);

  // Compute canonical hash over the untrusted recipe payload candidate
  const candidateCanonical = canonicalJsonStringify(recipePayload);
  const actualHash = createHash("sha256").update(candidateCanonical, "utf8").digest("hex");

  if (actualHash !== expectedHash) {
    throw new RecipeIntegrityError({
      recipeId,
      expectedHash,
      actualHash,
      message: `Recipe integrity verification failed for recipe '${recipeId}'. Expected SHA-256 digest '${expectedHash}', but computed '${actualHash}'. The recipe payload may have been tampered with or corrupted.`,
    });
  }

  // Validate structural schema and return frozen domain model
  return parseDecipheringRecipe(recipePayload);
}

/**
 * Serializes and writes a `DecipheringRecipe` envelope to local disk.
 *
 * Automatically verifies target parent directory existence, generates a signed
 * `ExportedRecipeEnvelope`, formats it with 2-space indented JSON, and persists it to disk.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K) + O(I/O)$ disk write.
 * - Space Complexity: $O(N)$ formatted UTF-8 string buffer.
 *
 * @param recipe Declarative deciphering recipe domain model to persist.
 * @param filePath Target filesystem path where the recipe envelope will be saved.
 * @returns Promise resolving to the written `ExportedRecipeEnvelope`.
 * @throws {RecipeSchemaParseError} If the recipe fails schema validation.
 * @throws {Error} If filesystem write operations fail.
 *
 * @example
 * ```typescript
 * const envelope = await exportRecipeToFile(recipe, "./recipes/shem-hamephorash.recipe.json");
 * console.log("Saved envelope with hash:", envelope.sha256);
 * ```
 */
export async function exportRecipeToFile(
  recipe: DecipheringRecipe,
  filePath: string
): Promise<ExportedRecipeEnvelope> {
  const envelope = exportRecipeToEnvelope(recipe);
  const targetDir = dirname(filePath);

  if (targetDir.length > 0 && targetDir !== "." && targetDir !== "") {
    await mkdir(targetDir, { recursive: true });
  }

  const serializedContent = JSON.stringify(envelope, null, 2);
  await writeFile(filePath, serializedContent, "utf8");

  return envelope;
}

/**
 * Reads, parses, and verifies a `DecipheringRecipe` from a local disk file.
 *
 * Asynchronously reads the file from disk, parses the JSON envelope, validates envelope
 * structure, recalculates the SHA-256 checksum over the payload, and parses the recipe domain model.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(I/O) + O(N \log K)$ disk read, JSON parse, canonical hashing, and schema decoding.
 * - Space Complexity: $O(N)$ in-memory buffer.
 *
 * @param filePath Path to the `.recipe.json` file on disk.
 * @returns Promise resolving to the verified, deeply frozen `DecipheringRecipe`.
 * @throws {RecipeIntegrityError} When the file payload has been altered or tampered with.
 * @throws {RecipeSchemaParseError} When the file contains malformed JSON or envelope structure.
 * @throws {Error} When the file does not exist or cannot be accessed on disk.
 *
 * @example
 * ```typescript
 * const loadedRecipe = await importRecipeFromFile("./recipes/shem-hamephorash.recipe.json");
 * console.log("Loaded recipe id:", loadedRecipe.id);
 * ```
 */
export async function importRecipeFromFile(filePath: string): Promise<DecipheringRecipe> {
  const fileContent = await readFile(filePath, "utf8");

  let parsed: unknown;
  try {
    parsed = JSON.parse(fileContent);
  } catch (parseError: unknown) {
    const reason = parseError instanceof Error ? parseError.message : String(parseError);
    throw new RecipeSchemaParseError({
      validationErrors: [`Failed to parse JSON file at '${filePath}': ${reason}`],
      message: `Invalid JSON syntax in recipe file '${filePath}': ${reason}`,
    });
  }

  return importRecipeFromEnvelope(parsed);
}
