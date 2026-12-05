/**
 * @file Hebrew AI Evaluator Component Barrel
 * @module @geometry/matrix-sdk/linguistics/ai-evaluator
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration & AI Semantic Evaluation)
 *
 * Provides in-memory, offline heuristic plausibility scoring and candidate filtration
 * for deciphered Hebrew text as an Effect-TS service layer.
 */

export {
  AIEvaluatorLive,
  MockAIEvaluatorLive,
  createAIEvaluatorService,
  makeAIEvaluatorTestLayer,
  safeModuloRing22,
} from "./ai-evaluator.ts";

export {
  AIEvaluator,
  AIEvaluationError,
} from "./ai-evaluator.types.ts";

export type {
  AIEvaluationOptions,
  AIEvaluatorLiveLayer,
  AIEvaluatorService,
  AIEvaluatorTestLayerOptions,
  CreateAIEvaluatorServiceFn,
  FilterMeaningfulFn,
  MakeAIEvaluatorTestLayerFn,
  SafeModuloRing22Fn,
  ScoreWordFn,
} from "./ai-evaluator.types.ts";
