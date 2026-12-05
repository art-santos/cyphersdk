/**
 * Universal Linguistic Matrix Model (ULMM) - Dual 16-Matrix Coupling Types
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Couples two canonical 16-element matrices:
 * 1. Line 2 Matrix: 'ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.' -> Hebrew Atbash sum 3916
 * 2. Secondary Matrix: -> Hebrew Atbash sum 2801
 *
 * Unified Mathematical Invariants:
 * - Dual Coupling Invariant: 3916 + 2801 = 6717
 * - Fibonacci 20 Convergence: F_20 - 6717 = 6765 - 6717 = 48
 * - Golden Ratio Convergence: 6717 / 4144 = 1.620898... ≈ phi (1.618034)
 */

export const DUAL_16_MATRIX_COUPLING_INVARIANT = 6717;
export const LINE2_CANONICAL_INVARIANT = 3916;
export const COLOPHON_HEBREW_INVARIANT = 2801;
export const COLOPHON_PLAINTEXT_ISOPSEPHY = 2459;
export const FIBONACCI_20 = 6765;
export const FIBONACCI_20_DELTA = 48; // 6765 - 6717 = 48
export const GOLDEN_RATIO_DENOMINATOR = 4144;
export const GOLDEN_RATIO_CONVERGENCE = 6717 / 4144; // 1.62089768...

export const COLOPHON_CANONICAL_UNCIAL = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
export const LINE2_CANONICAL_UNCIAL = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";

export const CANONICAL_COLOPHON_HEBREW_MATRIX: readonly (readonly string[])[] = Object.freeze([
  Object.freeze(["ע", "כ", "י", "ף"]),
  Object.freeze(["ב", "ה", "ס", "ף"]),
  Object.freeze(["א", "פ", "ח", "פ"]),
  Object.freeze(["ה", "כ", "מ", "ף"]),
]);

export const CANONICAL_COLOPHON_NUMERICAL_GRID: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([70, 20, 10, 800]),
  Object.freeze([2, 5, 60, 800]),
  Object.freeze([1, 80, 8, 80]),
  Object.freeze([5, 20, 40, 800]),
]);

export const CANONICAL_COLOPHON_ROW_SUMS: readonly number[] = Object.freeze([900, 867, 169, 865]);

/**
 * Messianic Root Match within the Hebrew Matrix.
 */
export interface MessianicRootMatch {
  readonly root: string;
  readonly transliteration?: string;
  readonly gematria: number;
  readonly path?: readonly (readonly [number, number])[];
  readonly meaning?: string;
}

/**
 * Result structure of the Dual 16-Matrix Coupling computation.
 */
export interface Dual16MatrixCouplingResult {
  readonly line2Text: string;
  readonly line2MatrixSum: number;
  readonly colophonText: string;
  readonly colophonPlaintextIsopsephy: number;
  readonly colophonHebrewMatrix: readonly (readonly string[])[];
  readonly colophonHebrewMatrixSum: number;
  readonly combinedCouplingInvariant: number;
  readonly isCouplingConserved: boolean;
  readonly detectedMessianicRoots: readonly MessianicRootMatch[];
  readonly fibonacciDelta?: number;
  readonly goldenRatioRatio?: number;
}

/**
 * Parameter object for calculateDual16MatrixCoupling.
 */
export interface CalculateDual16MatrixCouplingParams {
  readonly line2Text?: string;
  readonly colophonText?: string;
}

/**
 * Input signature support for either positional arguments or parameter object.
 */
export type CalculateDual16MatrixCouplingInput =
  | string
  | CalculateDual16MatrixCouplingParams
  | undefined;

export type CalculateDual16MatrixCouplingResult = Dual16MatrixCouplingResult;
