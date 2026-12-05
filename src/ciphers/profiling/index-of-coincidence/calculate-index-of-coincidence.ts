/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 20: Index of Coincidence (IoC) Evaluation & Friedman Period Estimation Engine
 *
 * Implements pure functional Index of Coincidence analysis, normalized coincidence invariants,
 * cipher classification (monoalphabetic vs polyalphabetic vs random), and Friedman key length estimation
 * over Ring Z/22Z and general alphabet rings Z/mZ.
 */

import type {
  CipherClassification,
  CoincidenceEntry,
  IndexOfCoincidenceProfileInterface,
  IoCOptions,
} from "./calculate-index-of-coincidence.types.ts";

/**
 * Classical Biblical Hebrew 22-letter consonantal expected monoalphabetic IoC baseline.
 * Computed from Tanakh letter probability distribution: sum p_i^2 ~ 0.077.
 */
export const HEBREW_MONO_IOC = 0.077;

/**
 * Standard English 26-letter unigram expected monoalphabetic IoC baseline.
 * Computed from standard English corpus letter probabilities: sum p_i^2 ~ 0.0667 - 0.068.
 */
export const ENGLISH_MONO_IOC = 0.068;

/**
 * Expected uniform random coincidence probability for 22-letter Classical Hebrew alphabet (1 / 22).
 */
export const HEBREW_RANDOM_IOC = 1 / 22;

/**
 * Expected uniform random coincidence probability for 26-letter English alphabet (1 / 26).
 */
export const ENGLISH_RANDOM_IOC = 1 / 26;

/**
 * Mapping table from Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to canonical base letters (כ, מ, נ, פ, צ).
 */
const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * Safe modulo helper for modular Ring Z/22Z.
 * Computes ((n % 22) + 22) % 22 to guarantee non-negative residue in [0, 21].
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
 * General safe modulo helper for Ring Z/mZ.
 * Computes ((n % modulus) + modulus) % modulus.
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
 * Immutable domain entity profile encapsulating Friedman's Index of Coincidence (IoC),
 * normalized coincidence invariants, cryptanalytic cipher classification,
 * and keyword period estimation.
 *
 * Implements native Iterable<CoincidenceEntry> interface for seamless integration with
 * modern TypeScript ergonomics (for...of, spread, destructuring).
 */
export class IndexOfCoincidenceProfile implements IndexOfCoincidenceProfileInterface {
  /**
   * Friedman's unigraph Index of Coincidence:
   * IoC = sum_{i=0}^{c-1} f_i (f_i - 1) / (N (N - 1))
   * Exactly 0 when totalCharacters <= 1.
   */
  readonly ioc: number;

  /**
   * Normalized Index of Coincidence:
   * IoC_norm = c * IoC
   * For uniform random noise, IoC_norm ~ 1.0. For Hebrew monoalphabetic, IoC_norm ~ 1.70.
   */
  readonly normalizedIoc: number;

  /**
   * Cryptanalytic classification: 'monoalphabetic' | 'polyalphabetic' | 'random'.
   */
  readonly classification: CipherClassification;

  /**
   * Estimated keyword period length k_hat via Friedman's formula, clamped to [1, N].
   * Undefined when totalCharacters <= 1.
   */
  readonly estimatedKeyLength?: number;

  /** Total number of analyzed symbols (sample size N). */
  readonly totalCharacters: number;

  /**
   * Immutable sequence of per-symbol coincidence entries,
   * sorted descending by count and coincidence contribution.
   */
  readonly entries: readonly CoincidenceEntry[];

  /** Internal alphabet size cardinality c. */
  private readonly _alphabetSize: number;

  /** Internal expected monoalphabetic coincidence kappa_p. */
  private readonly _expectedMonoIoC: number;

  /** Internal expected random coincidence kappa_r. */
  private readonly _expectedRandomIoC: number;

  /**
   * Constructs an immutable IndexOfCoincidenceProfile from raw text or numerical vector.
   *
   * Algorithmic Steps:
   * 1. Ingestion & Normalization: Filters whitespace (if configured) and projects numerical tokens into Ring Z/mZ.
   * 2. Frequency Tallying: Accumulates observed occurrence counts f_i for each distinct symbol.
   * 3. Friedman Formulation:
   *    IoC = sum_{i=0}^{c-1} f_i (f_i - 1) / (N (N - 1))
   *    If N <= 1, IoC = 0 (division-by-zero protection).
   * 4. Normalization: IoC_norm = c * IoC.
   * 5. Classification: Evaluates threshold bounds between monoalphabetic, polyalphabetic, and random noise.
   * 6. Period Estimation: Calculates Friedman key period estimator k_hat clamped to [1, N].
   * 7. Deep Immutability: Deeply freezes all internal arrays and entries with Object.freeze().
   *
   * Complexity:
   * - Time: O(N + c log c) where N is text length and c is alphabet size.
   * - Space: O(c) to store distinct symbol coincidence records.
   *
   * @param input Natural language text string or numerical token vector in Ring Z/mZ.
   * @param options Configuration options or alphabet size number (default 22).
   *
   * @example
   * ```typescript
   * import { IndexOfCoincidenceProfile } from "./calculate-index-of-coincidence.ts";
   *
   * const profile = new IndexOfCoincidenceProfile("אבגדהוזחטיכלמנסעפצקרשת", { alphabetSize: 22 });
   * console.log(profile.ioc); // 0
   * ```
   */
  constructor(
    input: string | readonly (string | number)[],
    options?: IoCOptions | number
  ) {
    const opts: IoCOptions = typeof options === "number" ? { alphabetSize: options } : (options ?? {});

    const alphabetSize = opts.alphabetSize ?? 22;
    const ignoreWhitespace = opts.ignoreWhitespace ?? true;
    const normalizeSofit = opts.normalizeSofit ?? false;

    this._alphabetSize = alphabetSize;

    // Determine baseline coincidence parameters
    const expectedRandom = opts.expectedRandomIoC ?? (alphabetSize > 0 ? 1 / alphabetSize : 0.04545);
    let expectedMono = opts.expectedMonoIoC;
    if (expectedMono === undefined) {
      if (alphabetSize === 22) {
        expectedMono = HEBREW_MONO_IOC;
      } else if (alphabetSize === 26) {
        expectedMono = ENGLISH_MONO_IOC;
      } else {
        expectedMono = 1.7 * expectedRandom;
      }
    }

    this._expectedRandomIoC = expectedRandom;
    this._expectedMonoIoC = expectedMono;

    const counts = new Map<string | number, number>();
    let total = 0;

    if (typeof input === "string") {
      for (const rawChar of input) {
        if (ignoreWhitespace && /\s/.test(rawChar)) {
          continue;
        }
        let char = rawChar;
        if (normalizeSofit) {
          char = SOFIT_TO_BASE_MAP[char] ?? char;
        }
        counts.set(char, (counts.get(char) ?? 0) + 1);
        total++;
      }
    } else if (Array.isArray(input)) {
      for (const item of input) {
        if (typeof item === "number") {
          const modValue = safeMod(item, alphabetSize);
          counts.set(modValue, (counts.get(modValue) ?? 0) + 1);
          total++;
        } else if (typeof item === "string") {
          if (ignoreWhitespace && /\s/.test(item)) {
            continue;
          }
          let char = item;
          if (normalizeSofit) {
            char = SOFIT_TO_BASE_MAP[char] ?? char;
          }
          counts.set(char, (counts.get(char) ?? 0) + 1);
          total++;
        }
      }
    }

    this.totalCharacters = total;

    // Edge case: N <= 1 cannot form coincidence pairs
    if (total <= 1) {
      this.ioc = 0;
      this.normalizedIoc = 0;
      this.classification = "random";
      this.estimatedKeyLength = undefined;

      const singleEntries: CoincidenceEntry[] = [];
      for (const [sym, cnt] of counts.entries()) {
        singleEntries.push(
          Object.freeze({
            symbol: sym,
            count: cnt,
            coincidenceContribution: 0,
          })
        );
      }
      this.entries = Object.freeze(singleEntries);
      Object.freeze(this);
      return;
    }

    const denominator = total * (total - 1);
    let sumNumerator = 0;
    const rawEntries: CoincidenceEntry[] = [];

    for (const [sym, count] of counts.entries()) {
      const numerator = count * (count - 1);
      sumNumerator += numerator;
      const contribution = numerator / denominator;

      rawEntries.push(
        Object.freeze({
          symbol: sym,
          count,
          coincidenceContribution: contribution,
        })
      );
    }

    // Sort descending by count, then secondary tie-breaking by symbol
    rawEntries.sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      if (typeof a.symbol === "number" && typeof b.symbol === "number") {
        return a.symbol - b.symbol;
      }
      return String(a.symbol).localeCompare(String(b.symbol));
    });

    this.entries = Object.freeze(rawEntries);

    const computedIoc = sumNumerator / denominator;
    this.ioc = computedIoc;
    this.normalizedIoc = alphabetSize * computedIoc;

    // Classification decision boundaries
    // Monoalphabetic threshold: typically >= 0.065 for Hebrew or 60% interval towards kappa_p
    const monoThreshold = alphabetSize === 22 && opts.expectedMonoIoC === undefined
      ? 0.065
      : expectedRandom + 0.6 * (expectedMono - expectedRandom);

    // Random threshold: close to kappa_r (e.g. 0.048 for Hebrew)
    const randomThreshold = alphabetSize === 22 && opts.expectedRandomIoC === undefined
      ? 0.048
      : expectedRandom + 0.08 * (expectedMono - expectedRandom);

    if (computedIoc >= monoThreshold) {
      this.classification = "monoalphabetic";
    } else if (computedIoc > randomThreshold) {
      this.classification = "polyalphabetic";
    } else {
      this.classification = "random";
    }

    // Estimate keyword period
    this.estimatedKeyLength = this.estimateKeyLength();

    Object.freeze(this);
  }

  /**
   * Static factory method constructing an IndexOfCoincidenceProfile from a numerical vector in Ring Z/mZ.
   *
   * @param vector Array of numerical tokens.
   * @param options Configuration options or alphabet size number (default 22).
   * @returns Immutable IndexOfCoincidenceProfile instance.
   *
   * @example
   * ```typescript
   * const profile = IndexOfCoincidenceProfile.fromVector([0, 1, 2, 0, 1, 2], 22);
   * console.log(profile.ioc);
   * ```
   */
  static fromVector(
    vector: readonly (string | number)[],
    options?: IoCOptions | number
  ): IndexOfCoincidenceProfile {
    return new IndexOfCoincidenceProfile(vector, options);
  }

  /**
   * Static factory method constructing an IndexOfCoincidenceProfile from a string.
   *
   * @param text Natural language or cipher character string.
   * @param options Configuration options or alphabet size number (default 22).
   * @returns Immutable IndexOfCoincidenceProfile instance.
   *
   * @example
   * ```typescript
   * const profile = IndexOfCoincidenceProfile.fromString("שלום עליכם");
   * console.log(profile.classification);
   * ```
   */
  static fromString(
    text: string,
    options?: IoCOptions | number
  ): IndexOfCoincidenceProfile {
    return new IndexOfCoincidenceProfile(text, options);
  }

  /**
   * Retrieves the coincidence entry at the given index.
   * Supports negative indexing (e.g. -1 for the least contributing symbol).
   *
   * Complexity: O(1)
   *
   * @param index Array index (positive or negative).
   * @returns CoincidenceEntry or undefined if out of bounds.
   *
   * @example
   * ```typescript
   * const top = profile.at(0);
   * console.log(top?.symbol, top?.count);
   * ```
   */
  at(index: number): CoincidenceEntry | undefined {
    const idx = index < 0 ? this.entries.length + index : index;
    return this.entries[idx];
  }

  /**
   * Evaluates whether this profile is classified as a monoalphabetic substitution cipher.
   *
   * @returns True if classification is 'monoalphabetic'.
   *
   * @example
   * ```typescript
   * if (profile.isMonoalphabetic()) {
   *   console.log("Direct monoalphabetic solver applicable.");
   * }
   * ```
   */
  isMonoalphabetic(): boolean {
    return this.classification === "monoalphabetic";
  }

  /**
   * Evaluates whether this profile is classified as a polyalphabetic substitution cipher.
   *
   * @returns True if classification is 'polyalphabetic'.
   *
   * @example
   * ```typescript
   * if (profile.isPolyalphabetic()) {
   *   console.log("Triggering Kasiski period analysis.");
   * }
   * ```
   */
  isPolyalphabetic(): boolean {
    return this.classification === "polyalphabetic";
  }

  /**
   * Evaluates whether this profile is classified as uniform random noise or one-time pad.
   *
   * @returns True if classification is 'random'.
   *
   * @example
   * ```typescript
   * if (profile.isRandom()) {
   *   console.log("Ciphertext resembles random noise.");
   * }
   * ```
   */
  isRandom(): boolean {
    return this.classification === "random";
  }

  /**
   * Estimates key length k_hat using William F. Friedman's formula:
   *
   * k_hat = N * (kappa_p - kappa_r) / ((N - 1) * IoC - N * kappa_r + kappa_p)
   *
   * Where:
   * - N is text length
   * - kappa_p is expected natural coincidence probability
   * - kappa_r is expected random coincidence probability (1 / c)
   * - Clamped strictly to interval [1, N]
   *
   * Complexity: O(1)
   *
   * @param alphabetSize Optional alphabet size override (defaults to profile's configured alphabet size).
   * @returns Estimated keyword length clamped to [1, N].
   *
   * @example
   * ```typescript
   * const period = profile.estimateKeyLength();
   * console.log(`Estimated key length: ${period.toFixed(2)}`);
   * ```
   */
  estimateKeyLength(alphabetSize?: number): number {
    const N = this.totalCharacters;
    if (N <= 1) {
      return 1;
    }

    const c = alphabetSize ?? this._alphabetSize;
    const kappaR = c > 0 ? 1 / c : this._expectedRandomIoC;
    let kappaP = this._expectedMonoIoC;

    if (alphabetSize !== undefined && alphabetSize !== this._alphabetSize) {
      if (c === 22) {
        kappaP = HEBREW_MONO_IOC;
      } else if (c === 26) {
        kappaP = ENGLISH_MONO_IOC;
      } else {
        kappaP = 1.7 * kappaR;
      }
    }

    const num = N * (kappaP - kappaR);
    const den = (N - 1) * this.ioc - N * kappaR + kappaP;

    let k: number;
    if (den <= 0) {
      k = N;
    } else {
      k = num / den;
    }

    return Math.max(1, Math.min(N, k));
  }

  /**
   * Native Iterable implementation yielding per-symbol coincidence entries in descending contribution order.
   *
   * @returns Generator iterator over CoincidenceEntry items.
   *
   * @example
   * ```typescript
   * for (const entry of profile) {
   *   console.log(`${entry.symbol}: ${entry.coincidenceContribution}`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<CoincidenceEntry> {
    return this.entries[Symbol.iterator]();
  }

  /**
   * Formats a concise single-line diagnostic summary string.
   * Format: "IndexOfCoincidenceProfile(IoC=0.0768, norm=1.69, class=monoalphabetic)"
   *
   * @returns Formatted summary string.
   *
   * @example
   * ```typescript
   * console.log(profile.toString());
   * ```
   */
  toString(): string {
    return `IndexOfCoincidenceProfile(IoC=${this.ioc.toFixed(4)}, norm=${this.normalizedIoc.toFixed(2)}, class=${this.classification})`;
  }

  /**
   * Formats a structured ASCII breakdown table showing each symbol's frequency,
   * quadratic coincidence contribution, and relative share of total IoC.
   *
   * @returns Aligned tabular string for terminal inspection.
   *
   * @example
   * ```typescript
   * console.log(profile.toDebugTable());
   * ```
   */
  toDebugTable(): string {
    const lines: string[] = [];
    lines.push(
      `Index of Coincidence Profile (N=${this.totalCharacters}, IoC=${this.ioc.toFixed(6)}, norm=${this.normalizedIoc.toFixed(4)}, class=${this.classification})`
    );
    lines.push("----------------------------------------------------------------------");
    lines.push("Symbol | Count | Contribution | Delta (%)");
    lines.push("----------------------------------------------------------------------");

    for (const entry of this.entries) {
      const symStr = String(entry.symbol).padEnd(6, " ");
      const countStr = String(entry.count).padStart(5, " ");
      const contribStr = entry.coincidenceContribution.toFixed(6).padStart(12, " ");
      const pctStr = this.ioc > 0
        ? `${((entry.coincidenceContribution / this.ioc) * 100).toFixed(2)}%`.padStart(9, " ")
        : "    0.00%";

      lines.push(`${symStr} | ${countStr} | ${contribStr} | ${pctStr}`);
    }

    lines.push("----------------------------------------------------------------------");
    if (this.estimatedKeyLength !== undefined) {
      lines.push(`Estimated Key Length (k_hat): ${this.estimatedKeyLength.toFixed(2)}`);
    }

    return lines.join("\n");
  }

  /**
   * Serializes the profile into a plain JSON-compatible record.
   *
   * @returns Plain immutable serializable object.
   *
   * @example
   * ```typescript
   * const json = profile.toJSON();
   * console.log(JSON.stringify(json, null, 2));
   * ```
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      ioc: this.ioc,
      normalizedIoc: this.normalizedIoc,
      classification: this.classification,
      totalCharacters: this.totalCharacters,
      entries: this.entries.map((e) => ({ ...e })),
      ...(this.estimatedKeyLength !== undefined ? { estimatedKeyLength: this.estimatedKeyLength } : {}),
    });
  }
}

/**
 * High-level factory function calculating Friedman's Index of Coincidence and cipher profile.
 *
 * Mathematical Algorithm:
 * Evaluates symbol counts f_i, unigraph coincidence probability IoC = sum f_i(f_i-1) / (N(N-1)),
 * normalized coincidence IoC_norm = c * IoC, and Friedman key length estimation k_hat.
 *
 * Complexity:
 * - Time: O(N + c log c) where N is input length and c is alphabet size.
 * - Space: O(c) auxiliary storage for coincidence entries.
 *
 * @param input Raw text string or numerical token vector in Ring Z/mZ.
 * @param options Configuration options or alphabet size number (default 22).
 * @returns Fully initialized, immutable `IndexOfCoincidenceProfile` instance.
 *
 * @example
 * ```typescript
 * import { calculateIndexOfCoincidence } from "./calculate-index-of-coincidence.ts";
 *
 * const profile = calculateIndexOfCoincidence("בראשית ברא אלהים", { alphabetSize: 22 });
 * console.log(profile.isMonoalphabetic()); // true
 * ```
 */
export function calculateIndexOfCoincidence(
  input: string | readonly (string | number)[],
  options?: IoCOptions | number
): IndexOfCoincidenceProfile {
  return new IndexOfCoincidenceProfile(input, options);
}
