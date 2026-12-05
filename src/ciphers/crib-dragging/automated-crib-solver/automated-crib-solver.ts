/**
 * Turing Banburismus Crib Dragging & Key Recovery
 * Step 28: Automated Dictionary Crib Solver
 *
 * Implements Alan Turing's Banburismus automated dictionary crib sweeping
 * over modular Ring Z/mZ (canonical Hebrew Z/22Z). Sweeps an entire dictionary
 * of candidate plaintext root words and covenant toponyms across a ciphertext,
 * eliminates placements violating Banburismus contradiction rules, evaluates
 * algebraic regularity on candidate keystream vectors, and ranks hypotheses
 * with length-weighted confidence scoring.
 *
 * Mathematical Foundations:
 * 1. Sliding Window Formulation:
 *    Given ciphertext $\mathbf{c} \in (\mathbb{Z}/m\mathbb{Z})^L$ and dictionary
 *    $\mathcal{D} = \{\mathbf{p}_1, \dots, \mathbf{p}_D\}$:
 *    For each crib $\mathbf{p} \in \mathcal{D}$ of length $k \le L$ and offset $j \in [0, L - k]$,
 *    the sliding window slice is $\mathbf{w}^{(j)} = (c_j, c_{j+1}, \dots, c_{j+k-1})$.
 *
 * 2. Keystream Inversion & Banburismus Filtering:
 *    - Inversion: $k_i \equiv (w^{(j)}_i - p_i) \pmod m$ (additive model).
 *    - Contradiction Pruning: If `allowSelfEncryption === false` and $\exists i : w^{(j)}_i = p_i$,
 *      placement $j$ is pruned prior to regularity scoring.
 *
 * 3. Length-Weighted Confidence Metric:
 *    For regularity score $S(\mathbf{k}^{(j)}) \in [0.0, 1.0]$:
 *    $$\text{Confidence} = S(\mathbf{k}^{(j)}) \cdot \left(1 - \frac{1}{1 + k}\right)$$
 *    Ensuring longer cribs with equivalent regularity achieve strictly higher confidence.
 *
 * 4. Safe Ring Modulo Invariant:
 *    Modulo reduction is enforced non-negatively via $((n \pmod m) + m) \pmod m$.
 */

import { CribDraggingEngine } from "../crib-dragging-engine/index.ts";
import type {
  CipherModel,
  CribDragOptions,
  CribDragWindowResult,
} from "../crib-dragging-engine/index.ts";
import { scoreImpliedKeyRegularity } from "../implied-key-regularity/index.ts";
import type {
  RegularityClassification,
  ImpliedKeyRegularityProfileInterface,
} from "../implied-key-regularity/index.ts";
import type {
  CribHypothesis,
  AutomatedCribSolverOptions,
  AutomatedCribSolverConfig,
  AutomatedCribSolverResultInterface,
  AutomatedCribSolverInterface,
} from "./automated-crib-solver.types.ts";

/**
 * Type guard asserting whether a value is a candidate crib dictionary array.
 *
 * @param value Value to inspect.
 * @returns True if value is an Array of candidate crib tokens.
 */
function isCribDictionary(
  value: unknown
): value is readonly (string | readonly number[])[] {
  return Array.isArray(value);
}

/**
 * Standard Classical Hebrew high-probability crib dictionary.
 * Includes canonical covenant terms, toponyms, and theological keywords.
 */
export const CANONICAL_HEBREW_CRIBS: readonly string[] = Object.freeze([
  "אמן", // Amen
  "למלך", // To the King / LMLK seal
  "יהוה", // Tetragrammaton
  "באמת", // In Truth
  "קדוש", // Holy
  "שלום", // Peace
  "בראשית", // In the Beginning
  "מקדש", // Sanctuary
  "ישראל", // Israel
  "ירושלם", // Jerusalem
]);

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
 * General safe Euclidean modulo helper for modular Ring Z/mZ.
 * Computes ((n % modulus) + modulus) % modulus to ensure non-negative residues.
 *
 * Mathematical Invariants:
 * - For modulus > 0, output is an integer in [0, modulus - 1].
 * - For modulus <= 0, returns 0 defensively.
 *
 * Algorithmic Complexity:
 * - Time: O(1)
 * - Space: O(1)
 *
 * @param n Arbitrary integer.
 * @param modulus Ring order m.
 * @returns Non-negative residue in [0, modulus - 1].
 *
 * @example
 * ```typescript
 * safeMod(-1, 22); // 21
 * safeMod(25, 22); // 3
 * ```
 */
export function safeMod(n: number, modulus: number): number {
  if (modulus <= 0) {
    return 0;
  }
  return ((n % modulus) + modulus) % modulus;
}

/**
 * Immutable evaluation result produced by automated dictionary crib sweeping.
 *
 * Mathematical Guarantees:
 * - Hypotheses are sorted strictly descending by length-weighted confidence.
 * - All internal candidate structures and vectors are frozen with `Object.freeze()`.
 * - Supports native iterability via `for...of` loops and array spread `[...result]`.
 */
export class AutomatedCribSolverResult
  implements AutomatedCribSolverResultInterface
{
  /**
   * Deeply frozen array of evaluated candidate hypotheses, sorted descending by confidence.
   */
  readonly hypotheses: readonly CribHypothesis[];

  /**
   * Total number of sliding-window candidate alignments evaluated across all dictionary words.
   */
  readonly totalEvaluated: number;

  /**
   * The highest-ranked candidate hypothesis, or `undefined` if no candidates survived pruning.
   */
  readonly bestCandidate?: CribHypothesis;

  /**
   * Constructs an immutable AutomatedCribSolverResult.
   *
   * @param hypotheses Array of evaluated CribHypothesis candidates.
   * @param totalEvaluated Total count of alignments evaluated across all dictionary words.
   */
  constructor(
    hypotheses: readonly CribHypothesis[],
    totalEvaluated: number
  ) {
    this.hypotheses = Object.freeze([...hypotheses]);
    this.totalEvaluated = totalEvaluated;
    this.bestCandidate =
      this.hypotheses.length > 0 ? this.hypotheses[0] : undefined;
    Object.freeze(this);
  }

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
   * const first = result.at(0);
   * const last = result.at(-1);
   * ```
   */
  at(index: number): CribHypothesis | undefined {
    if (index < 0) {
      return this.hypotheses[this.hypotheses.length + index];
    }
    return this.hypotheses[index];
  }

  /**
   * Fluent helper returning the top candidate hypothesis, or `undefined` if empty.
   *
   * Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @returns The highest-ranked hypothesis or `undefined`.
   *
   * @example
   * ```typescript
   * const best = result.bestHypothesis();
   * ```
   */
  bestHypothesis(): CribHypothesis | undefined {
    return this.bestCandidate;
  }

  /**
   * Filters the hypothesis set to candidates meeting or exceeding a minimum confidence threshold.
   *
   * Complexity:
   * - Time: O(H) where H is the count of hypotheses.
   * - Space: O(H) allocating filtered array.
   *
   * @param minConfidence Minimum required confidence value in [0.0, 1.0].
   * @returns Deeply frozen array of matching hypotheses.
   *
   * @example
   * ```typescript
   * const highConfidence = result.filterByConfidence(0.80);
   * ```
   */
  filterByConfidence(minConfidence: number): readonly CribHypothesis[] {
    const filtered = this.hypotheses.filter(
      (h) => h.confidence >= minConfidence
    );
    return Object.freeze(filtered);
  }

  /**
   * Native iterable ergonomics: yields each candidate hypothesis in descending confidence order.
   *
   * Complexity:
   * - Time: O(H) full traversal.
   * - Space: O(1) generator state.
   *
   * @yields Evaluated CribHypothesis candidate.
   *
   * @example
   * ```typescript
   * for (const hyp of result) {
   *   console.log(hyp.crib, hyp.confidence);
   * }
   * ```
   */
  *[Symbol.iterator](): Iterator<CribHypothesis> {
    for (const hyp of this.hypotheses) {
      yield hyp;
    }
  }

  /**
   * Formats the result instance into a concise single-line diagnostic summary string.
   *
   * Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @returns Diagnostic string formatted as `AutomatedCribSolverResult(hypotheses=..., bestCrib=..., confidence=...)`.
   *
   * @example
   * ```typescript
   * console.log(result.toString());
   * ```
   */
  toString(): string {
    if (this.hypotheses.length === 0) {
      return "AutomatedCribSolverResult(hypotheses=0)";
    }
    const best = this.hypotheses[0]!;
    const cribStr =
      typeof best.crib === "string"
        ? `'${best.crib}'`
        : `[${best.crib.join(",")}]`;
    return `AutomatedCribSolverResult(hypotheses=${this.hypotheses.length}, bestCrib=${cribStr}, confidence=${best.confidence.toFixed(2)})`;
  }

  /**
   * Generates an aligned multi-line ASCII table displaying ranked hypotheses,
   * cribs, offsets, implied key vectors, regularity scores, and confidence values.
   *
   * Complexity:
   * - Time: O(H * k) where H is hypotheses count and k is average key length.
   * - Space: O(H * k) string buffer.
   *
   * @returns Formatted multi-line ASCII string table.
   *
   * @example
   * ```typescript
   * console.log(result.toDebugTable());
   * ```
   */
  toDebugTable(): string {
    const header = `Automated Crib Solver Results (evaluated=${this.totalEvaluated}, hypotheses=${this.hypotheses.length})`;
    if (this.hypotheses.length === 0) {
      return `${header}\n(no candidate hypotheses found)`;
    }

    const lines: string[] = [
      header,
      "Rank | Crib       | Offset | Implied Key    | Score | Class              | Conf  ",
      "-----+------------+--------+----------------+-------+--------------------+-------",
    ];

    for (let i = 0; i < this.hypotheses.length; i++) {
      const h = this.hypotheses[i]!;
      const rankStr = String(i + 1).padEnd(4, " ");
      const cribStr = (
        typeof h.crib === "string" ? h.crib : `[${h.crib.join(",")}]`
      ).padEnd(10, " ");
      const offsetStr = String(h.offset).padEnd(6, " ");
      const keyStr = `[${h.impliedKey.join(",")}]`.padEnd(14, " ");
      const scoreStr = h.regularityScore.toFixed(2).padEnd(5, " ");
      const classStr = h.classification.padEnd(18, " ");
      const confStr = h.confidence.toFixed(4).padEnd(5, " ");

      lines.push(
        `${rankStr} | ${cribStr} | ${offsetStr} | ${keyStr} | ${scoreStr} | ${classStr} | ${confStr}`
      );
    }

    return lines.join("\n");
  }

  /**
   * Serializes the solver result into a plain JSON-compatible dictionary.
   *
   * Complexity:
   * - Time: O(H * k) where H is hypotheses count and k is key length.
   * - Space: O(H * k) object allocation.
   *
   * @returns JSON-serializable record of evaluation metrics and hypotheses.
   *
   * @example
   * ```typescript
   * const json = result.toJSON();
   * ```
   */
  toJSON(): Record<string, unknown> {
    return {
      totalEvaluated: this.totalEvaluated,
      hypothesesCount: this.hypotheses.length,
      bestCandidate: this.bestCandidate
        ? {
            crib:
              typeof this.bestCandidate.crib === "string"
                ? this.bestCandidate.crib
                : [...this.bestCandidate.crib],
            offset: this.bestCandidate.offset,
            impliedKey: [...this.bestCandidate.impliedKey],
            regularityScore: this.bestCandidate.regularityScore,
            classification: this.bestCandidate.classification,
            stepDelta: this.bestCandidate.stepDelta,
            confidence: this.bestCandidate.confidence,
          }
        : undefined,
      hypotheses: this.hypotheses.map((h) => ({
        crib: typeof h.crib === "string" ? h.crib : [...h.crib],
        offset: h.offset,
        impliedKey: [...h.impliedKey],
        regularityScore: h.regularityScore,
        classification: h.classification,
        stepDelta: h.stepDelta,
        confidence: h.confidence,
      })),
    };
  }
}

/**
 * Object-oriented service managing automated dictionary crib sweeping over modular Ring Z/mZ.
 *
 * Encapsulates a candidate crib lexicon and configuration parameters, providing fluent
 * execution across ciphertext strings and numerical vectors.
 */
export class AutomatedCribSolver implements AutomatedCribSolverInterface {
  /**
   * Deeply frozen dictionary of candidate crib strings or numerical residue vectors.
   */
  readonly dictionary: readonly (string | readonly number[])[];

  /**
   * Deeply frozen configuration options governing solving execution.
   */
  readonly options: AutomatedCribSolverOptions;

  /**
   * Constructs an AutomatedCribSolver instance with flexible overload patterns.
   *
   * @param dictionaryOrConfig Custom dictionary array or unified configuration options.
   * @param options Optional overrides when dictionary is passed as the first parameter.
   *
   * @example
   * ```typescript
   * // Pattern 1: Unified configuration object
   * const solver1 = new AutomatedCribSolver({ dictionary: CANONICAL_HEBREW_CRIBS, modulus: 22 });
   *
   * // Pattern 2: Dictionary and options parameters
   * const solver2 = new AutomatedCribSolver(CANONICAL_HEBREW_CRIBS, { modulus: 22 });
   *
   * // Pattern 3: Default configuration with canonical Hebrew cribs
   * const solver3 = new AutomatedCribSolver();
   * ```
   */
  constructor(
    dictionaryOrConfig?:
      | readonly (string | readonly number[])[]
      | AutomatedCribSolverConfig,
    options?: AutomatedCribSolverOptions
  ) {
    if (isCribDictionary(dictionaryOrConfig)) {
      this.dictionary = Object.isFrozen(dictionaryOrConfig)
        ? dictionaryOrConfig
        : Object.freeze([...dictionaryOrConfig]);
      this.options = Object.freeze({ ...(options ?? {}) });
    } else if (
      dictionaryOrConfig !== undefined &&
      dictionaryOrConfig !== null
    ) {
      const { dictionary, ...opts } = dictionaryOrConfig;
      if (dictionary !== undefined) {
        this.dictionary = Object.isFrozen(dictionary)
          ? dictionary
          : Object.freeze([...dictionary]);
      } else {
        this.dictionary = CANONICAL_HEBREW_CRIBS;
      }
      this.options = Object.freeze({ ...opts });
    } else {
      this.dictionary = CANONICAL_HEBREW_CRIBS;
      this.options = Object.freeze({});
    }
    Object.freeze(this);
  }

  /**
   * Sweeps the configured dictionary across the provided ciphertext,
   * extracting candidate key vectors, evaluating regularity, and ranking hypotheses.
   *
   * Complexity:
   * - Time: $O(D \cdot (L - k + 1) \cdot k)$ where $D$ is dictionary size, $L$ is ciphertext length, and $k$ is crib length.
   * - Space: $O(H \cdot k)$ where $H$ is the number of surviving candidate hypotheses.
   *
   * @param ciphertext Raw ciphertext string or numerical residue vector.
   * @param overrideOptions Optional overrides for execution parameters.
   * @returns Evaluated and ranked AutomatedCribSolverResult instance.
   *
   * @example
   * ```typescript
   * const solver = new AutomatedCribSolver({ dictionary: CANONICAL_HEBREW_CRIBS, modulus: 22 });
   * const result = solver.solve("אבגמחטחשלם");
   * ```
   */
  solve(
    ciphertext: readonly number[] | string,
    overrideOptions?: AutomatedCribSolverOptions
  ): AutomatedCribSolverResult {
    const mergedOptions: AutomatedCribSolverOptions = {
      ...this.options,
      ...(overrideOptions ?? {}),
    };
    return solveAutomatedCribs(ciphertext, this.dictionary, mergedOptions);
  }

  /**
   * Formats the solver instance into a diagnostic string representation.
   *
   * @returns String formatted as `AutomatedCribSolver(dictionarySize=<len>, modulus=<mod>)`.
   *
   * @example
   * ```typescript
   * console.log(solver.toString()); // "AutomatedCribSolver(dictionarySize=10, modulus=22)"
   * ```
   */
  toString(): string {
    const mod = this.options.modulus ?? 22;
    return `AutomatedCribSolver(dictionarySize=${this.dictionary.length}, modulus=${mod})`;
  }
}

/**
 * Functional entry point sweeping a dictionary of candidate cribs across a ciphertext.
 *
 * Algorithmic Steps:
 * 1. Initializes sliding-window `CribDraggingEngine` over Ring $\mathbb{Z}/m\mathbb{Z}$.
 * 2. Iterates over each candidate crib in the dictionary.
 * 3. Extracts differential candidate key vectors across valid offsets $[0, L - k]$.
 * 4. Filters placements causing Banburismus self-encryption contradictions.
 * 5. Evaluates algebraic regularity via `scoreImpliedKeyRegularity`.
 * 6. Applies length-weighted confidence bonus: $\text{Conf} = S \cdot (1 - \frac{1}{1 + k})$.
 * 7. Prunes candidates below `minConfidenceThreshold`.
 * 8. Sorts hypotheses descending by confidence and caps to `maxResults`.
 *
 * Complexity:
 * - Time: $O(D \cdot (L - k + 1) \cdot k)$ where $D$ is dictionary size, $L$ is ciphertext length, and $k$ is crib length.
 * - Space: $O(H \cdot k)$ where $H$ is the number of surviving candidate hypotheses.
 *
 * @param ciphertext Ciphertext string or numerical residue vector.
 * @param options Solver options when dictionary defaults to canonical Hebrew cribs.
 * @returns Evaluated and ranked AutomatedCribSolverResult.
 */
export function solveAutomatedCribs(
  ciphertext: readonly number[] | string,
  options?: AutomatedCribSolverOptions
): AutomatedCribSolverResult;

/**
 * Functional entry point sweeping a custom dictionary of cribs across a ciphertext.
 *
 * @param ciphertext Ciphertext string or numerical residue vector.
 * @param dictionary Custom dictionary of candidate crib strings or numerical vectors.
 * @param options Solver options governing ring modulus, model, and thresholds.
 * @returns Evaluated and ranked AutomatedCribSolverResult.
 */
export function solveAutomatedCribs(
  ciphertext: readonly number[] | string,
  dictionary?: readonly (string | readonly number[])[],
  options?: AutomatedCribSolverOptions
): AutomatedCribSolverResult;

/**
 * Implementation of functional solveAutomatedCribs handling flexible parameter patterns.
 *
 * @param ciphertext Ciphertext string or numerical residue vector.
 * @param dictionaryOrOptions Custom dictionary array or options object.
 * @param options Solver options when dictionary is passed as second parameter.
 * @returns Evaluated and ranked AutomatedCribSolverResult.
 *
 * @example
 * ```typescript
 * const result = solveAutomatedCribs("אבגמחטחשלם", CANONICAL_HEBREW_CRIBS, { modulus: 22 });
 * const best = result.bestHypothesis();
 * ```
 */
export function solveAutomatedCribs(
  ciphertext: readonly number[] | string,
  dictionaryOrOptions?:
    | readonly (string | readonly number[])[]
    | AutomatedCribSolverOptions,
  options?: AutomatedCribSolverOptions
): AutomatedCribSolverResult {
  let dictionary: readonly (string | readonly number[])[];
  let effectiveOptions: AutomatedCribSolverOptions | undefined;

  if (isCribDictionary(dictionaryOrOptions)) {
    dictionary = dictionaryOrOptions;
    effectiveOptions = options;
  } else if (
    dictionaryOrOptions !== undefined &&
    dictionaryOrOptions !== null
  ) {
    dictionary = CANONICAL_HEBREW_CRIBS;
    effectiveOptions = dictionaryOrOptions;
  } else {
    dictionary = CANONICAL_HEBREW_CRIBS;
    effectiveOptions = options;
  }

  const modulus = effectiveOptions?.modulus ?? 22;
  const model = effectiveOptions?.model ?? "additive";
  const allowSelfEncryption = effectiveOptions?.allowSelfEncryption ?? true;
  const minConfidenceThreshold = effectiveOptions?.minConfidenceThreshold;
  const maxResults = effectiveOptions?.maxResults;

  const dragOpts: CribDragOptions = {
    modulus,
    model,
    allowSelfEncryption,
  };

  const engine = new CribDraggingEngine(ciphertext, dragOpts);
  const candidates: CribHypothesis[] = [];
  let totalEvaluated = 0;

  for (const crib of dictionary) {
    const cribLength = typeof crib === "string" ? crib.length : crib.length;
    if (cribLength === 0) {
      continue;
    }

    const windowResults = engine.drag(crib, dragOpts);
    totalEvaluated += windowResults.length;

    for (const win of windowResults) {
      // Filter Banburismus contradictions
      if (win.hasContradiction) {
        continue;
      }

      // Evaluate implied key regularity
      const profile = scoreImpliedKeyRegularity(win.impliedKey, { modulus });

      // Calculate length-weighted confidence metric
      const confidence = profile.score * (1 - 1 / (1 + cribLength));

      // Filter by confidence threshold
      if (
        minConfidenceThreshold !== undefined &&
        confidence < minConfidenceThreshold
      ) {
        continue;
      }

      const hypothesis: CribHypothesis = Object.freeze({
        crib,
        offset: win.offset,
        impliedKey: win.impliedKey,
        regularityScore: profile.score,
        classification: profile.classification,
        stepDelta: profile.stepDelta,
        confidence,
      });

      candidates.push(hypothesis);
    }
  }

  // Sort strictly descending by confidence, breaking ties by offset
  candidates.sort((a, b) => {
    if (b.confidence !== a.confidence) {
      return b.confidence - a.confidence;
    }
    if (a.offset !== b.offset) {
      return a.offset - b.offset;
    }
    return 0;
  });

  const finalHypotheses =
    maxResults !== undefined && maxResults > 0
      ? candidates.slice(0, maxResults)
      : candidates;

  return new AutomatedCribSolverResult(finalHypotheses, totalEvaluated);
}
