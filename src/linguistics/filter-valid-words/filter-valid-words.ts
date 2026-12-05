/**
 * @file Multi-Tier Valid Words Filtration Pipeline Implementation
 * @module @geometry/matrix-sdk/linguistics/filter-valid-words
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration & Multi-Tier Cascade)
 *
 * In historical cryptanalysis and paleographic matrix decryption, combinatorial
 * ray-tracing, permutation extraction, and anagram rearrangement generate large volumes
 * of candidate strings. This module orchestrates an optimized 3-tier filtration cascade:
 *
 * 1. **Tier 1: Exact Biblical Lexicon Lookup ($O(1)$):**
 *    Direct hash-table membership verification against canonical biblical Hebrew lemmas
 *    via {@link HebrewDictionaryService.hasExact}. Words passing Tier 1 skip subsequent stages.
 * 2. **Tier 2: Phonetic Soundex Cluster Match:**
 *    When `allowPhonetic: true`, admits words that share a 4-character biological speech organ
 *    soundex signature with an authentic biblical lemma via {@link HebrewDictionaryService.findPhonetic}.
 * 3. **Tier 3: Local Heuristic AI Semantic Scoring:**
 *    When `enableAIEvaluation: true`, evaluates candidate tokens via {@link AIEvaluatorService.scoreWord},
 *    admitting candidates meeting or exceeding `minAIScore` (default `0.5`).
 *
 * ### Architectural Guarantees:
 * - **Short-Circuit Optimization:** Passing any tier immediately short-circuits subsequent tiers.
 * - **Defensive Immutability:** The resulting slice is frozen via `Object.freeze`.
 * - **Algorithmic Complexity:** $O(N)$ where $N$ is candidate count.
 */

import { Effect } from "effect";
import { HebrewDictionary } from "../lexical-dictionary/index.ts";
import { AIEvaluator, AIEvaluationError } from "../ai-evaluator/index.ts";
import type { HebrewDictionaryService } from "../lexical-dictionary/lexical-dictionary.types.ts";
import type { AIEvaluatorService } from "../ai-evaluator/ai-evaluator.types.ts";
import type {
  FilterValidWordsFn,
  FilterValidWordsOptions,
  SafeModuloRing22Fn,
} from "./filter-valid-words.types.ts";

/**
 * Computes canonical non-negative residue in the ring Z/22Z.
 *
 * Mathematical Formula:
 * $$r = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Maps any arbitrary integer coordinate or modular difference onto the 22-letter
 * Hebrew consonant ring $\mathbb{Z}/22\mathbb{Z} = \{0, 1, \dots, 21\}$.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param n Arbitrary integer value (positive, zero, or negative).
 * @returns Canonical non-negative residue in the closed interval $[0, 21]$.
 *
 * @example
 * ```typescript
 * import { safeModuloRing22 } from "./filter-valid-words.ts";
 *
 * const residue = safeModuloRing22(-1); // 21 (Tav)
 * const wrapped = safeModuloRing22(22); // 0 (Alef)
 * ```
 */
export const safeModuloRing22: SafeModuloRing22Fn = function safeModuloRing22(
  n: number
): number {
  return ((n % 22) + 22) % 22;
};

/**
 * Filters an array of candidate words through the multi-tier linguistic cascade.
 *
 * Step-by-Step Logic:
 * 1. Input Validation: Verifies that `words` is an array and `minAIScore` is in [0.0, 1.0].
 * 2. Service Injection: Yields `HebrewDictionary` and optionally `AIEvaluator` from context.
 * 3. Cascade Loop: Iterates over candidate strings:
 *    - Tier 1: Exact match via `dict.hasExact(word)`. On hit, admits and short-circuits.
 *    - Tier 2: Phonetic match via `dict.findPhonetic(word)` if `allowPhonetic`. On hit, admits and short-circuits.
 *    - Tier 3: AI scoring via `ai.scoreWord(word)` if `enableAIEvaluation`. On score >= minAIScore, admits.
 * 4. Freezes resulting array with `Object.freeze` to guarantee immutability.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N)$ where $N$ is candidate count.
 * - Space Complexity: $O(N)$ auxiliary allocations for surviving slice.
 *
 * @param words Readonly array of candidate strings to filter.
 * @param options Configuration options for active stages and scoring threshold.
 * @returns Effect yielding an immutable frozen array of surviving valid words.
 *
 * @example
 * ```typescript
 * import { filterValidWords } from "./filter-valid-words.ts";
 * import { HebrewDictionaryLive } from "../lexical-dictionary/index.ts";
 * import { AIEvaluatorLive } from "../ai-evaluator/index.ts";
 * import { Effect, Layer } from "effect";
 *
 * const candidates = ["ברא", "שדגכ", "שלום"];
 * const program = filterValidWords(candidates, { allowPhonetic: false }).pipe(
 *   Effect.provide(Layer.merge(HebrewDictionaryLive, AIEvaluatorLive))
 * );
 * const result = await Effect.runPromise(program); // ["ברא", "שלום"]
 * ```
 */
export const filterValidWords: FilterValidWordsFn = function filterValidWords(
  words: readonly string[],
  options?: FilterValidWordsOptions
): Effect.Effect<
  readonly string[],
  AIEvaluationError,
  HebrewDictionaryService | AIEvaluatorService
> {
  return Effect.gen(function* () {
    if (!Array.isArray(words)) {
      return yield* Effect.fail(
        new AIEvaluationError({
          message: `Invalid input: words must be an array, received ${typeof words}`,
          modelName: "FilterValidWordsPipeline",
        })
      );
    }

    const allowPhonetic = options?.allowPhonetic ?? false;
    const enableAIEvaluation = options?.enableAIEvaluation ?? false;
    const minAIScore = options?.minAIScore ?? 0.5;

    if (
      enableAIEvaluation &&
      (typeof minAIScore !== "number" ||
        Number.isNaN(minAIScore) ||
        minAIScore < 0.0 ||
        minAIScore > 1.0)
    ) {
      return yield* Effect.fail(
        new AIEvaluationError({
          message: `Invalid minAIScore threshold: ${minAIScore}. Must be a valid number between 0.0 and 1.0.`,
          modelName: "FilterValidWordsPipeline",
          details: { minAIScore },
        })
      );
    }

    const dict = yield* HebrewDictionary;
    let ai: AIEvaluatorService | undefined;
    if (enableAIEvaluation) {
      ai = yield* AIEvaluator;
    }

    const survivors: string[] = [];

    for (const word of words) {
      if (typeof word !== "string") {
        continue;
      }
      const trimmed = word.trim();
      if (trimmed.length === 0) {
        continue;
      }

      // Tier 1: Exact biblical dictionary lookup (O(1))
      const isExact = yield* dict.hasExact(word);
      if (isExact) {
        survivors.push(word);
        continue; // Short-circuit: bypass Tier 2 and Tier 3
      }

      // Tier 2: Phonetic soundex cluster match
      if (allowPhonetic) {
        const phoneticMatches = yield* dict.findPhonetic(word);
        if (phoneticMatches.length > 0) {
          survivors.push(word);
          continue; // Short-circuit: bypass Tier 3
        }
      }

      // Tier 3: Local AI heuristic plausibility scoring
      if (enableAIEvaluation && ai !== undefined) {
        const score = yield* ai.scoreWord(word);
        if (score >= minAIScore) {
          survivors.push(word);
        }
      }
    }

    return Object.freeze(survivors);
  });
};
