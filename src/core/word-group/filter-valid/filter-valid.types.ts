/**
 * @file Type contracts and interface definitions for WordGroup linguistic filtration bridge.
 * @module @geometry/matrix-sdk/core/word-group/filter-valid/types
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration & Core Domain Matrix Integration)
 *
 * Bridges the core 2D domain vector collection entity ({@link WordGroupInterface}) with
 * Step 42 linguistic filtration cascade ({@link filterValidWords}).
 *
 * Translates internal numerical letter codes ($1 \dots 22$) to canonical Hebrew graphemes,
 * delegates validity evaluation across 3 filtration tiers (Exact Biblical Lexicon,
 * Phonetic Soundex Cluster, Local Heuristic AI Evaluation), and reconstructs a clean,
 * immutable {@link WordGroupInterface} composed exclusively of surviving candidate words.
 */

import type { Effect } from "effect";
import type { WordGroupInterface } from "../word-group.types.ts";
import type { FilterValidWordsOptions } from "../../../linguistics/filter-valid-words/filter-valid-words.types.ts";
import type { HebrewDictionaryService } from "../../../linguistics/lexical-dictionary/lexical-dictionary.types.ts";
import type { AIEvaluatorService, AIEvaluationError } from "../../../linguistics/ai-evaluator/ai-evaluator.types.ts";

/**
 * Options configuring WordGroup filtration cascade execution.
 *
 * Inherits configuration parameters from the underlying linguistic filtration cascade:
 * - `allowPhonetic`: Admits candidates matching 4-character biological speech organ soundex signatures.
 * - `enableAIEvaluation`: Evaluates candidates against local heuristic bigram/phonotactic models.
 * - `minAIScore`: Minimum plausibility threshold in [0.0, 1.0] when AI evaluation is active.
 */
export interface WordGroupFilterValidOptions extends FilterValidWordsOptions {}

/**
 * Public function contract for WordGroup linguistic filtration.
 *
 * Maps numerical CipherWord vectors within a WordGroup to Hebrew grapheme strings,
 * executes the 3-tier filtration cascade via Effect runtime dependencies, and returns
 * a new immutable WordGroup containing only valid surviving words.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(R \times C)$ where $R$ is row count and $C$ is column width.
 * - Space Complexity: $O(R \times C)$ auxiliary allocations for filtered matrix.
 *
 * @param group Source WordGroup instance to filter.
 * @param options Optional cascade configuration settings.
 * @returns Effect resolving to a new immutable WordGroup with surviving words,
 *          or failing with {@link AIEvaluationError} on invalid threshold parameters.
 */
export type FilterValidWordGroupFn = (
  group: WordGroupInterface,
  options?: WordGroupFilterValidOptions
) => Effect.Effect<
  WordGroupInterface,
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
