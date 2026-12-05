import { describe, expect, it } from "bun:test";

// 1. Imports from geometry/cipher/index.ts
import * as CipherIndex from "../../cipher/index.ts";
import {
  // Matrix Engine
  matrixMultiply,
  matrixVectorMultiply,
  bilinearSum,
  traceOperator,
  antitraceOperator,
  antiTraceOperator,
  permutationExchange,
  createExchangeMatrix,
  projectionSlice,
  hadamardProduct,
  modularMatrixMultiply,
  modularMatrixInverse,
  // Matrix 2D
  normalizeUncialGreek,
  extractSquareSegment,
  createSquareMatrix,
  greekAtbashChar,
  applyGreekAtbashMatrix,
  mirrorMatrix,
  greekCharToIsopsephy,
  matrixToNumericalGrid,
  valueToMisparGadolChar,
  numericalGridToHebrewMatrix,
  formatFramedMatrix,
  classifyDimensionGeometry,
  GREEK_24_ALPHABET,
  GREEK_ATBASH_MAP,
  GREEK_ISOPSEPHY_MAP,
  VALUE_TO_HEBREW_MISPAR_GADOL,
  HEBREW_MISPAR_GADOL_TO_VALUE,
  // Ray Tracer 2D
  traceGeometricRays,
  traceBoustrophedonRibbons,
  traceSpiralPerimeterPaths,
  traceEquidistantLetterSequences,
  traceDiamondSymmetries,
  classifyTriangleGeometry,
  traceAllDiscreteTriangles,
  traceAllGeometricPaths,
  extractRayWordPaths,
  runSquareGeometricCipher,
  normalizeHebrewOrthography,
  lookupDirectLexicon,
  lookupDirectGreekLexicon,
  getSemanticCluster,
  // Deduplication
  consolidateWordCardsByLemma,
  formatWordCard,
  formatLanguageWordBlock,
  formatMasterLemmaCard,
  getPathTier,
  // Synthesis
  formatCipherReport,
  formatTwoLetterReport,
  formatDirectWordsDocument,
  formatAlphaOmegaWordsDocument,
  formatCanonical27Synthesis,
  generateCipherFilename,
  saveCipherReport,
  formatDynamicSynthesis,
  // 3D Cube
  normalizeLine1Uncial,
  create3DCubeMatrix,
  get3DCubeCentroid,
  compute3DLayerSums,
  applyGreekAtbash3D,
  computeSpaceDiagonals,
  trace3DCubicRays,
  run3DCubeCipher,
  LINE_1_CANONICAL_UNCIAL,
  DEFAULT_CUBE_TEXT,
  // Coupling
  calculateDualSealCoupling,
  DUAL_SEAL_COMBINED_INVARIANT,
  RECIPROCAL_ENERGY_SQUARE,
  INTERLOCK_ENERGY_DAAT,
  // Keystone
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_WORDS,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
  filterKeystoneWordPaths,
  getCanonicalKeystoneWords,
  calculateKeystoneRadiance,
  formatKeystoneReport,
  // Temple
  TEMPLE_RAW_OUTER_SUM,
  TEMPLE_RAW_INNER_SUM,
  TEMPLE_KETER_TRANSFER,
  TEMPLE_CONSECRATED_OUTER_SUM,
  TEMPLE_CONSECRATED_INNER_SUM,
  TEMPLE_TOTAL_INVARIANT,
  INNER_SANCTUARY_PHRASE,
  OUTER_WALL_PHRASE,
  isOuterWallCoordinate,
  isInnerSanctuaryCoordinate,
  decomposeTempleStructure,
  formatTempleReport,
  // Phrases
  EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
  EULERIAN_CIRCUIT_NODE_COUNT,
  CANONICAL_46_CHAINED_PHRASES_COUNT,
  HAMILTONIAN_REVERSE_ROW_LETTERS,
  HAMILTONIAN_REVERSE_COL_LETTERS,
  HAMILTONIAN_FORWARD_COL_LETTERS,
  HAMILTONIAN_CENTRAL_CORE_LETTERS,
  CANONICAL_PHRASES_HEBREW_MATRIX,
  CANONICAL_46_CHAINED_PHRASES,
  calculateCoordinateDistance,
  verifyEulerianCircuit,
  generateHamiltonianSentences,
  getCanonical46ChainedPhrases,
  findContiguousChains,
  formatPhrasesDocument,
  exportPhrasesDocument,
  // Visualizer
  COLOR_OUTER_WALL_AMBER,
  COLOR_INNER_SANCTUARY_BLUE,
  COLOR_CENTROID_GOLD,
  COLOR_KEYSTONE_PURPLE,
  COLOR_KEYSTONE_GOLD,
  DEFAULT_SVG_VIEWBOX_SIZE,
  VISUALIZER_HTML_TITLE,
  THREE_JS_CDN_URL,
  ORBIT_CONTROLS_CDN_URL,
  projectCubeNodeIsometric,
  projectCubeNodeDimetric,
  renderKeystoneSvg,
  renderIsometricCubeSvg,
  renderTesseractSvg,
  generateSealVisualizerHtml,
  renderTerminalProjections,
  exportVisualizerArtifacts,
  // Monograph
  MONOGRAPH_CANONICAL_TITLE,
  MONOGRAPH_DEFAULT_FILENAME,
  DECRYPTOGRAPH_DEFAULT_FILENAME,
  generateSealMonograph,
  generate3DDecryptographReport,
  exportMonographArtifacts,
  // Tesseract 4D
  TESSERACT_VERTEX_COUNT,
  TESSERACT_EDGE_COUNT,
  TESSERACT_FACE_COUNT,
  TESSERACT_CELL_COUNT,
  TESSERACT_EULER_POINCARE,
  KEYSTONE_HYPERCROSS_SUM,
  KEYSTONE_NEIGHBOR_SUM,
  DUAL_16_MATRIX_COUPLING_INVARIANT,
  DEFAULT_4D_CAMERA_DISTANCE,
  MIN_4D_CAMERA_DISTANCE,
  PROJECTION_EPSILON,
  COLOPHON_CANONICAL_UNCIAL,
  LINE2_CANONICAL_UNCIAL,
  getTesseractVertices,
  getTesseractEdges,
  rotate4D,
  rotate4DComposite,
  project4Dto3D,
  projectTesseract,
  computeKeystoneHyperCross,
  partitionTesseractTemple,
  compute4DGrayCodeRibbon,
  calculateDual16MatrixCoupling,
  buildTesseract4D,
  // Hill Cipher
  testHillInvertibility,
  computeModularMatrixInverse,
  CANONICAL_G_ORD,
  CANONICAL_H_ORD,
  recoverHillKey,
  applyAffineHillCipher,
  verifyAffineHillEquivalence,
  AFFINE_HILL_FORMULA,
  measureAvalancheDiffusion,
  CANONICAL_HILL_DIFFUSION,
  CANONICAL_GEOMETRIC_TIER_COVERAGE,
  CANONICAL_PATH_DIVERSITY_COUNT,
  CANONICAL_COORDINATE_TRANSPARENCY,
  CANONICAL_HILL_KEY_MOD23,
  // Server
  startVisualizerServer,
  startServer,
  handleVisualizerRequest,
  generateMathBoxExplorerHtml,
  generateTesseractSvg,
  DEFAULT_SERVER_PORT,
  DEFAULT_SERVER_HOSTNAME,
  type MatrixCoordinate,
  type Matrix2D,
  type MatrixMultiplyParams,
  type BilinearSumParams,
  type BilinearSumResult,
  type TraceParams,
  type TraceResult,
  type AntiTraceParams,
  type AntiTraceResult,
  type PermutationExchangeParams,
  type PermutationExchangeResult,
  type ProjectionSliceParams,
  type ProjectionSliceResult,
  type Coordinate2D,
  type HadamardProductParams,
  type HadamardProductResult,
  type ModularMatrixMultiplyParams,
  type ModularMatrixMultiplyResult,
  type ModularMatrixInverseParams,
  type ModularMatrixInverseResult,
  type ServerOptions,
  type ServerInstance,
  type HealthResponse
} from "../../cipher/index.ts";

// 2. Imports from geometry/cipher-matrix.ts
import * as CipherMatrix from "../../cipher-matrix.ts";
import {
  matrixMultiply as cmMatrixMultiply,
  bilinearSum as cmBilinearSum,
  traceOperator as cmTraceOperator,
  hadamardProduct as cmHadamardProduct,
  runSquareGeometricCipher as cmRunSquareGeometricCipher,
  run3DCubeCipher as cmRun3DCubeCipher,
  calculateDualSealCoupling as cmCalculateDualSealCoupling,
  buildTesseract4D as cmBuildTesseract4D,
  testHillInvertibility as cmTestHillInvertibility,
  startVisualizerServer as cmStartVisualizerServer,
  DUAL_16_MATRIX_COUPLING_INVARIANT as cmDUAL_16,
  DUAL_SEAL_COMBINED_INVARIANT as cmDUAL_SEAL,
  TEMPLE_TOTAL_INVARIANT as cmTEMPLE
} from "../../cipher-matrix.ts";

// 3. Imports from geometry/index.ts
import GeometryDefault, * as GeometryIndex from "../../index.ts";
import {
  Calculator as giCalculator,
  calculate as giCalculate,
  toHebrew as giToHebrew,
  toGreek as giToGreek,
  fromHebrew as giFromHebrew,
  fromGreek as giFromGreek,
  formatHebrewPunctuation as giFormatHebrewPunctuation,
  Lexicon as giLexicon,
  getLexicon as giGetLexicon,
  lookupWord as giLookupWord,
  searchMeaning as giSearchMeaning,
  findByStrong as giFindByStrong,
  findWordsByValue as giFindWordsByValue,
  searchByLetters as giSearchByLetters,
  resolveLetter as giResolveLetter,
  splitByZeroWords as giSplitByZeroWords,
  formatReport as giFormatReport,
  saveReport as giSaveReport,
  greekMathLookup as giGreekMathLookup,
  hebrewMathLookup as giHebrewMathLookup,
  matrixMultiply as giMatrixMultiply,
  runSquareGeometricCipher as giRunSquareGeometricCipher,
  run3DCubeCipher as giRun3DCubeCipher,
  buildTesseract4D as giBuildTesseract4D,
  testHillInvertibility as giTestHillInvertibility,
  startVisualizerServer as giStartVisualizerServer,
  DUAL_16_MATRIX_COUPLING_INVARIANT as giDUAL_16,
  DUAL_SEAL_COMBINED_INVARIANT as giDUAL_SEAL,
  type NumeralBreakdown,
  type HebrewResult,
  type GreekResult,
  type CalculationResult,
  type LexiconEntry,
  type ZeroSplitResult
} from "../../index.ts";

import RootDefault, * as RootIndex from "../../index.ts";

describe("Phase 13: Final Facade Wiring & Global Quality Gate", () => {
  describe("Task 13.1: geometry/cipher/index.ts domain module re-exports", () => {
    it("should export all foundational matrix-engine primitives", () => {
      expect(typeof matrixMultiply).toBe("function");
      expect(typeof matrixVectorMultiply).toBe("function");
      expect(typeof bilinearSum).toBe("function");
      expect(typeof traceOperator).toBe("function");
      expect(typeof antitraceOperator).toBe("function");
      expect(typeof antiTraceOperator).toBe("function");
      expect(typeof permutationExchange).toBe("function");
      expect(typeof createExchangeMatrix).toBe("function");
      expect(typeof projectionSlice).toBe("function");
      expect(typeof hadamardProduct).toBe("function");
      expect(typeof modularMatrixMultiply).toBe("function");
      expect(typeof modularMatrixInverse).toBe("function");
    });

    it("should correctly perform matrix-engine operations via re-exported functions", () => {
      const a = [[1, 2], [3, 4]];
      const b = [[5, 6], [7, 8]];
      const mult = matrixMultiply({ a, b });
      expect(mult).toEqual([[19, 22], [43, 50]]);

      const tr = traceOperator({ matrix: a });
      expect(tr.trace).toBe(5);

      const bSum = bilinearSum({ matrix: a });
      expect(bSum.total).toBe(10);
    });

    it("should export all core 2D matrix, ray tracer, deduplication, and synthesis functions", () => {
      expect(typeof normalizeUncialGreek).toBe("function");
      expect(typeof extractSquareSegment).toBe("function");
      expect(typeof createSquareMatrix).toBe("function");
      expect(typeof greekAtbashChar).toBe("function");
      expect(typeof applyGreekAtbashMatrix).toBe("function");
      expect(typeof mirrorMatrix).toBe("function");
      expect(typeof greekCharToIsopsephy).toBe("function");
      expect(typeof matrixToNumericalGrid).toBe("function");
      expect(typeof valueToMisparGadolChar).toBe("function");
      expect(typeof numericalGridToHebrewMatrix).toBe("function");
      expect(typeof formatFramedMatrix).toBe("function");
      expect(typeof classifyDimensionGeometry).toBe("function");
      expect(typeof traceGeometricRays).toBe("function");
      expect(typeof traceAllGeometricPaths).toBe("function");
      expect(typeof runSquareGeometricCipher).toBe("function");
      expect(typeof consolidateWordCardsByLemma).toBe("function");
      expect(typeof formatCipherReport).toBe("function");
      expect(typeof formatCanonical27Synthesis).toBe("function");
    });

    it("should export all 3D cube, coupling, keystone, temple, and phrases functions", () => {
      expect(typeof normalizeLine1Uncial).toBe("function");
      expect(typeof create3DCubeMatrix).toBe("function");
      expect(typeof get3DCubeCentroid).toBe("function");
      expect(typeof compute3DLayerSums).toBe("function");
      expect(typeof run3DCubeCipher).toBe("function");
      expect(typeof calculateDualSealCoupling).toBe("function");
      expect(typeof filterKeystoneWordPaths).toBe("function");
      expect(typeof getCanonicalKeystoneWords).toBe("function");
      expect(typeof calculateKeystoneRadiance).toBe("function");
      expect(typeof decomposeTempleStructure).toBe("function");
      expect(typeof isOuterWallCoordinate).toBe("function");
      expect(typeof isInnerSanctuaryCoordinate).toBe("function");
      expect(typeof verifyEulerianCircuit).toBe("function");
      expect(typeof generateHamiltonianSentences).toBe("function");
      expect(typeof getCanonical46ChainedPhrases).toBe("function");
      expect(typeof findContiguousChains).toBe("function");
    });

    it("should export all visualizer, monograph, tesseract 4D, colophon, hill cipher, and server functions", () => {
      expect(typeof renderKeystoneSvg).toBe("function");
      expect(typeof renderIsometricCubeSvg).toBe("function");
      expect(typeof renderTesseractSvg).toBe("function");
      expect(typeof generateSealVisualizerHtml).toBe("function");
      expect(typeof generateSealMonograph).toBe("function");
      expect(typeof generate3DDecryptographReport).toBe("function");
      expect(typeof buildTesseract4D).toBe("function");
      expect(typeof getTesseractVertices).toBe("function");
      expect(typeof getTesseractEdges).toBe("function");
      expect(typeof rotate4D).toBe("function");
      expect(typeof rotate4DComposite).toBe("function");
      expect(typeof project4Dto3D).toBe("function");
      expect(typeof testHillInvertibility).toBe("function");
      expect(typeof computeModularMatrixInverse).toBe("function");
      expect(typeof recoverHillKey).toBe("function");
      expect(typeof applyAffineHillCipher).toBe("function");
      expect(typeof verifyAffineHillEquivalence).toBe("function");
      expect(typeof measureAvalancheDiffusion).toBe("function");
      expect(typeof startVisualizerServer).toBe("function");
      expect(typeof startServer).toBe("function");
    });

    it("should export all canonical constants and mathematical invariants", () => {
      expect(DUAL_16_MATRIX_COUPLING_INVARIANT).toBe(6717);
      expect(DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);
      expect(RECIPROCAL_ENERGY_SQUARE).toBe(4225);
      expect(INTERLOCK_ENERGY_DAAT).toBe(470);
      expect(TEMPLE_TOTAL_INVARIANT).toBe(3916);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);
      expect(KEYSTONE_VALUE).toBe(400);
      expect(TESSERACT_VERTEX_COUNT).toBe(16);
      expect(TESSERACT_EDGE_COUNT).toBe(32);
      expect(COLOPHON_CANONICAL_UNCIAL).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(DEFAULT_SERVER_PORT).toBe(3000);
      expect(DEFAULT_SERVER_HOSTNAME).toBe("127.0.0.1");
    });
  });

  describe("Task 13.2: geometry/cipher-matrix.ts backwards-compatible facade", () => {
    it("should re-export all symbols from cipher/index.ts identically", () => {
      expect(typeof cmMatrixMultiply).toBe("function");
      expect(typeof cmBilinearSum).toBe("function");
      expect(typeof cmTraceOperator).toBe("function");
      expect(typeof cmHadamardProduct).toBe("function");
      expect(typeof cmRunSquareGeometricCipher).toBe("function");
      expect(typeof cmRun3DCubeCipher).toBe("function");
      expect(typeof cmCalculateDualSealCoupling).toBe("function");
      expect(typeof cmBuildTesseract4D).toBe("function");
      expect(typeof cmTestHillInvertibility).toBe("function");
      expect(typeof cmStartVisualizerServer).toBe("function");

      expect(cmDUAL_16).toBe(6717);
      expect(cmDUAL_SEAL).toBe(8973);
      expect(cmTEMPLE).toBe(3916);
    });

    it("should export identical key count as cipher/index.ts", () => {
      const cipherIndexKeys = Object.keys(CipherIndex).sort();
      const cipherMatrixKeys = Object.keys(CipherMatrix).sort();
      expect(cipherMatrixKeys).toEqual(cipherIndexKeys);
    });
  });

  describe("Task 13.3: geometry/index.ts and root index.ts re-exports", () => {
    it("should re-export calculator, lexicon, digit-converter, tables, and all cipher symbols", () => {
      expect(typeof giCalculator).toBe("function");
      expect(typeof giCalculate).toBe("function");
      expect(typeof giToHebrew).toBe("function");
      expect(typeof giToGreek).toBe("function");
      expect(typeof giFromHebrew).toBe("function");
      expect(typeof giFromGreek).toBe("function");
      expect(typeof giFormatHebrewPunctuation).toBe("function");
      expect(typeof giLexicon).toBe("function");
      expect(typeof giGetLexicon).toBe("function");
      expect(typeof giLookupWord).toBe("function");
      expect(typeof giSplitByZeroWords).toBe("function");
      expect(typeof giFormatReport).toBe("function");
      expect(typeof giSaveReport).toBe("function");
      expect(giGreekMathLookup).toBeDefined();
      expect(giHebrewMathLookup).toBeDefined();

      expect(typeof giMatrixMultiply).toBe("function");
      expect(typeof giRunSquareGeometricCipher).toBe("function");
      expect(typeof giRun3DCubeCipher).toBe("function");
      expect(typeof giBuildTesseract4D).toBe("function");
      expect(typeof giTestHillInvertibility).toBe("function");
      expect(typeof giStartVisualizerServer).toBe("function");

      expect(giDUAL_16).toBe(6717);
      expect(giDUAL_SEAL).toBe(8973);
    });

    it("should provide default export object containing all core functions and tables", () => {
      expect(GeometryDefault).toBeDefined();
      expect(typeof GeometryDefault.calculate).toBe("function");
      expect(typeof GeometryDefault.toHebrew).toBe("function");
      expect(typeof GeometryDefault.toGreek).toBe("function");
      expect(typeof GeometryDefault.matrixMultiply).toBe("function");
      expect(typeof GeometryDefault.runSquareGeometricCipher).toBe("function");
      expect(typeof GeometryDefault.run3DCubeCipher).toBe("function");
      expect(typeof GeometryDefault.buildTesseract4D).toBe("function");
      expect(GeometryDefault.greekMathLookup).toBeDefined();
      expect(GeometryDefault.hebrewMathLookup).toBeDefined();
    });

    it("should ensure root index.ts exports match geometry/index.ts exactly", () => {
      const geomKeys = Object.keys(GeometryIndex).sort();
      const rootKeys = Object.keys(RootIndex).sort();
      expect(rootKeys).toEqual(geomKeys);
      expect(RootDefault).toBe(GeometryDefault);
    });

    it("should verify calculator and cipher calculations execute seamlessly via root and geometry index", () => {
      const calcRes = giCalculate(3916);
      expect(calcRes.number).toBe(3916);
      expect(calcRes.hebrew.numeral).toBeDefined();

      const cipherRes = giRunSquareGeometricCipher(CipherIndex.DEFAULT_MATRIX_TEXT);
      expect(cipherRes.numericalGrid.totalSum).toBe(3916);
      expect(cipherRes.dimension).toBe(4);
    });
  });
});
