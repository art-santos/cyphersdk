import { describe, it, expect } from "bun:test";
import {
  testHillInvertibility,
  CANONICAL_G_ORD,
  CANONICAL_H_ORD,
} from "./test-hill-invertibility.ts";
import type {
  TestHillInvertibilityParams,
  TestHillInvertibilityResult,
} from "./test-hill-invertibility.types.ts";

describe("testHillInvertibility component", () => {
  // =========================================================================
  // 1. Canonical Greek Ordinal Matrix G_ord across Modular Spectra
  // =========================================================================
  describe("Canonical Greek Plaintext Matrix G_ord Invertibility Spectrum", () => {
    /**
     * Canonical Greek Plaintext Matrix G in 24-letter ordinal space (0-indexed):
     * Text: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ" (Revelation 22:21 Line 2)
     * Row 0: [11,  4, 18,  0]  (Μ, Ε, Τ, Α)
     * Row 1: [18, 23, 12,  0]  (Τ, Ω, Ν, Α)
     * Row 2: [ 2,  8, 23, 12]  (Γ, Ι, Ω, Ν)
     * Row 3: [ 0, 11,  6, 12]  (Α, Μ, Η, Ν)
     */
    const G_ord = CANONICAL_G_ORD;

    it("verifies exact determinant det(G_ord) = 21228", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 23 });
      expect(result.determinant).toBe(21228);
    });

    it("mod 23 (F_23): det = 22 = -1 mod 23, gcd = 1 -> isInvertible: true (Unimodular key!)", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 23 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(22);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
      expect(result.modulus).toBe(23);
    });

    it("mod 24 (Greek 24-letter ring Z_24): det = 12, gcd = 12 -> isInvertible: false (Singular)", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 24 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(12);
      expect(result.gcd).toBe(12);
      expect(result.isInvertible).toBe(false);
      expect(result.modulus).toBe(24);
    });

    it("mod 25 (Prime power ring Z_25): det = 3, gcd = 1 -> isInvertible: true", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 25 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(3);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
      expect(result.modulus).toBe(25);
    });

    it("mod 26 (Latin/English ring Z_26): det = 12, gcd = 2 -> isInvertible: false (Singular)", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 26 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(12);
      expect(result.gcd).toBe(2);
      expect(result.isInvertible).toBe(false);
      expect(result.modulus).toBe(26);
    });

    it("mod 31 (Finite field F_31): det = 24, gcd = 1 -> isInvertible: true", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 31 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(24);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
      expect(result.modulus).toBe(31);
    });

    it("mod 37 (Finite field F_37): det = 27, gcd = 1 -> isInvertible: true", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 37 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(27);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
      expect(result.modulus).toBe(37);
    });

    it("mod 89 (Fibonacci prime F_89): det = 46, gcd = 1 -> isInvertible: true", () => {
      // 21228 = 238 * 89 + 46
      const result = testHillInvertibility({ matrix: G_ord, modulus: 89 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(46);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
      expect(result.modulus).toBe(89);
    });

    it("mod 2459 (Greek Grand Total prime F_2459): det = 1556, gcd = 1 -> isInvertible: true", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 2459 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(1556);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
      expect(result.modulus).toBe(2459);
    });

    it("mod 2801 (Colophon prime F_2801): det = 1621, gcd = 1 -> isInvertible: true", () => {
      const result = testHillInvertibility({ matrix: G_ord, modulus: 2801 });
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(1621);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
      expect(result.modulus).toBe(2801);
    });
  });

  // =========================================================================
  // 2. Dual Signatures Support
  // =========================================================================
  describe("Dual Signatures Support", () => {
    const G_ord = CANONICAL_G_ORD;

    it("supports positional signature: testHillInvertibility(matrix, modulus)", () => {
      const result: TestHillInvertibilityResult = testHillInvertibility(G_ord, 23);
      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(22);
      expect(result.gcd).toBe(1);
      expect(result.modulus).toBe(23);
    });

    it("supports parameter object signature: testHillInvertibility({ matrix, modulus })", () => {
      const params: TestHillInvertibilityParams = {
        matrix: G_ord,
        modulus: 23,
      };
      const result: TestHillInvertibilityResult = testHillInvertibility(params);
      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(21228);
      expect(result.determinantMod).toBe(22);
      expect(result.gcd).toBe(1);
      expect(result.modulus).toBe(23);
    });

    it("produces identical results across both call signatures", () => {
      const positional = testHillInvertibility(G_ord, 37);
      const objectParam = testHillInvertibility({ matrix: G_ord, modulus: 37 });
      expect(positional).toEqual(objectParam);
    });
  });

  // =========================================================================
  // 3. Canonical Hebrew Ordinal Matrix H_ord Invertibility
  // =========================================================================
  describe("Canonical Hebrew Ordinal Matrix H_ord Invertibility Spectrum", () => {
    /**
     * Canonical Hebrew Matrix H in 24-letter ordinal space (0-indexed):
     * H_ord = -G_ord · J_4 + 23
     * Row 0: [23,  5, 19, 12]
     * Row 1: [23, 11,  0,  5]
     * Row 2: [11,  0, 15, 21]
     * Row 3: [11, 17, 12, 23]
     */
    const H_ord = CANONICAL_H_ORD;

    it("verifies exact determinant det(H_ord) = -92484", () => {
      const result = testHillInvertibility({ matrix: H_ord, modulus: 23 });
      expect(result.determinant).toBe(-92484);
    });

    it("mod 23 (F_23): det = 22 = -1 mod 23, gcd = 1 -> isInvertible: true (Unimodular key!)", () => {
      const result = testHillInvertibility({ matrix: H_ord, modulus: 23 });
      expect(result.determinant).toBe(-92484);
      expect(result.determinantMod).toBe(22);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
    });

    it("mod 24 (Z_24): det = 12, gcd = 12 -> isInvertible: false (Singular)", () => {
      const result = testHillInvertibility({ matrix: H_ord, modulus: 24 });
      expect(result.determinant).toBe(-92484);
      expect(result.determinantMod).toBe(12);
      expect(result.gcd).toBe(12);
      expect(result.isInvertible).toBe(false);
    });

    it("mod 37 (F_37): det = 16, gcd = 1 -> isInvertible: true", () => {
      const result = testHillInvertibility({ matrix: H_ord, modulus: 37 });
      expect(result.determinant).toBe(-92484);
      expect(result.determinantMod).toBe(16);
      expect(result.gcd).toBe(1);
      expect(result.isInvertible).toBe(true);
    });
  });

  // =========================================================================
  // 4. Square Matrices of Various Dimensions (1x1, 2x2, 3x3, 4x4)
  // =========================================================================
  describe("Square Matrices of Various Dimensions", () => {
    it("evaluates 1x1 invertible matrix [[5]] mod 23", () => {
      const res = testHillInvertibility([[5]], 23);
      expect(res.isInvertible).toBe(true);
      expect(res.determinant).toBe(5);
      expect(res.determinantMod).toBe(5);
      expect(res.gcd).toBe(1);
    });

    it("evaluates 1x1 singular matrix [[0]] mod 23", () => {
      const res = testHillInvertibility([[0]], 23);
      expect(res.isInvertible).toBe(false);
      expect(res.determinant).toBe(0);
      expect(res.determinantMod).toBe(0);
      expect(res.gcd).toBe(23);
    });

    it("evaluates 1x1 non-coprime matrix [[2]] mod 4", () => {
      const res = testHillInvertibility([[2]], 4);
      expect(res.isInvertible).toBe(false);
      expect(res.determinant).toBe(2);
      expect(res.determinantMod).toBe(2);
      expect(res.gcd).toBe(2);
    });

    it("evaluates 2x2 invertible matrix with negative determinant", () => {
      const M = [
        [1, 2],
        [3, 4],
      ];
      // det = 1*4 - 2*3 = -2 = 21 mod 23
      const res = testHillInvertibility(M, 23);
      expect(res.isInvertible).toBe(true);
      expect(res.determinant).toBe(-2);
      expect(res.determinantMod).toBe(21);
      expect(res.gcd).toBe(1);
    });

    it("evaluates 2x2 singular matrix (linearly dependent rows)", () => {
      const M = [
        [1, 2],
        [2, 4],
      ];
      const res = testHillInvertibility(M, 23);
      expect(res.isInvertible).toBe(false);
      expect(res.determinant).toBe(0);
      expect(res.determinantMod).toBe(0);
      expect(res.gcd).toBe(23);
    });

    it("evaluates 2x2 matrix with non-coprime determinant: gcd(2, 26) = 2", () => {
      const M = [
        [2, 1],
        [4, 3],
      ];
      // det = 6 - 4 = 2. gcd(2, 26) = 2
      const res = testHillInvertibility(M, 26);
      expect(res.isInvertible).toBe(false);
      expect(res.determinant).toBe(2);
      expect(res.determinantMod).toBe(2);
      expect(res.gcd).toBe(2);
    });

    it("evaluates 3x3 unimodular matrix (det = 1)", () => {
      const M = [
        [1, 2, 3],
        [0, 1, 4],
        [5, 6, 0],
      ];
      const res = testHillInvertibility(M, 23);
      expect(res.isInvertible).toBe(true);
      expect(res.determinant).toBe(1);
      expect(res.determinantMod).toBe(1);
      expect(res.gcd).toBe(1);
    });

    it("evaluates 4x4 identity matrix I_4 (always invertible, det = 1)", () => {
      const I4 = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];
      const res = testHillInvertibility(I4, 23);
      expect(res.isInvertible).toBe(true);
      expect(res.determinant).toBe(1);
      expect(res.determinantMod).toBe(1);
      expect(res.gcd).toBe(1);
    });

    it("evaluates 4x4 exchange matrix J_4 (always invertible, det = 1)", () => {
      const J4 = [
        [0, 0, 0, 1],
        [0, 0, 1, 0],
        [0, 1, 0, 0],
        [1, 0, 0, 0],
      ];
      const res = testHillInvertibility(J4, 23);
      expect(res.isInvertible).toBe(true);
      expect(res.determinant).toBe(1);
      expect(res.determinantMod).toBe(1);
      expect(res.gcd).toBe(1);
    });
  });

  // =========================================================================
  // 5. Input Validation & Error Guards
  // =========================================================================
  describe("Input Validation & Error Guards", () => {
    const validMatrix = [
      [1, 2],
      [3, 4],
    ];

    it("throws descriptive error when modulus is 1", () => {
      expect(() => testHillInvertibility(validMatrix, 1)).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is 0", () => {
      expect(() => testHillInvertibility(validMatrix, 0)).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is negative", () => {
      expect(() => testHillInvertibility(validMatrix, -23)).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is float", () => {
      expect(() => testHillInvertibility(validMatrix, 23.5)).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is NaN", () => {
      expect(() => testHillInvertibility(validMatrix, NaN)).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is Infinity", () => {
      expect(() => testHillInvertibility(validMatrix, Infinity)).toThrow(/modulus/i);
    });

    it("throws descriptive error when positional modulus argument is missing", () => {
      expect(() =>
        (testHillInvertibility as (m: unknown) => unknown)(validMatrix)
      ).toThrow(/missing.*modulus/i);
    });

    it("throws descriptive error when matrix is empty []", () => {
      expect(() => testHillInvertibility([], 23)).toThrow(/empty/i);
    });

    it("throws descriptive error when matrix has empty rows [[]]", () => {
      expect(() => testHillInvertibility([[]], 23)).toThrow(/empty/i);
    });

    it("throws descriptive error when matrix is ragged", () => {
      const ragged = [
        [1, 2, 3],
        [4, 5],
        [6, 7, 8],
      ];
      expect(() => testHillInvertibility(ragged, 23)).toThrow(/ragged|irregular/i);
    });

    it("throws descriptive error when matrix is rectangular 2x3", () => {
      const rect = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      expect(() => testHillInvertibility(rect, 23)).toThrow(/square/i);
    });

    it("throws descriptive error when matrix contains non-finite element (NaN)", () => {
      const invalid = [
        [1, NaN],
        [3, 4],
      ];
      expect(() => testHillInvertibility(invalid, 23)).toThrow(/finite/i);
    });

    it("throws descriptive error when matrix contains non-integer element (float)", () => {
      const invalid = [
        [1.5, 2],
        [3, 4],
      ];
      expect(() => testHillInvertibility(invalid, 23)).toThrow(/integer/i);
    });
  });

  // =========================================================================
  // 6. Immutability, Purity & Memory Isolation Guarantees
  // =========================================================================
  describe("Immutability, Purity & Memory Isolation Guarantees", () => {
    it("does not mutate input matrix", () => {
      const matrix = [
        [1, 2],
        [3, 4],
      ];
      const snapshot = matrix.map((row) => [...row]);
      testHillInvertibility({ matrix, modulus: 23 });
      expect(matrix).toEqual(snapshot);
    });

    it("operates safely on frozen matrix input", () => {
      const frozenMatrix = Object.freeze([
        Object.freeze([1, 2]),
        Object.freeze([3, 4]),
      ]);
      const res = testHillInvertibility(frozenMatrix, 23);
      expect(res.isInvertible).toBe(true);
    });

    it("guarantees pure determinism across multiple identical calls", () => {
      const res1 = testHillInvertibility(CANONICAL_G_ORD, 23);
      const res2 = testHillInvertibility(CANONICAL_G_ORD, 23);
      expect(res1).toEqual(res2);
    });
  });
});
