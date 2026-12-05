/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Cipher Engine
 *
 * Executes the complete 3D Cube of Grace cipher pipeline for Line 1 text.
 * Purely delegates each mathematical stage to specialized cube-3d operators:
 * - `normalizeLine1Uncial`: Uncial normalization into 27 Greek characters.
 * - `create3DCubeMatrix`: 3D spatial tensor formation (3x3x3).
 * - `applyGreekAtbash3D`: 24-letter Greek Atbash involution.
 * - `compute3DLayerSums`: Bilinear planar contractions (1^T M_z 1).
 * - `get3DCubeCentroid`: Centroid extraction at (1, 1, 1).
 * - `computeSpaceDiagonals`: 4 space axes / 8 directed space diagonals.
 * - `trace3DCubicRays`: Exhaustive 178 3D ray extraction.
 */

import {
  normalizeLine1Uncial,
  LINE_1_CANONICAL_UNCIAL,
} from "../normalize-line-1-uncial/index.ts";
import { create3DCubeMatrix } from "../create-3d-cube-matrix/index.ts";
import { applyGreekAtbash3D } from "../apply-greek-atbash-3d/index.ts";
import { compute3DLayerSums } from "../compute-3d-layer-sums/index.ts";
import { get3DCubeCentroid } from "../get-3d-cube-centroid/index.ts";
import { computeSpaceDiagonals } from "../compute-space-diagonals/index.ts";
import { trace3DCubicRays } from "../trace-3d-cubic-rays/index.ts";
import type {
  Cube3DMatrixResult,
  Run3DCubeCipherInput,
  Run3DCubeCipherParams,
  Run3DCubeCipherResult,
} from "./run-3d-cube-cipher.types.ts";

/**
 * Canonical Line 1 default Greek text from Revelation 22:21.
 */
export const DEFAULT_LINE_1_RAW_TEXT = "Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ.";

/**
 * Type guard verifying if input conforms to the parameter object interface.
 */
function isParamsObject(
  input: Run3DCubeCipherInput
): input is Run3DCubeCipherParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input)
  );
}

/**
 * Executes the complete 3D Cube Cipher pipeline for Line 1 text.
 *
 * Supports dual invocation signatures:
 * - Direct argument: `run3DCubeCipher(rawText?)`
 * - Parameter object: `run3DCubeCipher({ rawText? })`
 *
 * @param input Optional raw Greek text string or parameter object.
 * @returns Complete 3D Cube cipher results with grids, layer sums, centroid, diagonals, and rays.
 */
export function run3DCubeCipher(rawText?: string): Cube3DMatrixResult;
export function run3DCubeCipher(params: Run3DCubeCipherParams): Cube3DMatrixResult;
export function run3DCubeCipher(input?: Run3DCubeCipherInput): Cube3DMatrixResult;
export function run3DCubeCipher(input?: Run3DCubeCipherInput): Run3DCubeCipherResult {
  const raw = isParamsObject(input)
    ? (input.rawText ?? DEFAULT_LINE_1_RAW_TEXT)
    : (input ?? DEFAULT_LINE_1_RAW_TEXT);

  const uncial = normalizeLine1Uncial(raw);
  const validText =
    uncial.length === 27
      ? uncial
      : (raw.length === 27 ? raw : LINE_1_CANONICAL_UNCIAL);

  const cube = create3DCubeMatrix(validText);
  const atbashCube = applyGreekAtbash3D(cube);

  const layerSums = compute3DLayerSums(cube);
  const atbashLayerSums = compute3DLayerSums(atbashCube);

  const centroid = get3DCubeCentroid(cube);
  const atbashCentroid = get3DCubeCentroid(atbashCube);

  const spaceDiagonals = computeSpaceDiagonals(cube);
  const rays = trace3DCubicRays(cube, "greek");

  return {
    rawText: raw,
    uncial: validText,
    dimension: 3,
    cube,
    atbashCube,
    layerSums,
    atbashLayerSums,
    grandTotal: layerSums.grandTotal,
    atbashGrandTotal: atbashLayerSums.grandTotal,
    centroid,
    atbashCentroid,
    spaceDiagonals,
    rays,
  };
}
