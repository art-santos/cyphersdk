/**
 * Universal Linguistic Matrix Model (ULMM) - 4D Gray Code Ribbon Types
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * In the 4D hypercube Q_4 (2^4 = 16 vertices):
 * - A reflected 4-bit Gray code defines a closed Hamiltonian cycle visiting all 16 vertices.
 * - Every consecutive transition (and cycle closure) has Hamming distance strictly 1:
 *   d_H(v_i, v_{i+1}) = 1 for all i in 0..15 (mod 16).
 * - Total gematria sum along the ribbon is conserved: sum = 3916.
 * - When startAtKeystone = true, sequence anchors at Keystone Tav (index 2).
 */

import type { TesseractVertex4D } from "../get-tesseract-vertices/index.ts";

export const GRAY_CODE_RIBBON_SUM = 3916;
export const KEYSTONE_INDEX = 2;

/**
 * Canonical reflected 4-bit Gray code cycle on Q_4.
 */
export const CANONICAL_GRAY_CODE_CYCLE: readonly number[] = Object.freeze([
  0, 1, 3, 2, 6, 7, 5, 4, 12, 13, 15, 14, 10, 11, 9, 8,
]);

/**
 * Result of the 4D Gray Code Ribbon computation.
 */
export interface GrayCodeRibbonResult {
  readonly sequence: readonly number[];
  readonly vertices?: readonly TesseractVertex4D[];
  readonly letters: readonly string[];
  readonly values: readonly number[];
  readonly isHamiltonianCycle: boolean;
  readonly allStepsHammingOne: boolean;
  readonly totalGematriaSum: number;
  readonly startsAtKeystone: boolean;
}

/**
 * Parameter object for compute4DGrayCodeRibbon.
 */
export interface Compute4DGrayCodeRibbonParams {
  readonly startAtKeystone?: boolean;
  readonly vertices?: readonly TesseractVertex4D[];
}

/**
 * Input type supporting boolean flag, parameter object, or undefined.
 */
export type Compute4DGrayCodeRibbonInput =
  | boolean
  | Compute4DGrayCodeRibbonParams
  | undefined;

export type Compute4DGrayCodeRibbonResult = GrayCodeRibbonResult;
