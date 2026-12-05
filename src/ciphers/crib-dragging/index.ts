/**
 * Turing Banburismus Crib Dragging & Key Recovery
 * Step 29: Crib Dragging Facade & Barrel Export
 */

export {
  CribDraggingEngine,
  dragCrib,
  safeMod,
  safeMod22,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
} from "./crib-dragging-engine/index.ts";

export type {
  CipherModel,
  CribDragOptions,
  CribDragWindowResult,
  CribDraggingEngineInterface,
} from "./crib-dragging-engine/index.ts";

export {
  ImpliedKeyRegularityProfile,
  scoreImpliedKeyRegularity,
} from "./implied-key-regularity/index.ts";

export type {
  RegularityClassification,
  RegularityOptions,
  ImpliedKeyRegularityProfileInterface,
} from "./implied-key-regularity/index.ts";

export {
  CANONICAL_HEBREW_CRIBS,
  AutomatedCribSolverResult,
  AutomatedCribSolver,
  solveAutomatedCribs,
} from "./automated-crib-solver/index.ts";

export type {
  CribHypothesis,
  AutomatedCribSolverOptions,
  AutomatedCribSolverConfig,
  AutomatedCribSolverResultInterface,
  AutomatedCribSolverInterface,
} from "./automated-crib-solver/index.ts";

export {
  CribAnalysisReport,
  runCribAnalysis,
  CribAnalysisFacade,
} from "./crib-dragging-facade.ts";

export type {
  CribAnalysisReportInterface,
  CribAnalysisOptions,
  CribAnalysisFacadeInterface,
} from "./crib-dragging-facade.types.ts";
