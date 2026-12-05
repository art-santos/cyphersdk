/**
 * Universal Linguistic Matrix Model (ULMM) - 4D Tesseract Model Construction Operator
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Assembles the complete 4D Tesseract hypercube model combining:
 * 1. 16 Vertices via getTesseractVertices
 * 2. 32 Topological Edges via getTesseractEdges
 * 3. Keystone Tav (0,0,1,0) Hyper-Cross via computeKeystoneHyperCross
 * 4. Temple Facet Partition via partitionTesseractTemple
 * 5. 4D Gray Code Ribbon via compute4DGrayCodeRibbon
 * 6. Dual 16-Matrix Coupling via calculateDual16MatrixCoupling
 */

import {
  getTesseractVertices,
  TESSERACT_EULER_POINCARE,
} from "../get-tesseract-vertices/index.ts";
import { getTesseractEdges } from "../get-tesseract-edges/index.ts";
import { computeKeystoneHyperCross } from "../compute-keystone-hyper-cross/index.ts";
import { partitionTesseractTemple } from "../partition-tesseract-temple/index.ts";
import { compute4DGrayCodeRibbon } from "../compute-4d-gray-code-ribbon/index.ts";
import { calculateDual16MatrixCoupling } from "../calculate-dual-16-matrix-coupling/index.ts";
import {
  GRAND_INVARIANT_SUM,
  type BuildTesseract4DInput,
  type BuildTesseract4DParams,
  type Tesseract4DModel,
} from "./build-tesseract-4d.types.ts";

/**
 * Type guard for parameter object.
 */
function isParamsObject(input: unknown): input is BuildTesseract4DParams {
  return typeof input === "object" && input !== null;
}

/**
 * Builds the complete 4D Tesseract model combining vertices, edges, keystone cross,
 * temple partition, 4D Gray code ribbon, and Colophon dual 16-matrix coupling.
 *
 * Supports dual invocation signatures:
 * - Positional: buildTesseract4D(matrixText?, colophonText?)
 * - Parameter object: buildTesseract4D({ matrixText?, colophonText? })
 *
 * @param arg1 Optional matrix text or parameter object.
 * @param arg2 Optional Colophon text (when using positional arguments).
 * @returns Immutable Tesseract4DModel.
 */
export function buildTesseract4D(
  matrixText?: string,
  colophonText?: string
): Tesseract4DModel;
export function buildTesseract4D(
  params?: BuildTesseract4DParams
): Tesseract4DModel;
export function buildTesseract4D(
  arg1?: BuildTesseract4DInput,
  arg2?: string
): Tesseract4DModel {
  let matrixText: string | undefined;
  let colophonText: string | undefined;

  if (typeof arg1 === "string") {
    matrixText = arg1;
    colophonText = arg2;
  } else if (isParamsObject(arg1)) {
    matrixText = arg1.matrixText;
    colophonText = arg1.colophonText;
  }

  const vertices = getTesseractVertices(matrixText);
  const edges = getTesseractEdges();
  const keystoneHyperCross = computeKeystoneHyperCross(vertices);
  const templePartition = partitionTesseractTemple(vertices);
  const grayCodeRibbon = compute4DGrayCodeRibbon(true, vertices);
  const dualCoupling = calculateDual16MatrixCoupling(matrixText, colophonText);

  return {
    vertices,
    edges,
    keystoneHyperCross,
    templePartition,
    grayCodeRibbon,
    dualCoupling,
    eulerPoincare: TESSERACT_EULER_POINCARE,
    grandInvariantSum: GRAND_INVARIANT_SUM,
  };
}
