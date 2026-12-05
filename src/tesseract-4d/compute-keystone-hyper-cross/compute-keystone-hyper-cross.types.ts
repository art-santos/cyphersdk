/**
 * 4D Tesseract (Hypercube) Keystone Hyper-Cross Types.
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Keystone Tav (ת, index 2, binary coords (0,0,1,0), value 400) forms a 4D orthogonal
 * hyper-cross with its 4 adjacent hypercube neighbors [3, 0, 6, 10] ('נ', 'ף', 'א', 'פ').
 *
 * Key Mathematical Invariants:
 * - Keystone Tav value: 400
 * - Orthogonal 4-neighbor sum: 50 + 800 + 1 + 80 = 931
 * - Total hyper-cross sum: 400 + 931 = 1331 = 11^3 (Cube of 11)
 * - Vector multiplication invariant: n = A_Q4 · e_2
 */

import type { TesseractVertex4D } from "../get-tesseract-vertices/index.ts";
import type { TesseractEdge4D } from "../get-tesseract-edges/index.ts";

// ============================================================================
// Mathematical Constants
// ============================================================================

/**
 * Total gematria sum of Keystone Tav and its 4 orthogonal neighbors in Q4:
 * 400 + 931 = 1331 = 11^3.
 */
export const KEYSTONE_HYPERCROSS_SUM = 1331;

/**
 * Sum of the 4 orthogonal hypercube neighbors of Keystone Tav:
 * 50 ('נ') + 800 ('ף') + 1 ('א') + 80 ('פ') = 931.
 */
export const KEYSTONE_NEIGHBOR_SUM = 931;

/**
 * Canonical index of Keystone Tav in the 16-vertex tesseract (row 0, col 2).
 */
export const KEYSTONE_VERTEX_INDEX = 2;

/**
 * 4D binary coordinate of Keystone Tav: (0, 0, 1, 0).
 */
export const KEYSTONE_COORDS: readonly [number, number, number, number] = Object.freeze([0, 0, 1, 0]);

/**
 * The 4 canonical neighbor indices of Keystone Tav in Q4:
 * - Flip bit 0 (diff 1): 2 ^ 1 = 3 ('נ', 50)
 * - Flip bit 1 (diff 2): 2 ^ 2 = 0 ('ף', 800)
 * - Flip bit 2 (diff 4): 2 ^ 4 = 6 ('א', 1)
 * - Flip bit 3 (diff 8): 2 ^ 8 = 10 ('פ', 80)
 */
export const KEYSTONE_NEIGHBOR_INDICES: readonly number[] = Object.freeze([3, 0, 6, 10]);

// ============================================================================
// Result & Parameter Interfaces
// ============================================================================

/**
 * Immutable result of Keystone 4D Hyper-Cross calculation.
 */
export interface KeystoneHyperCrossResult {
  readonly keystoneIndex: number;
  readonly keystoneCoords: readonly [number, number, number, number];
  readonly keystoneChar: string;
  readonly keystoneValue: number;
  readonly degree: number;
  readonly neighborIndices: readonly number[];
  readonly neighborChars: readonly string[];
  readonly neighborValues: readonly number[];
  readonly neighborSum: number;
  readonly totalHyperCrossSum: number;
  readonly totalSum: number;
  readonly isCubeOfEleven: boolean;
  readonly isHyperCrossCube: boolean;
}

/**
 * Alias for KeystoneHyperCrossResult.
 */
export type ComputeKeystoneHyperCrossResult = KeystoneHyperCrossResult;

/**
 * Parameter object for computeKeystoneHyperCross.
 */
export interface ComputeKeystoneHyperCrossParams {
  readonly vertices?: readonly TesseractVertex4D[];
  readonly edges?: readonly TesseractEdge4D[];
}

/**
 * Dual input contract: accepts either a direct vertices array,
 * a parameter object, or no arguments (defaulting to canonical Line 2).
 */
export type ComputeKeystoneHyperCrossInput =
  | readonly TesseractVertex4D[]
  | ComputeKeystoneHyperCrossParams
  | undefined;
