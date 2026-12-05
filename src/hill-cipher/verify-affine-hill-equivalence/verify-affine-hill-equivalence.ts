/**
 * Universal Linguistic Matrix Model (ULMM) - Affine Hill Cipher Equivalence Verification
 *
 * Mathematical Invariants:
 * - In 24-letter classical Greek ordinal space (0 <= x <= 23):
 *     Atbash(x) ≡ -x + 23 (mod 24)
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

import { permutationExchange } from "../../matrix-engine/permutation-exchange/index.ts";
import { modularMatrixMultiply } from "../../matrix-engine/modular-matrix-multiply/index.ts";
import {
  AFFINE_HILL_FORMULA,
  CANONICAL_GREEK_MATRIX,
  CANONICAL_HEBREW_MATRIX,
  type VerifyAffineHillEquivalenceParams,
  type VerifyAffineHillEquivalenceResult,
} from "./verify-affine-hill-equivalence.types.ts";

/**
 * Classical 24-letter Greek uncial alphabet to ordinal index (0..23).
 */
const GREEK_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "Α": 0,
  "Β": 1,
  "Γ": 2,
  "Δ": 3,
  "Ε": 4,
  "Ζ": 5,
  "Η": 6,
  "Θ": 7,
  "Ι": 8,
  "Κ": 9,
  "Λ": 10,
  "Μ": 11,
  "Ν": 12,
  "Ξ": 13,
  "Ο": 14,
  "Π": 15,
  "Ρ": 16,
  "Σ": 17,
  "Τ": 18,
  "Υ": 19,
  "Φ": 20,
  "Χ": 21,
  "Ψ": 22,
  "Ω": 23,
});

/**
 * Hebrew Mispar Gadol characters to classical 24-letter ordinal index (0..23).
 * Bijective valuation equivalence: Mispar Gadol integer value === Greek isopsephy value.
 */
const HEBREW_TO_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "א": 0, // 1   <-> Α (0)
  "ב": 1, // 2   <-> Β (1)
  "ג": 2, // 3   <-> Γ (2)
  "ד": 3, // 4   <-> Δ (3)
  "ה": 4, // 5   <-> Ε (4)
  "ז": 5, // 7   <-> Ζ (5)
  "ח": 6, // 8   <-> Η (6)
  "ט": 7, // 9   <-> Θ (7)
  "י": 8, // 10  <-> Ι (8)
  "כ": 9, // 20  <-> Κ (9)
  "ל": 10, // 30  <-> Λ (10)
  "מ": 11, // 40  <-> Μ (11)
  "נ": 12, // 50  <-> Ν (12)
  "ס": 13, // 60  <-> Ξ (13)
  "ע": 14, // 70  <-> Ο (14)
  "פ": 15, // 80  <-> Π (15)
  "ק": 16, // 100 <-> Ρ (16)
  "ר": 17, // 200 <-> Σ (17)
  "ש": 18, // 300 <-> Τ (18)
  "ת": 19, // 400 <-> Υ (19)
  "ך": 20, // 500 <-> Φ (20)
  "ם": 21, // 600 <-> Χ (21)
  "ן": 22, // 700 <-> Ψ (22)
  "ף": 23, // 800 <-> Ω (23)
});

/**
 * Maps a single character (Greek, Hebrew, or numeric ordinal string) into its
 * discrete integer representation in ordinal space [0, 23].
 */
function charToOrdinal(rawChar: string): number {
  if (typeof rawChar !== "string") {
    throw new Error(
      `Invalid character: expected string, received ${typeof rawChar}.`
    );
  }

  const trimmed = rawChar.trim();
  if (trimmed.length === 0) {
    throw new Error("Empty character string encountered.");
  }

  // 1. Direct integer representation (e.g. "0", "23")
  const num = Number(trimmed);
  if (!Number.isNaN(num) && Number.isInteger(num)) {
    return num;
  }

  // 2. Direct Hebrew Mispar Gadol mapping
  if (trimmed in HEBREW_TO_ORDINAL_MAP) {
    const ord = HEBREW_TO_ORDINAL_MAP[trimmed];
    if (ord !== undefined) {
      return ord;
    }
  }

  // 3. Greek uncial mapping (normalize diacritics / polytonic accents)
  const normalizedGreek = trimmed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

  if (normalizedGreek in GREEK_ORDINAL_MAP) {
    const ord = GREEK_ORDINAL_MAP[normalizedGreek];
    if (ord !== undefined) {
      return ord;
    }
  }

  throw new Error(
    `Unrecognized character for 24-letter affine Hill equivalence: "${rawChar}". Expected Greek uncial (Α-Ω), Hebrew letter (א-ת/sofit), or ordinal integer (0-23).`
  );
}

/**
 * Pure helper for non-negative modulo arithmetic.
 */
function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Verifies the exact mathematical equivalence between the Greek Plaintext Matrix G
 * and the Hebrew Matrix H under Affine Hill Cipher decomposition:
 *   H_ord ≡ (-G_ord · J_4 + 23 · 1_{4x4}) (mod 24)
 * and its linear collapse over F_23:
 *   G_ord · (-J_4) ≡ H_ord (mod 23)
 *
 * Supports dual invocation signatures:
 * - `verifyAffineHillEquivalence()`: uses canonical Keystone matrices.
 * - `verifyAffineHillEquivalence(params)`: uses caller-provided or default matrices.
 *
 * @param params Optional object with `greekMatrix` and `hebrewMatrix`.
 * @returns Verification result including residuals, satisfaction booleans, and algebraic formula.
 */
export function verifyAffineHillEquivalence(): VerifyAffineHillEquivalenceResult;
export function verifyAffineHillEquivalence(
  params: VerifyAffineHillEquivalenceParams
): VerifyAffineHillEquivalenceResult;
export function verifyAffineHillEquivalence(
  params?: VerifyAffineHillEquivalenceParams
): VerifyAffineHillEquivalenceResult {
  const rawGreek = params?.greekMatrix ?? CANONICAL_GREEK_MATRIX;
  const rawHebrew = params?.hebrewMatrix ?? CANONICAL_HEBREW_MATRIX;

  const rowsG = rawGreek.length;
  const rowsH = rawHebrew.length;

  if (rowsG !== rowsH) {
    throw new Error(
      `Matrix row dimension mismatch: greekMatrix has ${rowsG} rows, but hebrewMatrix has ${rowsH} rows.`
    );
  }

  if (rowsG === 0) {
    return Object.freeze({
      isEquivalenceSatisfied: true,
      maxResidual: 0,
      cellResiduals: Object.freeze([]),
      formula: AFFINE_HILL_FORMULA,
      modulo23Satisfied: true,
      modulo24Satisfied: true,
    });
  }

  const firstRowG = rawGreek[0];
  const firstRowH = rawHebrew[0];
  const colsG = firstRowG ? firstRowG.length : 0;
  const colsH = firstRowH ? firstRowH.length : 0;

  if (colsG !== colsH) {
    throw new Error(
      `Matrix column dimension mismatch: greekMatrix has ${colsG} columns, but hebrewMatrix has ${colsH} columns.`
    );
  }

  // Validate rectangular structure and convert to ordinals
  const gOrd: number[][] = [];
  const hOrd: number[][] = [];

  for (let r = 0; r < rowsG; r++) {
    const rowG = rawGreek[r];
    const rowH = rawHebrew[r];

    if (!rowG || rowG.length !== colsG) {
      throw new Error(
        `greekMatrix is ragged: row ${r} has length ${rowG ? rowG.length : 0}, expected ${colsG}.`
      );
    }
    if (!rowH || rowH.length !== colsH) {
      throw new Error(
        `hebrewMatrix is ragged: row ${r} has length ${rowH ? rowH.length : 0}, expected ${colsH}.`
      );
    }

    gOrd.push(rowG.map(charToOrdinal));
    hOrd.push(rowH.map(charToOrdinal));
  }

  if (colsG === 0) {
    return Object.freeze({
      isEquivalenceSatisfied: true,
      maxResidual: 0,
      cellResiduals: Object.freeze(rawGreek.map(() => Object.freeze([]))),
      formula: AFFINE_HILL_FORMULA,
      modulo23Satisfied: true,
      modulo24Satisfied: true,
    });
  }

  // 1. Post-multiplication by J_n via permutationExchange (M · J_n)
  const gExchange = permutationExchange({
    matrix: gOrd,
    axis: "horizontal",
  });

  // 2. Modulo 23 Linear Equation via modularMatrixMultiply: G_ord · (-J_n) mod 23
  // In Z_23, -1 ≡ 22 (mod 23), so (-J_n)_{r, c} = 22 if r + c === colsG - 1 else 0
  const negExchangeMod23: number[][] = Array.from({ length: colsG }, (_, r) =>
    Array.from({ length: colsG }, (_, c) => (r + c === colsG - 1 ? 22 : 0))
  );

  const gLinearMod23 = modularMatrixMultiply({
    a: gOrd,
    b: negExchangeMod23,
    modulus: 23,
  });

  // 3. Compute cell residuals under Z_24 affine transformation:
  //    predicted = (-G_ord · J_n + 23 · 1) mod 24
  const cellResiduals: (readonly number[])[] = [];
  let maxResidual = 0;
  let modulo23Satisfied = true;

  for (let r = 0; r < rowsG; r++) {
    const rowResiduals: number[] = [];
    const gExchangeRow = gExchange[r];
    const hOrdRow = hOrd[r];
    const gLinearRow = gLinearMod23[r];

    for (let c = 0; c < colsG; c++) {
      const valG = gExchangeRow ? (gExchangeRow[c] ?? 0) : 0;
      const valH = hOrdRow ? (hOrdRow[c] ?? 0) : 0;

      // Affine transformation over Z_24: Atbash(-valG + 23)
      const predictedMod24 = mod(-valG + 23, 24);
      const actualMod24 = mod(valH, 24);
      const residual = Math.abs(predictedMod24 - actualMod24);
      rowResiduals.push(residual);

      if (residual > maxResidual) {
        maxResidual = residual;
      }

      // Linear check over F_23: G_ord · (-J_n) ≡ H_ord (mod 23)
      const valGLinearMod23 = gLinearRow ? (gLinearRow[c] ?? 0) : 0;
      const actualMod23 = mod(valH, 23);
      if (valGLinearMod23 !== actualMod23) {
        modulo23Satisfied = false;
      }
    }
    cellResiduals.push(Object.freeze(rowResiduals));
  }

  const modulo24Satisfied = maxResidual === 0;
  const isEquivalenceSatisfied = modulo24Satisfied && modulo23Satisfied;

  return Object.freeze({
    isEquivalenceSatisfied,
    maxResidual,
    cellResiduals: Object.freeze(cellResiduals),
    formula: AFFINE_HILL_FORMULA,
    modulo23Satisfied,
    modulo24Satisfied,
  });
}
