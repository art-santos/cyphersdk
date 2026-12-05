import { HEBREW_LETTER_FREQUENCIES_22 } from "../../profiling/frequency-analysis/calculate-frequency-distribution.ts";
import {
  OverlappingTokenError,
  type HomophoneTable,
  type HomophoneToken,
  type HomophonicCipherInterface,
  type HomophonicOptions,
  type UnknownTokenStrategy,
  type UnmappedCharStrategy,
} from "./homophonic-stochastic-mapping.types.ts";

export { HEBREW_LETTER_FREQUENCIES_22, OverlappingTokenError };

/**
 * Normalizes an arbitrary integer residue into the canonical modular quotient ring Z/mZ.
 *
 * Mathematical Formula:
 * ((n % m) + m) % m
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer residue (positive, zero, or negative).
 * @param m Positive non-zero modulus order of the quotient ring.
 * @returns Non-negative canonical residue in the interval [0, m - 1].
 *
 * @example
 * ```typescript
 * safeMod(-3, 22); // 19
 * safeMod(25, 22); // 3
 * ```
 */
export function safeMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Normalizes an arbitrary integer residue into the classical Hebrew quotient ring Z/22Z.
 *
 * Mathematical Invariant:
 * The 22 letters of the Semitic consonantal alphabet correspond to ring residues 0..21.
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer residue.
 * @returns Canonical residue in the interval [0, 21].
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Mulberry32 32-bit pseudo-random number generator for reproducible stochastic token selection.
 *
 * Generates uniformly distributed floating-point numbers in the half-open interval [0, 1).
 *
 * @param seed Unsigned 32-bit integer seed value.
 * @returns Deterministic pseudo-random number generator function.
 */
function createPrng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return function (): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ibn Durayhim Homophonic Substitution Cipher Implementation (Paradigm 2, Step 31).
 *
 * Mathematical Principles:
 * Homophonic substitution flattens unigram letter frequencies toward a uniform distribution
 * by partitioning a larger token space Ω (|Ω| = M) into disjoint subsets H_s for each
 * plaintext symbol s in alphabet Σ (|Σ| = m, where M > m):
 *   Ω = ⨆_{s ∈ Σ} H_s,   with H_a ∩ H_b = ∅ for all a ≠ b.
 *
 * Sizing of pools approximates natural symbol probabilities:
 *   |H_s| ≈ ⌊M · p(s)⌉ such that ∑ |H_s| = M.
 *
 * Inversion (Decryption):
 * Because the token partition is mutually disjoint, the reverse lookup map
 * R: Ω -> Σ is strictly injective and deterministic:
 *   R(t) = s ⟺ t ∈ H_s.
 * Therefore:
 *   decrypt(encrypt(x)) === x holds for all plaintext strings x.
 *
 * Complexity:
 * - Encryption Time: O(N) where N is plaintext length (constant-time array sampling per symbol).
 * - Decryption Time: O(N) where N is ciphertext length (O(1) hash map reverse lookup per token).
 * - Space Complexity: O(M) where M is total token space cardinality.
 *
 * @example
 * ```typescript
 * import { HomophonicCipher, HEBREW_LETTER_FREQUENCIES_22 } from "./homophonic-stochastic-mapping.ts";
 *
 * const cipher = HomophonicCipher.fromFrequencyTable(HEBREW_LETTER_FREQUENCIES_22, 100, { seed: 42 });
 * const ciphertext = cipher.encrypt("בראשית");
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted === "בראשית"); // true
 * ```
 */
export class HomophonicCipher implements HomophonicCipherInterface {
  /**
   * Immutable mapping table from characters to their assigned homophone token pools.
   */
  readonly table: HomophoneTable;

  /**
   * Total cardinality of the token space M = |Ω| across all character pools.
   */
  readonly totalTokens: number;

  /**
   * Number of distinct characters defined in the homophonic codebook.
   */
  readonly alphabetSize: number;

  /**
   * Immutable configuration options governing cipher execution.
   */
  readonly options: HomophonicOptions;

  /**
   * Flag indicating whether stochastic token selection is seeded and reproducible.
   */
  readonly isDeterministic: boolean;

  /**
   * Pre-computed reverse lookup table mapping each token back to its unique character.
   */
  private readonly reverseMap: ReadonlyMap<HomophoneToken, string>;

  /**
   * Set of all valid tokens belonging to the cipher's token space Ω.
   */
  private readonly tokenSet: ReadonlySet<HomophoneToken>;

  /**
   * Instantiates a new HomophonicCipher instance from an explicit homophone table.
   *
   * Mathematical Guardrail:
   * Validates that all tokens across character pools are mutually disjoint.
   * Throws `OverlappingTokenError` if any token appears in more than one pool or is duplicated.
   *
   * Complexity:
   * - Time Complexity: O(M) where M is total tokens across all pools.
   * - Space Complexity: O(M) to construct frozen reverse lookup indices.
   *
   * @param table Record mapping characters to arrays of homophone tokens.
   * @param options Optional configuration parameters.
   * @throws {OverlappingTokenError} If duplicate tokens exist across or within pools.
   *
   * @example
   * ```typescript
   * const cipher = new HomophonicCipher({
   *   "א": [10, 20, 30],
   *   "ב": [40, 50]
   * }, { seed: 1337 });
   * ```
   */
  constructor(table: HomophoneTable, options: HomophonicOptions = {}) {
    this.options = Object.freeze({ ...options });
    this.isDeterministic = this.options.seed !== undefined;

    const frozenTable: Record<string, readonly HomophoneToken[]> = {};
    const revMap = new Map<HomophoneToken, string>();
    const tokSet = new Set<HomophoneToken>();
    let totalCount = 0;

    for (const [char, pool] of Object.entries(table)) {
      if (!Array.isArray(pool)) {
        continue;
      }

      const frozenPool: HomophoneToken[] = [];
      for (const token of pool) {
        if (revMap.has(token)) {
          const firstChar = revMap.get(token);
          throw new OverlappingTokenError({
            message: `Homophonic partition violation: token '${String(token)}' assigned to both '${firstChar}' and '${char}'`,
            token,
            firstChar,
            conflictingChar: char,
          });
        }
        revMap.set(token, char);
        tokSet.add(token);
        frozenPool.push(token);
        totalCount++;
      }
      frozenTable[char] = Object.freeze(frozenPool);
    }

    this.table = Object.freeze(frozenTable);
    this.totalTokens = totalCount;
    this.alphabetSize = Object.keys(this.table).length;
    this.reverseMap = revMap;
    this.tokenSet = tokSet;
  }

  /**
   * Factory constructor generating an optimal homophonic codebook from symbol frequencies.
   *
   * Apportionment Algorithm (Hamilton / Largest Remainder Method):
   * 1. Given alphabet symbols Σ and empirical frequencies p(s), calculate ideal float seat count:
   *    q_s = M * (p(s) / ∑ p(s)).
   * 2. Guarantee every symbol with positive probability receives at least 1 token (|H_s| >= 1).
   * 3. Allocate integer floors: f_s = ⌊(M - |Σ|) * (p(s) / ∑ p(s))⌋.
   * 4. Apportion remaining tokens to symbols with the largest fractional remainders: r_s = q_s - ⌊q_s⌋.
   * 5. Partition contiguous integers 0..(M-1) into the allocated pool sizes, ensuring disjointness.
   *
   * Complexity:
   * - Time Complexity: O(|Σ| log |Σ|) for sorting remainders + O(M) for token generation.
   * - Space Complexity: O(M) for table allocation.
   *
   * @param frequencyTable Record mapping characters to their unigram baseline probabilities.
   * @param totalTokens Desired cardinality M of the token space Ω (default 100).
   * @param options Optional configuration parameters.
   * @returns Fresh deeply frozen HomophonicCipher instance.
   *
   * @example
   * ```typescript
   * const cipher = HomophonicCipher.fromFrequencyTable(HEBREW_LETTER_FREQUENCIES_22, 100, { seed: 42 });
   * ```
   */
  static fromFrequencyTable(
    frequencyTable: Readonly<Record<string, number>>,
    totalTokens = 100,
    options?: HomophonicOptions
  ): HomophonicCipher {
    const symbols = Object.keys(frequencyTable);
    const m = symbols.length;

    if (totalTokens < m) {
      throw new RangeError(
        `Total tokens (${totalTokens}) must be greater than or equal to alphabet size (${m})`
      );
    }

    let totalProb = 0;
    for (const s of symbols) {
      const p = frequencyTable[s] ?? 0;
      if (p > 0) {
        totalProb += p;
      }
    }

    if (totalProb <= 0) {
      throw new RangeError("Sum of baseline frequencies must be strictly positive");
    }

    // Apportion tokens using Hamilton's largest remainder method with minimum allocation 1
    const remainderTokens = totalTokens - m;
    const allocations: number[] = new Array(m).fill(1);
    const remainders: Array<{ index: number; remainder: number }> = [];

    let allocatedSoFar = m;
    for (let i = 0; i < m; i++) {
      const s = symbols[i]!;
      const p = (frequencyTable[s] ?? 0) / totalProb;
      const exactFloat = remainderTokens * p;
      const floorInt = Math.floor(exactFloat);
      allocations[i] = 1 + floorInt;
      allocatedSoFar += floorInt;
      remainders.push({ index: i, remainder: exactFloat - floorInt });
    }

    let remainingToDistribute = totalTokens - allocatedSoFar;
    remainders.sort((a, b) => b.remainder - a.remainder);

    for (let i = 0; i < remainingToDistribute; i++) {
      const idx = remainders[i]!.index;
      allocations[idx]! += 1;
    }

    // Partition contiguous integers 0..totalTokens-1
    const generatedTable: Record<string, readonly HomophoneToken[]> = {};
    let currentToken = 0;

    for (let i = 0; i < m; i++) {
      const s = symbols[i]!;
      const poolSize = allocations[i]!;
      const pool: number[] = [];
      for (let k = 0; k < poolSize; k++) {
        pool.push(currentToken++);
      }
      generatedTable[s] = Object.freeze(pool);
    }

    return new HomophonicCipher(generatedTable, {
      ...options,
      referenceDistribution: frequencyTable,
    });
  }

  /**
   * Implements native Iterable protocol for ergonomic unpacking and for...of iteration.
   *
   * @returns Iterator yielding [character, tokenPool] tuples.
   *
   * @example
   * ```typescript
   * for (const [char, pool] of cipher) {
   *   console.log(char, pool.length);
   * }
   * const entries = [...cipher];
   * ```
   */
  [Symbol.iterator](): Iterator<readonly [string, readonly HomophoneToken[]]> {
    return Object.entries(this.table)[Symbol.iterator]();
  }

  /**
   * Retrieves the token pool assigned to a specific character.
   *
   * @param char Plaintext character symbol.
   * @returns Frozen array of tokens in H_char, or empty array if unmapped.
   */
  getTokensForChar(char: string): readonly HomophoneToken[] {
    return this.table[char] ?? Object.freeze([]);
  }

  /**
   * Reverse lookups the plaintext character corresponding to a given token.
   *
   * @param token Ciphertext token to query.
   * @returns Plaintext character string or undefined if token is unmapped.
   */
  getCharForToken(token: HomophoneToken): string | undefined {
    return this.reverseMap.get(token);
  }

  /**
   * Encrypts plaintext string into an immutable array of homophone tokens.
   *
   * Algorithm:
   * 1. Initialize PRNG (from call options seed, instance seed, or non-deterministic Math.random).
   * 2. For each character c:
   *    - If c has pool H_c, sample uniformly: token = H_c[⌊U * |H_c|⌋].
   *    - Else handle unmapped char via strategy: "preserve" (keep c), "skip", or "error".
   * 3. Return deeply frozen token array.
   *
   * Complexity:
   * - Time Complexity: O(N) where N is string character count.
   * - Space Complexity: O(N) result vector allocation.
   *
   * @param plaintext Input plaintext string to encipher.
   * @param options Per-call options overriding instance seed or unmapped strategy.
   * @returns Deeply frozen array of selected homophone tokens.
   */
  encrypt(plaintext: string, options?: HomophonicOptions): readonly HomophoneToken[] {
    const seed = options?.seed ?? this.options.seed;
    const rng = seed !== undefined ? createPrng(seed) : Math.random;
    const unmappedStrategy: UnmappedCharStrategy =
      options?.unmappedCharStrategy ?? this.options.unmappedCharStrategy ?? "preserve";

    const result: HomophoneToken[] = [];

    for (const char of plaintext) {
      const pool = this.table[char];
      if (pool && pool.length > 0) {
        const selectedIdx = Math.floor(rng() * pool.length);
        result.push(pool[selectedIdx]!);
      } else {
        if (unmappedStrategy === "preserve") {
          result.push(char);
        } else if (unmappedStrategy === "skip") {
          continue;
        } else if (unmappedStrategy === "error") {
          throw new Error(`Unmapped plaintext character '${char}' encountered during encryption`);
        }
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts an array of homophone tokens back into the original plaintext string.
   *
   * Inversion Algorithm:
   * 1. For each token t in ciphertext:
   *    - Look up mapped character c = reverseMap(t).
   *    - If mapped, append c to output string.
   *    - If unmapped:
   *      - If strategy is "undefined": abort and return undefined.
   *      - If strategy is "preserve": append String(t).
   *      - If strategy is "skip": skip token.
   * 2. Return reconstructed plaintext string.
   *
   * Complexity:
   * - Time Complexity: O(N) where N is ciphertext token count via O(1) reverse map queries.
   * - Space Complexity: O(N) for reconstructed plaintext string.
   *
   * @param ciphertext Sequence of homophone tokens to invert.
   * @param options Per-call options overriding unknown token handling.
   * @returns Decrypted string, or undefined if unknownTokenStrategy is "undefined" and unmapped token is found.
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
  decrypt(
    ciphertext: readonly HomophoneToken[],
    options?: HomophonicOptions
  ): string | undefined {
    const strategy: UnknownTokenStrategy =
      options?.unknownTokenStrategy ?? this.options.unknownTokenStrategy ?? "preserve";

    const buffer: string[] = [];

    for (const token of ciphertext) {
      const char = this.reverseMap.get(token);
      if (char !== undefined) {
        buffer.push(char);
      } else {
        if (strategy === "undefined") {
          return undefined;
        } else if (strategy === "preserve") {
          buffer.push(String(token));
        } else if (strategy === "skip") {
          continue;
        }
      }
    }

    return buffer.join("");
  }

  /**
   * Computes the theoretical Pearson Chi-Squared statistic of this homophonic codebook
   * against the uniform distribution under the provided baseline frequencies.
   *
   * Mathematical Invariant:
   * If pool sizing |H_s| = M * p(s) perfectly, each token has probability 1/M and chi^2 = 0.
   * A homophonic codebook dramatically suppresses the chi-squared statistic compared
   * to monoalphabetic substitution.
   *
   * @param sampleSize Hypothetical sample size N (default 1000).
   * @param referenceDistribution Reference letter probabilities (defaults to HEBREW_LETTER_FREQUENCIES_22).
   * @returns Expected Chi-Squared goodness-of-fit value.
   */
  estimateOutputChiSquared(
    sampleSize = 1000,
    referenceDistribution?: Readonly<Record<string, number>>
  ): number {
    const ref =
      referenceDistribution ??
      this.options.referenceDistribution ??
      HEBREW_LETTER_FREQUENCIES_22;
    const M = this.totalTokens;
    if (M === 0) {
      return 0;
    }

    let chi2Sum = 0;
    for (const [char, pool] of Object.entries(this.table)) {
      const p = ref[char] ?? 0;
      const k = pool.length;
      if (k > 0) {
        // Each token in pool has probability P(t) = p / k
        // Expected uniform probability is 1 / M
        const tokenProb = p / k;
        const diff = tokenProb - 1 / M;
        chi2Sum += k * ((diff * diff) / (1 / M));
      }
    }

    return sampleSize * chi2Sum;
  }

  /**
   * Computes the empirical Pearson Chi-Squared statistic of an observed ciphertext token sequence
   * against the discrete uniform distribution over the cipher's token space.
   *
   * Formula:
   * chi^2 = ∑_{t ∈ Ω} (O_t - E)^2 / E,   where E = N / M.
   *
   * Complexity:
   * - Time Complexity: O(N + M)
   * - Space Complexity: O(M)
   *
   * @param ciphertext Sequence of observed ciphertext tokens.
   * @returns Empirical Chi-Squared statistic.
   */
  computeChiSquaredAgainstUniform(ciphertext: readonly HomophoneToken[]): number {
    const N = ciphertext.length;
    const M = this.totalTokens;
    if (N === 0 || M === 0) {
      return 0;
    }

    const expectedCount = N / M;
    const counts = new Map<HomophoneToken, number>();

    for (const token of ciphertext) {
      counts.set(token, (counts.get(token) ?? 0) + 1);
    }

    let chi2 = 0;
    for (const token of this.tokenSet) {
      const observed = counts.get(token) ?? 0;
      const diff = observed - expectedCount;
      chi2 += (diff * diff) / expectedCount;
    }

    return chi2;
  }

  /**
   * Formats a descriptive summary string.
   *
   * @returns Concise diagnostic representation.
   */
  toString(): string {
    return `HomophonicCipher(characters=${this.alphabetSize}, totalTokens=${this.totalTokens}, deterministic=${this.isDeterministic})`;
  }

  /**
   * Serializes the cipher configuration and state into a plain JSON object.
   *
   * @returns JSON serializable record.
   */
  toJSON(): Record<string, unknown> {
    return {
      characters: this.alphabetSize,
      totalTokens: this.totalTokens,
      isDeterministic: this.isDeterministic,
      table: this.table,
      options: this.options,
    };
  }

  /**
   * Generates a multi-line formatted ASCII table of character pool allocations.
   *
   * @returns Human-readable debug table string.
   */
  toDebugTable(): string {
    const lines: string[] = [];
    lines.push("┌──────┬───────────┬────────────┬──────────────────────────────────────┐");
    lines.push("│ Char │ Pool Size │ Percentage │ Tokens                               │");
    lines.push("├──────┼───────────┼────────────┼──────────────────────────────────────┤");

    for (const [char, pool] of Object.entries(this.table)) {
      const size = pool.length;
      const pct = this.totalTokens > 0 ? ((size / this.totalTokens) * 100).toFixed(1) : "0.0";
      const tokenSummary = pool.slice(0, 8).join(", ") + (pool.length > 8 ? "..." : "");
      lines.push(
        `│ ${char.padEnd(4)} │ ${String(size).padStart(9)} │ ${pct.padStart(9)}% │ ${tokenSummary.padEnd(36)} │`
      );
    }

    lines.push("└──────┴───────────┴────────────┴──────────────────────────────────────┘");
    return lines.join("\n");
  }
}

/**
 * Functional convenience helper executing stochastic homophonic encryption.
 *
 * Mathematical Transformation:
 * Maps each symbol s in plaintext to a uniformly chosen token t from disjoint pool H_s.
 *
 * Complexity:
 * - Time Complexity: O(N) where N is plaintext length.
 * - Space Complexity: O(N) auxiliary allocation.
 *
 * @param plaintext Plaintext string to encipher.
 * @param tableOrCipher Homophone table dictionary or pre-existing HomophonicCipher instance.
 * @param options Optional configuration parameters.
 * @returns Deeply frozen array of selected homophone tokens.
 *
 * @example
 * ```typescript
 * const tokens = homophonicStochasticMapping("שלום", cipher);
 * ```
 */
function isHomophoneTable(
  val: HomophoneTable | HomophonicCipherInterface
): val is HomophoneTable {
  return !("encrypt" in val && typeof val.encrypt === "function");
}

export function homophonicStochasticMapping(
  plaintext: string,
  tableOrCipher: HomophoneTable | HomophonicCipherInterface,
  options?: HomophonicOptions
): readonly HomophoneToken[] {
  if (isHomophoneTable(tableOrCipher)) {
    const cipher = new HomophonicCipher(tableOrCipher, options);
    return cipher.encrypt(plaintext, options);
  }
  return tableOrCipher.encrypt(plaintext, options);
}

/**
 * Functional convenience helper executing deterministic homophonic decryption.
 *
 * Mathematical Inversion:
 * Maps each token t back to its unique character c via disjoint reverse lookup: R(t) = c.
 *
 * Complexity:
 * - Time Complexity: O(N) where N is ciphertext length.
 * - Space Complexity: O(N) for output plaintext string.
 *
 * @param ciphertext Array of homophone tokens to invert.
 * @param tableOrCipher Homophone table dictionary or pre-existing HomophonicCipher instance.
 * @param options Optional configuration parameters.
 * @returns Decrypted plaintext string, or undefined if unknownTokenStrategy is "undefined" and unmapped token exists.
 *
 * @example
 * ```typescript
 * const text = decryptHomophonicMapping([12, 45, 78], cipher);
 * ```
 */
export function decryptHomophonicMapping(
  ciphertext: readonly HomophoneToken[],
  tableOrCipher: HomophoneTable | HomophonicCipherInterface,
  options?: HomophonicOptions & { unknownTokenStrategy?: "preserve" | "skip" }
): string;
export function decryptHomophonicMapping(
  ciphertext: readonly HomophoneToken[],
  tableOrCipher: HomophoneTable | HomophonicCipherInterface,
  options: HomophonicOptions & { unknownTokenStrategy: "undefined" }
): string | undefined;
export function decryptHomophonicMapping(
  ciphertext: readonly HomophoneToken[],
  tableOrCipher: HomophoneTable | HomophonicCipherInterface,
  options?: HomophonicOptions
): string | undefined;
export function decryptHomophonicMapping(
  ciphertext: readonly HomophoneToken[],
  tableOrCipher: HomophoneTable | HomophonicCipherInterface,
  options?: HomophonicOptions
): string | undefined {
  if (isHomophoneTable(tableOrCipher)) {
    const cipher = new HomophonicCipher(tableOrCipher, options);
    return cipher.decrypt(ciphertext, options);
  }
  return tableOrCipher.decrypt(ciphertext, options);
}
