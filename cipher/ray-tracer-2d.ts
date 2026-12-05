/**
 * 2D Ray Tracing, Symmetry, and Orthography Pipeline.
 * Backwards compatibility facade delegating to pure modular components in src/ray-tracing-2d/.
 */

export {
  classifyTriangleGeometry,
  normalizeHebrewOrthography,
  buildRay,
  traceGeometricRays,
  traceBoustrophedonRibbons,
  traceSpiralPerimeterPaths,
  traceEquidistantLetterSequences,
  traceDiamondSymmetries,
  traceAllDiscreteTriangles,
  traceAllGeometricPaths,
  resolveAndCleanDefinition,
  lookupDirectGreekLexicon,
  getSemanticCluster,
  lookupDirectLexicon,
  extractRayWordPaths,
  runSquareGeometricCipher,
  EUCLIDEAN_PERFECT_NUMBER_3,
  COL_1_BIDIRECTIONAL_SUM,
  TOTAL_DISCRETE_TRIANGLES_4X4,
  TOTAL_DIRECTED_TRIANGLE_PATHS_4X4
} from "../src/ray-tracing-2d/index.ts";

export type {
  MatrixCoordinate,
  TriangleGeometryType,
  TriangleGeometry,
  ClassifyTriangleGeometryParams,
  NormalizeHebrewOrthographyParams,
  NormalizeHebrewOrthographyResult,
  RayDirection,
  AlgorithmType,
  GeometricRay,
  TraceGeometricRaysParams,
  TraceBoustrophedonRibbonsParams,
  TraceSpiralPerimeterPathsParams,
  TraceEquidistantLetterSequencesParams,
  TraceDiamondSymmetriesParams,
  TraceAllDiscreteTrianglesParams,
  TraceAllGeometricPathsParams,
  LexiconMatchSummary,
  ExtractedWordPath,
  ExtractRayWordPathsOptions,
  ExtractRayWordPathsParams,
  CipherOptions,
  CipherPipelineResult,
  RunSquareGeometricCipherParams
} from "../src/ray-tracing-2d/index.ts";
