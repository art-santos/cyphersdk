/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Cipher Pipeline Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic matrix is modeled as an immutable 3-tensor:
 *   C ∈ ℳ_{3 × 3 × 3}(Σ).
 * - Executes the complete 3D Cube of Grace cipher pipeline for Line 1 text:
 *   1. Uncial Normalization (27 characters).
 *   2. 3D Spatial Partitioning into 3x3x3 cubic lattice.
 *   3. Greek Atbash Involution.
 *   4. Planar Bilinear Contraction across layers (Plaintext: 5057, Atbash: 1766).
 *   5. Centroid Extraction at (1, 1, 1) (Plaintext: 'Ο' = 70, Atbash: 'Κ' = 20).
 *   6. Space Diagonals computation (8 directed paths).
 *   7. Exhaustive 3D Ray Tracing (178 rays).
 */

import type { Cube3DCentroid } from "../get-3d-cube-centroid/get-3d-cube-centroid.types.ts";
import type { Cube3DLayerSums } from "../compute-3d-layer-sums/compute-3d-layer-sums.types.ts";
import type { Cube3DRay } from "../trace-3d-cubic-rays/trace-3d-cubic-rays.types.ts";
import type { SpaceDiagonalInfo } from "../compute-space-diagonals/compute-space-diagonals.types.ts";

/**
 * Re-export SpaceDiagonalInfo for consumers of run-3d-cube-cipher.
 */
export type { SpaceDiagonalInfo };

/**
 * Complete result record representing the output of the 3D Cube Cipher pipeline.
 */
export interface Cube3DMatrixResult {
  readonly rawText: string;
  readonly uncial: string;
  readonly dimension: number;
  readonly cube: readonly (readonly (readonly string[])[])[];
  readonly atbashCube: readonly (readonly (readonly string[])[])[];
  readonly layerSums: Cube3DLayerSums;
  readonly atbashLayerSums: Cube3DLayerSums;
  readonly grandTotal: number;
  readonly atbashGrandTotal: number;
  readonly centroid: Cube3DCentroid;
  readonly atbashCentroid: Cube3DCentroid;
  readonly spaceDiagonals: readonly SpaceDiagonalInfo[];
  readonly rays: readonly Cube3DRay[];
}

/**
 * Parameter object contract for run3DCubeCipher.
 */
export interface Run3DCubeCipherParams {
  readonly rawText?: string;
}

/**
 * Dual input contract: accepts either a string, a parameter object, or undefined.
 */
export type Run3DCubeCipherInput =
  | string
  | Run3DCubeCipherParams
  | undefined;

/**
 * Result contract for run3DCubeCipher.
 */
export type Run3DCubeCipherResult = Cube3DMatrixResult;
