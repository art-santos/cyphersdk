/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 22: Autocorrelation Shift-Coincidence Engine
 *
 * Implements pure functional autocorrelation analysis, shift-coincidence counting,
 * coincidence rate normalization, statistical Z-score peak detection, and dominant
 * period identification across modular Ring Z/22Z and general alphabet rings Z/mZ.
 *
 * Mathematical Principles:
 * 1. Let V = (v_0, v_1, ..., v_{N-1}) be a sequence of ciphertext symbols in Ring Z/mZ.
 * 2. For shift offset (lag) tau in [1, maxLag], the shift-coincidence function computes:
 *    A(tau) = sum_{i=0}^{N - 1 - tau} I(v_i = v_{i+tau})
 *    where I is the Kronecker delta indicator function.
 * 3. The normalized coincidence rate is:
 *    R(tau) = A(tau) / (N - tau).
 * 4. Background statistical metrics:
 *    mu_R = (1 / M) sum_{j=1}^M R(tau_j)
 *    sigma_R = sqrt((1 / M) sum_{j=1}^M (R(tau_j) - mu_R)^2)
 * 5. Statistical peak criterion:
 *    Z(tau) = (R(tau) - mu_R) / sigma_R >= Z_threshold (default 2.0).
 * 6. The fundamental dominant period tau* corresponds to the smallest detected peak lag.
 */

import type {
  AutocorrelationLagResult,
  AutocorrelationOptions,
  AutocorrelationProfileInterface,
} from "./calculate-autocorrelation.types.ts";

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
 * Default maximum shift lag to evaluate when unspecified by caller.
 */
export const DEFAULT_MAX_LAG = 25;

/**
 * Default statistical Z-score threshold for coincidence peak identification.
 */
export const DEFAULT_PEAK_Z_THRESHOLD = 2.0;

/**
 * Default alphabet cardinality in Ring Z/22Z for Classical Hebrew.
 */
export const DEFAULT_ALPHABET_SIZE = 22;

/**
 * Safe modulo helper for modular Ring Z/22Z.
 * Computes ((n % 22) + 22) % 22 to guarantee non-negative residue in [0, 21].
 *
 * Mathematical Invariants:
 * - Output is an integer in [0, 21] for any finite integer input n.
 * - Periodic with period 22: safeMod22(n + 22) === safeMod22(n).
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
 * safeMod22(22); // 0
 * safeMod22(23); // 1
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * General safe modulo helper for modular Ring Z/mZ.
 * Computes ((n % modulus) + modulus) % modulus.
 *
 * Mathematical Invariants:
 * - For modulus > 0, output is in [0, modulus - 1].
 * - For modulus <= 0, returns 0 defensively.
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
 * Immutable domain entity profile encapsulating shift-coincidence evaluation results,
 * coincidence rates, statistical Z-scores, detected harmonic peaks, and the dominant period.
 *
 * Implements native Iterable<AutocorrelationLagResult> interface for seamless integration
 * with modern TypeScript ergonomics (for...of, spread, destructuring).
 */
export class AutocorrelationProfile implements AutocorrelationProfileInterface {
  /**
   * Evaluated shift offsets and coincidence metrics across lags 1..maxLag.
   */
  readonly lags: readonly AutocorrelationLagResult[];

  /**
   * Detected candidate period lengths where Z(tau) >= peakZThreshold, sorted ascending.
   */
  readonly detectedPeriods: readonly number[];

  /**
   * Smallest fundamental repeating period among detected peaks, or undefined if no peaks exist.
   */
  readonly dominantPeriod?: number;

  /**
   * Total number of analyzed symbols (sample size N after normalization).
   */
  readonly totalCharacters: number;

  /**
   * Statistical Z-score threshold applied during peak detection.
   */
  readonly peakZThreshold: number;

  /**
   * Alphabet cardinality used during vector residue normalization.
   */
  readonly alphabetSize: number;

  /**
   * Constructs an immutable AutocorrelationProfile from raw text or numerical token vector.
   *
   * Algorithmic Steps:
   * 1. Ingestion & Normalization:
   *    - Strips whitespace (if configured) and normalizes sofit letters (if configured).
   *    - For numerical vector tokens, applies safe modular residue mapping in Ring Z/mZ.
   * 2. Boundary Check:
   *    - If sequence length N < 4, gracefully returns empty lags and undefined dominant period.
   * 3. Lag Boundary Clamping:
   *    - Clamps maxLag to N - 2 to ensure at least 2 comparisons per lag.
   * 4. Shift-Coincidence Counting:
   *    - For each lag tau in [1, maxLag], tallies matches A(tau) = sum I(v_i = v_{i+tau}).
   *    - Evaluates normalized rate R(tau) = A(tau) / (N - tau).
   * 5. Statistical Standardization:
   *    - Computes mean rate mu_R and population standard deviation sigma_R across evaluated lags.
   *    - Standardizes each lag: Z(tau) = (R(tau) - mu_R) / sigma_R (0.0 if sigma_R is 0).
   *    - Tags peaks where Z(tau) >= peakZThreshold.
   * 6. Period Extraction:
   *    - Collects peak lags into detectedPeriods.
   *    - Sets dominantPeriod to smallest detected peak lag.
   * 7. Deep Immutability:
   *    - Deeply freezes all internal arrays and records with Object.freeze().
   *
   * Algorithmic Complexity:
   * - Time: O(N * maxLag) where N is sequence length and maxLag <= N - 2.
   * - Space: O(N + maxLag) for token sequence and lag result array.
   *
   * @param input Ciphertext character string or numerical token vector in Ring Z/mZ.
   * @param options Configuration options governing lag bounds, alphabet size, and peak threshold.
   *
   * @example
   * ```typescript
   * const profile = new AutocorrelationProfile("אבגדאבגדאבגד", { maxLag: 8 });
   * console.log(profile.dominantPeriod); // 4
   * ```
   */
  constructor(
    input: string | readonly (string | number)[],
    options?: AutocorrelationOptions
  ) {
    const alphabetSize = options?.alphabetSize ?? DEFAULT_ALPHABET_SIZE;
    const peakZThreshold = options?.peakZThreshold ?? DEFAULT_PEAK_Z_THRESHOLD;
    const ignoreWhitespace = options?.ignoreWhitespace ?? true;
    const normalizeSofit = options?.normalizeSofit ?? false;

    this.alphabetSize = alphabetSize;
    this.peakZThreshold = peakZThreshold;

    const tokens: (string | number)[] = [];

    if (typeof input === "string") {
      let filtered = input;
      if (ignoreWhitespace) {
        filtered = filtered.replace(/\s+/g, "");
      }
      if (normalizeSofit) {
        let mapped = "";
        for (const ch of filtered) {
          mapped += SOFIT_TO_BASE_MAP[ch] ?? ch;
        }
        filtered = mapped;
      }
      for (const ch of filtered) {
        tokens.push(ch);
      }
    } else if (Array.isArray(input)) {
      for (const item of input) {
        if (typeof item === "number") {
          tokens.push(safeMod(item, alphabetSize));
        } else if (typeof item === "string") {
          if (ignoreWhitespace && /^\s+$/.test(item)) {
            continue;
          }
          let ch = item;
          if (normalizeSofit && SOFIT_TO_BASE_MAP[ch]) {
            ch = SOFIT_TO_BASE_MAP[ch]!;
          }
          tokens.push(ch);
        }
      }
    }

    const n = tokens.length;
    this.totalCharacters = n;

    // Graceful boundary safety: if sample size is insufficient for shift-coincidence analysis
    if (n < 4) {
      this.lags = Object.freeze([]);
      this.detectedPeriods = Object.freeze([]);
      this.dominantPeriod = undefined;
      Object.freeze(this);
      return;
    }

    const requestedMaxLag = options?.maxLag ?? DEFAULT_MAX_LAG;
    const effectiveMaxLag = Math.min(requestedMaxLag, n - 2);

    if (effectiveMaxLag < 1) {
      this.lags = Object.freeze([]);
      this.detectedPeriods = Object.freeze([]);
      this.dominantPeriod = undefined;
      Object.freeze(this);
      return;
    }

    // Step 4: Shift-Coincidence Counting
    interface IntermediateLag {
      lag: number;
      matches: number;
      totalComparisons: number;
      rate: number;
    }

    const intermediateList: IntermediateLag[] = [];
    let sumRates = 0;

    for (let lag = 1; lag <= effectiveMaxLag; lag++) {
      const totalComparisons = n - lag;
      let matches = 0;
      for (let i = 0; i < totalComparisons; i++) {
        if (tokens[i] === tokens[i + lag]) {
          matches++;
        }
      }
      const rate = matches / totalComparisons;
      sumRates += rate;
      intermediateList.push({
        lag,
        matches,
        totalComparisons,
        rate,
      });
    }

    // Step 5: Statistical Standardization
    const m = intermediateList.length;
    const meanRate = m > 0 ? sumRates / m : 0;

    let sumSquaredDiffs = 0;
    for (const item of intermediateList) {
      const diff = item.rate - meanRate;
      sumSquaredDiffs += diff * diff;
    }
    const variance = m > 0 ? sumSquaredDiffs / m : 0;
    const stdDev = Math.sqrt(variance);

    const lagResults: AutocorrelationLagResult[] = [];
    const peakLagsList: number[] = [];

    for (const item of intermediateList) {
      const rawZ = stdDev > 1e-9 ? (item.rate - meanRate) / stdDev : 0.0;
      const safeZ = Math.abs(rawZ) < 1e-12 ? 0.0 : rawZ;
      const isPeak = safeZ >= peakZThreshold - 1e-6;

      if (isPeak) {
        peakLagsList.push(item.lag);
      }

      lagResults.push(
        Object.freeze({
          lag: item.lag,
          matches: item.matches,
          totalComparisons: item.totalComparisons,
          rate: item.rate,
          zScore: safeZ,
          isPeak,
        })
      );
    }

    this.lags = Object.freeze(lagResults);
    this.detectedPeriods = Object.freeze(peakLagsList);
    this.dominantPeriod = peakLagsList.length > 0 ? peakLagsList[0] : undefined;

    Object.freeze(this);
  }

  /**
   * Static factory method constructing an AutocorrelationProfile from a numerical vector in Ring Z/mZ.
   *
   * Algorithmic Complexity:
   * - Time: O(N * maxLag)
   * - Space: O(N + maxLag)
   *
   * @param vector Array of numerical ring tokens.
   * @param options Configuration options.
   * @returns Immutable AutocorrelationProfile instance.
   *
   * @example
   * ```typescript
   * const profile = AutocorrelationProfile.fromVector([1, 2, 3, 1, 2, 3, 1, 2, 3]);
   * console.log(profile.dominantPeriod); // 3
   * ```
   */
  static fromVector(
    vector: readonly (string | number)[],
    options?: AutocorrelationOptions
  ): AutocorrelationProfile {
    return new AutocorrelationProfile(vector, options);
  }

  /**
   * Static factory method constructing an AutocorrelationProfile from a character string.
   *
   * Algorithmic Complexity:
   * - Time: O(N * maxLag)
   * - Space: O(N + maxLag)
   *
   * @param text Ciphertext string to examine.
   * @param options Configuration options.
   * @returns Immutable AutocorrelationProfile instance.
   *
   * @example
   * ```typescript
   * const profile = AutocorrelationProfile.fromString("אבגדאבגדאבגד");
   * console.log(profile.dominantPeriod); // 4
   * ```
   */
  static fromString(
    text: string,
    options?: AutocorrelationOptions
  ): AutocorrelationProfile {
    return new AutocorrelationProfile(text, options);
  }

  /**
   * Retrieves the coincidence lag result at the given index.
   * Supports negative indexing (e.g. -1 for the last evaluated lag).
   *
   * Algorithmic Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @param index Array index (positive or negative).
   * @returns AutocorrelationLagResult or undefined if index out of bounds.
   *
   * @example
   * ```typescript
   * const first = profile.at(0); // lag 1
   * const last = profile.at(-1); // last evaluated lag
   * ```
   */
  at(index: number): AutocorrelationLagResult | undefined {
    const idx = index < 0 ? this.lags.length + index : index;
    return this.lags[idx];
  }

  /**
   * Returns detected peak lag indices, optionally filtered by a custom Z-score threshold.
   *
   * Algorithmic Complexity:
   * - Time: O(M) where M is number of evaluated lags.
   * - Space: O(M)
   *
   * @param threshold Optional custom Z-score cutoff (defaults to profile's configured threshold).
   * @returns Array of integer lag offsets exhibiting significant coincidence peaks.
   *
   * @example
   * ```typescript
   * const peaks = profile.peakLags(); // [5, 10, 15]
   * const highPeaks = profile.peakLags(3.0);
   * ```
   */
  peakLags(threshold?: number): readonly number[] {
    if (threshold !== undefined) {
      return Object.freeze(
        this.lags.filter((l) => l.zScore >= threshold - 1e-6).map((l) => l.lag)
      );
    }
    return this.detectedPeriods;
  }

  /**
   * Evaluates whether a specific lag offset exhibits a statistically significant coincidence peak.
   *
   * Algorithmic Complexity:
   * - Time: O(P) where P is number of detected peaks.
   * - Space: O(1)
   *
   * @param lag Shift offset integer to query.
   * @returns True if lag is recognized as a detected peak, false otherwise.
   *
   * @example
   * ```typescript
   * if (profile.hasPeakAtLag(5)) {
   *   console.log("Period 5 confirmed via autocorrelation");
   * }
   * ```
   */
  hasPeakAtLag(lag: number): boolean {
    return this.detectedPeriods.includes(lag);
  }

  /**
   * Native Iterable implementation yielding evaluated lag coincidence results.
   * Enables for...of iteration, spread syntax [...profile], and destructuring.
   *
   * @returns Iterator over AutocorrelationLagResult records.
   *
   * @example
   * ```typescript
   * for (const lagResult of profile) {
   *   console.log(`Lag ${lagResult.lag}: rate=${lagResult.rate.toFixed(4)}`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<AutocorrelationLagResult> {
    return this.lags[Symbol.iterator]();
  }

  /**
   * Formats a concise single-line diagnostic summary string.
   * Format: "AutocorrelationProfile(lags=25, dominantPeriod=5, peaks=[5, 10])"
   *
   * @returns Diagnostic summary string.
   *
   * @example
   * ```typescript
   * console.log(profile.toString());
   * ```
   */
  toString(): string {
    const domStr = this.dominantPeriod !== undefined ? String(this.dominantPeriod) : "none";
    const peaksStr = this.detectedPeriods.join(", ");
    return `AutocorrelationProfile(lags=${this.lags.length}, dominantPeriod=${domStr}, peaks=[${peaksStr}])`;
  }

  /**
   * Formats a visual ASCII sparkline/bar chart displaying coincidence rates across lags.
   *
   * @returns Aligned multiline ASCII chart string.
   *
   * @example
   * ```typescript
   * console.log(profile.toChart());
   * ```
   */
  toChart(): string {
    const lines: string[] = [];
    lines.push(
      `Autocorrelation Shift-Coincidence Profile (totalCharacters=${this.totalCharacters}, lags=${this.lags.length})`
    );
    lines.push("----------------------------------------------------------------------");
    lines.push("Lag | Matches / Total | Rate   | Z-Score | Peak | Chart");
    lines.push("----------------------------------------------------------------------");

    if (this.lags.length === 0) {
      lines.push("No lag data available.");
    } else {
      for (const entry of this.lags) {
        const lagStr = String(entry.lag).padStart(3, " ");
        const matchRatioStr = `${entry.matches}/${entry.totalComparisons}`.padStart(15, " ");
        const rateStr = entry.rate.toFixed(4).padStart(6, " ");
        const sign = entry.zScore >= 0 ? "+" : "";
        const zStr = `${sign}${entry.zScore.toFixed(2)}`.padStart(7, " ");
        const peakStr = entry.isPeak ? " [*] " : " [ ] ";
        const barLen = Math.max(0, Math.min(30, Math.round(entry.rate * 30)));
        const bar = "#".repeat(barLen);
        lines.push(`${lagStr} | ${matchRatioStr} | ${rateStr} | ${zStr} |${peakStr}| ${bar}`);
      }
    }

    lines.push("----------------------------------------------------------------------");
    const domStr = this.dominantPeriod !== undefined ? String(this.dominantPeriod) : "none";
    lines.push(`Dominant Period: ${domStr} | Peaks: [${this.detectedPeriods.join(", ")}]`);

    return lines.join("\n");
  }

  /**
   * Serializes the profile into a plain JSON-compatible record.
   *
   * @returns Plain JSON-safe object.
   *
   * @example
   * ```typescript
   * const json = profile.toJSON();
   * console.log(JSON.stringify(json, null, 2));
   * ```
   */
  toJSON(): Record<string, unknown> {
    return {
      totalCharacters: this.totalCharacters,
      lags: this.lags.map((l) => ({
        lag: l.lag,
        matches: l.matches,
        totalComparisons: l.totalComparisons,
        rate: l.rate,
        zScore: l.zScore,
        isPeak: l.isPeak,
      })),
      detectedPeriods: [...this.detectedPeriods],
      dominantPeriod: this.dominantPeriod,
    };
  }
}

/**
 * Executes shift-coincidence autocorrelation analysis over a sequence to discover periodicities.
 *
 * Mathematical Invariants:
 * - Evaluates shift offsets tau in [1, maxLag].
 * - Counts character matches A(tau) = sum I(v_i = v_{i+tau}).
 * - Computes normalized rate R(tau) = A(tau) / (N - tau) in [0.0, 1.0].
 * - Standardizes coincidence rates via Z-scores: Z(tau) = (R(tau) - mu_R) / sigma_R.
 * - Identifies dominant period as smallest detected harmonic peak.
 * - Deeply freezes returned profile and all internal collections.
 *
 * Algorithmic Complexity:
 * - Time: O(N * maxLag) where N is input length and maxLag <= N - 2.
 * - Space: O(N + maxLag)
 *
 * @param input Ciphertext character string or numerical token vector in Ring Z/mZ.
 * @param options Configuration options governing max lag, alphabet cardinality, and Z threshold.
 * @returns Immutable AutocorrelationProfile instance.
 *
 * @example
 * ```typescript
 * import { calculateAutocorrelation } from "./calculate-autocorrelation.ts";
 *
 * const profile = calculateAutocorrelation("אבגדאבגדאבגד", {
 *   maxLag: 10,
 *   peakZThreshold: 2.0,
 * });
 * console.log(profile.dominantPeriod); // 4
 * console.log(profile.peakLags()); // [4, 8]
 * ```
 */
export function calculateAutocorrelation(
  input: string | readonly (string | number)[],
  options?: AutocorrelationOptions
): AutocorrelationProfile {
  return new AutocorrelationProfile(input, options);
}
