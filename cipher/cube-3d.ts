/**
 * Line 1 3D Cube Engine (3x3x3 = 27 Cells).
 * Part of Geometric Matrix Cipher Pipeline (Phase 2 / Saga 2).
 * Backwards compatibility facade delegating to pure modular components in src/cube-3d/.
 */

export {
  get3DCubeCentroid,
  normalizeLine1Uncial,
  create3DCubeMatrix,
  compute3DLayerSums,
  applyGreekAtbash3D,
  computeSpaceDiagonals,
  buildCubeRay,
  trace3DCubicRays,
  run3DCubeCipher,
  LINE_1_CANONICAL_UNCIAL,
  DEFAULT_LINE_1_RAW_TEXT,
} from "../src/cube-3d/index.ts";

export type {
  Cube3D,
  Cube3DCoordinate,
  Cube3DCentroid,
  Get3DCubeCentroidParams,
  Get3DCubeCentroidInput,
  Get3DCubeCentroidResult,
  NormalizeLine1UncialParams,
  NormalizeLine1UncialInput,
  NormalizeLine1UncialResult,
  Create3DCubeMatrixParams,
  Create3DCubeMatrixInput,
  Create3DCubeMatrixResult,
  Cube3DLayerSums,
  Compute3DLayerSumsParams,
  Compute3DLayerSumsInput,
  Compute3DLayerSumsResult,
  ApplyGreekAtbash3DParams,
  ApplyGreekAtbash3DInput,
  ApplyGreekAtbash3DResult,
  SpaceDiagonalInfo,
  ComputeSpaceDiagonalsParams,
  ComputeSpaceDiagonalsInput,
  ComputeSpaceDiagonalsResult,
  CubeRayType,
  Cube3DRay,
  Trace3DCubicRaysParams,
  Trace3DCubicRaysInput,
  Trace3DCubicRaysResult,
  Cube3DMatrixResult,
  Run3DCubeCipherParams,
  Run3DCubeCipherInput,
  Run3DCubeCipherResult,
} from "../src/cube-3d/index.ts";
