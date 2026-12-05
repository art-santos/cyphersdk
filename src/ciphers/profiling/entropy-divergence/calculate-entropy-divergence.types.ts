/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 23: Shannon Entropy & Relative Entropy / KL Divergence Scorer
 *
 * Provides strong mathematical and type contracts for Shannon entropy evaluation,
 * Kullback-Leibler divergence (relative entropy), perplexity, and linguistic
 * plausibility filtering in modular Ring Z/22Z and general alphabet rings Z/mZ.
 */

/**
 * Elementary divergence record representing an individual symbol's contribution
 * to the total Kullback-Leibler divergence D_KL(P || Q).
 *
 * Mathematical Invariants:
 * - count >= 0
 * - probability = count / N (where N is total symbol count, N > 0)
 * - expectedProbability = reference probability Q(x) in [0.0, 1.0]
 * - klContribution = P_eps(x) * log2(P_eps(x) / Q_eps(x))
 */
export interface SymbolDivergenceEntry {
  /** Symbol representation: character grapheme string or ring ordinal residue number. */
  readonly symbol: string | number;
  /** Absolute count of occurrences in the analyzed input. */
  readonly count: number;
  /** Empirical probability normalized to unit interval [0.0, 1.0]: P(x) = count / N. */
  readonly probability: number;
  /** Theoretical expected probability from reference distribution: Q(x). */
  readonly expectedProbability: number;
  /** Information-theoretic contribution to total KL divergence in bits. */
  readonly klContribution: number;
}

/**
 * Configuration options governing Shannon entropy calculation and KL divergence scoring.
 */
export interface EntropyOptions {
  /**
   * Cardinality of the alphabet space in Ring Z/mZ (default 22 for Classical Hebrew).
   * Dictates the maximum theoretical entropy H_max = log2(m).
   */
  readonly alphabetSize?: number;

  /**
   * Reference baseline distribution mapping symbol to canonical probability [0.0, 1.0].
   * Defaults to HEBREW_LETTER_FREQUENCIES_22 if unspecified.
   */
  readonly referenceDistribution?: Readonly<Record<string | number, number>>;

  /**
   * Laplace smoothing epsilon parameter to prevent division by zero or log2(0) in KL divergence.
   * Default: 1e-6.
   */
  readonly epsilon?: number;

  /**
   * Whether to filter out whitespace characters (/[\s\r\n\t]/) when analyzing string inputs (default true).
   */
  readonly ignoreWhitespace?: boolean;

  /**
   * Whether to normalize Hebrew terminal variants (sofiot: ך, ם, ן, ף, ץ) to base forms (כ, מ, נ, פ, צ).
   * Default true when analyzing against a 22-letter reference distribution.
   */
  readonly normalizeSofit?: boolean;
}

/**
 * Complete immutable profiling contract for Shannon entropy and KL divergence evaluation.
 * Implements native Iterable<SymbolDivergenceEntry> for ergonomic for...of iteration.
 */
export interface EntropyDivergenceProfileInterface extends Iterable<SymbolDivergenceEntry> {
  /**
   * Shannon information entropy H(X) = -sum p_i * log2(p_i) measured in bits per symbol.
   * Bounded in [0, log2(m)].
   */
  readonly shannonEntropy: number;

  /**
   * Maximum possible entropy for the alphabet space: H_max = log2(m).
   * For Hebrew (m=22): log2(22) ~= 4.45943 bits.
   */
  readonly maxEntropy: number;

  /**
   * Normalized entropy ratio eta = H(X) / H_max in interval [0.0, 1.0].
   */
  readonly entropyRatio: number;

  /**
   * Kullback-Leibler divergence D_KL(P || Q) = sum P_eps(i) * log2(P_eps(i) / Q_eps(i)) >= 0.0.
   * Measures statistical distance from the reference distribution in bits.
   */
  readonly klDivergence: number;

  /**
   * Information-theoretic perplexity 2^{H(X)}.
   * Bounded in [1, m].
   */
  readonly perplexity: number;

  /**
   * Total number of ingested symbols (sample size N).
   */
  readonly totalCharacters: number;

  /**
   * Deeply immutable sequence of divergence entries across alphabet symbols.
   */
  readonly entries: readonly SymbolDivergenceEntry[];

  /**
   * Retrieves the divergence entry at the given index (supports negative indexing).
   * @param index Zero-based or negative index (e.g. 0 for top symbol, -1 for lowest).
   * @returns The entry or undefined if index out of bounds.
   */
  at(index: number): SymbolDivergenceEntry | undefined;

  /**
   * Tests whether this profile is consistent with natural language characteristics,
   * evaluated by asserting D_KL(P || Q) <= klThreshold.
   *
   * @param klThreshold Maximum permissible KL divergence (default 0.45).
   * @returns True if candidate exhibits natural linguistic distribution, false if cipher noise.
   */
  isNaturalLanguage(klThreshold?: number): boolean;

  /** Formats a concise single-line diagnostic summary string. */
  toString(): string;

  /** Formats a structured ASCII distribution table for diagnostic output. */
  toDebugTable(): string;

  /** Serializes the profile into a plain JSON-compatible record. */
  toJSON(): Record<string, unknown>;
}
