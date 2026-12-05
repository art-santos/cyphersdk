/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf
 * @description
 * Master Barrel Export for Paradigm 8: Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery Engine.
 * Re-exports all 13 underlying standalone quads (Steps 38a through 38m).
 */

// Step 38a: Canonical Miluy Triad Expander
export {
  expandLetterToTriad,
  canonicalMiluyTriadExpander,
  CANONICAL_MILUY_TRIADS,
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_GEMATRIA_VALUES,
} from "./canonical-miluy-triad/index.ts";
export type {
  MiluyTriadTuple,
  MiluyTriadRecord,
  ExpandMiluyTriadOptions,
  ExpandLetterToTriadFn,
} from "./canonical-miluy-triad/index.ts";

// Step 38b: Quad-Avatar Tetragrammaton Generator
export {
  generateTetragrammatonAvatar,
  quadAvatarTetragrammaton,
  TETRAGRAMMATON_AVATAR_CONFIGS,
} from "./quad-avatar-tetragrammaton/index.ts";
export type {
  TetragrammatonAvatarType,
  KabbalisticWorld,
  AvatarRecord,
  GenerateTetragrammatonAvatarFn,
  TetragrammatonAvatarConfig,
} from "./quad-avatar-tetragrammaton/index.ts";

// Step 38c: Recursive Miluy d'Miluy IFS Engine
export {
  expandMiluyRecursive,
  recursiveMiluyIfs,
} from "./recursive-miluy-ifs/index.ts";
export type {
  RecursiveMiluyNode,
  RecursiveMiluyResult,
  RecursiveMiluyOptions,
  ExpandMiluyRecursiveFn,
} from "./recursive-miluy-ifs/index.ts";

// Step 38d: Dual-Word Cross-Tensor Generator
export {
  generateDualWordMatrix,
  dualWordCrossTensor,
} from "./dual-word-cross-tensor/index.ts";
export type {
  MatrixOperator,
  DualWordMatrixOptions,
  DualWordMatrixResult,
  GenerateDualWordMatrixFn,
  DualWordCrossTensorFn,
} from "./dual-word-cross-tensor/index.ts";

// Step 38e: Triad Tzeruf Permutation Engine
export {
  permuteTriad,
  triadTzerufPermutation,
} from "./triad-tzeruf-permutation/index.ts";
export type {
  TriadPermutationRecord,
  PermuteTriadResult,
  PermuteTriadFn,
  TriadTzerufPermutationFn,
} from "./triad-tzeruf-permutation/index.ts";

// Step 38f: Cordovero Temurah Phase-Shift Transformers
export {
  applyCordoveroTemurah,
  cordoveroTemurahTransformers,
  safeMod22,
  ALBAM_SHIFT,
  ATBASH_MODULUS,
  CANONICAL_ATBAH_TABLE,
} from "./cordovero-temurah-transformers/index.ts";
export type {
  TemurahType,
  TemurahResult,
  ApplyCordoveroTemurahFn,
  CordoveroTemurahTransformersFn,
} from "./cordovero-temurah-transformers/index.ts";

// Step 38g: Shem HaMephorash 72-Triad Catalog & Nodal Classifier
export {
  classifyShemTriad,
  shemHaMephorashClassifier,
  getShemHaMephorashCatalog,
  SHEM_HAMEPHORASH_CATALOG,
  EXODUS_14_19,
  EXODUS_14_20,
  EXODUS_14_21,
} from "./shem-hamephorash-classifier/index.ts";
export type {
  ShemQuadrant,
  ShemNameEntry,
  ShemClassificationResult,
  ClassifyShemTriadFn,
  ShemHaMephorashClassifierFn,
} from "./shem-hamephorash-classifier/index.ts";

// Step 38h: Chiral Boustrophedon Weave Operator
export {
  weaveBoustrophedon,
  chiralBoustrophedonWeave,
} from "./chiral-boustrophedon-weave/index.ts";
export type {
  BoustrophedonAxis,
  BoustrophedonWeaveOptions,
  BoustrophedonWeaveResult,
  WeaveBoustrophedonFn,
  ChiralBoustrophedonWeaveFn,
} from "./chiral-boustrophedon-weave/index.ts";

// Step 38i: Multi-Scale Geodesic Ray Extractor
export {
  extractGeodesicRays,
  geodesicRayExtractor,
  ExtractGeodesicRaysResultRecord,
} from "./geodesic-ray-extractor/index.ts";
export type {
  MatrixCoordinate,
  GeodesicRaySlot,
  GeodesicRayType,
  GeodesicRay,
  ExtractGeodesicRaysResult,
  ExtractGeodesicRaysFn,
} from "./geodesic-ray-extractor/index.ts";

// Step 38j: Notarikon Acrostic Keystone Slicer
export {
  extractNotarikon,
  notarikonKeystoneSlicer,
  charToHebrewOrdinal,
  charToHebrewGematria,
  SOFIT_TO_BASE_ORDINAL_MAP,
} from "./notarikon-keystone-slicer/index.ts";
export type {
  NotarikonMode,
  NotarikonResult,
  ExtractNotarikonFn,
  NotarikonKeystoneSlicerFn,
} from "./notarikon-keystone-slicer/index.ts";

// Step 38k: Geodesic Word Sequence Chainer & Lexicon Sieve
export {
  chainWordSequences,
  geodesicWordSequenceChainer,
  GeodesicChainerResultRecord,
} from "./geodesic-word-sequence-chainer/index.ts";
export type {
  ChainedPhraseSlot,
  ChainedPhrase,
  GeodesicChainerOptions,
  GeodesicChainerResult,
  ChainWordSequencesFn,
  GeodesicWordSequenceChainerFn,
} from "./geodesic-word-sequence-chainer/index.ts";

// Step 38l: Rule-of-Thirds Power Point & Sierpinski 72-Sieve
export {
  applySierpinski72Sieve,
  powerPointSierpinskiSieve,
  isPowerPoint,
  intersectsPowerPoint,
  isSanctuary,
  getQuadrantIndex,
  POWER_POINTS,
  REQUIRED_MATRIX_SIZE,
} from "./power-point-sierpinski-sieve/index.ts";
export type {
  PowerPointCoord,
  SierpinskiCell,
  Sierpinski72Result,
  ApplySierpinski72SieveFn,
  PowerPointSierpinskiSieveFn,
} from "./power-point-sierpinski-sieve/index.ts";

// Step 38m: Hebrew Fractal Tzeruf Engine Facade
export {
  FractalTzerufEngine,
  FractalTzerufBuilder,
  FractalTzerufReportRecord,
  fractalTzerufEngineFacade,
} from "./fractal-tzeruf-engine-facade/index.ts";
export type {
  FractalTzerufEngineConfig,
  FractalTzerufReport,
  FractalTzerufEngineInterface,
  FractalTzerufBuilderInterface,
  FractalTzerufEngineFacadeFn,
} from "./fractal-tzeruf-engine-facade/index.ts";

// Step 38n: Target Sequence Convergence Generator
export {
  generateFractalUntil,
  GenerateUntilResultRecord,
  evaluateVoidParityCantorSieve,
  isVoidParitySterile,
  computeCantorAddress,
} from "./generate-fractal-until/index.ts";
export type {
  GenerateUntilOptions,
  MatchedRaySummary,
  GenerateUntilResult,
  GenerateFractalUntilFn,
  SieveEvaluationResult,
} from "./generate-fractal-until/index.ts";

// Step 38o: SQLite Fractal Run & Branch History Repository
export {
  FractalHistoryRepository,
  fractalHistoryRepo,
  FRACTAL_HISTORY_DDL,
} from "./fractal-history-repo/index.ts";
export type {
  FractalRunRecord,
  BranchNodeRecord,
  WordSequenceRecord,
  LineageStep,
  CreateRunParams,
  UpdateRunParams,
  InsertBranchNodeParams,
  RecordWordSequenceParams,
  FractalHistoryRepositoryOptions,
  FractalHistoryRepoInterface,
} from "./fractal-history-repo/index.ts";

// Step 38p: Vocalized Branch Permutation & Coherence Resolver
export {
  resolveVocalizedBranch,
  vowelPermutationResolver,
  calculateVocalizedGematria,
  getNiqqudGematria,
  NIQQUD_GEMATRIA_VALUES,
  VocalizedBranchResultRecord,
} from "./vowel-permutation-resolver/index.ts";
export type {
  VocalizedWordCandidate,
  CoherentPhraseReading,
  VocalizedBranchResult,
  VocalizeBranchOptions,
  ResolveVocalizedBranchFn,
  VowelPermutationResolverFn,
} from "./vowel-permutation-resolver/index.ts";


