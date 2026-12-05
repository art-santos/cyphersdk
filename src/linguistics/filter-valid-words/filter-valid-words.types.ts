/**
 * @file Type contracts and interface definitions for multi-tier word filtration pipeline.
 * @module @geometry/matrix-sdk/linguistics/filter-valid-words/types
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration & Multi-Tier Cascade)
 *
 * In historical cryptanalysis and paleographic matrix decryption, combinatorial
 * ray-tracing, permutation extraction, and anagram rearrangement generate large volumes
 * of candidate strings. This module coordinates a multi-tier filtration cascade:
 *
 * 1. **Tier 1: Exact Lexical Dictionary Lookup ($O(1)$):**
 *    Direct hash-table membership verification against canonical biblical Hebrew lemmas.
 * 2. **Tier 2: Phonetic Soundex Match:**
 *    Admit candidates matching the 4-character biological speech organ soundex signature
 *    of authentic biblical words according to Sefer Yetzirah taxonomy.
 * 3. **Tier 3: Local AI Heuristic Plausibility Scoring:**
 *    Evaluate candidate orthotactics, bigram transition probabilities, and root morphology
 *    against a statistical scoring model without external network connectivity.
 */

import type { Effect } from "effect";
import type { HebrewDictionaryService } from "../lexical-dictionary/lexical-dictionary.types.ts";
import type { AIEvaluatorService, AIEvaluationError } from "../ai-evaluator/ai-evaluator.types.ts";

/**
 * Configuration options for the multi-tier word filtration cascade.
 *
 * Configures which stages of the filtration pipeline are active and sets
 * threshold parameters for semantic evaluation.
 */
export interface FilterValidWordsOptions {
  /**
   * If true, admits words that phonetically match dictionary entries (Tier 2).
   * Uses Sefer Yetzirah 5 biological speech organ classification.
   *
   * @default false
   */
  readonly allowPhonetic?: boolean;

  /**
   * If true, evaluates candidate words with the local heuristic AI evaluator (Tier 3).
   * Analyzes bigram transitions and consonantal phonotactics.
   *
   * @default false
   */
  readonly enableAIEvaluation?: boolean;

  /**
   * Minimum AI plausibility score required when AI evaluation is enabled.
   * Must be a valid float in the closed unit interval [0.0, 1.0].
   *
   * @default 0.5
   */
  readonly minAIScore?: number;
}

/**
 * Public function contract for multi-tier word filtration.
 *
 * Filters an input list of candidate strings through a 3-tier cascade:
 * Tier 1 (Exact Dictionary) -> Tier 2 (Phonetic Soundex) -> Tier 3 (AI Evaluation).
 *
 * Short-circuit optimization guarantees that words admitted in Tier 1 bypass
 * Tiers 2 and 3, and words admitted in Tier 2 bypass Tier 3.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N)$ where $N$ is candidate count.
 * - Space Complexity: $O(N)$ auxiliary memory for surviving words.
 *
 * @param words Readonly array of candidate strings to filter.
 * @param options Optional cascade configuration options.
 * @returns Effect yielding an immutable, deep-frozen array of surviving valid words,
 *          or failing with {@link AIEvaluationError} on invalid inputs or scoring failure.
 *
 * @example
 * ```typescript
 * import { filterValidWords } from "./filter-valid-words.ts";
 * import { HebrewDictionaryLive } from "../lexical-dictionary/index.ts";
 * import { AIEvaluatorLive } from "../ai-evaluator/index.ts";
 * import { Effect, Layer } from "effect";
 *
 * const candidates = ["ברא", "אלהים", "שדגכ", "תתתת", "שלום"];
 * const program = filterValidWords(candidates, {
 *   allowPhonetic: false,
 *   enableAIEvaluation: false,
 * }).pipe(Effect.provide(Layer.merge(HebrewDictionaryLive, AIEvaluatorLive)));
 *
 * const valid = await Effect.runPromise(program);
 * console.log(valid); // ["ברא", "אלהים", "שלום"]
 * ```
 */
export type FilterValidWordsFn = (
  words: readonly string[],
  options?: FilterValidWordsOptions
) => Effect.Effect<
  readonly string[],
  AIEvaluationError,
  HebrewDictionaryService | AIEvaluatorService
>;

/**
 * Pure functional contract for Modulo Ring Z/22Z arithmetic.
 *
 * Maps any arbitrary integer coordinate or modular difference onto the 22-letter
 * Hebrew consonant ring $\mathbb{Z}/22\mathbb{Z} = \{0, 1, \dots, 21\}$.
 *
 * Mathematical Formula:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @param n Arbitrary integer value.
 * @returns Canonical non-negative residue in [0, 21].
 */
export type SafeModuloRing22Fn = (n: number) => number;
