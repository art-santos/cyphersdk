/**
 * @file Ciphers Subsystem Public Entrypoint
 * @module @geometry/matrix-sdk/ciphers
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Granular Sub-Path Exports)
 *
 * Exposes the complete suite of ancient, classical, and fractal cipher engines,
 * including differential cryptanalysis, Sefer Tzeruf recursive miluy expansions,
 * Shem HaMephorash quadrant classifiers, and boustrophedon ray extractors.
 */

// Differential Cryptanalysis & Key Recovery
export {
  extractDifferentialKey,
  VectorDimensionMismatchError,
  type DifferentialKeyResult,
  type ExtractDifferentialKeyFn,
} from "./differential/hebrew-differential-key/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38a)
export {
  expandLetterToTriad,
  canonicalMiluyTriadExpander,
  CANONICAL_MILUY_TRIADS,
  type MiluyTriadTuple,
  type MiluyTriadRecord,
  type ExpandMiluyTriadOptions,
  type ExpandLetterToTriadFn,
} from "./fractal-tzeruf/canonical-miluy-triad/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38b)
export {
  generateTetragrammatonAvatar,
  quadAvatarTetragrammaton,
  TETRAGRAMMATON_AVATAR_CONFIGS,
  type TetragrammatonAvatarType,
  type KabbalisticWorld,
  type AvatarRecord,
  type GenerateTetragrammatonAvatarFn,
  type TetragrammatonAvatarConfig,
} from "./fractal-tzeruf/quad-avatar-tetragrammaton/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38c)
export {
  expandMiluyRecursive,
  recursiveMiluyIfs,
  type RecursiveMiluyNode,
  type RecursiveMiluyResult,
  type RecursiveMiluyOptions,
  type ExpandMiluyRecursiveFn,
} from "./fractal-tzeruf/recursive-miluy-ifs/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38d)
export {
  generateDualWordMatrix,
  dualWordCrossTensor,
  type MatrixOperator,
  type DualWordMatrixOptions,
  type DualWordMatrixResult,
  type GenerateDualWordMatrixFn,
  type DualWordCrossTensorFn,
} from "./fractal-tzeruf/dual-word-cross-tensor/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38e)
export {
  permuteTriad,
  triadTzerufPermutation,
  type TriadPermutationRecord,
  type PermuteTriadResult,
  type PermuteTriadFn,
  type TriadTzerufPermutationFn,
} from "./fractal-tzeruf/triad-tzeruf-permutation/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38f)
export {
  applyCordoveroTemurah,
  cordoveroTemurahTransformers,
  ALBAM_SHIFT,
  ATBASH_MODULUS,
  CANONICAL_ATBAH_TABLE,
  type TemurahType,
  type TemurahResult,
  type ApplyCordoveroTemurahFn,
  type CordoveroTemurahTransformersFn,
} from "./fractal-tzeruf/cordovero-temurah-transformers/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38g)
export {
  classifyShemTriad,
  shemHaMephorashClassifier,
  getShemHaMephorashCatalog,
  SHEM_HAMEPHORASH_CATALOG,
  EXODUS_14_19,
  EXODUS_14_20,
  EXODUS_14_21,
  type ShemQuadrant,
  type ShemNameEntry,
  type ShemClassificationResult,
  type ClassifyShemTriadFn,
  type ShemHaMephorashClassifierFn,
} from "./fractal-tzeruf/shem-hamephorash-classifier/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38h)
export {
  weaveBoustrophedon,
  chiralBoustrophedonWeave,
  type BoustrophedonAxis,
  type BoustrophedonWeaveOptions,
  type BoustrophedonWeaveResult,
  type WeaveBoustrophedonFn,
  type ChiralBoustrophedonWeaveFn,
} from "./fractal-tzeruf/chiral-boustrophedon-weave/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38i)
export {
  extractGeodesicRays,
  geodesicRayExtractor,
  ExtractGeodesicRaysResultRecord,
  type GeodesicRaySlot,
  type GeodesicRayType,
  type GeodesicRay,
  type ExtractGeodesicRaysResult,
  type ExtractGeodesicRaysFn,
} from "./fractal-tzeruf/geodesic-ray-extractor/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38j)
export {
  extractNotarikon,
  notarikonKeystoneSlicer,
  charToHebrewOrdinal,
  charToHebrewGematria,
  type NotarikonMode,
  type NotarikonResult,
  type ExtractNotarikonFn,
  type NotarikonKeystoneSlicerFn,
} from "./fractal-tzeruf/notarikon-keystone-slicer/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38k)
export {
  chainWordSequences,
  geodesicWordSequenceChainer,
  GeodesicChainerResultRecord,
  type ChainedPhraseSlot,
  type ChainedPhrase,
  type GeodesicChainerOptions,
  type GeodesicChainerResult,
  type ChainWordSequencesFn,
  type GeodesicWordSequenceChainerFn,
} from "./fractal-tzeruf/geodesic-word-sequence-chainer/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38l)
export {
  applySierpinski72Sieve,
  powerPointSierpinskiSieve,
  isPowerPoint,
  intersectsPowerPoint,
  isSanctuary,
  getQuadrantIndex,
  POWER_POINTS,
  REQUIRED_MATRIX_SIZE,
  type PowerPointCoord,
  type SierpinskiCell,
  type Sierpinski72Result,
  type ApplySierpinski72SieveFn,
  type PowerPointSierpinskiSieveFn,
} from "./fractal-tzeruf/power-point-sierpinski-sieve/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38m)
export {
  FractalTzerufEngine,
  FractalTzerufBuilder,
  FractalTzerufReportRecord,
  fractalTzerufEngineFacade,
  type FractalTzerufEngineConfig,
  type FractalTzerufReport,
  type FractalTzerufEngineInterface,
  type FractalTzerufBuilderInterface,
  type FractalTzerufEngineFacadeFn,
} from "./fractal-tzeruf/fractal-tzeruf-engine-facade/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38n)
export {
  generateFractalUntil,
  GenerateUntilResultRecord,
  evaluateVoidParityCantorSieve,
  isVoidParitySterile,
  computeCantorAddress,
  type GenerateUntilOptions,
  type MatchedRaySummary,
  type GenerateUntilResult,
  type GenerateFractalUntilFn,
  type SieveEvaluationResult,
} from "./fractal-tzeruf/generate-fractal-until/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38o)
export {
  FractalHistoryRepository,
  fractalHistoryRepo,
  FRACTAL_HISTORY_DDL,
  type FractalRunRecord,
  type BranchNodeRecord,
  type WordSequenceRecord,
  type LineageStep,
  type CreateRunParams,
  type UpdateRunParams,
  type InsertBranchNodeParams,
  type RecordWordSequenceParams,
  type FractalHistoryRepositoryOptions,
  type FractalHistoryRepoInterface,
} from "./fractal-tzeruf/fractal-history-repo/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38p)
export {
  resolveVocalizedBranch,
  vowelPermutationResolver,
  calculateVocalizedGematria,
  getNiqqudGematria,
  NIQQUD_GEMATRIA_VALUES,
  VocalizedBranchResultRecord,
  type VocalizedWordCandidate,
  type CoherentPhraseReading,
  type VocalizedBranchResult,
  type VocalizeBranchOptions,
  type ResolveVocalizedBranchFn,
  type VowelPermutationResolverFn,
} from "./fractal-tzeruf/vowel-permutation-resolver/index.ts";
