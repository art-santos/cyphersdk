import { describe, it, expect } from "bun:test";
import { computeModularMatrixInverse } from "./compute-modular-matrix-inverse.ts";
import type {
  ComputeModularMatrixInverseParams,
  ComputeModularMatrixInverseResult,
} from "./compute-modular-matrix-inverse.types.ts";
import {
  CANONICAL_G_ORD,
  CANONICAL_H_ORD,
} from "../test-hill-invertibility/index.ts";
import { modularMatrixMultiply } from "../../matrix-engine/modular-matrix-multiply/index.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

/**
 * Pure helper to construct an n × n identity matrix I_n.
 */
function createIdentityMatrix(n: number): readonly (readonly number[])[] {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

describe("computeModularMatrixInverse component (M^{-1} mod m)", () => {
  const G_ord = CANONICAL_G_ORD;
  const H_ord = CANONICAL_H_ORD;
  const I_4 = createIdentityMatrix(4);

  // =========================================================================
  // 1. Inversion of Canonical Greek Ordinal Matrix G_ord
  // =========================================================================
  describe("Canonical Greek Plaintext Matrix G_ord Inversion", () => {
    it("inverts G_ord mod 23: (G * G_inv) mod 23 === I_4", () => {
      const modulus = 23;
      const result: ComputeModularMatrixInverseResult = computeModularMatrixInverse({
        matrix: G_ord,
        modulus,
      });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(22); // 21228 mod 23 = 22 = -1 mod 23
      expect(result.determinantInverse).toBe(22); // (-1)^{-1} = -1 = 22 mod 23

      // Verify fundamental identity: (G · G^{-1}) mod 23 === I_4
      const forwardProduct = modularMatrixMultiply({
        a: G_ord,
        b: result.inverse,
        modulus,
      });
      expect(forwardProduct).toEqual(I_4);

      // Verify reverse identity: (G^{-1} · G) mod 23 === I_4
      const reverseProduct = modularMatrixMultiply({
        a: result.inverse,
        b: G_ord,
        modulus,
      });
      expect(reverseProduct).toEqual(I_4);
    });

    it("inverts G_ord mod 37: (G * G_inv) mod 37 === I_4", () => {
      const modulus = 37;
      const result = computeModularMatrixInverse(G_ord, modulus);

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(27); // 21228 mod 37 = 27

      const prod = modularMatrixMultiply({
        a: G_ord,
        b: result.inverse,
        modulus,
      });
      expect(prod).toEqual(I_4);
    });

    it("throws descriptive error when G_ord is singular mod 24 (det = 12 mod 24, gcd = 12)", () => {
      expect(() =>
        computeModularMatrixInverse({ matrix: G_ord, modulus: 24 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });

    it("throws descriptive error when G_ord is singular mod 26 (det = 12 mod 26, gcd = 2)", () => {
      expect(() =>
        computeModularMatrixInverse({ matrix: G_ord, modulus: 26 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });
  });

  // =========================================================================
  // 2. Inversion of Canonical Hebrew Ordinal Matrix H_ord
  // =========================================================================
  describe("Canonical Hebrew Keystone Matrix H_ord Inversion", () => {
    it("inverts H_ord mod 37: (H * H_inv) mod 37 === I_4", () => {
      const modulus = 37;
      const result: ComputeModularMatrixInverseResult = computeModularMatrixInverse({
        matrix: H_ord,
        modulus,
      });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(16); // -92484 mod 37 = 16
      expect(result.determinantInverse).toBe(7); // 16 * 7 = 112 = 3 * 37 + 1

      // Verify fundamental identity: (H · H^{-1}) mod 37 === I_4
      const forwardProduct = modularMatrixMultiply({
        a: H_ord,
        b: result.inverse,
        modulus,
      });
      expect(forwardProduct).toEqual(I_4);

      // Verify reverse identity: (H^{-1} · H) mod 37 === I_4
      const reverseProduct = modularMatrixMultiply({
        a: result.inverse,
        b: H_ord,
        modulus,
      });
      expect(reverseProduct).toEqual(I_4);
    });

    it("inverts H_ord mod 23: (H * H_inv) mod 23 === I_4", () => {
      const modulus = 23;
      const result = computeModularMatrixInverse(H_ord, modulus);

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(22); // -92484 mod 23 = 22 = -1 mod 23
      expect(result.determinantInverse).toBe(22);

      const prod = modularMatrixMultiply({
        a: H_ord,
        b: result.inverse,
        modulus,
      });
      expect(prod).toEqual(I_4);
    });

    it("throws descriptive error when H_ord is singular mod 24 (det = 12 mod 24, gcd = 12)", () => {
      expect(() =>
        computeModularMatrixInverse({ matrix: H_ord, modulus: 24 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });
  });

  // =========================================================================
  // 3. Dual Signatures Support
  // =========================================================================
  describe("Dual Signatures Support", () => {
    it("supports positional signature: computeModularMatrixInverse(matrix, modulus)", () => {
      const result = computeModularMatrixInverse(G_ord, 23);
      expect(result.isInvertible).toBe(true);
      const prod = modularMatrixMultiply({
        a: G_ord,
        b: result.inverse,
        modulus: 23,
      });
      expect(prod).toEqual(I_4);
    });

    it("supports parameter object signature: computeModularMatrixInverse({ matrix, modulus })", () => {
      const params: ComputeModularMatrixInverseParams = {
        matrix: G_ord,
        modulus: 23,
      };
      const result = computeModularMatrixInverse(params);
      expect(result.isInvertible).toBe(true);
      const prod = modularMatrixMultiply({
        a: G_ord,
        b: result.inverse,
        modulus: 23,
      });
      expect(prod).toEqual(I_4);
    });

    it("produces identical results across both call signatures", () => {
      const positional = computeModularMatrixInverse(H_ord, 37);
      const objectParam = computeModularMatrixInverse({
        matrix: H_ord,
        modulus: 37,
      });
      expect(positional).toEqual(objectParam);
    });
  });

  // =========================================================================
  // 4. Canonical Keystone & Greek Isopsephy Matrices
  // =========================================================================
  describe("Canonical Keystone Mispar Gadol Matrix Inversion", () => {
    const H = CANONICAL_KEYSTONE_NUMERICAL_GRID;

    it("inverts Canonical Hebrew Keystone Matrix H mod 37 (Unimodular Invariant: det = 1 mod 37)", () => {
      const modulus = 37;
      const result = computeModularMatrixInverse(H, modulus);

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);

      const prod = modularMatrixMultiply({
        a: H,
        b: result.inverse,
        modulus,
      });
      expect(prod).toEqual(I_4);
    });

    it("inverts Canonical Hebrew Keystone Matrix H mod 23", () => {
      const modulus = 23;
      const result = computeModularMatrixInverse(H, modulus);

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(16);
      expect(result.determinantInverse).toBe(13);

      const prod = modularMatrixMultiply({
        a: H,
        b: result.inverse,
        modulus,
      });
      expect(prod).toEqual(I_4);
    });
  });

  // =========================================================================
  // 5. Algebraic Invariants: Involutory & Adjugate
  // =========================================================================
  describe("Algebraic Invariants", () => {
    it("satisfies double inversion involutory identity: ((M^{-1})^{-1}) mod m === M mod m", () => {
      const modulus = 23;
      const first = computeModularMatrixInverse(G_ord, modulus);
      const second = computeModularMatrixInverse(first.inverse, modulus);

      const expectedGMod23 = modularMatrixMultiply({
        a: G_ord,
        b: I_4,
        modulus,
      });
      expect(second.inverse).toEqual(expectedGMod23);
    });

    it("satisfies Adjugate Matrix Identity: (M · adj(M)) mod m === (det(M) · I) mod m", () => {
      const matrix = [
        [1, 2],
        [3, 4],
      ];
      const modulus = 23;
      const result = computeModularMatrixInverse(matrix, modulus);

      const mTimesAdj = modularMatrixMultiply({
        a: matrix,
        b: result.adjugate,
        modulus,
      });

      const expected = [
        [result.determinant, 0],
        [0, result.determinant],
      ];
      expect(mTimesAdj).toEqual(expected);
    });
  });

  // =========================================================================
  // 6. Input Validation & Error Guards
  // =========================================================================
  describe("Input Validation & Error Guards", () => {
    const validMatrix = [
      [1, 2],
      [3, 4],
    ];

    it("throws descriptive error for missing modulus argument", () => {
      expect(() =>
        (computeModularMatrixInverse as (m: unknown) => unknown)(validMatrix)
      ).toThrow(/missing.*modulus/i);
    });

    it("throws descriptive error for invalid modulus <= 1", () => {
      expect(() => computeModularMatrixInverse(validMatrix, 1)).toThrow(/modulus/i);
      expect(() => computeModularMatrixInverse(validMatrix, 0)).toThrow(/modulus/i);
      expect(() => computeModularMatrixInverse(validMatrix, -5)).toThrow(/modulus/i);
    });

    it("throws descriptive error for float modulus", () => {
      expect(() => computeModularMatrixInverse(validMatrix, 23.5)).toThrow(/modulus/i);
    });

    it("throws descriptive error for singular 2x2 matrix", () => {
      const singular = [
        [1, 2],
        [2, 4],
      ];
      expect(() => computeModularMatrixInverse(singular, 23)).toThrow(
        /not invertible|singular|coprime|determinant/i
      );
    });

    it("throws descriptive error for empty matrix", () => {
      expect(() => computeModularMatrixInverse([], 23)).toThrow(/empty/i);
    });

    it("throws descriptive error for non-square matrix", () => {
      const rect = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      expect(() => computeModularMatrixInverse(rect, 23)).toThrow(/square|dimension/i);
    });

    it("throws descriptive error for ragged matrix", () => {
      const ragged = [
        [1, 2, 3],
        [4, 5],
      ];
      expect(() => computeModularMatrixInverse(ragged, 23)).toThrow(/ragged|irregular/i);
    });
  });

  // =========================================================================
  // 7. Immutability & Memory Isolation Guarantees
  // =========================================================================
  describe("Immutability & Memory Isolation Guarantees", () => {
    it("does not mutate input matrix", () => {
      const copy = G_ord.map((r) => [...r]);
      computeModularMatrixInverse(G_ord, 23);
      expect(G_ord).toEqual(copy);
    });

    it("returns completely fresh array instances", () => {
      const result = computeModularMatrixInverse(G_ord, 23);
      expect(result.inverse).not.toBe(G_ord);
      expect(result.adjugate).not.toBe(G_ord);
      expect(result.inverse).not.toBe(result.adjugate);
    });

    it("guarantees pure determinism", () => {
      const res1 = computeModularMatrixInverse(G_ord, 23);
      const res2 = computeModularMatrixInverse(G_ord, 23);
      expect(res1).toEqual(res2);
    });
  });
});
