/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 21: Kasiski Key Length Examination
 *
 * Provides strict mathematical and type contracts for Friedrich Kasiski's
 * repeated n-gram distance analysis, interval factorization, candidate period
 * scoring, and key length deduction in modular Ring Z/22Z and general alphabet rings Z/mZ.
 *
 * In the 50-step deciphering lifecycle:
 * - Upstream: Step 20 Index of Coincidence identifies polyalphabetic ciphertext.
 * - Current (Step 21): Kasiski Examination detects keyword period length L.
 * - Downstream: Step 22 Autocorrelation verifies L; Steps 26-30 Turing crib dragging
 *   slices ciphertext into L independent monoalphabetic streams.
 */

/**
 * Elementary repeated n-gram record capturing its occurrences and pairwise intervals.
 *
 * Mathematical Invariants:
 * - positions.length >= 2 (only sequences appearing at least twice are repeats)
 * - positions is strictly increasing: p_0 < p_1 < ... < p_{m-1}
 * - intervals contains all pairwise differences Delta_{j, k} = p_k - p_j for k > j
 * - intervals.length == (m * (m - 1)) / 2 where m = positions.length
 */
export interface NGramRepeat {
  /**
   * The repeated symbol sequence (e.g. "ברא" or "XYZ").
   */
  readonly ngram: string;

  /**
   * Zero-indexed positions in the analyzed ciphertext stream where this n-gram begins.
   * Guaranteed to be in strictly ascending order: p_0 < p_1 < ... < p_{m-1}.
   */
  readonly positions: readonly number[];

  /**
   * Pairwise distance intervals Delta_{j, k} = p_k - p_j (for all k > j).
   * In a polyalphabetic cipher with key period L, these intervals tend to be multiples of L.
   */
  readonly intervals: readonly number[];
}

/**
 * Evaluated keyword period candidate with hit score and normalized confidence.
 *
 * Mathematical Invariants:
 * - period >= 2 and period <= maxKeyLength
 * - hitCount >= 1 (only periods dividing at least one interval are retained)
 * - confidence in (0.0, 1.0] representing hitCount / totalHits across all valid candidates
 */
export interface PeriodCandidate {
  /**
   * Hypothesized keyword period length L in [2, maxKeyLength].
   */
  readonly period: number;

  /**
   * Total count of pairwise intervals Delta that are evenly divisible by this period:
   * Score(L) = sum_{Delta} I(Delta = 0 mod L).
   */
  readonly hitCount: number;

  /**
   * Normalized likelihood score:
   * Confidence(L) = Score(L) / sum_{d=2}^{maxKeyLength} Score(d).
   * Sum of confidence across all active candidates equals 1.0 +- 1e-6.
   */
  readonly confidence: number;
}

/**
 * Configuration options governing Kasiski repeated n-gram extraction,
 * interval factorization, and key length evaluation.
 */
export interface KasiskiOptions {
  /**
   * Minimum n-gram length k to scan for repetitions (default 3).
   * Values smaller than 3 produce excessive random coincidences in natural language.
   */
  readonly minGramLength?: number;

  /**
   * Maximum n-gram length k to scan for repetitions (default 6).
   */
  readonly maxGramLength?: number;

  /**
   * Maximum candidate key length L to evaluate divisors for (default 20).
   * Evaluated range is L in [2, maxKeyLength].
   */
  readonly maxKeyLength?: number;

  /**
   * Cardinality of the alphabet space in Ring Z/mZ (default 22 for Classical Hebrew).
   * Governs safe modular wrap-around for numerical token vectors via ((n % m) + m) % m.
   */
  readonly alphabetSize?: number;

  /**
   * Whether to filter out whitespace characters (/[\s\r\n\t]/) when analyzing string inputs (default true).
   */
  readonly ignoreWhitespace?: boolean;

  /**
   * Whether to normalize Hebrew terminal variants (sofiot: ך, ם, ן, ף, ץ) to base forms (כ, מ, נ, פ, צ).
   * Default false (preserves exact orthography unless configured).
   */
  readonly normalizeSofit?: boolean;

  /**
   * Optional custom alphabet mapping numerical ring residues to symbol characters.
   * Defaults to Classical Hebrew 22-letter consonantal alphabet for alphabetSize 22.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Complete immutable profiling contract for Kasiski Key Length Examination.
 * Implements native Iterable<NGramRepeat> for ergonomic for...of iteration and spread.
 */
export interface KasiskiExaminationResultInterface extends Iterable<NGramRepeat> {
  /**
   * Immutable sequence of discovered repeated n-grams and their pairwise intervals,
   * sorted by occurrence frequency descending, then n-gram length descending.
   */
  readonly repeats: readonly NGramRepeat[];

  /**
   * Candidate keyword periods L in [2, maxKeyLength] ranked in descending order
   * by hit count and normalized confidence.
   */
  readonly candidatePeriods: readonly PeriodCandidate[];

  /**
   * The top-ranked candidate period with the highest hit count,
   * or undefined if no repeating n-grams or period divisors were detected.
   */
  readonly bestCandidate?: PeriodCandidate;

  /**
   * Retrieves the repeated n-gram record at the given index.
   * Supports negative indexing (e.g. -1 for the last repeat).
   *
   * @param index Zero-based or negative index.
   * @returns NGramRepeat or undefined if out of bounds.
   */
  at(index: number): NGramRepeat | undefined;

  /**
   * Returns the top candidate period lengths up to the specified limit.
   *
   * @param limit Maximum number of period lengths to return (default 10).
   * @returns Array of integer period lengths sorted descending by likelihood.
   */
  topKeyLengths(limit?: number): readonly number[];

  /**
   * Checks whether a specific period length is present among valid candidates.
   *
   * @param period Integer period to check.
   * @returns True if period is among candidates with hitCount > 0, false otherwise.
   */
  hasPeriod(period: number): boolean;

  /**
   * Formats a concise single-line summary string.
   * Format: "KasiskiResult(repeats=4, bestPeriod=5, confidence=0.82)"
   *
   * @returns Formatted diagnostic summary string.
   */
  toString(): string;

  /**
   * Formats an ASCII table displaying discovered repeating n-grams,
   * pairwise intervals, and divisor frequency rankings for terminal inspection.
   *
   * @returns Aligned tabular diagnostic string.
   */
  toDebugTable(): string;

  /**
   * Exports a plain JSON-serializable representation of the examination result.
   *
   * @returns Plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
