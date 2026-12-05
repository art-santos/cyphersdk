/**
 * @file Historical Cipher Paradigms, Profiling & Fractal Tzeruf SDK Method Record
 * @module @geometry/matrix-sdk/unified-sdk/methods
 *
 * Exposes the 60 historical cipher paradigms (monoalphabetic, polyalphabetic,
 * polygraphic, transposition, fractionating, rotor machine, hermetic tzeruf),
 * statistical profilers (IC, Kasiski, autocorrelation, entropy, frequency),
 * crib-dragging solvers, and the fractal-tzeruf engine family as unified
 * `CipherSDK` instance properties.
 *
 * Canonical-source policy: where a feature service re-exports a paradigm
 * function (e.g. monoalphabetic `singleStepShift`), the feature layer wins;
 * paradigm-level classes and unique helpers are imported from their origin
 * modules.
 */

// ---------------------------------------------------------------------------
// Feature cipher facades (canonical re-export layer)
// ---------------------------------------------------------------------------
import {
  singleStepShift,
  reciprocalAffineReflection,
  atbash,
  albam,
  atbah,
  modularAffineMapping,
  decryptModularAffineMapping,
} from "../../features/ciphers/monoalphabetic/monoalphabetic.service.ts";
import {
  periodicKeyShift,
  decryptPeriodicKeyShift,
  progressiveIndexShift,
  decryptProgressiveIndexShift,
  involutoryKeySubtraction,
  modularOneTimePad,
  decryptModularOneTimePad,
  vigenere,
  trithemius,
  beaufort,
  vernam,
  otp,
} from "../../features/ciphers/polyalphabetic/polyalphabetic.service.ts";
import {
  digramRectangleSubstitution,
  decryptDigramRectangleSubstitution,
  dualGridDigramSubstitution,
  decryptDualGridDigramSubstitution,
  modularMatrixMultiplicationBlockCipher,
  decryptModularMatrixMultiplicationBlockCipher,
} from "../../features/ciphers/polygraphic/polygraphic.service.ts";
import {
  cylinderHelicalTransposition,
  columnarMatrixPermutation,
  turningGrilleMaskRotation,
} from "../../features/ciphers/transposition/transposition.service.ts";
import {
  tabularCoordinateProjection,
  fractionatedCoordinateSplit2D,
  trifid,
  morseHomophonicFractionation,
} from "../../features/ciphers/fractionating/fractionating.service.ts";
import {
  spindleDisksPermutation,
  camLugPinWheelStream,
  multiWheelRotation,
} from "../../features/ciphers/rotor-machine/rotor-machine.service.ts";
import {
  toModulo9Chambers,
  expandLetterToTriad,
  permuteTriad,
} from "../../features/ciphers/hermetic-tzeruf/hermetic-tzeruf.service.ts";

// ---------------------------------------------------------------------------
// Paradigm 1: Monoalphabetic substitution (classes & unique helpers)
// ---------------------------------------------------------------------------
import { SingleStepShiftCipher } from "../../ciphers/paradigm-1/single-step-shift/single-step-shift.ts";
import {
  NonCoprimeMultiplierError,
  safeMod,
  extendedGCD,
  ModularAffineCipher,
  crackAffine,
} from "../../ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.ts";
import { ReciprocalAffineReflectionCipher } from "../../ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.ts";
import {
  ComplementaryTensEquivalenceCipher,
  complementaryTensEquivalence,
} from "../../ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.ts";
import {
  BipartiteBlockShiftCipher,
  bipartiteBlockShift,
} from "../../ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.ts";
import {
  PairedSubgroupInvolutionCipher,
  pairedSubgroupInvolution,
  achbi,
} from "../../ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.ts";
import {
  OverlappingPairError,
  UnmappedSymbolError,
  PairwisePartitionInvolutionCipher,
  pairwisePartitionInvolution,
  kamaSutra,
} from "../../ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.ts";

// ---------------------------------------------------------------------------
// Paradigm 2: Homophonic & nomenclator substitution
// ---------------------------------------------------------------------------
import {
  OverlappingTokenError,
  HomophonicCipher,
  homophonicStochasticMapping,
  decryptHomophonicMapping,
} from "../../ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.ts";
import {
  TokenCollisionError,
  DiplomaticNomenclatorCipher,
  hybridSyllabicCodebook,
  decryptHybridCodebook,
} from "../../ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.ts";
import {
  CancellingNomenclatorResult,
  GreatCipherNomenclator,
  syllabicCancellingNomenclator,
} from "../../ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.ts";

// ---------------------------------------------------------------------------
// Paradigm 3: Polygraphic substitution
// ---------------------------------------------------------------------------
import { PlayfairCipher } from "../../ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.ts";
import { InvalidGridError } from "../../ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.types.ts";
import { TwoSquareCipher } from "../../ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.ts";
import {
  FourSquareCipher,
  quadGridDigramSubstitution,
  decryptQuadGridDigramSubstitution,
} from "../../ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.ts";
import { InvalidGridDimensionsError } from "../../ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.types.ts";
import {
  HillCipher,
  modularMatrixMultiplication,
  decryptModularMatrixMultiplication,
} from "../../ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.ts";

// ---------------------------------------------------------------------------
// Paradigms 4-8: Polyalphabetic, rotor, fractionation & transposition classes
// ---------------------------------------------------------------------------
import { InvolutoryKeySubtraction } from "../../ciphers/paradigm-4/involutory-key-subtraction/involutory-key-subtraction.ts";
import { MilestoneSteppingDisk } from "../../ciphers/paradigm-4/milestone-stepping-disk/milestone-stepping-disk.ts";
import { ModularOneTimePad } from "../../ciphers/paradigm-4/modular-one-time-pad/modular-one-time-pad.ts";
import { NumericVectorAdditiveShift } from "../../ciphers/paradigm-4/numeric-vector-additive-shift/numeric-vector-additive-shift.ts";
import { PeriodicKeyShift } from "../../ciphers/paradigm-4/periodic-key-shift/periodic-key-shift.ts";
import { PlaintextExtendedKeyShift } from "../../ciphers/paradigm-4/plaintext-extended-key-shift/plaintext-extended-key-shift.ts";
import { ProgressiveIndexShift } from "../../ciphers/paradigm-4/progressive-index-shift/progressive-index-shift.ts";
import { TwoLetterTableInvolution } from "../../ciphers/paradigm-4/two-letter-table-involution/two-letter-table-involution.ts";
import { CamLugPinWheelStream } from "../../ciphers/paradigm-5/cam-lug-pin-wheel-stream/cam-lug-pin-wheel-stream.ts";
import { DualClockworkGearHand } from "../../ciphers/paradigm-5/dual-clockwork-gear-hand/dual-clockwork-gear-hand.ts";
import { DynamicDualWheelPermutation } from "../../ciphers/paradigm-5/dynamic-dual-wheel-permutation/dynamic-dual-wheel-permutation.ts";
import { MultiWheelRotation } from "../../ciphers/paradigm-5/multi-wheel-rotation/multi-wheel-rotation.ts";
import { PseudoRandomSteppingRotor } from "../../ciphers/paradigm-5/pseudo-random-stepping-rotor/pseudo-random-stepping-rotor.ts";
import { SpindleDisksPermutation } from "../../ciphers/paradigm-5/spindle-disks-permutation/spindle-disks-permutation.ts";
import { SplitPinWheelTeleprinter } from "../../ciphers/paradigm-5/split-pin-wheel-teleprinter/split-pin-wheel-teleprinter.ts";
import { SteppingSwitchPermutation } from "../../ciphers/paradigm-5/stepping-switch-permutation/stepping-switch-permutation.ts";
import { CoordinatePulseEncoding } from "../../ciphers/paradigm-6/coordinate-pulse-encoding/coordinate-pulse-encoding.ts";
import { DigramMatrixColumnarTransposition } from "../../ciphers/paradigm-6/digram-matrix-columnar-transposition/digram-matrix-columnar-transposition.ts";
import { EspionageCompositeMaster } from "../../ciphers/paradigm-6/espionage-composite-master/espionage-composite-master.ts";
import { FractionatedCoordinateSplit2D } from "../../ciphers/paradigm-6/fractionated-coordinate-split-2d/fractionated-coordinate-split-2d.ts";
import { FractionatedCoordinateSplit3D } from "../../ciphers/paradigm-6/fractionated-coordinate-split-3d/fractionated-coordinate-split-3d.ts";
import { MorseDigramTransposition } from "../../ciphers/paradigm-6/morse-digram-transposition/morse-digram-transposition.ts";
import { MorseHomophonicFractionation } from "../../ciphers/paradigm-6/morse-homophonic-fractionation/morse-homophonic-fractionation.ts";
import { PrefixFreeFractionatingCompression } from "../../ciphers/paradigm-6/prefix-free-fractionating-compression/prefix-free-fractionating-compression.ts";
import { TabularCoordinateProjection } from "../../ciphers/paradigm-6/tabular-coordinate-projection/tabular-coordinate-projection.ts";
import { TwoDigitCoordinateKeyAddition } from "../../ciphers/paradigm-6/two-digit-coordinate-key-addition/two-digit-coordinate-key-addition.ts";
import { ColumnarMatrixPermutation } from "../../ciphers/paradigm-7/columnar-matrix-permutation/columnar-matrix-permutation.ts";
import { CylinderHelicalTransposition } from "../../ciphers/paradigm-7/cylinder-helical-transposition/cylinder-helical-transposition.ts";
import { DisruptedMatrixTransposition } from "../../ciphers/paradigm-7/disrupted-matrix-transposition/disrupted-matrix-transposition.ts";
import { DoubleColumnarPermutation } from "../../ciphers/paradigm-7/double-columnar-permutation/double-columnar-permutation.ts";
import { GeometricRouteTraversal } from "../../ciphers/paradigm-7/geometric-route-traversal/geometric-route-traversal.ts";
import { KeyedColumnarEqualRankMerging } from "../../ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.ts";
import { TriangularWaveZigzagTransposition } from "../../ciphers/paradigm-7/triangular-wave-zigzag-transposition/triangular-wave-zigzag-transposition.ts";
import { TurningGrilleMaskRotation } from "../../ciphers/paradigm-7/turning-grille-mask-rotation/turning-grille-mask-rotation.ts";
import { AperiodicCorpusStreamAddition } from "../../ciphers/paradigm-8/aperiodic-corpus-stream-addition/aperiodic-corpus-stream-addition.ts";
import { BinaryFiveBitEncoding } from "../../ciphers/paradigm-8/binary-five-bit-encoding/binary-five-bit-encoding.ts";
import { BoustrophedonTriads } from "../../ciphers/paradigm-8/boustrophedon-triads/boustrophedon-triads.ts";
import { ExpandFractalSpelling } from "../../ciphers/paradigm-8/expand-fractal-spelling/expand-fractal-spelling.ts";
import { ExtractArithmeticProgression } from "../../ciphers/paradigm-8/extract-arithmetic-progression/extract-arithmetic-progression.ts";
import { ExtractExpansionResidual } from "../../ciphers/paradigm-8/extract-expansion-residual/extract-expansion-residual.ts";
import { GeometricCellBoundarySlicing } from "../../ciphers/paradigm-8/geometric-cell-boundary-slicing/geometric-cell-boundary-slicing.ts";
import { HadamardSquare } from "../../ciphers/paradigm-8/hadamard-square/hadamard-square.ts";
import { InnerProduct } from "../../ciphers/paradigm-8/inner-product/inner-product.ts";
import { LargeGridCoordinateTraversal } from "../../ciphers/paradigm-8/large-grid-coordinate-traversal/large-grid-coordinate-traversal.ts";
import { MultiDimensionalIndexReference } from "../../ciphers/paradigm-8/multi-dimensional-index-reference/multi-dimensional-index-reference.ts";
import { ToModulo9Chambers } from "../../ciphers/paradigm-8/to-modulo-9-chambers/to-modulo-9-chambers.ts";

// ---------------------------------------------------------------------------
// Statistical profilers
// ---------------------------------------------------------------------------
import { AutocorrelationProfile, calculateAutocorrelation } from "../../ciphers/profiling/autocorrelation/calculate-autocorrelation.ts";
import { EntropyDivergenceProfile, calculateEntropyAndDivergence } from "../../ciphers/profiling/entropy-divergence/calculate-entropy-divergence.ts";
import {
  FrequencyDistributionProfile,
  getChiSquaredCriticalValue,
  computeChiSquared,
  calculateFrequencyDistribution,
} from "../../ciphers/profiling/frequency-analysis/calculate-frequency-distribution.ts";
import { IndexOfCoincidenceProfile, calculateIndexOfCoincidence } from "../../ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.ts";
import { KasiskiExaminationResult, calculateKasiskiKeyLength } from "../../ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.ts";

// ---------------------------------------------------------------------------
// Crib dragging
// ---------------------------------------------------------------------------
import { runCribAnalysis, CribAnalysisFacade } from "../../ciphers/crib-dragging/crib-dragging-facade.ts";
import type { CribAnalysisReport as CribAnalysisReportType } from "../../ciphers/crib-dragging/crib-dragging-facade.ts";
import { CribDraggingEngine, dragCrib } from "../../ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.ts";
import {
  AutomatedCribSolverResult,
  AutomatedCribSolver,
  solveAutomatedCribs,
} from "../../ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.ts";
import {
  ImpliedKeyRegularityProfile,
  scoreImpliedKeyRegularity,
} from "../../ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.ts";

// ---------------------------------------------------------------------------
// Fractal tzeruf engine family
// ---------------------------------------------------------------------------
import {
  computeCantorAddress,
  evaluateVoidParityCantorSieve,
  isVoidParitySterile,
  GenerateUntilResultRecord,
} from "../../ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.ts";
import {
  ExtractGeodesicRaysResultRecord,
  extractGeodesicRays,
} from "../../ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.ts";
import { GeodesicChainerResultRecord } from "../../ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.ts";
import {
  charToHebrewOrdinal,
  charToHebrewGematria,
  notarikonKeystoneSlicer,
} from "../../ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.ts";
import {
  isPowerPoint,
  intersectsPowerPoint,
  isSanctuary,
  getQuadrantIndex,
} from "../../ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.ts";
import { getShemHaMephorashCatalog } from "../../ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.ts";
import {
  getNiqqudGematria,
  calculateVocalizedGematria,
  VocalizedBranchResultRecord,
} from "../../ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.ts";
import {
  FractalTzerufReportRecord,
  FractalTzerufBuilder,
  FractalTzerufEngine,
  fractalTzerufEngineFacade,
} from "../../ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.ts";
import {
  FractalHistoryRepository,
  fractalHistoryRepo,
} from "../../ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.ts";
import { canonicalMiluyTriadExpander } from "../../ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.ts";
import { dualWordCrossTensor } from "../../ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.ts";
import { quadAvatarTetragrammaton } from "../../ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.ts";
import { recursiveMiluyIfs } from "../../ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.ts";

export const ciphersSdkMethods = {
  singleStepShift,
  reciprocalAffineReflection,
  atbash,
  albam,
  atbah,
  modularAffineMapping,
  decryptModularAffineMapping,
  periodicKeyShift,
  decryptPeriodicKeyShift,
  progressiveIndexShift,
  decryptProgressiveIndexShift,
  involutoryKeySubtraction,
  modularOneTimePad,
  decryptModularOneTimePad,
  vigenere,
  trithemius,
  beaufort,
  vernam,
  otp,
  digramRectangleSubstitution,
  decryptDigramRectangleSubstitution,
  dualGridDigramSubstitution,
  decryptDualGridDigramSubstitution,
  modularMatrixMultiplicationBlockCipher,
  decryptModularMatrixMultiplicationBlockCipher,
  cylinderHelicalTransposition,
  columnarMatrixPermutation,
  turningGrilleMaskRotation,
  tabularCoordinateProjection,
  fractionatedCoordinateSplit2D,
  trifid,
  morseHomophonicFractionation,
  spindleDisksPermutation,
  camLugPinWheelStream,
  multiWheelRotation,
  toModulo9Chambers,
  expandLetterToTriad,
  permuteTriad,
  SingleStepShiftCipher,
  NonCoprimeMultiplierError,
  safeMod,
  extendedGCD,
  ModularAffineCipher,
  crackAffine,
  ReciprocalAffineReflectionCipher,
  ComplementaryTensEquivalenceCipher,
  complementaryTensEquivalence,
  BipartiteBlockShiftCipher,
  bipartiteBlockShift,
  PairedSubgroupInvolutionCipher,
  pairedSubgroupInvolution,
  achbi,
  OverlappingPairError,
  UnmappedSymbolError,
  PairwisePartitionInvolutionCipher,
  pairwisePartitionInvolution,
  kamaSutra,
  OverlappingTokenError,
  HomophonicCipher,
  homophonicStochasticMapping,
  decryptHomophonicMapping,
  TokenCollisionError,
  DiplomaticNomenclatorCipher,
  hybridSyllabicCodebook,
  decryptHybridCodebook,
  CancellingNomenclatorResult,
  GreatCipherNomenclator,
  syllabicCancellingNomenclator,
  PlayfairCipher,
  InvalidGridError,
  TwoSquareCipher,
  FourSquareCipher,
  quadGridDigramSubstitution,
  decryptQuadGridDigramSubstitution,
  InvalidGridDimensionsError,
  HillCipher,
  modularMatrixMultiplication,
  decryptModularMatrixMultiplication,
  InvolutoryKeySubtraction,
  MilestoneSteppingDisk,
  ModularOneTimePad,
  NumericVectorAdditiveShift,
  PeriodicKeyShift,
  PlaintextExtendedKeyShift,
  ProgressiveIndexShift,
  TwoLetterTableInvolution,
  CamLugPinWheelStream,
  DualClockworkGearHand,
  DynamicDualWheelPermutation,
  MultiWheelRotation,
  PseudoRandomSteppingRotor,
  SpindleDisksPermutation,
  SplitPinWheelTeleprinter,
  SteppingSwitchPermutation,
  CoordinatePulseEncoding,
  DigramMatrixColumnarTransposition,
  EspionageCompositeMaster,
  FractionatedCoordinateSplit2D,
  FractionatedCoordinateSplit3D,
  MorseDigramTransposition,
  MorseHomophonicFractionation,
  PrefixFreeFractionatingCompression,
  TabularCoordinateProjection,
  TwoDigitCoordinateKeyAddition,
  ColumnarMatrixPermutation,
  CylinderHelicalTransposition,
  DisruptedMatrixTransposition,
  DoubleColumnarPermutation,
  GeometricRouteTraversal,
  KeyedColumnarEqualRankMerging,
  TriangularWaveZigzagTransposition,
  TurningGrilleMaskRotation,
  AperiodicCorpusStreamAddition,
  BinaryFiveBitEncoding,
  BoustrophedonTriads,
  ExpandFractalSpelling,
  ExtractArithmeticProgression,
  ExtractExpansionResidual,
  GeometricCellBoundarySlicing,
  HadamardSquare,
  InnerProduct,
  LargeGridCoordinateTraversal,
  MultiDimensionalIndexReference,
  ToModulo9Chambers,
  AutocorrelationProfile,
  calculateAutocorrelation,
  EntropyDivergenceProfile,
  calculateEntropyAndDivergence,
  FrequencyDistributionProfile,
  getChiSquaredCriticalValue,
  computeChiSquared,
  calculateFrequencyDistribution,
  IndexOfCoincidenceProfile,
  calculateIndexOfCoincidence,
  KasiskiExaminationResult,
  calculateKasiskiKeyLength,
  runCribAnalysis,
  CribAnalysisFacade,
  CribDraggingEngine,
  dragCrib,
  AutomatedCribSolverResult,
  AutomatedCribSolver,
  solveAutomatedCribs,
  ImpliedKeyRegularityProfile,
  scoreImpliedKeyRegularity,
  computeCantorAddress,
  evaluateVoidParityCantorSieve,
  isVoidParitySterile,
  GenerateUntilResultRecord,
  ExtractGeodesicRaysResultRecord,
  extractGeodesicRays,
  GeodesicChainerResultRecord,
  charToHebrewOrdinal,
  charToHebrewGematria,
  notarikonKeystoneSlicer,
  isPowerPoint,
  intersectsPowerPoint,
  isSanctuary,
  getQuadrantIndex,
  getShemHaMephorashCatalog,
  getNiqqudGematria,
  calculateVocalizedGematria,
  VocalizedBranchResultRecord,
  FractalTzerufReportRecord,
  FractalTzerufBuilder,
  FractalTzerufEngine,
  fractalTzerufEngineFacade,
  FractalHistoryRepository,
  fractalHistoryRepo,
  canonicalMiluyTriadExpander,
  dualWordCrossTensor,
  quadAvatarTetragrammaton,
  recursiveMiluyIfs,
} as const;

export type CiphersSdkMethods = typeof ciphersSdkMethods;
export type { CribAnalysisReportType };
