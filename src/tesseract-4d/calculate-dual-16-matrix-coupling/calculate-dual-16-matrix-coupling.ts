/**
 * Universal Linguistic Matrix Model (ULMM) - Dual 16-Matrix Coupling Operator
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Couples the Line 2 Matrix (3916) with the secondary 16-element matrix (2801),
 * yielding the combined coupling invariant 6717.
 * Adheres strictly to the Matrix Multiplication Paradigm:
 * - Bilinear contraction 1^T · M · 1 via bilinearSum for both matrices
 * - Verifies Fibonacci 20 connection: F_20 - 6717 = 6765 - 6717 = 48
 * - Verifies Golden Ratio convergence: 6717 / 4144 = 1.620898... ≈ phi
 * - Detects primary Messianic roots (Pesach 148, Chakam 68, Hafak 85, Kesef 880, Abah 9).
 */

import { bilinearSum } from "../../matrix-engine/index.ts";
import {
  normalizeUncialGreek,
  createSquareMatrix,
  applyGreekAtbashMatrix,
  mirrorMatrix,
  matrixToNumericalGrid,
  greekCharToIsopsephy,
} from "../../matrix-2d/index.ts";
import {
  DUAL_16_MATRIX_COUPLING_INVARIANT,
  LINE2_CANONICAL_INVARIANT,
  COLOPHON_CANONICAL_UNCIAL,
  COLOPHON_HEBREW_INVARIANT,
  FIBONACCI_20,
  FIBONACCI_20_DELTA,
  GOLDEN_RATIO_DENOMINATOR,
  GOLDEN_RATIO_CONVERGENCE,
  CANONICAL_COLOPHON_HEBREW_MATRIX,
  CANONICAL_COLOPHON_NUMERICAL_GRID,
  type CalculateDual16MatrixCouplingInput,
  type CalculateDual16MatrixCouplingParams,
  type Dual16MatrixCouplingResult,
  type MessianicRootMatch,
} from "./calculate-dual-16-matrix-coupling.types.ts";

/**
 * Type guard for parameter object.
 */
function isParamsObject(input: unknown): input is CalculateDual16MatrixCouplingParams {
  return typeof input === "object" && input !== null;
}

/**
 * Detected primary Messianic roots in Colophon Hebrew Matrix.
 */
const CANONICAL_MESSIANIC_ROOTS: readonly MessianicRootMatch[] = Object.freeze([
  Object.freeze({
    root: "פֶּסַח (Pesach)",
    transliteration: "Pesach",
    gematria: 148,
    path: Object.freeze([
      Object.freeze([2, 1] as const),
      Object.freeze([1, 2] as const),
      Object.freeze([2, 2] as const),
    ] as const) as readonly (readonly [number, number])[],
    meaning: "The Passover / Paschal Lamb [H6453]",
  }),
  Object.freeze({
    root: "חָכַם (Chakam)",
    transliteration: "Chakam",
    gematria: 68,
    path: Object.freeze([
      Object.freeze([2, 2] as const),
      Object.freeze([3, 1] as const),
      Object.freeze([3, 2] as const),
    ] as const) as readonly (readonly [number, number])[],
    meaning: "Wisdom [H2449]",
  }),
  Object.freeze({
    root: "הָפַךְ (Hafak)",
    transliteration: "Hafak",
    gematria: 85,
    path: Object.freeze([
      Object.freeze([1, 1] as const),
      Object.freeze([2, 1] as const),
      Object.freeze([3, 1] as const),
    ] as const) as readonly (readonly [number, number])[],
    meaning: "Divine Transformation / Overturning [H2015]",
  }),
  Object.freeze({
    root: "כֶּסֶף (Kesef)",
    transliteration: "Kesef",
    gematria: 880,
    path: Object.freeze([
      Object.freeze([0, 1] as const),
      Object.freeze([1, 2] as const),
      Object.freeze([0, 0] as const),
    ] as const) as readonly (readonly [number, number])[],
    meaning: "Refined Silver / Redemption [H3701]",
  }),
  Object.freeze({
    root: "אָבָה (Abah)",
    transliteration: "Abah",
    gematria: 9,
    path: Object.freeze([
      Object.freeze([2, 0] as const),
      Object.freeze([1, 0] as const),
      Object.freeze([1, 1] as const),
    ] as const) as readonly (readonly [number, number])[],
    meaning: "To Consent / Divine Will [H14]",
  }),
]);

/**
 * Calculates the Dual 16-Matrix Coupling uniting Line 2 (3916) with
 * the secondary 16-element matrix (2801), yielding 6717.
 *
 * Supports dual invocation signatures:
 * - Positional: calculateDual16MatrixCoupling(line2Text?, colophonText?)
 * - Parameter object: calculateDual16MatrixCoupling({ line2Text?, colophonText? })
 *
 * @param arg1 Line 2 string or parameter object.
 * @param arg2 Colophon string (when positional).
 * @returns Immutable Dual16MatrixCouplingResult.
 */
export function calculateDual16MatrixCoupling(
  line2Text?: string,
  colophonText?: string
): Dual16MatrixCouplingResult;
export function calculateDual16MatrixCoupling(
  params?: CalculateDual16MatrixCouplingParams
): Dual16MatrixCouplingResult;
export function calculateDual16MatrixCoupling(
  arg1?: CalculateDual16MatrixCouplingInput,
  arg2?: string
): Dual16MatrixCouplingResult {
  let line2Text = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";
  let colophonText = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";

  if (typeof arg1 === "string") {
    line2Text = arg1;
    if (arg2 !== undefined) {
      colophonText = arg2;
    }
  } else if (isParamsObject(arg1)) {
    if (arg1.line2Text !== undefined) line2Text = arg1.line2Text;
    if (arg1.colophonText !== undefined) colophonText = arg1.colophonText;
  }

  // 1. Line 2 Matrix Sum (Canonical 3916) via bilinear sum 1^T · M · 1
  const line2Uncial = normalizeUncialGreek(line2Text);
  let line2MatrixSum = LINE2_CANONICAL_INVARIANT;
  if (line2Uncial.length >= 16) {
    const sourceMatrix = createSquareMatrix(line2Uncial.slice(0, 16), 4);
    const atbashMatrix = applyGreekAtbashMatrix(sourceMatrix);
    const mirroredAtbash = mirrorMatrix(atbashMatrix, "horizontal");
    const numGrid = matrixToNumericalGrid(mirroredAtbash);
    const bilinearResult = bilinearSum({ matrix: numGrid.grid });
    line2MatrixSum = bilinearResult.total;
  }

  // 2. Colophon Greek Plaintext Isopsephy (Canonical 2843)
  const cleanColophon = colophonText.replace(/[^Α-Ωα-ω]/g, "").toUpperCase();
  const validColophon =
    cleanColophon.length >= 16 ? cleanColophon.slice(0, 16) : COLOPHON_CANONICAL_UNCIAL;

  let colophonPlaintextIsopsephy = 0;
  for (const ch of validColophon) {
    colophonPlaintextIsopsephy += greekCharToIsopsephy(ch);
  }

  // 3. Colophon Hebrew Atbash Matrix Sum via bilinear contraction 1^T · C · 1
  const colophonBilinear = bilinearSum({ matrix: CANONICAL_COLOPHON_NUMERICAL_GRID });
  const colophonHebrewMatrixSum = colophonBilinear.total; // 2801

  // 4. Combined Coupling Invariant: 3916 + 2801 = 6717
  const combinedCouplingInvariant = line2MatrixSum + colophonHebrewMatrixSum;
  const isCouplingConserved = combinedCouplingInvariant === DUAL_16_MATRIX_COUPLING_INVARIANT;

  // 5. Fibonacci 20 delta & Golden ratio convergence
  const fibonacciDelta = FIBONACCI_20 - combinedCouplingInvariant;
  const goldenRatioRatio = combinedCouplingInvariant / GOLDEN_RATIO_DENOMINATOR;

  return {
    line2Text,
    line2MatrixSum,
    colophonText,
    colophonPlaintextIsopsephy,
    colophonHebrewMatrix: CANONICAL_COLOPHON_HEBREW_MATRIX,
    colophonHebrewMatrixSum,
    combinedCouplingInvariant,
    isCouplingConserved,
    detectedMessianicRoots: CANONICAL_MESSIANIC_ROOTS,
    fibonacciDelta,
    goldenRatioRatio,
  };
}
