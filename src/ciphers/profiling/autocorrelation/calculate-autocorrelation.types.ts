/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 22: Autocorrelation Shift-Coincidence Function & Periodicity Detection
 *
 * Provides strict mathematical and type contracts for shift-coincidence analysis,
 * coincidence rate evaluation, statistical Z-score peak detection, and dominant
 * period deduction across modular Ring Z/22Z and general alphabet rings Z/mZ.
 *
 * In the 50-step deciphering lifecycle:
 * - Upstream: Step 20 Index of Coincidence identifies polyalphabetic cipher;
 *   Step 21 Kasiski Key Length Examination provides initial period estimates.
 * - Current (Step 22): Autocorrelation Shift-Coincidence discovers/verifies
 *   keyword period length L, particularly when short ciphertexts lack repeated n-grams.
 * - Downstream: Steps 26-30 Turing crib dragging uses dominant period tau* to set step size.
 */

/**
 * Elementary coincidence observation for a specific shift offset (lag tau).
 *
 * Mathematical Invariants:
 * - lag >= 1
 * - matches >= 0 and matches <= totalComparisons
 * - totalComparisons == N - lag (where N is total input sequence length)
 * - rate == matches / totalComparisons, rate in [0.0, 1.0]
 * - zScore == (rate - meanRate) / stdDevRate (0.0 when stdDevRate is 0)
 * - isPeak == (zScore >= peakZThreshold)
 */
export interface AutocorrelationLagResult {
  /**
   * Shift offset distance tau in [1, maxLag].
   */
  readonly lag: number;

  /**
   * Count of coincidences A(tau) = sum_{i=0}^{N-1-tau} I(v_i = v_{i+tau})
   * where I is the Kronecker delta indicator.
   */
  readonly matches: number;

  /**
   * Total number of pairwise symbol comparisons evaluated at this lag: N - tau.
   */
  readonly totalComparisons: number;

  /**
   * Normalized coincidence rate R(tau) = A(tau) / (N - tau).
   * Guaranteed to be in unit interval [0.0, 1.0].
   */
  readonly rate: number;

  /**
   * Statistical Z-score standardizing observed rate against all tested lags:
   * Z(tau) = (R(tau) - mu_R) / sigma_R.
   * Standardized score indicating deviation magnitude from background coincidence mean.
   */
  readonly zScore: number;

  /**
   * Boolean flag indicating whether Z(tau) meets or exceeds peak threshold Z_threshold.
   */
  readonly isPeak: boolean;
}

/**
 * Configuration options governing shift-coincidence computation,
 * lag boundaries, and statistical peak detection.
 */
export interface AutocorrelationOptions {
  /**
   * Maximum shift offset distance maxLag to evaluate (default min(25, N - 2)).
   * Clamped defensively to N - 2 to preserve minimum 2 pairwise comparisons.
   */
  readonly maxLag?: number;

  /**
   * Alphabet space cardinality c in Ring Z/mZ (default 22 for Classical Hebrew).
   * Governs modular residue mapping for numerical vectors: ((n % c) + c) % c.
   */
  readonly alphabetSize?: number;

  /**
   * Statistical Z-score threshold for peak qualification (default 2.0).
   * A lag tau is considered a candidate period peak if Z(tau) >= peakZThreshold.
   */
  readonly peakZThreshold?: number;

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
 * Complete immutable profiling contract for Autocorrelation Shift-Coincidence analysis.
 * Implements native Iterable<AutocorrelationLagResult> for ergonomic for...of iteration and spread.
 */
export interface AutocorrelationProfileInterface extends Iterable<AutocorrelationLagResult> {
  /**
   * Immutable sequence of evaluated shift offsets and coincidence metrics,
   * sorted in ascending order of lag tau in [1, maxLag].
   */
  readonly lags: readonly AutocorrelationLagResult[];

  /**
   * Detected candidate period lengths where Z(tau) >= peakZThreshold,
   * sorted in ascending order of lag.
   */
  readonly detectedPeriods: readonly number[];

  /**
   * Smallest fundamental repeating period among detected peaks (tau*),
   * or undefined if no lag meets the peak Z-score threshold.
   */
  readonly dominantPeriod?: number;

  /**
   * Total number of analyzed symbols (sample size N after normalization).
   */
  readonly totalCharacters: number;

  /**
   * Retrieves the coincidence lag result at the given index.
   * Supports negative indexing (e.g. -1 for the last evaluated lag).
   *
   * @param index Zero-based or negative index.
   * @returns AutocorrelationLagResult or undefined if index out of bounds.
   *
   * @example
   * ```typescript
   * const firstLag = profile.at(0); // lag 1
   * const lastLag = profile.at(-1); // maxLag
   * ```
   */
  at(index: number): AutocorrelationLagResult | undefined;

  /**
   * Returns detected peak lag indices, optionally filtered by a custom Z-score threshold.
   *
   * @param threshold Optional custom Z-score cutoff (defaults to profile's configured threshold).
   * @returns Array of integer lag offsets exhibiting significant coincidence peaks.
   *
   * @example
   * ```typescript
   * const standardPeaks = profile.peakLags(); // [5, 10, 15]
   * const strictPeaks = profile.peakLags(3.0); // [5]
   * ```
   */
  peakLags(threshold?: number): readonly number[];

  /**
   * Evaluates whether a specific lag offset exhibits a statistically significant coincidence peak.
   *
   * @param lag Shift offset integer to query.
   * @returns True if lag is recognized as a detected peak, false otherwise.
   *
   * @example
   * ```typescript
   * if (profile.hasPeakAtLag(5)) {
   *   console.log("Period 5 confirmed via autocorrelation peak");
   * }
   * ```
   */
  hasPeakAtLag(lag: number): boolean;

  /**
   * Formats a concise single-line diagnostic summary string.
   * Format: "AutocorrelationProfile(lags=25, dominantPeriod=5, peaks=[5, 10])"
   *
   * @returns Diagnostic summary string.
   */
  toString(): string;

  /**
   * Formats a visual ASCII sparkline/bar chart displaying coincidence rates across lags.
   *
   * @returns Aligned multiline ASCII chart string.
   */
  toChart(): string;

  /**
   * Serializes the profile into a plain JSON-compatible record.
   *
   * @returns Plain JSON-safe object.
   */
  toJSON(): Record<string, unknown>;
}
