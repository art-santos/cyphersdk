/**
 * Universal Linguistic Matrix Model (ULMM) - Dual-Seal Interlock Coupling Tensor
 *
 * Couples Revelation 22:21 Line 1 (3D Cube of Grace, 27 cells) with Line 2
 * (2D Keystone Matrix, 16 cells).
 *
 * Strictly adheres to the Matrix Multiplication Paradigm:
 * - Line 1 3D Cube is constructed as an immutable 3-tensor T ∈ ℳ_{3 × 3 × 3}(Σ).
 * - Line 2 2D Matrix is constructed as an immutable 2D matrix M ∈ ℳ_{4 × 4}(Σ).
 * - Contractions and sums are evaluated strictly via bilinear forms:
 *     GrandTotal_Cube = \sum_{z=0}^{2} 1^T T_z 1  (via compute3DLayerSums)
 *     MatrixPlaintextSum = 1^T M_{plain} 1        (via matrixToNumericalGrid)
 *     MatrixAtbashSum = 1^T M_{atbash} 1          (via matrixToNumericalGrid)
 * - Invariant Transformations:
 *     Combined Invariant: 5057 + 3916 = 8973
 *     Reciprocal Square Energy: 1766 + 2459 = 4225 = 65^2
 *     Da'at Interlock Energy: Centroid(1, 1, 1) [70] + Keystone(0, 2) [400] = 470
 */

import {
  normalizeLine1Uncial,
  create3DCubeMatrix,
  applyGreekAtbash3D,
  compute3DLayerSums,
  get3DCubeCentroid,
  LINE_1_CANONICAL_UNCIAL,
} from "../../cube-3d/index.ts";

import {
  normalizeUncialGreek,
  createSquareMatrix,
  applyGreekAtbashMatrix,
  mirrorMatrix,
  matrixToNumericalGrid,
  numericalGridToHebrewMatrix,
} from "../../matrix-2d/index.ts";

import {
  DUAL_SEAL_COMBINED_INVARIANT,
  RECIPROCAL_ENERGY_SQUARE,
  INTERLOCK_ENERGY_DAAT,
  DEFAULT_CUBE_TEXT,
  DEFAULT_MATRIX_TEXT,
  type CalculateDualSealCouplingParams,
  type CalculateDualSealCouplingResult,
} from "./calculate-dual-seal-coupling.types.ts";

export {
  DUAL_SEAL_COMBINED_INVARIANT,
  RECIPROCAL_ENERGY_SQUARE,
  INTERLOCK_ENERGY_DAAT,
  DEFAULT_CUBE_TEXT,
  DEFAULT_MATRIX_TEXT,
};

/**
 * Type guard verifying if input conforms to CalculateDualSealCouplingParams.
 */
function isParamsObject(
  input: unknown
): input is CalculateDualSealCouplingParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Calculates the Dual-Seal Coupling Tensor uniting Line 1 Cube and Line 2 Matrix.
 *
 * Supports dual invocation styles:
 * - Direct text arguments: `calculateDualSealCoupling(cubeText?, matrixText?)`
 * - Parameter object: `calculateDualSealCoupling({ cubeText?, matrixText? })`
 *
 * @param cubeTextOrParams Line 1 3D cube text or parameter object
 * @param matrixTextParam Line 2 2D matrix text (when using direct arguments)
 * @returns Immutable DualSealCouplingResult
 */
export function calculateDualSealCoupling(
  cubeText?: string,
  matrixText?: string
): CalculateDualSealCouplingResult;
export function calculateDualSealCoupling(
  params: CalculateDualSealCouplingParams
): CalculateDualSealCouplingResult;
export function calculateDualSealCoupling(
  cubeTextOrParams?: string | CalculateDualSealCouplingParams,
  matrixTextParam?: string
): CalculateDualSealCouplingResult {
  let cubeText: string = DEFAULT_CUBE_TEXT;
  let matrixText: string = DEFAULT_MATRIX_TEXT;

  if (isParamsObject(cubeTextOrParams)) {
    if (cubeTextOrParams.cubeText !== undefined) {
      cubeText = cubeTextOrParams.cubeText;
    }
    if (cubeTextOrParams.matrixText !== undefined) {
      matrixText = cubeTextOrParams.matrixText;
    }
  } else {
    if (typeof cubeTextOrParams === "string") {
      cubeText = cubeTextOrParams;
    }
    if (typeof matrixTextParam === "string") {
      matrixText = matrixTextParam;
    }
  }

  // 1. Line 1 3D Cube Processing
  const cubeUncial = normalizeLine1Uncial(cubeText);
  const validCubeText =
    cubeUncial.length === 27
      ? cubeUncial
      : cubeText.length === 27
      ? cubeText
      : LINE_1_CANONICAL_UNCIAL;

  const cube = create3DCubeMatrix(validCubeText);
  const cubeSums = compute3DLayerSums(cube);
  const cubeAtbash = applyGreekAtbash3D(cube);
  const cubeAtbashSums = compute3DLayerSums(cubeAtbash);
  const centroid = get3DCubeCentroid(cube);

  // 2. Line 2 2D Matrix Processing
  const matrixUncial = normalizeUncialGreek(matrixText);
  const validMatrixText =
    matrixUncial.length >= 16
      ? matrixUncial.slice(0, 16)
      : matrixText.slice(0, 16);

  const sourceMatrix = createSquareMatrix(validMatrixText, 4);

  // Plaintext Isopsephy Grid Evaluation: 1^T · M_plain · 1
  const plaintextGrid = matrixToNumericalGrid(sourceMatrix, "greek");
  const matrixPlaintextSum = plaintextGrid.totalSum;

  // Atbash Inversion and Horizontal Permutation Reflection (M · J_4)
  const atbashMatrix = applyGreekAtbashMatrix(sourceMatrix);
  const mirroredAtbash = mirrorMatrix(atbashMatrix, "horizontal");
  const numGrid = matrixToNumericalGrid(mirroredAtbash, "greek");
  const hebrewMatrix = numericalGridToHebrewMatrix(numGrid.grid);

  const matrixAtbashSum = numGrid.totalSum;
  const keystoneChar = hebrewMatrix[0]![2]!;
  const keystoneValue = numGrid.grid[0]![2]!;

  // 3. Combined Invariant Energy: 5057 + 3916 = 8973
  const combinedInvariant = cubeSums.grandTotal + matrixAtbashSum;
  const isInvariantSatisfied =
    combinedInvariant === DUAL_SEAL_COMBINED_INVARIANT;

  // 4. Reciprocal Energy: 1766 + 2459 = 4225 = 65^2
  const reciprocalEnergy = cubeAtbashSums.grandTotal + matrixPlaintextSum;
  const sqrtRecip = Math.round(Math.sqrt(reciprocalEnergy));
  const isReciprocalSquare = sqrtRecip * sqrtRecip === reciprocalEnergy;

  // 5. Interlock Energy: Centroid 'Ο' (70) + Keystone 'ת' (400) = 470
  const interlockEnergy = centroid.value + keystoneValue;

  return Object.freeze({
    cubePlaintextSum: cubeSums.grandTotal,
    matrixAtbashSum,
    combinedInvariant,
    isInvariantSatisfied,
    cubeAtbashSum: cubeAtbashSums.grandTotal,
    matrixPlaintextSum,
    reciprocalEnergy,
    isReciprocalSquare,
    cubeCentroid: Object.freeze({
      char: centroid.char,
      value: centroid.value,
      z: 1,
      y: 1,
      x: 1,
    }),
    matrixKeystone: Object.freeze({
      char: keystoneChar,
      value: keystoneValue,
      row: 0,
      col: 2,
    }),
    interlockEnergy,
    couplingVector: Object.freeze({
      from: Object.freeze({ z: 1, y: 1, x: 1 }),
      to: Object.freeze({ row: 0, col: 2, y: 0, x: 2 }),
    }),
  });
}
