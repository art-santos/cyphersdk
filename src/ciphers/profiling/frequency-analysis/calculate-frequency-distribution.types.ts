/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 19: Unigram Frequency Distribution & Pearson Chi-Squared Goodness-of-Fit
 *
 * Provides strong mathematical and type contracts for character frequency profiling,
 * relative frequency invariants, and statistical hypothesis testing in modular Ring Z/22Z.
 */

/**
 * Elementary frequency analysis record representing an individual symbol observation.
 *
 * Mathematical Invariants:
 * - count >= 0
 * - relativeFrequency = count / N (where N is total symbol count, N > 0)
 * - percentage = relativeFrequency * 100
 * - expectedCount = N * p_i (if reference distribution probability p_i exists)
 */
export interface FrequencyEntry {
  /** Symbol representation: character grapheme string or ring ordinal number. */
  readonly symbol: string | number;
  /** Absolute count of occurrences in the analyzed input. */
  readonly count: number;
  /** Percentage of total symbols (0.0 to 100.0). */
  readonly percentage: number;
  /** Relative frequency normalized to unit probability interval [0.0, 1.0]. */
  readonly relativeFrequency: number;
  /** Expected count based on reference distribution, if provided: E_i = N * p_i. */
  readonly expectedCount?: number;
}

/**
 * Configuration options governing frequency distribution calculation and statistical goodness-of-fit.
 */
export interface FrequencyAnalysisOptions {
  /**
   * Cardinality of the alphabet space in Ring Z/mZ (default 22 for Classical Hebrew).
   * Governs safe modular wrap-around for numerical token vectors.
   */
  readonly alphabetSize?: number;

  /**
   * Reference baseline distribution mapping symbol to canonical probability [0.0, 1.0].
   * Sum of probabilities in reference distribution is approximately 1.0.
   */
  readonly referenceDistribution?: Readonly<Record<string | number, number>>;

  /**
   * Significance level alpha for Pearson's Chi-Squared hypothesis testing (default 0.05).
   * Determines the rejection threshold critical value chi^2_{alpha, df}.
   */
  readonly alpha?: number;

  /**
   * Whether to filter out whitespace characters (/[\s\r\n\t]/) when analyzing string inputs (default true).
   */
  readonly ignoreWhitespace?: boolean;

  /**
   * Whether to normalize Hebrew terminal variants (sofiot: ך, ם, ן, ף, ץ) to base forms (כ, מ, נ, פ, צ).
   * Default false (preserves exact orthography unless configured).
   */
  readonly normalizeSofit?: boolean;
}

/**
 * Complete immutable profiling contract for frequency analysis and goodness-of-fit evaluation.
 * Implements native Iterable<FrequencyEntry> for ergonomic for...of iteration.
 */
export interface FrequencyDistributionProfileInterface extends Iterable<FrequencyEntry> {
  /** Total number of ingested symbols (sample size N). */
  readonly totalCount: number;

  /** Number of distinct symbols observed with count > 0. */
  readonly distinctSymbols: number;

  /** Immutable sequence of frequency entries, strictly ordered descending by frequency. */
  readonly frequencies: readonly FrequencyEntry[];

  /** Pearson's Chi-Squared statistic chi^2 = sum (O_i - E_i)^2 / E_i, if reference distribution was supplied. */
  readonly chiSquared?: number;

  /** Degrees of freedom df = m - 1 (e.g. 21 for 22 Hebrew consonants), if reference distribution was supplied. */
  readonly degreesOfFreedom?: number;

  /** Hypothesis consistency flag: true if chiSquared <= criticalValue, false otherwise. */
  readonly isMatch?: boolean;

  /** Chi-Squared critical cutoff threshold at specified alpha and degrees of freedom. */
  readonly criticalValue?: number;

  /**
   * Retrieves the frequency entry at the given index (supports negative indexing).
   * @param index Zero-based or negative index (e.g. 0 for top symbol, -1 for lowest).
   * @returns The entry or undefined if index out of bounds.
   */
  at(index: number): FrequencyEntry | undefined;

  /**
   * Retrieves the top N highest-frequency entries.
   * @param n Maximum number of entries to return.
   * @returns Deeply immutable sub-array of top entries.
   */
  topN(n: number): readonly FrequencyEntry[];

  /**
   * Retrieves the relative frequency of a specific symbol (returns 0.0 if not observed).
   * @param symbol Character or numerical ring token.
   * @returns Relative frequency in [0.0, 1.0].
   */
  getFrequency(symbol: string | number): number;

  /**
   * Computes Pearson's Chi-Squared distance against an arbitrary external reference distribution.
   * @param reference Mapping from symbol to expected probability [0.0, 1.0].
   * @returns Computed chi^2 statistic.
   */
  chiSquaredAgainst(reference: Readonly<Record<string | number, number>>): number;

  /**
   * Tests whether this profile is statistically consistent with a reference distribution at significance alpha.
   * @param reference Mapping from symbol to expected probability [0.0, 1.0].
   * @param alpha Significance level (default 0.05).
   * @returns True if chiSquared <= criticalValue, rejecting the alternative hypothesis.
   */
  isConsistentWith(reference: Readonly<Record<string | number, number>>, alpha?: number): boolean;

  /** Formats a concise single-line diagnostic summary string. */
  toString(): string;

  /** Formats a structured ASCII distribution table for diagnostic output. */
  toDebugTable(): string;

  /** Serializes the profile into a plain JSON-compatible record. */
  toJSON(): Record<string, unknown>;
}
