/**
 * @file Type Contracts and Effect Context Tag for AI Evaluator Quad
 * @module @geometry/matrix-sdk/linguistics/ai-evaluator/types
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration & AI Evaluation)
 *
 * In ancient Semitic cryptanalysis and high-dimensional matrix decipherment,
 * combinatorial permutation and skip-ray extraction generate vast candidate word sets.
 * This service operates at Step 42, providing local heuristic and statistical plausibility
 * scoring for candidate tokens without external network dependencies.
 */

import { Context, Effect, Layer, Schema } from "effect";

/**
 * Evaluation options for semantic and plausibility filtering.
 */
export interface AIEvaluationOptions {
  /**
   * Minimum plausibility threshold between 0.0 and 1.0.
   * Candidates with scores strictly less than this threshold are filtered out.
   *
   * @default 0.5
   */
  readonly minScore?: number;
}

/**
 * Options for configuring mock or test evaluator layers.
 */
export interface AIEvaluatorTestLayerOptions {
  /**
   * Explicit word-to-score dictionary for deterministic test assertions.
   */
  readonly scores?: Readonly<Record<string, number>>;

  /**
   * Fallback score when a word is not present in the explicit scores dictionary.
   *
   * @default 0.0
   */
  readonly defaultScore?: number;

  /**
   * Optional custom synchronous scoring function for test fixtures.
   */
  readonly customScorer?: (word: string) => number;
}

/**
 * Tagged error representing semantic evaluation and plausibility calculation failures.
 */
export class AIEvaluationError extends Schema.TaggedError<AIEvaluationError>()(
  "AIEvaluationError",
  {
    message: Schema.String,
    modelName: Schema.optional(Schema.String),
    details: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown })),
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Service interface for local heuristic AI linguistic evaluation.
 *
 * Provides pure functional Effect-TS operations for scoring individual Hebrew tokens
 * and filtering candidate lists against plausibility thresholds.
 */
export interface AIEvaluatorService {
  /**
   * Assigns a semantic plausibility score between 0.0 and 1.0 to a Hebrew word.
   *
   * Analyzes consonantal structure, bigram transition probabilities, canonical root
   * presence, and orthographic validity using an offline statistical heuristic engine.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L)$ where $L$ is the character length of the input word.
   * - Space Complexity: $O(1)$ auxiliary allocations.
   *
   * @param word Candidate Hebrew word to evaluate.
   * @returns Effect yielding a plausibility score in the closed interval [0.0, 1.0],
   *          or failing with {@link AIEvaluationError} on invalid input.
   *
   * @example
   * ```typescript
   * import { Effect } from "effect";
   * import { AIEvaluator } from "./ai-evaluator.types.ts";
   *
   * const program = Effect.gen(function* () {
   *   const ai = yield* AIEvaluator;
   *   const score = yield* ai.scoreWord("בראשית"); // ~0.98
   *   return score;
   * });
   * ```
   */
  readonly scoreWord: (word: string) => Effect.Effect<number, AIEvaluationError>;

  /**
   * Filters candidate words retaining only those meeting or exceeding the minScore threshold.
   *
   * Evaluates each word in the candidate stream, discarding tokens that fail the
   * semantic threshold, and returns a deeply frozen array of survivors.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N \cdot L)$ where $N$ is candidate count and $L$ is max word length.
   * - Space Complexity: $O(N)$ auxiliary memory for the surviving filtered slice.
   *
   * @param words Readonly list of candidate strings to filter.
   * @param options Optional evaluation options containing `minScore` threshold in [0.0, 1.0].
   * @returns Effect yielding an immutable frozen array of surviving words,
   *          or failing with {@link AIEvaluationError} if options are malformed.
   *
   * @example
   * ```typescript
   * import { Effect } from "effect";
   * import { AIEvaluator } from "./ai-evaluator.types.ts";
   *
   * const program = Effect.gen(function* () {
   *   const ai = yield* AIEvaluator;
   *   const survivors = yield* ai.filterMeaningful(["אמת", "שדגכ", "שלום"], { minScore: 0.6 });
   *   return survivors; // ["אמת", "שלום"]
   * });
   * ```
   */
  readonly filterMeaningful: (
    words: readonly string[],
    options?: AIEvaluationOptions
  ) => Effect.Effect<readonly string[], AIEvaluationError>;
}

/**
 * Effect Context.Tag for AIEvaluator dependency injection.
 */
export const AIEvaluator = Context.GenericTag<AIEvaluatorService>(
  "@geometry/matrix-sdk/AIEvaluator"
);

/**
 * Type alias for the default live Layer providing `AIEvaluatorService`.
 */
export type AIEvaluatorLiveLayer = Layer.Layer<AIEvaluatorService>;

/**
 * Pure functional contract for word plausibility scoring function.
 */
export type ScoreWordFn = (
  word: string
) => Effect.Effect<number, AIEvaluationError>;

/**
 * Pure functional contract for candidate filtration function.
 */
export type FilterMeaningfulFn = (
  words: readonly string[],
  options?: AIEvaluationOptions
) => Effect.Effect<readonly string[], AIEvaluationError>;

/**
 * Pure functional contract for mock evaluator layer factory.
 */
export type MakeAIEvaluatorTestLayerFn = (
  options?: AIEvaluatorTestLayerOptions
) => AIEvaluatorLiveLayer;

/**
 * Pure functional contract for standalone AI evaluator service factory.
 */
export type CreateAIEvaluatorServiceFn = (
  options?: AIEvaluatorTestLayerOptions
) => AIEvaluatorService;

/**
 * Pure functional contract for Modulo Ring Z/22Z safe arithmetic.
 */
export type SafeModuloRing22Fn = (n: number) => number;
