/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 19: Unigram Frequency Distribution & Pearson Chi-Squared Goodness-of-Fit Engine
 *
 * Implements pure functional character frequency analysis, relative frequency invariants,
 * Pearson Chi-Squared distance calculation, and hypothesis consistency testing over Ring Z/22Z.
 */

import type {
  FrequencyAnalysisOptions,
  FrequencyDistributionProfileInterface,
  FrequencyEntry,
} from "./calculate-frequency-distribution.types.ts";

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
 * Mapping table from Hebrew final letters (sofiot) to canonical base letters.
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
 */
export function safeMod(n: number, modulus: number): number {
  if (modulus <= 0) {
    return 0;
  }
  return ((n % modulus) + modulus) % modulus;
}

/**
 * Chi-squared critical value lookup table for alpha = 0.05 across degrees of freedom df in [1, 30].
 */
const CHI_SQUARED_CRITICAL_005: Readonly<Record<number, number>> = Object.freeze({
  1: 3.841,
  2: 5.991,
  3: 7.815,
  4: 9.488,
  5: 11.07,
  6: 12.592,
  7: 14.067,
  8: 15.507,
  9: 16.919,
  10: 18.307,
  11: 19.675,
  12: 21.026,
  13: 22.362,
  14: 23.685,
  15: 24.996,
  16: 26.296,
  17: 27.587,
  18: 28.869,
  19: 30.144,
  20: 31.41,
  21: 32.671, // df = 21 for 22 Hebrew consonants: ~32.67
  22: 33.924,
  23: 35.172,
  24: 36.415,
  25: 37.652, // df = 25 for 26 English letters: ~37.65
  26: 38.885,
  27: 40.113,
  28: 41.337,
  29: 42.557,
  30: 43.773,
});

/**
 * Calculates the critical cutoff value chi^2_{alpha, df} for Pearson's Chi-Squared test.
 * Employs exact lookup for common significance levels and the Wilson-Hilferty transformation
 * approximation for generalized degrees of freedom.
 *
 * Mathematical Algorithm:
 * Wilson-Hilferty approximation:
 * chi^2_{alpha, df} ~= df * (1 - 2 / (9 * df) + z_alpha * sqrt(2 / (9 * df)))^3
 *
 * @param df Degrees of freedom (m - 1).
 * @param alpha Significance level (default 0.05).
 * @returns Critical threshold value.
 */
export function getChiSquaredCriticalValue(df: number, alpha = 0.05): number {
  const safeDf = Math.max(1, Math.round(df));

  if (Math.abs(alpha - 0.05) < 1e-4) {
    const cached = CHI_SQUARED_CRITICAL_005[safeDf];
    if (cached !== undefined) {
      return cached;
    }
  }

  // Determine standard normal quantile z_alpha for common alpha thresholds
  let z = 1.64485; // alpha = 0.05 (one-tailed upper rejection)
  if (Math.abs(alpha - 0.01) < 1e-4) {
    z = 2.32635;
  } else if (Math.abs(alpha - 0.1) < 1e-4) {
    z = 1.28155;
  } else if (Math.abs(alpha - 0.001) < 1e-4) {
    z = 3.09023;
  }

  const factor = 2 / (9 * safeDf);
  const base = 1 - factor + z * Math.sqrt(factor);
  return safeDf * Math.pow(base, 3);
}

/**
 * Calculates Pearson's Chi-Squared statistic chi^2 = sum (O_i - E_i)^2 / E_i
 * between observed count frequencies and a theoretical reference probability distribution.
 *
 * Mathematical Algorithm:
 * 1. For each symbol s in reference distribution with expected probability p_i:
 *    E_i = N * p_i
 * 2. Lookup observed count O_i in sample. If reference is Hebrew 22 letters and sample
 *    contains sofiot variants (e.g. ם), map to canonical base letter (מ).
 * 3. Accumulate term: (O_i - E_i)^2 / E_i
 *
 * Complexity:
 * - Time: O(m) where m is cardinality of reference distribution.
 * - Space: O(1) auxiliary accumulators.
 *
 * @param counts Map of observed counts per symbol.
 * @param totalCount Total number of symbols N.
 * @param reference Reference distribution mapping symbol to probability.
 * @returns Computed chi-squared scalar statistic.
 */
export function computeChiSquared(
  counts: ReadonlyMap<string | number, number>,
  totalCount: number,
  reference: Readonly<Record<string | number, number>>
): number {
  if (totalCount <= 0) {
    return 0;
  }

  let chi2 = 0;

  for (const [key, expectedProb] of Object.entries(reference)) {
    if (typeof expectedProb !== "number" || expectedProb <= 0) {
      continue;
    }

    const expectedCount = totalCount * expectedProb;

    // Resolve observed count with polymorphic symbol mapping
    let observedCount = counts.get(key) ?? 0;

    // If key is numerical string, check numeric representation
    if (!Number.isNaN(Number(key))) {
      const numKey = Number(key);
      observedCount = Math.max(observedCount, counts.get(numKey) ?? 0);
    }

    // Case-insensitive lookup for alphabetic characters (e.g. English)
    if (observedCount === 0 && key.length === 1) {
      const upper = key.toUpperCase();
      const lower = key.toLowerCase();
      const upperCount = counts.get(upper) ?? 0;
      const lowerCount = counts.get(lower) ?? 0;
      if (upper !== lower) {
        observedCount = upperCount + lowerCount;
      }
    }

    // Check if reference is canonical 22 Hebrew consonants and aggregate un-normalized sofiot
    for (const [sofit, base] of Object.entries(SOFIT_TO_BASE_MAP)) {
      if (base === key && reference[sofit] === undefined) {
        observedCount += counts.get(sofit) ?? 0;
      }
    }

    const delta = observedCount - expectedCount;
    chi2 += (delta * delta) / expectedCount;
  }

  return chi2;
}

/**
 * Immutable domain entity profile encapsulating character frequency distributions,
 * percentage normalizations, relative frequency sums, and goodness-of-fit hypothesis metrics.
 *
 * Implements native Iterable<FrequencyEntry> interface for seamless integration with
 * modern TypeScript ergonomics (for...of, spread, destructuring).
 */
export class FrequencyDistributionProfile implements FrequencyDistributionProfileInterface {
  /** Total number of analyzed symbols (sample size N). */
  readonly totalCount: number;

  /** Cardinality of distinct symbols observed with count > 0. */
  readonly distinctSymbols: number;

  /** Immutable array of frequency records, ordered descending by frequency. */
  readonly frequencies: readonly FrequencyEntry[];

  /** Pearson's Chi-Squared statistic chi^2 against configured reference distribution. */
  readonly chiSquared?: number;

  /** Degrees of freedom df = m - 1 for configured reference distribution. */
  readonly degreesOfFreedom?: number;

  /** True if observed chiSquared is less than or equal to criticalValue at significance alpha. */
  readonly isMatch?: boolean;

  /** Rejection threshold cutoff criticalValue at significance alpha and degrees of freedom. */
  readonly criticalValue?: number;

  /**
   * Internal fast lookup mapping symbol string/number representation to relative frequency.
   */
  private readonly _frequencyMap: ReadonlyMap<string | number, number>;

  /**
   * Constructs an immutable FrequencyDistributionProfile from raw text or numerical vector.
   *
   * Algorithmic Steps:
   * 1. Ingestion: Normalizes input tokens (stripping whitespace, applying Ring Z/mZ modular arithmetic).
   * 2. Accumulation: Tallies occurrence counts O_i in a hash accumulator.
   * 3. Probability Modeling: Normalizes counts into relative frequencies f_i = O_i / N.
   * 4. Goodness-of-Fit: If reference distribution is provided, computes Pearson's chi^2 statistic.
   * 5. Immutability: Deeply freezes internal collections with Object.freeze().
   *
   * Complexity:
   * - Time: O(N + m log m) where N is input length and m is alphabet size.
   * - Space: O(m) to store distinct symbol records.
   *
   * @param input Raw text string or numerical vector in Ring Z/mZ.
   * @param options Configuration options for alphabet size, reference distribution, and alpha.
   *
   * @example
   * ```typescript
   * import { FrequencyDistributionProfile, HEBREW_LETTER_FREQUENCIES_22 } from "./calculate-frequency-distribution.ts";
   *
   * const profile = new FrequencyDistributionProfile("בראשית ברא", {
   *   referenceDistribution: HEBREW_LETTER_FREQUENCIES_22
   * });
   * console.log(profile.totalCount); // 9
   * ```
   */
  constructor(
    input: string | readonly (string | number)[],
    options?: FrequencyAnalysisOptions
  ) {
    const alphabetSize = options?.alphabetSize ?? 22;
    const ignoreWhitespace = options?.ignoreWhitespace ?? true;
    const normalizeSofit = options?.normalizeSofit ?? false;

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

    this.totalCount = total;
    const freqMap = new Map<string | number, number>();

    if (total === 0) {
      this.distinctSymbols = 0;
      this.frequencies = Object.freeze([]);
      this._frequencyMap = Object.freeze(freqMap);

      if (options?.referenceDistribution) {
        const df = Math.max(1, Object.keys(options.referenceDistribution).length - 1);
        const alpha = options.alpha ?? 0.05;
        this.degreesOfFreedom = df;
        this.chiSquared = 0;
        this.criticalValue = getChiSquaredCriticalValue(df, alpha);
        this.isMatch = true;
      }
      Object.freeze(this);
      return;
    }

    const entries: FrequencyEntry[] = [];
    const ref = options?.referenceDistribution;

    for (const [sym, count] of counts.entries()) {
      const relFreq = count / total;
      const percentage = relFreq * 100;
      freqMap.set(sym, relFreq);

      let expectedCount: number | undefined;
      if (ref !== undefined) {
        let expectedProb = ref[sym];
        if (expectedProb === undefined && typeof sym === "number") {
          expectedProb = ref[String(sym)];
        }
        if (expectedProb === undefined && typeof sym === "string") {
          expectedProb = ref[sym.toUpperCase()] ?? ref[sym.toLowerCase()];
          if (expectedProb === undefined) {
            const base = SOFIT_TO_BASE_MAP[sym];
            if (base !== undefined) {
              expectedProb = ref[base];
            }
          }
        }
        if (expectedProb !== undefined) {
          expectedCount = total * expectedProb;
        }
      }

      const entry: FrequencyEntry = Object.freeze({
        symbol: sym,
        count,
        percentage,
        relativeFrequency: relFreq,
        ...(expectedCount !== undefined ? { expectedCount } : {}),
      });

      entries.push(entry);
    }

    // Sort entries descending by frequency, with deterministic secondary ordering
    entries.sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      if (typeof a.symbol === "number" && typeof b.symbol === "number") {
        return a.symbol - b.symbol;
      }
      return String(a.symbol).localeCompare(String(b.symbol));
    });

    this.frequencies = Object.freeze(entries);
    this.distinctSymbols = entries.length;
    this._frequencyMap = Object.freeze(freqMap);

    if (ref !== undefined) {
      const df = Math.max(1, Object.keys(ref).length - 1);
      const alpha = options?.alpha ?? 0.05;
      const chi2 = computeChiSquared(counts, total, ref);
      const crit = getChiSquaredCriticalValue(df, alpha);

      this.degreesOfFreedom = df;
      this.chiSquared = chi2;
      this.criticalValue = crit;
      this.isMatch = chi2 <= crit;
    }

    Object.freeze(this);
  }

  /**
   * Static factory method constructing a profile from a numerical vector in Ring Z/mZ.
   *
   * @param vector Array of numerical tokens.
   * @param options Configuration options.
   * @returns Immutable FrequencyDistributionProfile instance.
   */
  static fromVector(
    vector: readonly number[],
    options?: FrequencyAnalysisOptions
  ): FrequencyDistributionProfile {
    return new FrequencyDistributionProfile(vector, options);
  }

  /**
   * Static factory method constructing a profile from a string.
   *
   * @param text Natural language or cipher character string.
   * @param options Configuration options.
   * @returns Immutable FrequencyDistributionProfile instance.
   */
  static fromString(
    text: string,
    options?: FrequencyAnalysisOptions
  ): FrequencyDistributionProfile {
    return new FrequencyDistributionProfile(text, options);
  }

  /**
   * Retrieves the frequency entry at the given index.
   * Supports negative indexing (e.g. -1 for the least frequent symbol).
   *
   * Complexity: O(1)
   *
   * @param index Array index (positive or negative).
   * @returns FrequencyEntry or undefined if out of bounds.
   */
  at(index: number): FrequencyEntry | undefined {
    const idx = index < 0 ? this.frequencies.length + index : index;
    return this.frequencies[idx];
  }

  /**
   * Retrieves the top N highest-frequency symbols.
   *
   * Complexity: O(min(n, m))
   *
   * @param n Maximum number of entries to return.
   * @returns Deeply frozen array containing up to n entries.
   */
  topN(n: number): readonly FrequencyEntry[] {
    if (n <= 0) {
      return Object.freeze([]);
    }
    return Object.freeze(this.frequencies.slice(0, n));
  }

  /**
   * Retrieves the relative frequency of a specific symbol.
   * Returns 0.0 if the symbol was not observed in the input.
   *
   * Complexity: O(1)
   *
   * @param symbol Character or numerical ring token.
   * @returns Normalized relative frequency in [0.0, 1.0].
   */
  getFrequency(symbol: string | number): number {
    return this._frequencyMap.get(symbol) ?? 0;
  }

  /**
   * Evaluates Pearson's Chi-Squared distance against an arbitrary external reference distribution.
   *
   * Mathematical Algorithm:
   * chi^2 = sum_{i=1}^m (O_i - N * p_i)^2 / (N * p_i)
   *
   * Complexity: O(m)
   *
   * @param reference Mapping from symbol to expected probability.
   * @returns Pearson Chi-Squared scalar statistic.
   */
  chiSquaredAgainst(reference: Readonly<Record<string | number, number>>): number {
    const counts = new Map<string | number, number>();
    for (const entry of this.frequencies) {
      counts.set(entry.symbol, entry.count);
    }
    return computeChiSquared(counts, this.totalCount, reference);
  }

  /**
   * Evaluates whether this profile's distribution is statistically consistent
   * with the provided reference distribution at significance level alpha.
   *
   * Mathematical Hypothesis Test:
   * H_0: The observed frequencies adhere to the reference distribution.
   * H_1: The observed frequencies deviate significantly from the reference distribution.
   * Decision: Reject H_0 if chi^2 > chi^2_{alpha, df}; accept consistency if chi^2 <= chi^2_{alpha, df}.
   *
   * Complexity: O(m)
   *
   * @param reference Reference distribution mapping symbol to probability.
   * @param alpha Significance level (default 0.05).
   * @returns True if sample is consistent with reference distribution (chi^2 <= criticalValue).
   */
  isConsistentWith(
    reference: Readonly<Record<string | number, number>>,
    alpha = 0.05
  ): boolean {
    const chi2 = this.chiSquaredAgainst(reference);
    const df = Math.max(1, Object.keys(reference).length - 1);
    const critical = getChiSquaredCriticalValue(df, alpha);
    return chi2 <= critical;
  }

  /**
   * Native Iterable implementation yielding frequency entries in descending frequency order.
   *
   * @returns Generator iterator over FrequencyEntry items.
   */
  [Symbol.iterator](): Iterator<FrequencyEntry> {
    return this.frequencies[Symbol.iterator]();
  }

  /**
   * Formats a concise single-line diagnostic string summary.
   * Example: "FrequencyDistributionProfile(N=33, symbols=14, chi2=18.42, match=true)"
   */
  toString(): string {
    if (this.chiSquared !== undefined && this.isMatch !== undefined) {
      return `FrequencyDistributionProfile(N=${this.totalCount}, symbols=${this.distinctSymbols}, chi2=${this.chiSquared.toFixed(2)}, match=${this.isMatch})`;
    }
    return `FrequencyDistributionProfile(N=${this.totalCount}, symbols=${this.distinctSymbols})`;
  }

  /**
   * Formats a structured ASCII distribution table for terminal reporting and diagnostics.
   *
   * @returns Aligned tabular string.
   */
  toDebugTable(): string {
    const lines: string[] = [];
    lines.push(`Frequency Distribution Profile (N=${this.totalCount}, distinct=${this.distinctSymbols})`);
    lines.push("----------------------------------------------------------------------");
    lines.push("Symbol | Count | Pct (%)   | Rel Freq   | Expected Count");
    lines.push("----------------------------------------------------------------------");

    for (const entry of this.frequencies) {
      const symStr = String(entry.symbol).padEnd(6, " ");
      const countStr = String(entry.count).padStart(5, " ");
      const pctStr = `${entry.percentage.toFixed(2)}%`.padStart(9, " ");
      const relStr = entry.relativeFrequency.toFixed(6).padStart(10, " ");
      const expStr = entry.expectedCount !== undefined
        ? entry.expectedCount.toFixed(4).padStart(14, " ")
        : "           N/A";

      lines.push(`${symStr} | ${countStr} | ${pctStr} | ${relStr} | ${expStr}`);
    }

    lines.push("----------------------------------------------------------------------");
    if (this.chiSquared !== undefined) {
      lines.push(`Chi-Squared (chi^2): ${this.chiSquared.toFixed(4)} | df: ${this.degreesOfFreedom} | Critical: ${this.criticalValue?.toFixed(2)} | Consistent: ${this.isMatch}`);
    }

    return lines.join("\n");
  }

  /**
   * Serializes the profile into a plain JSON-compatible object.
   *
   * @returns Serializable plain record.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      totalCount: this.totalCount,
      distinctSymbols: this.distinctSymbols,
      frequencies: this.frequencies.map((f) => ({ ...f })),
      ...(this.chiSquared !== undefined ? { chiSquared: this.chiSquared } : {}),
      ...(this.degreesOfFreedom !== undefined ? { degreesOfFreedom: this.degreesOfFreedom } : {}),
      ...(this.criticalValue !== undefined ? { criticalValue: this.criticalValue } : {}),
      ...(this.isMatch !== undefined ? { isMatch: this.isMatch } : {}),
    });
  }
}

/**
 * High-level factory function calculating unigram frequency distribution and goodness-of-fit.
 *
 * Mathematical Algorithm:
 * Evaluates symbol counts O_i, relative frequencies f_i = O_i / N, and Pearson Chi-Squared
 * statistic chi^2 = sum (O_i - E_i)^2 / E_i against configured baseline tables.
 *
 * Complexity:
 * - Time: O(N + m log m) where N is input length and m is alphabet size.
 * - Space: O(m) auxiliary storage for frequency entries.
 *
 * @param input Raw text string or numerical token vector.
 * @param options Configuration options for alphabet size, reference distribution, and significance level.
 * @returns Fully initialized, immutable `FrequencyDistributionProfile` instance.
 *
 * @example
 * ```typescript
 * import { calculateFrequencyDistribution, HEBREW_LETTER_FREQUENCIES_22 } from "./calculate-frequency-distribution.ts";
 *
 * const profile = calculateFrequencyDistribution("בראשית ברא אלהים", {
 *   referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
 *   alpha: 0.05
 * });
 * console.log(profile.isMatch); // true or false
 * ```
 */
export function calculateFrequencyDistribution(
  input: string | readonly (string | number)[],
  options?: FrequencyAnalysisOptions
): FrequencyDistributionProfile {
  return new FrequencyDistributionProfile(input, options);
}
