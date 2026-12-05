import { Schema } from "effect";
import type { DecipheringRecipe } from "../deciphering-recipe-schema/deciphering-recipe-schema.types.ts";

/**
 * Thrown when an imported recipe fails SHA-256 cryptographic integrity verification.
 *
 * Encapsulates integrity violations encountered during rehydration of an exported
 * recipe envelope where the canonical payload's SHA-256 digest does not match
 * the declared checksum in the envelope.
 *
 * Mathematical Invariant:
 * $$\exists e \in \mathcal{E}_{\text{integrity}} \iff \mathcal{H}_{\text{SHA-256}}(\text{canonical}(\mathcal{R})) \neq h_{\text{expected}}$$
 *
 * Algorithmic Complexity:
 * - Parsing/Validation: $O(1)$ constant overhead for error instantiation.
 *
 * @example
 * ```typescript
 * throw new RecipeIntegrityError({
 *   recipeId: "recipe-shem-hamephorash",
 *   expectedHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
 *   actualHash: "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb",
 *   message: "Recipe integrity verification failed for recipe 'recipe-shem-hamephorash'. Expected hash does not match computed hash.",
 * });
 * ```
 */
export class RecipeIntegrityError extends Schema.TaggedError<RecipeIntegrityError>()(
  "RecipeIntegrityError",
  {
    /** Unique identifier of the recipe that failed integrity verification. */
    recipeId: Schema.String,
    /** Expected SHA-256 hex digest recorded in the envelope. */
    expectedHash: Schema.String,
    /** Actual SHA-256 hex digest computed over the candidate payload. */
    actualHash: Schema.String,
    /** Human-readable diagnostic description of the verification failure. */
    message: Schema.String,
  }
) {}

/**
 * Portable JSON envelope containing a deciphering recipe and its cryptographic checksum.
 *
 * Wraps a validated `DecipheringRecipe` in a tamper-evident structure along with
 * a canonical SHA-256 digest and ISO creation timestamp.
 *
 * Ring Preservation:
 * Operational parameters encoded within `recipe.steps` preserve algebraic transformations
 * over the 22-letter Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Storage Complexity: $O(N)$ where $N$ is total serialized recipe byte length.
 */
export interface ExportedRecipeEnvelope {
  /** Canonical envelope format identifier. */
  readonly format: "geometry-matrix-recipe-v1";
  /** 64-character lowercase hexadecimal SHA-256 digest of the canonicalized recipe payload. */
  readonly sha256: string;
  /** ISO 8601 timestamp string indicating when the envelope was created. */
  readonly exportedAt: string;
  /** The encapsulated, strongly typed DecipheringRecipe domain model. */
  readonly recipe: DecipheringRecipe;
}

/**
 * Computes deterministic SHA-256 hash over canonical recipe JSON.
 *
 * Normalizes the input recipe by recursively sorting all dictionary keys before
 * computing the 256-bit cryptographic digest.
 *
 * Mathematical Guarantee:
 * $$\forall \mathcal{R}_1, \mathcal{R}_2 \in \text{Recipes},\, \mathcal{R}_1 \cong \mathcal{R}_2 \implies \mathcal{H}(\mathcal{R}_1) = \mathcal{H}(\mathcal{R}_2)$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K)$ where $N$ is total JSON length and $K$ is average object key count.
 * - Space Complexity: $O(N)$ buffer allocation for canonical string representation.
 */
export type ComputeRecipeHashFn = (recipe: DecipheringRecipe) => string;

/**
 * Wraps a recipe into a signed ExportedRecipeEnvelope.
 *
 * Enforces schema validation, calculates canonical SHA-256 hash, and deeply freezes
 * the resulting envelope structure.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K)$ for canonical serialization and SHA-256 hashing.
 * - Space Complexity: $O(N)$ for envelope allocation.
 */
export type ExportRecipeToEnvelopeFn = (recipe: DecipheringRecipe) => ExportedRecipeEnvelope;

/**
 * Rehydrates and verifies a recipe from an ExportedRecipeEnvelope.
 *
 * Performs tamper detection by re-computing the SHA-256 checksum over the payload.
 * Throws `RecipeIntegrityError` upon any mismatch or `RecipeSchemaParseError` upon format invalidity.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K)$ for canonical hashing and schema validation.
 * - Space Complexity: $O(N)$ for decoded recipe model.
 */
export type ImportRecipeFromEnvelopeFn = (envelope: unknown) => DecipheringRecipe;

/**
 * Serializes and writes a recipe envelope to local disk.
 *
 * Ensures target parent directory exists, creates signed envelope, and writes
 * formatted JSON UTF-8 content to disk.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N \log K) + O(I/O)$ disk write.
 * - Space Complexity: $O(N)$ buffer size.
 */
export type ExportRecipeToFileFn = (
  recipe: DecipheringRecipe,
  filePath: string
) => Promise<ExportedRecipeEnvelope>;

/**
 * Reads, parses, and verifies a recipe from a local disk file.
 *
 * Reads file from filesystem, parses JSON envelope, recalculates SHA-256 digest,
 * and validates domain model against schema.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(I/O) + O(N \log K)$ disk read, JSON parse, canonical hashing.
 * - Space Complexity: $O(N)$ memory buffer.
 */
export type ImportRecipeFromFileFn = (filePath: string) => Promise<DecipheringRecipe>;
