/**
 * Universal Linguistic Matrix Model (ULMM) - Affine Hill Cipher Equivalence Verification Types
 *
 * Mathematical Invariant Specification:
 * - In 24-letter classical Greek ordinal space (0 <= x <= 23):
 *     Atbash(x) = -x + 23 (mod 24)
 * - Horizontal spatial reflection (row, col) -> (row, 3 - col) is matrix post-multiplication
 *   by the anti-diagonal exchange matrix J_4:
 *     J_4 = [[0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0]]
 * - Affine Hill Transformation:
 *     H_ord ≡ (-G_ord · J_4 + 23 · 1_{4x4}) (mod 24)
 * - Prime Field F_23 Linear Collapse:
 *     Because 23 ≡ 0 (mod 23), the displacement bias 23 · 1_{4x4} vanishes mod 23:
 *     G_ord · (-J_4) ≡ H_ord (mod 23)
 *   transforming the affine cipher into a pure linear Hill cipher over F_23.
 */

/**
 * The canonical algebraic formula string representing the affine Hill transformation.
 */
export const AFFINE_HILL_FORMULA =
  "H_ord ≡ (-G_ord · J_4 + 23 · 1_{4x4}) (mod 24)" as const;

/**
 * Canonical 4x4 Greek Plaintext Matrix G (Revelation 22:21 Line 2: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ").
 */
export const CANONICAL_GREEK_MATRIX: readonly (readonly string[])[] =
  Object.freeze([
    Object.freeze(["Μ", "Ε", "Τ", "Α"]),
    Object.freeze(["Τ", "Ω", "Ν", "Α"]),
    Object.freeze(["Γ", "Ι", "Ω", "Ν"]),
    Object.freeze(["Α", "Μ", "Η", "Ν"]),
  ]);

/**
 * Canonical 4x4 Hebrew Matrix H (Revelation 22:21 Line 2 Keystone Hebrew Grid).
 */
export const CANONICAL_HEBREW_MATRIX: readonly (readonly string[])[] =
  Object.freeze([
    Object.freeze(["ף", "ז", "ת", "נ"]),
    Object.freeze(["ף", "מ", "א", "ז"]),
    Object.freeze(["מ", "א", "פ", "ם"]),
    Object.freeze(["מ", "ר", "נ", "ף"]),
  ]);

/**
 * Canonical 4x4 Greek Plaintext Matrix in 24-letter Ordinal Space G_ord (0..23).
 * Determinant: det(G_ord) = 21,228 ≡ 12 (mod 24) ≡ -1 (mod 23).
 */
export const CANONICAL_GREEK_ORDINAL_MATRIX: readonly (readonly number[])[] =
  Object.freeze([
    Object.freeze([11, 4, 18, 0]),
    Object.freeze([18, 23, 12, 0]),
    Object.freeze([2, 8, 23, 12]),
    Object.freeze([0, 11, 6, 12]),
  ]);

/**
 * Canonical 4x4 Hebrew Matrix in 24-letter Ordinal Space H_ord (0..23).
 * Determinant: det(H_ord) = -92,484 ≡ 12 (mod 24) ≡ -1 (mod 23).
 */
export const CANONICAL_HEBREW_ORDINAL_MATRIX: readonly (readonly number[])[] =
  Object.freeze([
    Object.freeze([23, 5, 19, 12]),
    Object.freeze([23, 11, 0, 5]),
    Object.freeze([11, 0, 15, 21]),
    Object.freeze([11, 17, 12, 23]),
  ]);

/**
 * Input parameters for verifying affine Hill cipher equivalence.
 * Both fields are optional and default to the canonical Keystone 4x4 matrices.
 */
export interface VerifyAffineHillEquivalenceParams {
  readonly greekMatrix?: readonly (readonly string[])[];
  readonly hebrewMatrix?: readonly (readonly string[])[];
}

/**
 * Verification result contract for the Affine Hill Cipher Equivalence check.
 */
export interface VerifyAffineHillEquivalenceResult {
  /**
   * True if and only if both modulo 24 affine equivalence and modulo 23 linear equivalence hold identically.
   */
  readonly isEquivalenceSatisfied: boolean;

  /**
   * Maximum absolute residual across all matrix cells under the modulo 24 affine transformation.
   * Exactly 0 when equivalence holds.
   */
  readonly maxResidual: number;

  /**
   * Matrix of individual cell residuals:
   * cellResiduals[r][c] = |((-G_ord · J_4 + 23 · 1)_{r,c} mod 24) - (H_ord)_{r,c} mod 24|
   */
  readonly cellResiduals: readonly (readonly number[])[];

  /**
   * Exact algebraic formula describing the transformation pipeline.
   */
  readonly formula: string;

  /**
   * True if G_ord · (-J_4) ≡ H_ord (mod 23) holds across all cells.
   */
  readonly modulo23Satisfied: boolean;

  /**
   * True if H_ord ≡ (-G_ord · J_4 + 23 · 1) (mod 24) holds across all cells (i.e. maxResidual === 0).
   */
  readonly modulo24Satisfied: boolean;
}
