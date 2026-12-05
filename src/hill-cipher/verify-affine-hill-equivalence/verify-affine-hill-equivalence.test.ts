/**
 * Universal Linguistic Matrix Model (ULMM) - Affine Hill Cipher Equivalence Tests
 *
 * Exhaustive algebraic and cryptographic test suite verifying:
 * - Method 1: Affine Hill Cipher Decomposition (Atbash + Reflection)
 *   Proof: H_ord ≡ (-G_ord · J_4 + 23 · 1_{4x4}) (mod 24) across all 16 cells.
 * - Zero residual verification: maxResidual === 0.
 * - F_23 linear collapse: G_ord · (-J_4) ≡ H_ord (mod 23).
 * - Dual call signatures: verifyAffineHillEquivalence() and verifyAffineHillEquivalence({ greekMatrix?, hebrewMatrix? }).
 * - Determinism, immutability, and algebraic invariants.
 */

import { describe, expect, it } from "bun:test";
import { verifyAffineHillEquivalence } from "./verify-affine-hill-equivalence.ts";
import {
  AFFINE_HILL_FORMULA,
  CANONICAL_GREEK_MATRIX,
  CANONICAL_GREEK_ORDINAL_MATRIX,
  CANONICAL_HEBREW_MATRIX,
  CANONICAL_HEBREW_ORDINAL_MATRIX,
  type VerifyAffineHillEquivalenceParams,
  type VerifyAffineHillEquivalenceResult,
} from "./verify-affine-hill-equivalence.types.ts";

describe("verifyAffineHillEquivalence component (Hill Cipher Method 1)", () => {
  // ============================================================================
  // 1. CANONICAL PROOF: AFFINE HILL EQUIVALENCE OVER Z_24
  // ============================================================================
  describe("Canonical Proof: H_ord ≡ (-G_ord · J_4 + 23 · 1_{4x4}) (mod 24)", () => {
    it("proves exact affine equivalence across all 16 cells with zero residuals", () => {
      const result = verifyAffineHillEquivalence();

      expect(result.isEquivalenceSatisfied).toBe(true);
      expect(result.maxResidual).toBe(0);
      expect(result.modulo24Satisfied).toBe(true);
      expect(result.formula).toBe(AFFINE_HILL_FORMULA);
    });

    it("proves all 16 individual cell residuals are identically zero", () => {
      const result = verifyAffineHillEquivalence();

      expect(result.cellResiduals.length).toBe(4);
      for (let r = 0; r < 4; r++) {
        const row = result.cellResiduals[r]!;
        expect(row.length).toBe(4);
        for (let c = 0; c < 4; c++) {
          expect(row[c]).toBe(0);
        }
      }
    });

    it("verifies Row 0 cell-by-cell affine transformation: [Μ, Ε, Τ, Α] -> [ף, ז, ת, נ]", () => {
      // G_ord Row 0: [11, 4, 18, 0]
      // G_ord · J_4 Row 0 (reversed): [0, 18, 4, 11]
      // (-G · J_4 + 23) mod 24:
      //   c=0: -0 + 23 = 23 -> H_ord(0,0) = ף (800 <-> Ω = 23)
      //   c=1: -18 + 23 = 5 -> H_ord(0,1) = ז (7 <-> Ζ = 5)
      //   c=2: -4 + 23 = 19 -> H_ord(0,2) = ת (400 <-> Υ = 19) [Keystone]
      //   c=3: -11 + 23 = 12 -> H_ord(0,3) = נ (50 <-> Ν = 12)
      const result = verifyAffineHillEquivalence();
      expect(result.cellResiduals[0]).toEqual([0, 0, 0, 0]);
    });

    it("verifies Row 1 cell-by-cell affine transformation: [Τ, Ω, Ν, Α] -> [ף, מ, א, ז]", () => {
      // G_ord Row 1: [18, 23, 12, 0]
      // G_ord · J_4 Row 1 (reversed): [0, 12, 23, 18]
      // (-G · J_4 + 23) mod 24:
      //   c=0: -0 + 23 = 23 -> H_ord(1,0) = ף (800 <-> Ω = 23)
      //   c=1: -12 + 23 = 11 -> H_ord(1,1) = מ (40 <-> Μ = 11)
      //   c=2: -23 + 23 = 0 -> H_ord(1,2) = א (1 <-> Α = 0)
      //   c=3: -18 + 23 = 5 -> H_ord(1,3) = ז (7 <-> Ζ = 5)
      const result = verifyAffineHillEquivalence();
      expect(result.cellResiduals[1]).toEqual([0, 0, 0, 0]);
    });

    it("verifies Row 2 cell-by-cell affine transformation: [Γ, Ι, Ω, Ν] -> [מ, א, פ, ם]", () => {
      // G_ord Row 2: [2, 8, 23, 12]
      // G_ord · J_4 Row 2 (reversed): [12, 23, 8, 2]
      // (-G · J_4 + 23) mod 24:
      //   c=0: -12 + 23 = 11 -> H_ord(2,0) = מ (40 <-> Μ = 11)
      //   c=1: -23 + 23 = 0 -> H_ord(2,1) = א (1 <-> Α = 0)
      //   c=2: -8 + 23 = 15 -> H_ord(2,2) = פ (80 <-> Π = 15)
      //   c=3: -2 + 23 = 21 -> H_ord(2,3) = ם (600 <-> Χ = 21)
      const result = verifyAffineHillEquivalence();
      expect(result.cellResiduals[2]).toEqual([0, 0, 0, 0]);
    });

    it("verifies Row 3 cell-by-cell affine transformation: [Α, Μ, Η, Ν] -> [מ, ר, נ, ף]", () => {
      // G_ord Row 3: [0, 11, 6, 12]
      // G_ord · J_4 Row 3 (reversed): [12, 6, 11, 0]
      // (-G · J_4 + 23) mod 24:
      //   c=0: -12 + 23 = 11 -> H_ord(3,0) = מ (40 <-> Μ = 11)
      //   c=1: -6 + 23 = 17 -> H_ord(3,1) = ר (200 <-> Σ = 17)
      //   c=2: -11 + 23 = 12 -> H_ord(3,2) = נ (50 <-> Ν = 12)
      //   c=3: -0 + 23 = 23 -> H_ord(3,3) = ף (800 <-> Ω = 23)
      const result = verifyAffineHillEquivalence();
      expect(result.cellResiduals[3]).toEqual([0, 0, 0, 0]);
    });
  });

  // ============================================================================
  // 2. MODULO 23 LINEAR EQUATION PROOF: G_ord · (-J_4) ≡ H_ord (mod 23)
  // ============================================================================
  describe("Modulo 23 Linear Equation Proof: G_ord · (-J_4) ≡ H_ord (mod 23)", () => {
    it("proves modulo 23 linear collapse where bias 23 · 1_{4x4} vanishes", () => {
      const result = verifyAffineHillEquivalence();
      expect(result.modulo23Satisfied).toBe(true);
    });

    it("proves exact cell-by-cell equality over prime field F_23", () => {
      // Expected H mod 23:
      // [ [ 0, 5, 19, 12 ],
      //   [ 0, 11, 0, 5 ],
      //   [ 11, 0, 15, 21 ],
      //   [ 11, 17, 12, 0 ] ]
      const expectedHMod23 = [
        [0, 5, 19, 12],
        [0, 11, 0, 5],
        [11, 0, 15, 21],
        [11, 17, 12, 0],
      ];

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const hVal = CANONICAL_HEBREW_ORDINAL_MATRIX[r]![c]!;
          expect(hVal % 23).toBe(expectedHMod23[r]![c]!);
        }
      }
    });
  });

  // ============================================================================
  // 3. DUAL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Signatures & Polymorphism", () => {
    it("supports no-argument signature: verifyAffineHillEquivalence()", () => {
      const res = verifyAffineHillEquivalence();
      expect(res.isEquivalenceSatisfied).toBe(true);
      expect(res.maxResidual).toBe(0);
    });

    it("supports empty parameter object: verifyAffineHillEquivalence({})", () => {
      const res = verifyAffineHillEquivalence({});
      expect(res.isEquivalenceSatisfied).toBe(true);
      expect(res.maxResidual).toBe(0);
    });

    it("supports full parameter object: verifyAffineHillEquivalence({ greekMatrix, hebrewMatrix })", () => {
      const params: VerifyAffineHillEquivalenceParams = {
        greekMatrix: CANONICAL_GREEK_MATRIX,
        hebrewMatrix: CANONICAL_HEBREW_MATRIX,
      };
      const res = verifyAffineHillEquivalence(params);
      expect(res.isEquivalenceSatisfied).toBe(true);
      expect(res.maxResidual).toBe(0);
    });

    it("supports partial parameters with greekMatrix only", () => {
      const res = verifyAffineHillEquivalence({
        greekMatrix: CANONICAL_GREEK_MATRIX,
      });
      expect(res.isEquivalenceSatisfied).toBe(true);
      expect(res.maxResidual).toBe(0);
    });

    it("supports partial parameters with hebrewMatrix only", () => {
      const res = verifyAffineHillEquivalence({
        hebrewMatrix: CANONICAL_HEBREW_MATRIX,
      });
      expect(res.isEquivalenceSatisfied).toBe(true);
      expect(res.maxResidual).toBe(0);
    });

    it("produces strictly identical results across all signature variations", () => {
      const noArgs = verifyAffineHillEquivalence();
      const emptyObj = verifyAffineHillEquivalence({});
      const full = verifyAffineHillEquivalence({
        greekMatrix: CANONICAL_GREEK_MATRIX,
        hebrewMatrix: CANONICAL_HEBREW_MATRIX,
      });

      expect(noArgs).toEqual(emptyObj);
      expect(noArgs).toEqual(full);
    });
  });

  // ============================================================================
  // 4. DETERMINISM, IMMUTABILITY & PURITY
  // ============================================================================
  describe("Determinism, Immutability & Purity", () => {
    it("guarantees deterministic identical output on repeated calls", () => {
      const first = verifyAffineHillEquivalence();
      const second = verifyAffineHillEquivalence();

      expect(first.isEquivalenceSatisfied).toBe(second.isEquivalenceSatisfied);
      expect(first.maxResidual).toBe(second.maxResidual);
      expect(first.modulo23Satisfied).toBe(second.modulo23Satisfied);
      expect(first.modulo24Satisfied).toBe(second.modulo24Satisfied);
      expect(first.cellResiduals).toEqual(second.cellResiduals);
    });

    it("treats input matrices as strictly read-only and immutable", () => {
      const greekCopy = CANONICAL_GREEK_MATRIX.map(row => [...row]);
      const hebrewCopy = CANONICAL_HEBREW_MATRIX.map(row => [...row]);

      verifyAffineHillEquivalence({
        greekMatrix: greekCopy,
        hebrewMatrix: hebrewCopy,
      });

      expect(greekCopy).toEqual(CANONICAL_GREEK_MATRIX as string[][]);
      expect(hebrewCopy).toEqual(CANONICAL_HEBREW_MATRIX as string[][]);
    });

    it("returns frozen, immutable cellResiduals structure", () => {
      const result = verifyAffineHillEquivalence();

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.cellResiduals)).toBe(true);
      for (const row of result.cellResiduals) {
        expect(Object.isFrozen(row)).toBe(true);
      }
    });
  });

  // ============================================================================
  // 5. INVARIANT ALGEBRAIC DETERMINANTS
  // ============================================================================
  describe("Invariant Algebraic Determinants", () => {
    function compute4x4Det(m: readonly (readonly number[])[]): number {
      const [r0, r1, r2, r3] = m;
      let d = 0;
      for (let c = 0; c < 4; c++) {
        const sub = [r1!, r2!, r3!].map(row =>
          row.filter((_, idx) => idx !== c)
        );
        const subDet =
          sub[0]![0]! *
            (sub[1]![1]! * sub[2]![2]! - sub[1]![2]! * sub[2]![1]!) -
          sub[0]![1]! *
            (sub[1]![0]! * sub[2]![2]! - sub[1]![2]! * sub[2]![0]!) +
          sub[0]![2]! *
            (sub[1]![0]! * sub[2]![1]! - sub[1]![1]! * sub[2]![0]!);
        d += (c % 2 === 0 ? 1 : -1) * r0![c]! * subDet;
      }
      return d;
    }

    it("verifies det(G_ord) = 21,228 ≡ 12 (mod 24)", () => {
      const detG = compute4x4Det(CANONICAL_GREEK_ORDINAL_MATRIX);
      expect(detG).toBe(21228);
      expect(((detG % 24) + 24) % 24).toBe(12);
    });

    it("verifies det(H_ord) = -92,484 ≡ 12 (mod 24)", () => {
      const detH = compute4x4Det(CANONICAL_HEBREW_ORDINAL_MATRIX);
      expect(detH).toBe(-92484);
      expect(((detH % 24) + 24) % 24).toBe(12);
    });

    it("verifies unimodular key property over F_23: det(G_ord) ≡ -1 (mod 23) and det(H_ord) ≡ -1 (mod 23)", () => {
      const detG = compute4x4Det(CANONICAL_GREEK_ORDINAL_MATRIX);
      const detH = compute4x4Det(CANONICAL_HEBREW_ORDINAL_MATRIX);

      expect(((detG % 23) + 23) % 23).toBe(22); // 22 ≡ -1 (mod 23)
      expect(((detH % 23) + 23) % 23).toBe(22); // 22 ≡ -1 (mod 23)
    });
  });

  // ============================================================================
  // 6. PERTURBATION & NON-EQUIVALENCE SENSITIVITY
  // ============================================================================
  describe("Perturbation & Non-Equivalence Sensitivity", () => {
    it("detects single-cell perturbation in Greek matrix and reports positive residual", () => {
      // Perturb cell (0, 0): change "Μ" (11) to "Α" (0)
      const perturbedGreek = [
        ["Α", "Ε", "Τ", "Α"],
        ["Τ", "Ω", "Ν", "Α"],
        ["Γ", "Ι", "Ω", "Ν"],
        ["Α", "Μ", "Η", "Ν"],
      ];

      const result = verifyAffineHillEquivalence({
        greekMatrix: perturbedGreek,
      });

      expect(result.isEquivalenceSatisfied).toBe(false);
      expect(result.maxResidual).toBeGreaterThan(0);
      expect(result.modulo24Satisfied).toBe(false);
      // Row 0, column 3 corresponds to the horizontally reflected position of cell (0, 0)
      expect(result.cellResiduals[0]![3]).toBeGreaterThan(0);
    });

    it("detects single-cell perturbation in Hebrew matrix and isolates residual to that cell", () => {
      // Perturb Keystone Tav (0, 2): change "ת" (19) to "א" (0)
      const perturbedHebrew = [
        ["ף", "ז", "א", "נ"],
        ["ף", "מ", "א", "ז"],
        ["מ", "א", "פ", "ם"],
        ["מ", "ר", "נ", "ף"],
      ];

      const result = verifyAffineHillEquivalence({
        hebrewMatrix: perturbedHebrew,
      });

      expect(result.isEquivalenceSatisfied).toBe(false);
      expect(result.maxResidual).toBe(19); // 19 - 0 = 19
      expect(result.cellResiduals[0]![2]).toBe(19);
      expect(result.modulo24Satisfied).toBe(false);
    });
  });

  // ============================================================================
  // 8. INPUT VALIDATION & ERROR HANDLING
  // ============================================================================
  describe("Input Validation & Error Handling", () => {
    it("handles empty matrices gracefully", () => {
      const result = verifyAffineHillEquivalence({
        greekMatrix: [],
        hebrewMatrix: [],
      });

      expect(result.isEquivalenceSatisfied).toBe(true);
      expect(result.maxResidual).toBe(0);
      expect(result.cellResiduals).toEqual([]);
      expect(result.modulo24Satisfied).toBe(true);
      expect(result.modulo23Satisfied).toBe(true);
    });

    it("throws an error when matrix row dimensions mismatch", () => {
      expect(() =>
        verifyAffineHillEquivalence({
          greekMatrix: [["Α", "Β"], ["Γ", "Δ"]],
          hebrewMatrix: [["א", "ב"]],
        })
      ).toThrow(/Matrix row dimension mismatch/i);
    });

    it("throws an error when matrix column dimensions mismatch", () => {
      expect(() =>
        verifyAffineHillEquivalence({
          greekMatrix: [["Α", "Β", "Γ"]],
          hebrewMatrix: [["א", "ב"]],
        })
      ).toThrow(/Matrix column dimension mismatch/i);
    });

    it("throws an error when greekMatrix is ragged", () => {
      expect(() =>
        verifyAffineHillEquivalence({
          greekMatrix: [["Α", "Β"], ["Γ"]],
          hebrewMatrix: [["א", "ב"], ["ג", "ד"]],
        })
      ).toThrow(/greekMatrix is ragged/i);
    });

    it("throws an error when hebrewMatrix is ragged", () => {
      expect(() =>
        verifyAffineHillEquivalence({
          greekMatrix: [["Α", "Β"], ["Γ", "Δ"]],
          hebrewMatrix: [["א", "ב"], ["ג"]],
        })
      ).toThrow(/hebrewMatrix is ragged/i);
    });

    it("throws an error when an unrecognized character is passed", () => {
      expect(() =>
        verifyAffineHillEquivalence({
          greekMatrix: [["!", "Β"], ["Γ", "Δ"]],
          hebrewMatrix: [["א", "ב"], ["ג", "ד"]],
        })
      ).toThrow(/Unrecognized character/i);
    });
  });
});
