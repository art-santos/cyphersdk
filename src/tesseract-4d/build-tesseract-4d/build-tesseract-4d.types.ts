/**
 * Universal Linguistic Matrix Model (ULMM) - 4D Tesseract Model Construction Types
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Full 4D Hypercube Q_4 Model combining:
 * - 16 Vertices (R^4 centered coords {-1, +1}^4, norm 2.0)
 * - 32 Topological Edges (Hamming distance 1)
 * - Keystone Tav (0,0,1,0) Hyper-Cross (1331 = 11^3)
 * - Temple Facet Partition (Inner Sanctuary Throne Room centroid (0,0,0,0) & Keter 620 transfer)
 * - 4D Gray Code Ribbon (16-step Hamiltonian cycle, sum 3916)
 * - Dual 16-Matrix Coupling (Line 2 + Colophon = 3916 + 2801 = 6717)
 * - Euler-Poincaré Characteristic: chi = V - E + F - C = 16 - 32 + 24 - 8 = 0
 */

import type { TesseractVertex4D } from "../get-tesseract-vertices/index.ts";
import type { TesseractEdge4D } from "../get-tesseract-edges/index.ts";
import type { KeystoneHyperCrossResult } from "../compute-keystone-hyper-cross/index.ts";
import type { TempleFacetPartition } from "../partition-tesseract-temple/index.ts";
import type { GrayCodeRibbonResult } from "../compute-4d-gray-code-ribbon/index.ts";
import type { Dual16MatrixCouplingResult } from "../calculate-dual-16-matrix-coupling/index.ts";

export { TESSERACT_EULER_POINCARE } from "../get-tesseract-vertices/index.ts";
export const GRAND_INVARIANT_SUM = 3916;

/**
 * Full 4D Tesseract Model interface unifying all polytope subsystems.
 */
export interface Tesseract4DModel {
  readonly vertices: readonly TesseractVertex4D[];
  readonly edges: readonly TesseractEdge4D[];
  readonly keystoneHyperCross: KeystoneHyperCrossResult;
  readonly templePartition: TempleFacetPartition;
  readonly grayCodeRibbon: GrayCodeRibbonResult;
  readonly dualCoupling: Dual16MatrixCouplingResult;
  readonly eulerPoincare: number;
  readonly grandInvariantSum: number;
}

/**
 * Parameter object for buildTesseract4D.
 */
export interface BuildTesseract4DParams {
  readonly matrixText?: string;
  readonly colophonText?: string;
}

/**
 * Input signature support for either positional arguments or parameter object.
 */
export type BuildTesseract4DInput =
  | string
  | BuildTesseract4DParams
  | undefined;

export type BuildTesseract4DResult = Tesseract4DModel;
