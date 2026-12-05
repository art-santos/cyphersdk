/**
 * @file Public Entrypoint Barrel for @geometry/matrix-sdk
 * @module @geometry/matrix-sdk
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Master SDK Facade)
 *
 * Re-exports the unified CipherSDK client, cyphersdk global singleton, core mathematical
 * vector and matrix entities, declarative recipe pipelines, temporal event sourcing DAGs,
 * and session provisioners.
 */

// Master SDK Client & Global Singleton
export { CipherSDK, cyphersdk, importVerse, importVersicle, type CodexSiglum } from "./sdk.ts";
export type {
  CipherSDKConfig,
  ResolvedCipherSDKConfig,
  OpenSessionOptions,
  ICipherSDK,
  ImportVerseOptions,
  ImportedVerse,
} from "./unified-sdk/index.ts";

// Core Domain Vectors & Multilingual Translation
export {
  CipherWord,
  safeMod22,
  WordGroup,
  Phrase,
  newPhrase,
  Grid,
  type CipherWordInterface,
  type WordGroupInterface,
  type WordGroupDimensions,
  type WordGroupInput,
  type PhraseInterface,
  type AlphabetTarget,
  type AlphabetMode,
  type NewPhraseOptions,
  type GridInterface,
  type Coordinate,
} from "./core/index.ts";

// Executable Deciphering Recipes Subsystem
export {
  RecipeExecutor,
  executeRecipe,
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  type DecipheringRecipe,
  type RecipeStep,
  type RecipeAssertion,
  type RecipeExecutionResult,
  type StepExecutionRecord,
} from "./recipes/index.ts";

// Temporal Hypothesis DAG & SQLite Session Provisioning
export {
  BranchingHistoryEngine,
  type BranchInfo,
  type TransformationEventRecord,
  type TransformationEventInput,
  type BranchingHistoryEngineInterface,
} from "./temporal/branching-history/index.ts";

export {
  provisionLibSqlSession,
  type LibSqlSession,
  type SessionProvisionOptions,
} from "./temporal/libsql-session-provisioner/index.ts";

// Differential Cryptanalysis & Key Recovery
export {
  extractDifferentialKey,
  VectorDimensionMismatchError,
  type DifferentialKeyResult,
  type ExtractDifferentialKeyFn,
} from "./ciphers/differential/hebrew-differential-key/index.ts";

// Exhaustive Public Seams & Mathematical Invariant Auditor
export {
  CANONICAL_CIPHER_MATRIX,
  calculateGrandTotal,
  calculateCornerSum,
  calculateAntiDiagonal,
  calculateMainDiagonal,
  auditGrandInvariants,
  build60CipherCatalog,
  build50LifecycleStepsCatalog,
  build5AdvancedSystemsCatalog,
  verifyPublicSeams,
  type CipherTestDescriptor,
  type LifecycleStepDescriptor,
  type AdvancedSystemDescriptor,
  type GrandInvariantReport,
  type PublicSeamVerificationSummary,
} from "./seams/index.ts";

// General Array Sequence Compaction & Recursive Fixpoint Reduction Subsystem
export {
  reduceSequences,
  normalizeTupleArray,
  extractSequences,
  reduceSequenceBlock,
  compactAndReinject,
  analyzeSequences,
  denormalizeSequenceArray,
  recursivelyCompactUntilFixpoint,
} from "./features/sequence-compaction/sequence-compaction.service.ts";
export type {
  SequenceCoordinate,
  SequenceCoordinateTuple,
  Sequence,
  ReductionMode,
  SequenceRunMetric,
  SequenceAnalysis,
  FixpointIterationSnapshot,
  FixpointCompactionResult,
} from "./features/sequence-compaction/sequence-compaction.models.ts";

// Native TileDB Multi-Dimensional Matrix Storage Subsystem (Bun FFI)
export {
  getTileDBVersion,
  createTileDBDenseMatrix,
  writeTileDBMatrix,
  readTileDBMatrix,
} from "./features/tiledb-matrix/tiledb-matrix.service.ts";
export type {
  MatrixDimensions2D,
  MatrixTileConfiguration,
  CreateTileDBDenseMatrixOptions,
  MatrixSubarrayRange,
  TileDBVersionInfo,
  TileDBMatrixMetadata,
} from "./features/tiledb-matrix/tiledb-matrix.models.ts";

// Final Quality Gate & Zero-Defect CI Auditor (Step 50)

// Final Quality Gate & Zero-Defect CI Auditor (Step 50)
export {
  runQualityGate,
  auditStaticQuality,
  GateStepStatusSchema,
  type GateStepStatus,
  type StepResult,
  type StaticViolation,
  type StaticAuditResult,
  type QualityGateOptions,
  type QualityGateReport,
  type RunQualityGateFn,
  type AuditStaticQualityFn,
} from "./ci/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38a)
export {
  expandLetterToTriad,
  canonicalMiluyTriadExpander,
  CANONICAL_MILUY_TRIADS,
  type MiluyTriadTuple,
  type MiluyTriadRecord,
  type ExpandMiluyTriadOptions,
  type ExpandLetterToTriadFn,
} from "./ciphers/fractal-tzeruf/canonical-miluy-triad/index.ts";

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
} from "./ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38c)
export {
  expandMiluyRecursive,
  recursiveMiluyIfs,
  type RecursiveMiluyNode,
  type RecursiveMiluyResult,
  type RecursiveMiluyOptions,
  type ExpandMiluyRecursiveFn,
} from "./ciphers/fractal-tzeruf/recursive-miluy-ifs/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38d)
export {
  generateDualWordMatrix,
  dualWordCrossTensor,
  type MatrixOperator,
  type DualWordMatrixOptions,
  type DualWordMatrixResult,
  type GenerateDualWordMatrixFn,
  type DualWordCrossTensorFn,
} from "./ciphers/fractal-tzeruf/dual-word-cross-tensor/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38e)
export {
  permuteTriad,
  triadTzerufPermutation,
  type TriadPermutationRecord,
  type PermuteTriadResult,
  type PermuteTriadFn,
  type TriadTzerufPermutationFn,
} from "./ciphers/fractal-tzeruf/triad-tzeruf-permutation/index.ts";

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
} from "./ciphers/fractal-tzeruf/cordovero-temurah-transformers/index.ts";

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
} from "./ciphers/fractal-tzeruf/shem-hamephorash-classifier/index.ts";

// Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery (Step 38h)
export {
  weaveBoustrophedon,
  chiralBoustrophedonWeave,
  type BoustrophedonAxis,
  type BoustrophedonWeaveOptions,
  type BoustrophedonWeaveResult,
  type WeaveBoustrophedonFn,
  type ChiralBoustrophedonWeaveFn,
} from "./ciphers/fractal-tzeruf/chiral-boustrophedon-weave/index.ts";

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
} from "./ciphers/fractal-tzeruf/geodesic-ray-extractor/index.ts";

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
} from "./ciphers/fractal-tzeruf/notarikon-keystone-slicer/index.ts";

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
} from "./ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/index.ts";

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
} from "./ciphers/fractal-tzeruf/power-point-sierpinski-sieve/index.ts";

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
} from "./ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/index.ts";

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
} from "./ciphers/fractal-tzeruf/generate-fractal-until/index.ts";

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
} from "./ciphers/fractal-tzeruf/fractal-history-repo/index.ts";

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
} from "./ciphers/fractal-tzeruf/vowel-permutation-resolver/index.ts";

// 2026 Curry-Howard TyDD Feature Subsystems
export * as AncientNumerals from "./features/ancient-numerals/numerals.service.ts";
export * as CoreVectors from "./features/core-vectors/core-vectors.service.ts";
export * as MatrixPlanar from "./features/matrix-planar/matrix-planar.service.ts";
export * as RayTracing2D from "./features/ray-tracing-2d/ray-tracing.service.ts";
export * as TempleKeystone from "./features/temple-keystone/temple-keystone.service.ts";
export * as PhrasesEulerian from "./features/phrases-eulerian/phrases.service.ts";
export * as Geometry3D4D from "./features/geometry-3d-4d/geometry-3d-4d.service.ts";
export * as LexiconDeduplication from "./features/lexicon-deduplication/deduplication.service.ts";
export * as LexiconDictionary from "./features/lexicon-dictionary/lexicon.service.ts";
export * as LexiconTable from "./features/lexicon-table/lexicon-table.service.ts";
export * as LinguisticMorphology from "./features/linguistic-morphology/morphology.service.ts";
export * as MagicSquares from "./features/magic-squares/d4-symmetries.service.ts";
export * as PatternDiscovery from "./features/pattern-discovery/pattern-discovery.service.ts";
export * as CodicesManuscripts from "./features/codices-manuscripts/codices.service.ts";
export * as CliCommands from "./features/cli/cli.service.ts";
export * as QualityGate from "./features/quality-gate/quality-gate.service.ts";
export * as SharedAxioms from "./shared/brands.service.ts";
export * as TerminalColor from "./shared/terminal-color.service.ts";

