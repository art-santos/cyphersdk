/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 20: Index of Coincidence (IoC) Evaluation & Friedman Period Estimation
 *
 * Provides strict mathematical and type contracts for William F. Friedman's
 * Index of Coincidence (IoC), normalized coincidence invariants, cipher classification,
 * and keyword period estimation in modular Ring Z/22Z.
 */

/**
 * High-level cryptographic classification determined by Friedman Index of Coincidence.
 *
 * - `'monoalphabetic'`: Character frequencies match natural language non-uniformity (e.g. Hebrew IoC ~ 0.077).
 * - `'polyalphabetic'`: Periodic substitution flattens frequencies toward random expectation (e.g. IoC in [0.048, 0.065]).
 * - `'random'`: Uniform random noise or one-time pad where IoC ~ 1/c (e.g. Hebrew 1/22 ~ 0.0455).
 */
export type CipherClassification = "monoalphabetic" | "polyalphabetic" | "random";

/**
 * Elementary coincidence entry representing an individual symbol observation
 * and its quadratic contribution to the unigraph Index of Coincidence sum.
 *
 * Mathematical Invariants:
 * - count >= 0 (symbol observation count f_i)
 * - coincidenceContribution = (f_i * (f_i - 1)) / (N * (N - 1)) for N > 1, else 0
 * - sum_{i=1}^c coincidenceContribution == IoC
 */
export interface CoincidenceEntry {
  /** Symbol representation: character grapheme string or ring ordinal number. */
  readonly symbol: string | number;

  /** Absolute observation count f_i in analyzed sample of length N. */
  readonly count: number;

  /**
   * Normalized quadratic contribution delta_i = (f_i * (f_i - 1)) / (N * (N - 1)).
   * Represents the exact probability that two independently chosen characters are both this symbol.
   */
  readonly coincidenceContribution: number;
}

/**
 * Configuration options governing Index of Coincidence calculation,
 * baseline comparisons, and period estimation.
 */
export interface IoCOptions {
  /**
   * Cardinality of the alphabet space c in Ring Z/mZ (default 22 for Classical Hebrew).
   * Governs normalized IoC scaling (IoC_norm = c * IoC) and modular residues.
   */
  readonly alphabetSize?: number;

  /**
   * Expected monoalphabetic coincidence probability kappa_p.
   * Default 0.077 for Classical Hebrew (c = 22), 0.068 for English (c = 26).
   */
  readonly expectedMonoIoC?: number;

  /**
   * Expected uniform random coincidence probability kappa_r = 1 / c.
   * Default 1 / 22 (~0.04545) for Hebrew, 1 / 26 (~0.03846) for English.
   */
  readonly expectedRandomIoC?: number;

  /**
   * Whether to ignore whitespace characters (/[\s\r\n\t]/) when analyzing string inputs.
   * Default true.
   */
  readonly ignoreWhitespace?: boolean;

  /**
   * Whether to normalize Hebrew terminal variants (sofiot: ך, ם, ן, ף, ץ) to base forms (כ, מ, נ, פ, צ).
   * Default false (preserves exact orthography unless configured).
   */
  readonly normalizeSofit?: boolean;
}

/**
 * Complete immutable profiling contract for Index of Coincidence evaluation.
 * Implements native Iterable<CoincidenceEntry> for ergonomic for...of iteration and spread.
 */
export interface IndexOfCoincidenceProfileInterface extends Iterable<CoincidenceEntry> {
  /**
   * Friedman's unigraph Index of Coincidence:
   * IoC = sum_{i=0}^{c-1} f_i (f_i - 1) / (N (N - 1))
   * Guaranteed 0 when N <= 1.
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
   * Undefined if N <= 1.
   */
  readonly estimatedKeyLength?: number;

  /** Total number of analyzed symbols (sample size N). */
  readonly totalCharacters: number;

  /**
   * Immutable sequence of per-symbol coincidence entries,
   * sorted descending by count and coincidence contribution.
   */
  readonly entries: readonly CoincidenceEntry[];

  /**
   * Retrieves the coincidence entry at the given index (supports negative indexing).
   * @param index Zero-based or negative index (e.g. 0 for top contributor, -1 for lowest).
   * @returns The entry or undefined if index out of bounds.
   *
   * @example
   * ```typescript
   * const top = profile.at(0);
   * console.log(top?.symbol, top?.coincidenceContribution);
   * ```
   */
  at(index: number): CoincidenceEntry | undefined;

  /**
   * Evaluates whether the profile is classified as a monoalphabetic substitution cipher.
   * @returns True if classification === 'monoalphabetic'.
   */
  isMonoalphabetic(): boolean;

  /**
   * Evaluates whether the profile is classified as a polyalphabetic substitution cipher.
   * @returns True if classification === 'polyalphabetic'.
   */
  isPolyalphabetic(): boolean;

  /**
   * Evaluates whether the profile is classified as pseudorandom uniform noise.
   * @returns True if classification === 'random'.
   */
  isRandom(): boolean;

  /**
   * Estimates key length k_hat using Friedman's formula:
   * k_hat = N (kappa_p - kappa_r) / ((N - 1) IoC - N kappa_r + kappa_p)
   *
   * @param alphabetSize Optional alphabet cardinality override (defaults to profile's alphabet size).
   * @returns Estimated keyword length clamped to [1, N].
   *
   * @example
   * ```typescript
   * const period = profile.estimateKeyLength();
   * console.log(`Estimated key length: ${period.toFixed(2)}`);
   * ```
   */
  estimateKeyLength(alphabetSize?: number): number;

  /** Formats a concise single-line diagnostic summary string. */
  toString(): string;

  /** Formats an aligned ASCII breakdown table of symbol coincidence contributions. */
  toDebugTable(): string;

  /** Serializes the profile into a plain JSON-compatible record. */
  toJSON(): Record<string, unknown>;
}
