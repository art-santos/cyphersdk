/**
 * @file 3D/4D Geometry, Combinatorics & Coupling SDK Method Record
 * @module @geometry/matrix-sdk/unified-sdk/methods
 *
 * Exposes the 3D Cube of Grace (27-letter) operators, 4D tesseract hypercube
 * projections and rotations, the geometry-3d-4d feature re-exports, pairwise
 * combinatorics, vowel interleaving, and dual-seal coupling invariants as
 * unified `CipherSDK` instance properties.
 */

import {
  compute3DLayerSums,
  computeSpaceDiagonals,
  partitionTesseractTemple,
  computeKeystoneHyperCross,
} from "../../features/geometry-3d-4d/geometry-3d-4d.service.ts";
import { create3DCubeMatrix } from "../../cube-3d/create-3d-cube-matrix/create-3d-cube-matrix.ts";
import { normalizeLine1Uncial } from "../../cube-3d/normalize-line-1-uncial/normalize-line-1-uncial.ts";
import { applyGreekAtbash3D } from "../../cube-3d/apply-greek-atbash-3d/apply-greek-atbash-3d.ts";
import { get3DCubeCentroid } from "../../cube-3d/get-3d-cube-centroid/get-3d-cube-centroid.ts";
import { buildCubeRay, trace3DCubicRays } from "../../cube-3d/trace-3d-cubic-rays/trace-3d-cubic-rays.ts";
import { run3DCubeCipher } from "../../cube-3d/run-3d-cube-cipher/run-3d-cube-cipher.ts";
import { buildTesseract4D } from "../../tesseract-4d/build-tesseract-4d/build-tesseract-4d.ts";
import { calculateDual16MatrixCoupling } from "../../tesseract-4d/calculate-dual-16-matrix-coupling/calculate-dual-16-matrix-coupling.ts";
import { compute4DGrayCodeRibbon } from "../../tesseract-4d/compute-4d-gray-code-ribbon/compute-4d-gray-code-ribbon.ts";
import { buildHypercubeAdjacencyMatrix } from "../../tesseract-4d/compute-keystone-hyper-cross/compute-keystone-hyper-cross.ts";
import { getTesseractEdges } from "../../tesseract-4d/get-tesseract-edges/get-tesseract-edges.ts";
import { getTesseractVertices } from "../../tesseract-4d/get-tesseract-vertices/get-tesseract-vertices.ts";
import { project4Dto3D } from "../../tesseract-4d/project-4d-to-3d/project-4d-to-3d.ts";
import { projectTesseract } from "../../tesseract-4d/project-tesseract/project-tesseract.ts";
import { extractVec4, rotate4D } from "../../tesseract-4d/rotate-4d/rotate-4d.ts";
import { rotate4DComposite } from "../../tesseract-4d/rotate-4d-composite/rotate-4d-composite.ts";
import { pairwiseCombinations231 } from "../../combinatorics/pairwise-combinations-231/pairwise-combinations-231.ts";
import { uniquePermutations } from "../../combinatorics/unique-permutations/unique-permutations.ts";
import { vowelInterleaving } from "../../combinatorics/vowel-interleaving/vowel-interleaving.ts";
import { calculateDualSealCoupling } from "../../coupling/calculate-dual-seal-coupling/calculate-dual-seal-coupling.ts";

export const geometrySdkMethods = {
  compute3DLayerSums,
  computeSpaceDiagonals,
  partitionTesseractTemple,
  computeKeystoneHyperCross,
  create3DCubeMatrix,
  normalizeLine1Uncial,
  applyGreekAtbash3D,
  get3DCubeCentroid,
  buildCubeRay,
  trace3DCubicRays,
  run3DCubeCipher,
  buildTesseract4D,
  calculateDual16MatrixCoupling,
  compute4DGrayCodeRibbon,
  buildHypercubeAdjacencyMatrix,
  getTesseractEdges,
  getTesseractVertices,
  project4Dto3D,
  projectTesseract,
  extractVec4,
  rotate4D,
  rotate4DComposite,
  pairwiseCombinations231,
  uniquePermutations,
  vowelInterleaving,
  calculateDualSealCoupling,
} as const;

export type GeometrySdkMethods = typeof geometrySdkMethods;
