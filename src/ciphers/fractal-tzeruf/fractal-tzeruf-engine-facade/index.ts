/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade
 * @description
 * Barrel exports for the Hebrew Fractal Tzeruf Engine Facade Quad (Step 38m).
 */

export {
  FractalTzerufEngine,
  FractalTzerufBuilder,
  FractalTzerufReportRecord,
  fractalTzerufEngineFacade,
} from "./fractal-tzeruf-engine-facade.ts";

export type {
  FractalTzerufEngineConfig,
  FractalTzerufReport,
  FractalTzerufEngineInterface,
  FractalTzerufBuilderInterface,
  FractalTzerufEngineFacadeFn,
} from "./fractal-tzeruf-engine-facade.types.ts";

// Re-exports of all underlying standalone functions for developer convenience
export {
  expandLetterToTriad,
  canonicalMiluyTriadExpander,
  CANONICAL_MILUY_TRIADS,
} from "../canonical-miluy-triad/index.ts";

export {
  generateTetragrammatonAvatar,
  quadAvatarTetragrammaton,
  TETRAGRAMMATON_AVATAR_CONFIGS,
} from "../quad-avatar-tetragrammaton/index.ts";

export {
  expandMiluyRecursive,
  recursiveMiluyIfs,
} from "../recursive-miluy-ifs/index.ts";

export {
  generateDualWordMatrix,
  dualWordCrossTensor,
} from "../dual-word-cross-tensor/index.ts";

export {
  permuteTriad,
  triadTzerufPermutation,
} from "../triad-tzeruf-permutation/index.ts";

export {
  applyCordoveroTemurah,
  cordoveroTemurahTransformers,
  ALBAM_SHIFT,
  ATBASH_MODULUS,
  CANONICAL_ATBAH_TABLE,
} from "../cordovero-temurah-transformers/index.ts";

export {
  classifyShemTriad,
  shemHaMephorashClassifier,
  getShemHaMephorashCatalog,
  SHEM_HAMEPHORASH_CATALOG,
  EXODUS_14_19,
  EXODUS_14_20,
  EXODUS_14_21,
} from "../shem-hamephorash-classifier/index.ts";

export {
  weaveBoustrophedon,
  chiralBoustrophedonWeave,
} from "../chiral-boustrophedon-weave/index.ts";

export {
  extractGeodesicRays,
  geodesicRayExtractor,
  ExtractGeodesicRaysResultRecord,
} from "../geodesic-ray-extractor/index.ts";

export {
  extractNotarikon,
  notarikonKeystoneSlicer,
  charToHebrewOrdinal,
  charToHebrewGematria,
} from "../notarikon-keystone-slicer/index.ts";

export {
  chainWordSequences,
  geodesicWordSequenceChainer,
  GeodesicChainerResultRecord,
} from "../geodesic-word-sequence-chainer/index.ts";

export {
  applySierpinski72Sieve,
  powerPointSierpinskiSieve,
  isPowerPoint,
  intersectsPowerPoint,
  isSanctuary,
  getQuadrantIndex,
  POWER_POINTS,
  REQUIRED_MATRIX_SIZE,
} from "../power-point-sierpinski-sieve/index.ts";
