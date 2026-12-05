import { Schema } from "effect";

/**
 * Elementary ciphertext token primitive in homophonic substitution systems.
 *
 * In historical homophonic ciphers (e.g. Ibn Durayhim, 14th century, and the Spanish
 * diplomatic nomenclators), tokens are represented either as numerical integers
 * (e.g. 0..99) or alphanumeric string codes.
 */
export type HomophoneToken = number | string;

/**
 * Mapping table from plaintext character graphemes to immutable pools of homophone tokens.
 *
 * Mathematical Invariants:
 * - Disjoint Partition: For all distinct characters a !== b, table[a] ∩ table[b] = ∅.
 * - Pool Cardinality: Each pool size |H_s| approximates M * p(s), where M is total tokens
 *   and p(s) is the natural symbol probability in the target language.
 */
export interface HomophoneTable {
  readonly [char: string]: readonly HomophoneToken[];
}

/**
 * Strategy for handling unrecognized or unmapped ciphertext tokens during decryption.
 *
 * - "preserve": Preserves the unknown token as a string literal (e.g. String(token)).
 * - "skip": Silently drops the unknown token from the decrypted plaintext output.
 * - "undefined": Returns undefined if any token in the ciphertext sequence cannot be resolved.
 */
export type UnknownTokenStrategy = "preserve" | "skip" | "undefined";

/**
 * Strategy for handling unmapped plaintext characters during encryption.
 *
 * - "preserve": Preserves the unmapped character as a token in the ciphertext stream.
 * - "skip": Silently omits unmapped characters from the ciphertext output.
 * - "error": Throws an error when an unmapped plaintext character is encountered.
 */
export type UnmappedCharStrategy = "preserve" | "skip" | "error";

/**
 * Configuration options governing homophonic cipher initialization, PRNG sampling,
 * and token resolution policies.
 */
export interface HomophonicOptions {
  /**
   * Seed for the pseudo-random number generator (PRNG) governing stochastic token selection.
   * When provided, produces 100% deterministic and reproducible ciphertext output.
   */
  readonly seed?: number;

  /**
   * Modulus of the underlying character quotient ring (default 22 for Classical Hebrew Z/22Z).
   * Used for modular residue operations and coordinate projections: ((n % 22) + 22) % 22.
   */
  readonly modulus?: number;

  /**
   * Policy for handling unmapped tokens during decryption (default "preserve").
   */
  readonly unknownTokenStrategy?: UnknownTokenStrategy;

  /**
   * Policy for handling unmapped characters during encryption (default "preserve").
   */
  readonly unmappedCharStrategy?: UnmappedCharStrategy;

  /**
   * Reference unigram baseline probability distribution used for statistical
   * chi-squared goodness-of-fit estimation and proportional pool sizing.
   */
  readonly referenceDistribution?: Readonly<Record<string, number>>;
}

/**
 * Thrown when duplicate or overlapping tokens appear across distinct character pools
 * in a homophonic codebook, violating the disjoint partition invariant.
 *
 * Mathematical Guarantee:
 * Deterministic decryption requires an injective reverse mapping R: Ω -> Σ.
 * If token t ∈ H_a and t ∈ H_b with a !== b, reverse lookup is ambiguous.
 *
 * @example
 * ```typescript
 * throw new OverlappingTokenError({
 *   message: "Token '42' assigned to both 'א' and 'ב'",
 *   token: 42,
 *   firstChar: "א",
 *   conflictingChar: "ב",
 * });
 * ```
 */
export class OverlappingTokenError extends Schema.TaggedError<OverlappingTokenError>()(
  "OverlappingTokenError",
  {
    message: Schema.String,
    token: Schema.optional(Schema.Union(Schema.String, Schema.Number)),
    firstChar: Schema.optional(Schema.String),
    conflictingChar: Schema.optional(Schema.String),
  }
) {}

/**
 * Public domain contract for Homophonic Cipher instances (Step 31: Ibn Durayhim Mapping).
 *
 * Implements native Iterable<readonly [string, readonly HomophoneToken[]]> for ergonomic
 * for...of iteration and spread unpacking over character-pool associations.
 */
export interface HomophonicCipherInterface
  extends Iterable<readonly [string, readonly HomophoneToken[]]> {
  /**
   * Immutable codebook mapping characters to their assigned token pools.
   */
  readonly table: HomophoneTable;

  /**
   * Total number of tokens M across all disjoint pools in the token space Ω.
   */
  readonly totalTokens: number;

  /**
   * Number of distinct alphabet symbols in the codebook.
   */
  readonly alphabetSize: number;

  /**
   * Immutable options record resolved during initialization.
   */
  readonly options: HomophonicOptions;

  /**
   * True if a PRNG seed was configured, ensuring reproducible token sequences.
   */
  readonly isDeterministic: boolean;

  /**
   * Encrypts plaintext string into an immutable array of homophone tokens via stochastic sampling.
   *
   * Algorithm:
   * For each character c in plaintext:
   * 1. Retrieve pool H_c = table[c].
   * 2. Sample token t uniformly: t ~ U(H_c).
   * 3. Append t to ciphertext sequence.
   *
   * Complexity:
   * - Time Complexity: O(N) where N is plaintext length.
   * - Space Complexity: O(N) to allocate frozen token array.
   *
   * @param plaintext Input plaintext string to encrypt.
   * @param options Optional per-call options overriding instance PRNG seed or strategies.
   * @returns Deeply frozen array of selected homophone tokens.
   *
   * @example
   * ```typescript
   * const tokens = cipher.encrypt("בראשית");
   * ```
   */
  encrypt(plaintext: string, options?: HomophonicOptions): readonly HomophoneToken[];

  /**
   * Decrypts an array of homophone tokens back into the original plaintext string.
   *
   * Algorithm:
   * For each token t in ciphertext:
   * 1. Query reverse lookup map R(t).
   * 2. If mapped, append character c = R(t).
   * 3. If unmapped, apply unknownTokenStrategy ("preserve", "skip", or "undefined").
   *
   * Mathematical Guarantee:
   * Because pools are mutually disjoint, R(t) is strictly well-defined:
   * decrypt(encrypt(x)) === x holds deterministically for all valid x.
   *
   * Complexity:
   * - Time Complexity: O(N) where N is ciphertext token count via O(1) hash table lookups.
   * - Space Complexity: O(N) for reconstructed plaintext string.
   *
   * @param ciphertext Sequence of homophone tokens to invert.
   * @param options Optional override options for decryption.
   * @returns Decrypted plaintext string, or undefined if unknownTokenStrategy is "undefined" and unmapped token exists.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([10, 42, 88]);
   * ```
   */
  decrypt(
    ciphertext: readonly HomophoneToken[],
    options?: HomophonicOptions & { unknownTokenStrategy?: "preserve" | "skip" }
  ): string;
  decrypt(
    ciphertext: readonly HomophoneToken[],
    options: HomophonicOptions & { unknownTokenStrategy: "undefined" }
  ): string | undefined;
  decrypt(
    ciphertext: readonly HomophoneToken[],
    options?: HomophonicOptions
  ): string | undefined;

  /**
   * Retrieves the assigned homophone token pool for a specific character.
   *
   * @param char Plaintext character symbol.
   * @returns Frozen array of tokens in H_char, or empty array if unmapped.
   */
  getTokensForChar(char: string): readonly HomophoneToken[];

  /**
   * Reverse lookups the plaintext character corresponding to a given token.
   *
   * @param token Ciphertext token to look up in reverse index R: Ω -> Σ.
   * @returns Character grapheme string, or undefined if token is unmapped.
   */
  getCharForToken(token: HomophoneToken): string | undefined;

  /**
   * Computes the theoretical Pearson Chi-Squared statistic of the homophonic codebook
   * against the uniform discrete distribution U(Ω) under a given reference frequency model.
   *
   * Mathematical Formula:
   * Given letter frequencies p(s) and pool sizes |H_s|, each token t ∈ H_s has probability
   * P(t) = p(s) / |H_s|. Under uniform distribution, E(t) = 1 / M.
   * chi^2 = N * M * sum_{s in Sigma} |H_s| * (p(s) / |H_s| - 1 / M)^2
   *
   * @param sampleSize Hypothetical sample size N (default 1000).
   * @param referenceDistribution Optional probability distribution (defaults to HEBREW_LETTER_FREQUENCIES_22).
   * @returns Expected Chi-Squared statistic proving unigram frequency flattening.
   */
  estimateOutputChiSquared(
    sampleSize?: number,
    referenceDistribution?: Readonly<Record<string, number>>
  ): number;

  /**
   * Computes the empirical Pearson Chi-Squared statistic of an observed ciphertext token sequence
   * against the uniform distribution over the cipher's token space.
   *
   * Formula:
   * chi^2 = sum_{t in Omega} (O_t - E)^2 / E, where E = N / M.
   *
   * @param ciphertext Sequence of observed ciphertext tokens.
   * @returns Empirical Chi-Squared distance from uniformity.
   */
  computeChiSquaredAgainstUniform(ciphertext: readonly HomophoneToken[]): number;

  /**
   * Formats the cipher instance into a concise diagnostic string.
   *
   * @returns Descriptive string summary, e.g. "HomophonicCipher(characters=22, totalTokens=100, deterministic=true)".
   */
  toString(): string;

  /**
   * Serializes the cipher state and configuration into a plain JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, totalTokens, isDeterministic, and table.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line formatted ASCII table detailing characters, pool sizes, and token allocations.
   *
   * @returns ASCII debug table.
   */
  toDebugTable(): string;
}
