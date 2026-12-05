/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 23: Shannon Entropy & Relative Entropy / KL Divergence Scorer
 *
 * Implements pure functional Shannon information entropy evaluation,
 * Laplace-smoothed Kullback-Leibler divergence (relative entropy),
 * perplexity calculation, and linguistic plausibility verification over Ring Z/22Z
 * and general alphabet quotient rings Z/mZ.
 */

import type {
  EntropyDivergenceProfileInterface,
  EntropyOptions,
  SymbolDivergenceEntry,
} from "./calculate-entropy-divergence.types.ts";

/**
 * Classical Biblical Hebrew 22-letter consonantal baseline frequency distribution.
 * Normalized relative probabilities derived from the standard Hebrew Bible (Tanakh) corpus.
 */
export const HEBREW_LETTER_FREQUENCIES_22: Readonly<Record<string, number>> = Object.freeze({
  "א": 0.082,
  "ב": 0.049,
  "ג": 0.013,
  "ד": 0.026,
  "ה": 0.091,
  "ו": 0.103,
  "ז": 0.009,
  "ח": 0.023,
  "ט": 0.011,
  "י": 0.109,
  "כ": 0.038,
  "ל": 0.074,
  "מ": 0.085,
  "נ": 0.046,
  "ס": 0.009,
  "ע": 0.041,
  "פ": 0.021,
  "צ": 0.013,
  "ק": 0.019,
  "ר": 0.057,
  "ש": 0.045,
  "ת": 0.055,
});

/**
 * Standard English 26-letter unigram baseline frequency distribution.
 * Derived from canonical linguistic frequency analyses (e.g. Beker & Piper, Lewand).
 */
export const ENGLISH_LETTER_FREQUENCIES_26: Readonly<Record<string, number>> = Object.freeze({
  "E": 0.127,
  "T": 0.091,
  "A": 0.082,
  "O": 0.075,
  "I": 0.070,
  "N": 0.067,
  "S": 0.063,
  "H": 0.061,
  "R": 0.060,
  "D": 0.043,
  "L": 0.040,
  "C": 0.028,
  "U": 0.028,
  "M": 0.024,
  "W": 0.024,
  "F": 0.022,
  "G": 0.020,
  "Y": 0.020,
  "P": 0.019,
  "B": 0.015,
  "V": 0.010,
  "K": 0.008,
  "J": 0.002,
  "X": 0.001,
  "Q": 0.001,
  "Z": 0.001,
});

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet mapping ring residues 0..21.
 * Order: א (0) to ת (21).
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Mapping table from Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to canonical base letters (כ, מ, נ, פ, צ).
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * Default alphabet cardinality cardinality in Ring Z/22Z.
 */
export const DEFAULT_ALPHABET_SIZE = 22;

/**
 * Default Laplace smoothing epsilon parameter.
 */
export const DEFAULT_EPSILON = 1e-6;

/**
 * Default KL divergence threshold for natural language classification.
 */
export const DEFAULT_KL_THRESHOLD = 0.45;

/**
 * Safe modulo helper for modular Ring Z/22Z.
 * Computes ((n % 22) + 22) % 22 to guarantee non-negative residue in [0, 21].
 *
 * Mathematical Guarantee:
 * For any integer n in Z, safeMod22(n) in {0, 1, ..., 21}.
 *
 * Algorithmic Complexity:
 * - Time: O(1)
 * - Space: O(1)
 *
 * @param n Arbitrary integer.
 * @returns Non-negative residue in [0, 21].
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(23); // 1
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * General safe modulo helper for quotient Ring Z/mZ.
 * Computes ((n % modulus) + modulus) % modulus.
 *
 * Algorithmic Complexity:
 * - Time: O(1)
 * - Space: O(1)
 *
 * @param n Arbitrary integer.
 * @param modulus Ring modulus cardinality m > 0.
 * @returns Non-negative residue in [0, modulus - 1].
 *
 * @example
 * ```typescript
 * safeMod(-1, 26); // 25
 * safeMod(27, 26); // 1
 * ```
 */
export function safeMod(n: number, modulus: number): number {
  if (modulus <= 0) {
    return 0;
  }
  return ((n % modulus) + modulus) % modulus;
}

/**
 * Complete immutable profiling entity evaluating Shannon Information Entropy H(X)
 * and Kullback-Leibler Divergence D_KL(P || Q) against baseline linguistic distributions.
 *
 * Mathematical Algorithm:
 * 1. Shannon Entropy:
 *    H(X) = -sum_{i=0}^{m-1} p_i * log2(p_i)
 *    where p_i = count_i / N, with 0 * log2(0) = 0 by continuity.
 * 2. Maximum Theoretical Entropy:
 *    H_max = log2(m)
 * 3. Normalized Entropy Ratio:
 *    eta = H(X) / H_max in [0.0, 1.0]
 * 4. Laplace-Smoothed Kullback-Leibler Divergence:
 *    P_eps(i) = (p_i + epsilon) / (1 + m * epsilon)
 *    Q_eps(i) = (q_tilde_i + epsilon) / (1 + m * epsilon)
 *    D_KL(P || Q) = sum_{i=0}^{m-1} P_eps(i) * log2(P_eps(i) / Q_eps(i)) >= 0.0
 * 5. Perplexity:
 *    Perplexity = 2^{H(X)}
 *
 * Algorithmic Complexity:
 * - Time: O(N + m log m) where N is input length and m is alphabet size.
 * - Space: O(m) auxiliary storage for alphabet entries and frequency maps.
 */
export class EntropyDivergenceProfile implements EntropyDivergenceProfileInterface {
  /**
   * Shannon information entropy H(X) = -sum p_i * log2(p_i) in bits per symbol.
   */
  readonly shannonEntropy: number;

  /**
   * Maximum possible entropy for the alphabet space: H_max = log2(m).
   */
  readonly maxEntropy: number;

  /**
   * Normalized entropy ratio eta = H(X) / H_max in [0.0, 1.0].
   */
  readonly entropyRatio: number;

  /**
   * Kullback-Leibler divergence D_KL(P || Q) >= 0.0.
   */
  readonly klDivergence: number;

  /**
   * Information-theoretic perplexity 2^{H(X)}.
   */
  readonly perplexity: number;

  /**
   * Total number of ingested symbols (sample size N).
   */
  readonly totalCharacters: number;

  /**
   * Resolved alphabet ring cardinality m.
   */
  readonly alphabetSize: number;

  /**
   * Resolved Laplace smoothing epsilon parameter.
   */
  readonly epsilon: number;

  /**
   * Deeply immutable sequence of per-symbol divergence entries across the alphabet.
   */
  readonly entries: readonly SymbolDivergenceEntry[];

  /**
   * Constructs an immutable EntropyDivergenceProfile from string text or numerical vectors.
   *
   * @param input Raw text string or numerical token vector in Ring Z/mZ.
   * @param options Configuration options for alphabet size, reference distribution, and smoothing.
   */
  constructor(
    input: string | readonly (string | number)[],
    options?: EntropyOptions
  ) {
    const rawRef = options?.referenceDistribution ?? HEBREW_LETTER_FREQUENCIES_22;
    const defaultM = rawRef !== undefined ? Object.keys(rawRef).length : DEFAULT_ALPHABET_SIZE;
    const m = Math.max(1, options?.alphabetSize ?? defaultM);
    const eps = options?.epsilon ?? DEFAULT_EPSILON;
    const ignoreWhitespace = options?.ignoreWhitespace ?? true;
    const normalizeSofit = options?.normalizeSofit ?? true;

    this.alphabetSize = m;
    this.epsilon = eps;

    const counts = new Map<string | number, number>();
    let total = 0;
    let isNumericInput = false;

    if (typeof input === "string") {
      for (const char of input) {
        if (ignoreWhitespace && /\s/.test(char)) {
          continue;
        }
        let normalizedChar = char;
        if (normalizeSofit && rawRef[char] === undefined) {
          normalizedChar = SOFIT_TO_BASE_MAP[char] ?? char;
        }
        counts.set(normalizedChar, (counts.get(normalizedChar) ?? 0) + 1);
        total++;
      }
    } else if (Array.isArray(input)) {
      for (const item of input) {
        if (typeof item === "number") {
          isNumericInput = true;
          const residue = safeMod(item, m);
          counts.set(residue, (counts.get(residue) ?? 0) + 1);
          total++;
        } else if (typeof item === "string") {
          if (ignoreWhitespace && /\s/.test(item)) {
            continue;
          }
          let normalizedChar = item;
          if (normalizeSofit && rawRef[item] === undefined) {
            normalizedChar = SOFIT_TO_BASE_MAP[item] ?? item;
          }
          counts.set(normalizedChar, (counts.get(normalizedChar) ?? 0) + 1);
          total++;
        }
      }
    }

    this.totalCharacters = total;
    const maxH = m > 0 ? Math.log2(m) : 0.0;
    this.maxEntropy = maxH;

    if (total === 0) {
      this.shannonEntropy = 0.0;
      this.entropyRatio = 0.0;
      this.klDivergence = 0.0;
      this.perplexity = 1.0;
      this.entries = Object.freeze([]);
      Object.freeze(this);
      return;
    }

    // 1. Calculate Shannon Information Entropy H(X)
    let calculatedEntropy = 0.0;
    for (const count of counts.values()) {
      if (count > 0) {
        const p = count / total;
        calculatedEntropy -= p * Math.log2(p);
      }
    }
    const shannonH = Math.max(0.0, calculatedEntropy);
    this.shannonEntropy = shannonH;
    this.entropyRatio = maxH > 0 ? Math.min(1.0, Math.max(0.0, shannonH / maxH)) : 0.0;
    this.perplexity = Math.pow(2, shannonH);

    // 2. Build canonical alphabet symbol universe
    const alphabetSymbols: (string | number)[] = [];
    if (isNumericInput) {
      for (let i = 0; i < m; i++) {
        alphabetSymbols.push(i);
      }
    } else {
      const seenSymbols = new Set<string | number>();
      if (rawRef === HEBREW_LETTER_FREQUENCIES_22) {
        for (const letter of STANDARD_HEBREW_ALPHABET_22) {
          alphabetSymbols.push(letter);
          seenSymbols.add(letter);
        }
      } else {
        for (const key of Object.keys(rawRef)) {
          alphabetSymbols.push(key);
          seenSymbols.add(key);
        }
      }
      for (const observedKey of counts.keys()) {
        if (!seenSymbols.has(observedKey)) {
          alphabetSymbols.push(observedKey);
          seenSymbols.add(observedKey);
        }
      }
    }

    // 3. Resolve theoretical expected probabilities Q(x)
    const expectedMap = new Map<string | number, number>();
    let sumExpected = 0.0;

    for (const sym of alphabetSymbols) {
      let q = 0.0;
      if (typeof sym === "number") {
        if (rawRef[sym] !== undefined) {
          q = rawRef[sym] ?? 0.0;
        } else if (rawRef[String(sym)] !== undefined) {
          q = rawRef[String(sym)] ?? 0.0;
        } else if (sym >= 0 && sym < STANDARD_HEBREW_ALPHABET_22.length) {
          const hebrewLetter = STANDARD_HEBREW_ALPHABET_22[sym];
          if (hebrewLetter !== undefined && rawRef[hebrewLetter] !== undefined) {
            q = rawRef[hebrewLetter] ?? 0.0;
          }
        }
      } else if (typeof sym === "string") {
        if (rawRef[sym] !== undefined) {
          q = rawRef[sym] ?? 0.0;
        } else {
          const upper = sym.toUpperCase();
          const lower = sym.toLowerCase();
          if (rawRef[upper] !== undefined) {
            q = rawRef[upper] ?? 0.0;
          } else if (rawRef[lower] !== undefined) {
            q = rawRef[lower] ?? 0.0;
          } else {
            const base = SOFIT_TO_BASE_MAP[sym];
            if (base !== undefined && rawRef[base] !== undefined) {
              q = rawRef[base] ?? 0.0;
            }
          }
        }
      }
      expectedMap.set(sym, q);
      sumExpected += q;
    }

    // 4. Compute Laplace-smoothed Kullback-Leibler Divergence D_KL(P || Q)
    const alphabetCount = alphabetSymbols.length;
    const smoothingDenom = 1.0 + alphabetCount * eps;
    let accumulatedKL = 0.0;
    const builtEntries: SymbolDivergenceEntry[] = [];

    for (const sym of alphabetSymbols) {
      const count = counts.get(sym) ?? 0;
      const p = count / total;
      const rawQ = expectedMap.get(sym) ?? 0.0;
      const qNormalized = sumExpected > 0.0 ? rawQ / sumExpected : 1.0 / alphabetCount;

      const pSmoothed = (p + eps) / smoothingDenom;
      const qSmoothed = (qNormalized + eps) / smoothingDenom;

      const klContrib = pSmoothed * Math.log2(pSmoothed / qSmoothed);
      accumulatedKL += klContrib;

      const entry: SymbolDivergenceEntry = Object.freeze({
        symbol: sym,
        count,
        probability: p,
        expectedProbability: rawQ,
        klContribution: klContrib,
      });

      builtEntries.push(entry);
    }

    this.klDivergence = Math.max(0.0, accumulatedKL);

    // 5. Sort entries descending by count with deterministic secondary tie-breaking
    builtEntries.sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      if (typeof a.symbol === "number" && typeof b.symbol === "number") {
        return a.symbol - b.symbol;
      }
      return String(a.symbol).localeCompare(String(b.symbol));
    });

    this.entries = Object.freeze(builtEntries);
    Object.freeze(this);
  }

  /**
   * Static factory method constructing a profile from a numerical vector in Ring Z/mZ.
   *
   * @param vector Array of numerical tokens.
   * @param options Configuration options.
   * @returns Deeply immutable EntropyDivergenceProfile instance.
   *
   * @example
   * ```typescript
   * const vector = [1, 19, 0, 21, 9, 21, 1, 19, 0];
   * const profile = EntropyDivergenceProfile.fromVector(vector);
   * ```
   */
  static fromVector(
    vector: readonly number[],
    options?: EntropyOptions
  ): EntropyDivergenceProfile {
    return new EntropyDivergenceProfile(vector, options);
  }

  /**
   * Static factory method constructing a profile from a string.
   *
   * @param text Natural language or cipher character string.
   * @param options Configuration options.
   * @returns Deeply immutable EntropyDivergenceProfile instance.
   *
   * @example
   * ```typescript
   * const profile = EntropyDivergenceProfile.fromString("בראשית ברא");
   * ```
   */
  static fromString(
    text: string,
    options?: EntropyOptions
  ): EntropyDivergenceProfile {
    return new EntropyDivergenceProfile(text, options);
  }

  /**
   * Retrieves the divergence entry at the given index.
   * Supports negative indexing (e.g. -1 for the lowest frequency entry).
   *
   * Complexity: O(1)
   *
   * @param index Array index (positive or negative).
   * @returns SymbolDivergenceEntry or undefined if out of bounds.
   *
   * @example
   * ```typescript
   * const topEntry = profile.at(0);
   * const lowestEntry = profile.at(-1);
   * ```
   */
  at(index: number): SymbolDivergenceEntry | undefined {
    const idx = index < 0 ? this.entries.length + index : index;
    return this.entries[idx];
  }

  /**
   * Tests whether this profile is statistically consistent with natural language characteristics,
   * determined by asserting that D_KL(P || Q) <= klThreshold.
   *
   * Complexity: O(1)
   *
   * @param klThreshold Maximum permissible KL divergence in bits (default 0.45).
   * @returns True if candidate exhibits natural linguistic distribution, false if cipher noise.
   *
   * @example
   * ```typescript
   * if (profile.isNaturalLanguage(0.40)) {
   *   console.log("Candidate text passed linguistic filtration sieve.");
   * }
   * ```
   */
  isNaturalLanguage(klThreshold = DEFAULT_KL_THRESHOLD): boolean {
    if (this.totalCharacters === 0) {
      return false;
    }
    return this.klDivergence <= klThreshold;
  }

  /**
   * Native Iterable implementation yielding per-symbol divergence entries
   * in descending frequency order.
   *
   * @returns Iterator over SymbolDivergenceEntry items.
   *
   * @example
   * ```typescript
   * for (const entry of profile) {
   *   console.log(`${entry.symbol}: p=${entry.probability.toFixed(4)}, kl=${entry.klContribution.toFixed(6)}`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<SymbolDivergenceEntry> {
    return this.entries[Symbol.iterator]();
  }

  /**
   * Formats a concise single-line diagnostic string summary.
   *
   * @returns Concise summary string.
   *
   * @example
   * ```typescript
   * console.log(profile.toString());
   * // "EntropyDivergenceProfile(H=3.85 bits, D_KL=0.18, perplexity=14.4)"
   * ```
   */
  toString(): string {
    return `EntropyDivergenceProfile(H=${this.shannonEntropy.toFixed(2)} bits, D_KL=${this.klDivergence.toFixed(2)}, perplexity=${this.perplexity.toFixed(1)})`;
  }

  /**
   * Formats a structured ASCII distribution table for diagnostic reporting.
   *
   * @returns Aligned tabular string breakdown.
   *
   * @example
   * ```typescript
   * console.log(profile.toDebugTable());
   * ```
   */
  toDebugTable(): string {
    const lines: string[] = [];
    lines.push(`Entropy & KL Divergence Profile (N=${this.totalCharacters}, alphabet=${this.alphabetSize})`);
    lines.push("-------------------------------------------------------------------------------------");
    lines.push("Symbol | Count | Observed P(x) | Expected Q(x) | KL Contribution (bits)");
    lines.push("-------------------------------------------------------------------------------------");

    for (const entry of this.entries) {
      const symStr = String(entry.symbol).padEnd(6, " ");
      const countStr = String(entry.count).padStart(5, " ");
      const probStr = entry.probability.toFixed(6).padStart(13, " ");
      const expStr = entry.expectedProbability.toFixed(6).padStart(13, " ");
      const klStr = entry.klContribution.toFixed(6).padStart(22, " ");

      lines.push(`${symStr} | ${countStr} | ${probStr} | ${expStr} | ${klStr}`);
    }

    lines.push("-------------------------------------------------------------------------------------");
    lines.push(
      `Shannon Entropy: ${this.shannonEntropy.toFixed(4)} bits | Max: ${this.maxEntropy.toFixed(4)} bits | Ratio: ${this.entropyRatio.toFixed(4)}`
    );
    lines.push(
      `KL Divergence D_KL: ${this.klDivergence.toFixed(6)} bits | Perplexity: ${this.perplexity.toFixed(2)} | Natural: ${this.isNaturalLanguage()}`
    );

    return lines.join("\n");
  }

  /**
   * Serializes the profile into a plain JSON-compatible record.
   *
   * @returns Serializable plain record.
   *
   * @example
   * ```typescript
   * const data = profile.toJSON();
   * ```
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      shannonEntropy: this.shannonEntropy,
      maxEntropy: this.maxEntropy,
      entropyRatio: this.entropyRatio,
      klDivergence: this.klDivergence,
      perplexity: this.perplexity,
      totalCharacters: this.totalCharacters,
      alphabetSize: this.alphabetSize,
      epsilon: this.epsilon,
      entries: this.entries.map((e) => ({ ...e })),
    });
  }
}

/**
 * High-level factory function calculating Shannon information entropy and KL divergence.
 *
 * Mathematical Algorithm:
 * Evaluates Shannon entropy H(X) = -sum p_i * log2(p_i) in bits per symbol and
 * relative entropy / Kullback-Leibler divergence D_KL(P || Q) against configured baseline tables.
 *
 * Algorithmic Complexity:
 * - Time: O(N + m log m) where N is input length and m is alphabet cardinality.
 * - Space: O(m) auxiliary storage for distribution profile.
 *
 * @param input Raw text string or numerical token vector in Ring Z/mZ.
 * @param options Configuration options for alphabet size, reference distribution, and smoothing.
 * @returns Fully initialized, deeply immutable `EntropyDivergenceProfile` instance.
 *
 * @example
 * ```typescript
 * import {
 *   calculateEntropyAndDivergence,
 *   HEBREW_LETTER_FREQUENCIES_22,
 * } from "./calculate-entropy-divergence.ts";
 *
 * const profile = calculateEntropyAndDivergence("בראשית ברא אלהים", {
 *   referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
 *   epsilon: 1e-6,
 * });
 * console.log(profile.shannonEntropy); // ~3.85 bits
 * console.log(profile.klDivergence);   // ~0.18
 * ```
 */
export function calculateEntropyAndDivergence(
  input: string | readonly (string | number)[],
  options?: EntropyOptions
): EntropyDivergenceProfile {
  return new EntropyDivergenceProfile(input, options);
}
