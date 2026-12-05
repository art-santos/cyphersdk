/**
 * Turing Banburismus Crib Dragging & Key Recovery
 * Step 29: Crib Dragging Facade & Barrel Export Types
 *
 * Formalizes algebraic types, ring constraints, configuration options,
 * analysis report contracts, and facade interfaces for Alan Turing's
 * Banburismus automated crib dragging and end-to-end key recovery across
 * modular quotient Ring Z/mZ (canonical Classical Hebrew Z/22Z).
 *
 * @module @geometry/matrix-sdk/crib-dragging/types
 */

import type {
  CribHypothesis,
  AutomatedCribSolverOptions,
} from "./automated-crib-solver/automated-crib-solver.types.ts";

/**
 * Public domain interface defining the immutable evaluation report produced by
 * unified crib dragging analysis.
 *
 * Extends `Iterable<CribHypothesis>` to provide native iteration over ranked
 * hypotheses via `for...of` loops and array spread syntax (`[...report]`).
 *
 * Mathematical Properties:
 * - Operates over modular Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Implied key residues satisfy safe reduction: $((n \pmod m) + m) \pmod m$.
 * - Hypotheses are sorted strictly descending by length-weighted confidence metric:
 *   $$\text{Confidence} = S(\mathbf{k}^{(j)}) \cdot \left(1 - \frac{1}{1 + k}\right)$$
 */
export interface CribAnalysisReportInterface extends Iterable<CribHypothesis> {
  /**
   * Deeply frozen array of evaluated candidate key hypotheses, sorted strictly
   * descending by confidence score.
   */
  readonly hypotheses: readonly CribHypothesis[];

  /**
   * The highest-ranked candidate key hypothesis, or `undefined` if no candidates
   * survived contradiction filtering and confidence pruning.
   */
  readonly topHypothesis?: CribHypothesis;

  /**
   * Decrypted preview text reconstructed from ciphertext using the candidate keystream
   * implied by `topHypothesis`, or `undefined` if no hypotheses were identified.
   */
  readonly probablePlaintext?: string;

  /**
   * Total number of characters or numerical residues in the analyzed ciphertext.
   */
  readonly ciphertextLength: number;

  /**
   * Safely accesses the candidate hypothesis at the specified index.
   * Supports negative indexing where `-1` retrieves the lowest-ranked surviving candidate.
   *
   * Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @param index Zero-based or negative index into the sorted hypotheses array.
   * @returns The hypothesis at index, or `undefined` if out of bounds.
   *
   * @example
   * ```typescript
   * const top = report.at(0);
   * const last = report.at(-1);
   * ```
   */
  at(index: number): CribHypothesis | undefined;

  /**
   * Asserts whether any discovered candidate key hypothesis meets or exceeds
   * the specified confidence threshold.
   *
   * Complexity:
   * - Time: O(H) where H is hypotheses count.
   * - Space: O(1)
   *
   * @param threshold Minimum required confidence in [0.0, 1.0].
   * @returns `true` if at least one candidate achieves confidence >= threshold; `false` otherwise.
   *
   * @example
   * ```typescript
   * if (report.hasKeyWithConfidence(0.85)) {
   *   console.log("High-confidence key recovered!");
   * }
   * ```
   */
  hasKeyWithConfidence(threshold: number): boolean;

  /**
   * Formats the analysis report into a concise single-line diagnostic summary string.
   *
   * Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @returns Formatted string, e.g. `CribAnalysisReport(hypotheses=3, topCrib='יהוה', key=[3, 3, 3, 3])`.
   *
   * @example
   * ```typescript
   * console.log(report.toString());
   * ```
   */
  toString(): string;

  /**
   * Generates an aligned multi-line ASCII table displaying ranked hypotheses,
   * offsets, implied keys, regularity scores, classifications, and probable plaintext preview.
   *
   * Complexity:
   * - Time: O(H * k) where H is hypotheses count and k is average key length.
   * - Space: O(H * k) string buffer.
   *
   * @returns Formatted multi-line ASCII string table.
   *
   * @example
   * ```typescript
   * console.log(report.toDebugTable());
   * ```
   */
  toDebugTable(): string;

  /**
   * Serializes the analysis report into a plain JSON-compatible dictionary.
   *
   * Complexity:
   * - Time: O(H * k) where H is hypotheses count and k is key length.
   * - Space: O(H * k) object allocation.
   *
   * @returns JSON-serializable record of evaluation metrics and hypotheses.
   *
   * @example
   * ```typescript
   * const json = report.toJSON();
   * ```
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Unified configuration options governing high-level crib analysis execution.
 *
 * Inherits all automated solver options (modulus, model, thresholds) and permits
 * supplying a custom crib dictionary.
 *
 * Mathematical Invariants:
 * - Operates over modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Safe Euclidean reduction: $((n \pmod m) + m) \pmod m$.
 */
export interface CribAnalysisOptions extends AutomatedCribSolverOptions {
  /**
   * Optional custom collection of candidate crib strings or numerical residue vectors.
   * If omitted, defaults to `CANONICAL_HEBREW_CRIBS`.
   */
  readonly cribs?: readonly (string | readonly number[])[];
}

/**
 * Public domain interface defining the object-oriented CribAnalysisFacade service.
 *
 * Encapsulates default crib dictionaries and configuration parameters, providing fluent
 * analysis across ciphertext strings and numerical residue vectors.
 */
export interface CribAnalysisFacadeInterface {
  /**
   * Deeply frozen default collection of candidate crib strings or numerical residue vectors.
   */
  readonly defaultCribs: readonly (string | readonly number[])[];

  /**
   * Deeply frozen configuration options governing analysis execution.
   */
  readonly options: CribAnalysisOptions;

  /**
   * Executes end-to-end crib dragging analysis over the provided ciphertext,
   * extracting candidate keys, evaluating regularity, and reconstructing probable plaintext.
   *
   * Complexity:
   * - Time: $O(D \cdot (L - k + 1) \cdot k)$ where $D$ is dictionary size, $L$ is ciphertext length, and $k$ is crib length.
   * - Space: $O(H \cdot k + L)$ where $H$ is surviving hypotheses and $L$ is ciphertext length.
   *
   * @param ciphertext Raw ciphertext string or numerical residue vector.
   * @param cribsOrOptions Optional custom cribs array or options overrides.
   * @param overrideOptions Optional overrides when cribs are supplied as the second parameter.
   * @returns Complete immutable CribAnalysisReport instance.
   *
   * @example
   * ```typescript
   * const facade = new CribAnalysisFacade({ modulus: 22 });
   * const report = facade.analyze("אבגמחטחשלם", ["יהוה"]);
   * ```
   */
  analyze(
    ciphertext: readonly number[] | string,
    cribsOrOptions?:
      | readonly (string | readonly number[])[]
      | CribAnalysisOptions,
    overrideOptions?: CribAnalysisOptions
  ): CribAnalysisReportInterface;

  /**
   * Formats the facade instance into a diagnostic string representation.
   *
   * @returns String formatted as `CribAnalysisFacade(cribsCount=<count>, modulus=<mod>)`.
   */
  toString(): string;
}
