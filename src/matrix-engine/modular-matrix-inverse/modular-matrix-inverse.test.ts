import { describe, it, expect } from "bun:test";
import { modularMatrixInverse } from "./modular-matrix-inverse.ts";
import type {
  ModularMatrixInverseParams,
  ModularMatrixInverseResult,
} from "./modular-matrix-inverse.types.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

/**
 * Pure helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

/**
 * Pure helper to construct an n x n anti-diagonal exchange matrix J_n.
 */
function createExchangeMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r + c === n - 1 ? 1 : 0))
  );
}

/**
 * Pure helper to multiply two matrices modulo m: (A · B) mod m.
 * Used for independent mathematical verification of modular inversion: (M · M^{-1}) mod m === I.
 */
function multiplyMod(
  a: Matrix2D<number>,
  b: Matrix2D<number>,
  modulus: number
): Matrix2D<number> {
  const rowsA = a.length;
  const colsA = a[0]?.length ?? 0;
  const colsB = b[0]?.length ?? 0;

  const result: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const row: number[] = [];
    const rowA = a[r]!;
    for (let c = 0; c < colsB; c++) {
      let dot = 0;
      for (let k = 0; k < colsA; k++) {
        dot += (rowA[k] ?? 0) * (b[k]![c] ?? 0);
      }
      row.push(((dot % modulus) + modulus) % modulus);
    }
    result.push(row);
  }
  return result;
}

describe("modularMatrixInverse component (M^{-1} mod m)", () => {
  /**
   * Canonical Hebrew Keystone Matrix H (Mispar Gadol values, Grand Total = 3916):
   * Row 0: [ 800,   7, 400,  50 ]  (ף, ז, ת, נ)
   * Row 1: [ 800,  40,   1,   7 ]  (ף, מ, א, ז)
   * Row 2: [  40,   1,  80, 600 ]  (מ, א, פ, ם)
   * Row 3: [  40, 200,  50, 800 ]  (מ, ר, נ, ף)
   */
  const H: Matrix2D<number> = CANONICAL_KEYSTONE_NUMERICAL_GRID;

  /**
   * Canonical Greek Plaintext Matrix G (Revelation 22:21 Line 2, Grand Total = 2459):
   * Row 0: [  40,   5, 300,   1 ]  (Μ, Ε, Τ, Α)
   * Row 1: [ 300, 800,  50,   1 ]  (Τ, Ω, Ν, Α)
   * Row 2: [   3,  10, 800,  50 ]  (Γ, Ι, Ω, Ν)
   * Row 3: [   1,  40,   8,  50 ]  (Α, Μ, Η, Ν)
   */
  const G: Matrix2D<number> = [
    [40, 5, 300, 1],
    [300, 800, 50, 1],
    [3, 10, 800, 50],
    [1, 40, 8, 50],
  ];

  // =========================================================================
  // 1. 1x1 Matrix Modular Inverses over F_23 and F_37
  // =========================================================================
  describe("1x1 Matrix Modular Inverses over F_23 and F_37", () => {
    it("inverts 1x1 matrix [[5]] over F_23 (5 * 14 = 70 = 3*23 + 1)", () => {
      const matrix: Matrix2D<number> = [[5]];
      const modulus = 23;

      const result: ModularMatrixInverseResult = modularMatrixInverse({
        matrix,
        modulus,
      });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(5);
      expect(result.determinantInverse).toBe(14);
      expect(result.adjugate).toEqual([[1]]);
      expect(result.inverse).toEqual([[14]]);

      // Verify fundamental identity: (M · M^{-1}) mod m === I_1
      const prod = multiplyMod(matrix, result.inverse, modulus);
      expect(prod).toEqual([[1]]);
    });

    it("inverts 1x1 matrix [[3]] over F_37 (3 * 25 = 75 = 2*37 + 1)", () => {
      const matrix: Matrix2D<number> = [[3]];
      const modulus = 37;

      const result = modularMatrixInverse({ matrix, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(3);
      expect(result.determinantInverse).toBe(25);
      expect(result.adjugate).toEqual([[1]]);
      expect(result.inverse).toEqual([[25]]);

      const prod = multiplyMod(matrix, result.inverse, modulus);
      expect(prod).toEqual([[1]]);
    });

    it("inverts 1x1 identity matrix [[1]] over F_23", () => {
      const matrix: Matrix2D<number> = [[1]];
      const modulus = 23;

      const result = modularMatrixInverse({ matrix, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.adjugate).toEqual([[1]]);
      expect(result.inverse).toEqual([[1]]);
    });

    it("inverts 1x1 self-inverse matrix [[22]] over F_23 (22 = -1 mod 23, (-1)^2 = 1)", () => {
      const matrix: Matrix2D<number> = [[22]];
      const modulus = 23;

      const result = modularMatrixInverse({ matrix, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(22);
      expect(result.determinantInverse).toBe(22);
      expect(result.adjugate).toEqual([[1]]);
      expect(result.inverse).toEqual([[22]]);

      const prod = multiplyMod(matrix, result.inverse, modulus);
      expect(prod).toEqual([[1]]);
    });

    it("throws descriptive error when 1x1 matrix is singular [[0]] mod 23", () => {
      const matrix: Matrix2D<number> = [[0]];
      expect(() => modularMatrixInverse({ matrix, modulus: 23 })).toThrow(
        /not invertible|singular|coprime|determinant/i
      );
    });

    it("throws descriptive error when 1x1 matrix has value multiple of modulus [[23]] mod 23", () => {
      const matrix: Matrix2D<number> = [[23]];
      expect(() => modularMatrixInverse({ matrix, modulus: 23 })).toThrow(
        /not invertible|singular|coprime|determinant/i
      );
    });

    it("throws descriptive error when 1x1 matrix is not coprime with composite modulus: [[2]] mod 4", () => {
      const matrix: Matrix2D<number> = [[2]];
      expect(() => modularMatrixInverse({ matrix, modulus: 4 })).toThrow(
        /not invertible|singular|coprime|determinant/i
      );
    });
  });

  // =========================================================================
  // 2. 2x2 Matrix Modular Inverses over F_23 and F_37
  // =========================================================================
  describe("2x2 Matrix Modular Inverses over F_23 and F_37", () => {
    it("inverts 2x2 matrix over F_23 with negative determinant", () => {
      const matrix: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const modulus = 23;
      // det = 1*4 - 2*3 = -2 = 21 mod 23
      // det^{-1} = 11 (21 * 11 = 231 = 10*23 + 1)
      // adj = [[4, -2], [-3, 1]] = [[4, 21], [20, 1]] mod 23
      // inv = 11 * adj = [[44, 231], [220, 11]] = [[21, 1], [13, 11]] mod 23

      const result = modularMatrixInverse({ matrix, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(21);
      expect(result.determinantInverse).toBe(11);
      expect(result.adjugate).toEqual([
        [4, 21],
        [20, 1],
      ]);
      expect(result.inverse).toEqual([
        [21, 1],
        [13, 11],
      ]);

      // Fundamental identity verification: M · M^{-1} = I_2 mod 23
      const prodForward = multiplyMod(matrix, result.inverse, modulus);
      const prodReverse = multiplyMod(result.inverse, matrix, modulus);
      const I2 = createIdentityMatrix(2);

      expect(prodForward).toEqual(I2);
      expect(prodReverse).toEqual(I2);
    });

    it("inverts 2x2 unimodular matrix over F_37 (det = 1)", () => {
      const matrix: Matrix2D<number> = [
        [2, 5],
        [1, 3],
      ];
      const modulus = 37;
      // det = 2*3 - 5*1 = 1 mod 37
      // det^{-1} = 1
      // adj = [[3, -5], [-1, 2]] = [[3, 32], [36, 2]] mod 37
      // inv = adj mod 37

      const result = modularMatrixInverse({ matrix, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.adjugate).toEqual([
        [3, 32],
        [36, 2],
      ]);
      expect(result.inverse).toEqual([
        [3, 32],
        [36, 2],
      ]);

      const prod = multiplyMod(matrix, result.inverse, modulus);
      expect(prod).toEqual(createIdentityMatrix(2));
    });

    it("inverts 2x2 permutation exchange matrix J_2 over F_23 (involutory: J_2^{-1} = J_2)", () => {
      const J2 = createExchangeMatrix(2);
      const modulus = 23;
      // J_2 = [[0, 1], [1, 0]]
      // det = 0 - 1 = -1 = 22 mod 23
      // det^{-1} = 22
      // adj = [[0, -1], [-1, 0]] = [[0, 22], [22, 0]] mod 23
      // inv = 22 * adj = [[0, 484], [484, 0]] = [[0, 1], [1, 0]] mod 23

      const result = modularMatrixInverse({ matrix: J2, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(22);
      expect(result.determinantInverse).toBe(22);
      expect(result.inverse).toEqual(J2);

      const prod = multiplyMod(J2, result.inverse, modulus);
      expect(prod).toEqual(createIdentityMatrix(2));
    });

    it("inverts 2x2 identity matrix I_2 over F_23", () => {
      const I2 = createIdentityMatrix(2);
      const modulus = 23;

      const result = modularMatrixInverse({ matrix: I2, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.adjugate).toEqual(I2);
      expect(result.inverse).toEqual(I2);
    });
  });

  // =========================================================================
  // 3. 3x3 Matrix Modular Inverses over F_23 and F_37
  // =========================================================================
  describe("3x3 Matrix Modular Inverses over F_23 and F_37", () => {
    // Unimodular 3x3 matrix: det = 1
    const M3: Matrix2D<number> = [
      [1, 2, 3],
      [0, 1, 4],
      [5, 6, 0],
    ];

    it("inverts 3x3 unimodular matrix over F_23", () => {
      const modulus = 23;
      const result = modularMatrixInverse({ matrix: M3, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.inverse).toEqual([
        [22, 18, 5],
        [20, 8, 19],
        [18, 4, 1],
      ]);

      const I3 = createIdentityMatrix(3);
      const prodForward = multiplyMod(M3, result.inverse, modulus);
      const prodReverse = multiplyMod(result.inverse, M3, modulus);

      expect(prodForward).toEqual(I3);
      expect(prodReverse).toEqual(I3);
    });

    it("inverts 3x3 unimodular matrix over F_37", () => {
      const modulus = 37;
      const result = modularMatrixInverse({ matrix: M3, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.inverse).toEqual([
        [13, 18, 5],
        [20, 22, 33],
        [32, 4, 1],
      ]);

      const I3 = createIdentityMatrix(3);
      const prodForward = multiplyMod(M3, result.inverse, modulus);
      const prodReverse = multiplyMod(result.inverse, M3, modulus);

      expect(prodForward).toEqual(I3);
      expect(prodReverse).toEqual(I3);
    });

    it("inverts 3x3 permutation exchange matrix J_3 over F_23 (involutory: J_3^{-1} = J_3)", () => {
      const J3 = createExchangeMatrix(3);
      const modulus = 23;

      const result = modularMatrixInverse({ matrix: J3, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.inverse).toEqual(J3);

      const prod = multiplyMod(J3, result.inverse, modulus);
      expect(prod).toEqual(createIdentityMatrix(3));
    });

    it("inverts 3x3 identity matrix I_3 over F_37", () => {
      const I3 = createIdentityMatrix(3);
      const modulus = 37;

      const result = modularMatrixInverse({ matrix: I3, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.inverse).toEqual(I3);
    });
  });

  // =========================================================================
  // 4. 4x4 Invertible Matrices (J_4, I_4, Triangular, Keystone, Plaintext)
  // =========================================================================
  describe("4x4 Invertible Matrices over F_23 and F_37", () => {
    it("inverts 4x4 anti-diagonal exchange matrix J_4 over F_23: (J_4 · J_4^{-1}) mod 23 === I_4", () => {
      const J4 = createExchangeMatrix(4);
      const modulus = 23;

      const result = modularMatrixInverse({ matrix: J4, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.adjugate).toEqual(J4);
      expect(result.inverse).toEqual(J4);

      const I4 = createIdentityMatrix(4);
      const prod = multiplyMod(J4, result.inverse, modulus);
      expect(prod).toEqual(I4);
    });

    it("inverts 4x4 anti-diagonal exchange matrix J_4 over F_37: (J_4 · J_4^{-1}) mod 37 === I_4", () => {
      const J4 = createExchangeMatrix(4);
      const modulus = 37;

      const result = modularMatrixInverse({ matrix: J4, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.inverse).toEqual(J4);

      const I4 = createIdentityMatrix(4);
      const prod = multiplyMod(J4, result.inverse, modulus);
      expect(prod).toEqual(I4);
    });

    it("inverts 4x4 identity matrix I_4 over F_23", () => {
      const I4 = createIdentityMatrix(4);
      const modulus = 23;

      const result = modularMatrixInverse({ matrix: I4, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.adjugate).toEqual(I4);
      expect(result.inverse).toEqual(I4);
    });

    it("inverts 4x4 unit lower triangular matrix over F_23 (unimodular: det = 1)", () => {
      const L: Matrix2D<number> = [
        [1, 0, 0, 0],
        [2, 1, 0, 0],
        [3, 4, 1, 0],
        [5, 6, 7, 1],
      ];
      const modulus = 23;
      // Exact integer inverse L^{-1}:
      // [[1, 0, 0, 0], [-2, 1, 0, 0], [5, -4, 1, 0], [-28, 22, -7, 1]]
      // mod 23:
      // [[1, 0, 0, 0], [21, 1, 0, 0], [5, 19, 1, 0], [18, 22, 16, 1]]
      const expectedInverse: Matrix2D<number> = [
        [1, 0, 0, 0],
        [21, 1, 0, 0],
        [5, 19, 1, 0],
        [18, 22, 16, 1],
      ];

      const result = modularMatrixInverse({ matrix: L, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.inverse).toEqual(expectedInverse);

      const I4 = createIdentityMatrix(4);
      const prod = multiplyMod(L, result.inverse, modulus);
      expect(prod).toEqual(I4);
    });

    it("inverts 4x4 unit lower triangular matrix over F_37 (unimodular: det = 1)", () => {
      const L: Matrix2D<number> = [
        [1, 0, 0, 0],
        [2, 1, 0, 0],
        [3, 4, 1, 0],
        [5, 6, 7, 1],
      ];
      const modulus = 37;
      // mod 37:
      // [[1, 0, 0, 0], [35, 1, 0, 0], [5, 33, 1, 0], [9, 22, 30, 1]]
      const expectedInverse: Matrix2D<number> = [
        [1, 0, 0, 0],
        [35, 1, 0, 0],
        [5, 33, 1, 0],
        [9, 22, 30, 1],
      ];

      const result = modularMatrixInverse({ matrix: L, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.inverse).toEqual(expectedInverse);

      const I4 = createIdentityMatrix(4);
      const prod = multiplyMod(L, result.inverse, modulus);
      expect(prod).toEqual(I4);
    });

    it("inverts Canonical Hebrew Keystone Matrix H over F_37 (Unimodular Invariant: det = 1 mod 37)", () => {
      const modulus = 37;
      const expectedInverse: Matrix2D<number> = [
        [30, 36, 28, 9],
        [4, 1, 6, 5],
        [0, 2, 21, 13],
        [16, 8, 24, 14],
      ];

      const result = modularMatrixInverse({ matrix: H, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(1);
      expect(result.determinantInverse).toBe(1);
      expect(result.inverse).toEqual(expectedInverse);

      const I4 = createIdentityMatrix(4);
      const prodForward = multiplyMod(H, result.inverse, modulus);
      const prodReverse = multiplyMod(result.inverse, H, modulus);

      expect(prodForward).toEqual(I4);
      expect(prodReverse).toEqual(I4);
    });

    it("inverts Canonical Hebrew Keystone Matrix H over F_23 (det = 16 mod 23)", () => {
      const modulus = 23;
      // det = 16 mod 23. det^{-1} = 13 (16 * 13 = 208 = 9*23 + 1)
      const expectedInverse: Matrix2D<number> = [
        [1, 21, 3, 13],
        [12, 8, 5, 9],
        [21, 2, 9, 14],
        [8, 2, 15, 15],
      ];

      const result = modularMatrixInverse({ matrix: H, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(16);
      expect(result.determinantInverse).toBe(13);
      expect(result.inverse).toEqual(expectedInverse);

      const I4 = createIdentityMatrix(4);
      const prodForward = multiplyMod(H, result.inverse, modulus);
      const prodReverse = multiplyMod(result.inverse, H, modulus);

      expect(prodForward).toEqual(I4);
      expect(prodReverse).toEqual(I4);
    });

    it("inverts Greek Plaintext Matrix G over F_37 (det = 5 mod 37)", () => {
      const modulus = 37;
      // det = 5 mod 37. det^{-1} = 15 (5 * 15 = 75 = 2*37 + 1)
      const expectedInverse: Matrix2D<number> = [
        [4, 31, 5, 35],
        [15, 15, 7, 22],
        [27, 16, 6, 22],
        [28, 27, 0, 30],
      ];

      const result = modularMatrixInverse({ matrix: G, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(5);
      expect(result.determinantInverse).toBe(15);
      expect(result.inverse).toEqual(expectedInverse);

      const I4 = createIdentityMatrix(4);
      const prodForward = multiplyMod(G, result.inverse, modulus);
      const prodReverse = multiplyMod(result.inverse, G, modulus);

      expect(prodForward).toEqual(I4);
      expect(prodReverse).toEqual(I4);
    });

    it("inverts Greek Plaintext Matrix G over F_23 (det = 13 mod 23)", () => {
      const modulus = 23;
      // det = 13 mod 23. det^{-1} = 16 (13 * 16 = 208 = 9*23 + 1)
      const expectedInverse: Matrix2D<number> = [
        [13, 14, 10, 12],
        [6, 15, 16, 19],
        [20, 10, 7, 20],
        [6, 22, 19, 3],
      ];

      const result = modularMatrixInverse({ matrix: G, modulus });

      expect(result.isInvertible).toBe(true);
      expect(result.determinant).toBe(13);
      expect(result.determinantInverse).toBe(16);
      expect(result.inverse).toEqual(expectedInverse);

      const I4 = createIdentityMatrix(4);
      const prodForward = multiplyMod(G, result.inverse, modulus);
      const prodReverse = multiplyMod(result.inverse, G, modulus);

      expect(prodForward).toEqual(I4);
      expect(prodReverse).toEqual(I4);
    });
  });

  // =========================================================================
  // 5. Involutory Inversion & Adjugate Invariant: (M^{-1})^{-1} === M mod m
  // =========================================================================
  describe("Involutory Inversion & Adjugate Invariant", () => {
    it("satisfies double inversion identity: (M^{-1})^{-1} === M mod m for 2x2 matrix", () => {
      const matrix: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const modulus = 23;

      const firstInv = modularMatrixInverse({ matrix, modulus });
      const secondInv = modularMatrixInverse({
        matrix: firstInv.inverse,
        modulus,
      });

      expect(secondInv.inverse).toEqual(matrix);
    });

    it("satisfies double inversion identity: (H^{-1})^{-1} === H mod 37 for Keystone grid", () => {
      const modulus = 37;
      const firstInv = modularMatrixInverse({ matrix: H, modulus });
      const secondInv = modularMatrixInverse({
        matrix: firstInv.inverse,
        modulus,
      });

      // H mod 37
      const I4 = createIdentityMatrix(4);
      const expectedHMod37 = multiplyMod(H, I4, modulus);

      expect(secondInv.inverse).toEqual(expectedHMod37);
    });

    it("satisfies Adjugate Matrix Identity: (M · adj(M)) mod m === (det(M) · I) mod m", () => {
      const matrix: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const modulus = 23;

      const result = modularMatrixInverse({ matrix, modulus });
      const mTimesAdj = multiplyMod(matrix, result.adjugate, modulus);

      const expectedScalarIdentity = [
        [result.determinant, 0],
        [0, result.determinant],
      ];

      expect(mTimesAdj).toEqual(expectedScalarIdentity);
    });
  });

  // =========================================================================
  // 6. Non-Invertible Matrix Guards (Singular or gcd(det, m) != 1)
  // =========================================================================
  describe("Non-Invertible Matrix Guards", () => {
    it("throws descriptive error when 2x2 matrix is singular (det = 0)", () => {
      // Row 1 is 2 * Row 0 -> det = 1*4 - 2*2 = 0
      const singular: Matrix2D<number> = [
        [1, 2],
        [2, 4],
      ];

      expect(() =>
        modularMatrixInverse({ matrix: singular, modulus: 23 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });

    it("throws descriptive error when 2x2 matrix contains all zeroes", () => {
      const zeroMatrix: Matrix2D<number> = [
        [0, 0],
        [0, 0],
      ];

      expect(() =>
        modularMatrixInverse({ matrix: zeroMatrix, modulus: 23 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });

    it("throws descriptive error when 3x3 matrix has linearly dependent rows", () => {
      const singular: Matrix2D<number> = [
        [1, 2, 3],
        [2, 4, 6],
        [7, 8, 9],
      ];

      expect(() =>
        modularMatrixInverse({ matrix: singular, modulus: 23 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });

    it("throws descriptive error when determinant is multiple of prime modulus (det = 0 mod 23)", () => {
      const matrix: Matrix2D<number> = [
        [23, 0],
        [0, 1],
      ];

      expect(() =>
        modularMatrixInverse({ matrix, modulus: 23 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });

    it("throws descriptive error when determinant is not coprime to composite modulus (gcd(det, m) != 1)", () => {
      // Modulus 26 (Hill cipher 26-character alphabet)
      // det = 2*3 - 1*4 = 2. gcd(2, 26) = 2 != 1.
      const nonCoprime: Matrix2D<number> = [
        [2, 1],
        [4, 3],
      ];

      expect(() =>
        modularMatrixInverse({ matrix: nonCoprime, modulus: 26 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });

    it("throws descriptive error when determinant shares factor with composite modulus m = 10", () => {
      // det = 2*3 - 1*1 = 5. gcd(5, 10) = 5 != 1.
      const nonCoprime: Matrix2D<number> = [
        [2, 1],
        [1, 3],
      ];

      expect(() =>
        modularMatrixInverse({ matrix: nonCoprime, modulus: 10 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });

    it("throws descriptive error for Temple Outer Wall Projector (det = 0)", () => {
      // Outer 12 cells 1, Inner 4 cells 0 -> rows 1 & 2 are [1, 0, 0, 1] (collinear) -> det = 0
      const PI_WALL: Matrix2D<number> = [
        [1, 1, 1, 1],
        [1, 0, 0, 1],
        [1, 0, 0, 1],
        [1, 1, 1, 1],
      ];

      expect(() =>
        modularMatrixInverse({ matrix: PI_WALL, modulus: 23 })
      ).toThrow(/not invertible|singular|coprime|determinant/i);
    });
  });

  // =========================================================================
  // 7. Non-Square Matrix Error Guards
  // =========================================================================
  describe("Non-Square Matrix Error Guards", () => {
    it("throws descriptive error when matrix is rectangular 2x3", () => {
      const rect: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => modularMatrixInverse({ matrix: rect, modulus: 23 })).toThrow(
        /square|dimension/i
      );
    });

    it("throws descriptive error when matrix is rectangular 3x2", () => {
      const rect: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => modularMatrixInverse({ matrix: rect, modulus: 23 })).toThrow(
        /square|dimension/i
      );
    });

    it("throws descriptive error when matrix is 1x4 row vector", () => {
      const rowVec: Matrix2D<number> = [[1, 2, 3, 4]];

      expect(() =>
        modularMatrixInverse({ matrix: rowVec, modulus: 23 })
      ).toThrow(/square|dimension/i);
    });

    it("throws descriptive error when matrix is 4x1 column vector", () => {
      const colVec: Matrix2D<number> = [[1], [2], [3], [4]];

      expect(() =>
        modularMatrixInverse({ matrix: colVec, modulus: 23 })
      ).toThrow(/square|dimension/i);
    });
  });

  // =========================================================================
  // 8. Invalid Modulus Guards (<= 1 or non-integer)
  // =========================================================================
  describe("Invalid Modulus Guards", () => {
    const validMatrix: Matrix2D<number> = [
      [1, 2],
      [3, 4],
    ];

    it("throws descriptive error when modulus is 1", () => {
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: 1 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is 0", () => {
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: 0 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is negative", () => {
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: -23 })
      ).toThrow(/modulus/i);
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: -1 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is non-integer (float)", () => {
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: 23.5 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is NaN", () => {
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: NaN })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is Infinity", () => {
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: Infinity })
      ).toThrow(/modulus/i);
      expect(() =>
        modularMatrixInverse({ matrix: validMatrix, modulus: -Infinity })
      ).toThrow(/modulus/i);
    });
  });

  // =========================================================================
  // 9. Empty & Ragged Matrix Protections
  // =========================================================================
  describe("Empty & Ragged Matrix Protections", () => {
    it("throws descriptive error when matrix is empty []", () => {
      const empty: Matrix2D<number> = [];
      expect(() => modularMatrixInverse({ matrix: empty, modulus: 23 })).toThrow(
        /empty|square|dimension/i
      );
    });

    it("throws descriptive error when matrix has 0 columns [[]]", () => {
      const emptyCols: Matrix2D<number> = [[]];
      expect(() =>
        modularMatrixInverse({ matrix: emptyCols, modulus: 23 })
      ).toThrow(/empty|square|dimension/i);
    });

    it("throws descriptive error when matrix is ragged (rows of varying lengths)", () => {
      const ragged: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
        [6, 7, 8],
      ];
      expect(() =>
        modularMatrixInverse({ matrix: ragged, modulus: 23 })
      ).toThrow(/ragged|irregular|dimension/i);
    });

    it("throws descriptive error when matrix contains an empty row among populated rows", () => {
      const ragged: Matrix2D<number> = [
        [1, 2],
        [],
      ];
      expect(() =>
        modularMatrixInverse({ matrix: ragged, modulus: 23 })
      ).toThrow(/ragged|irregular|dimension/i);
    });
  });

  // =========================================================================
  // 10. Immutability, Purity & Memory Isolation Guarantees
  // =========================================================================
  describe("Immutability, Purity & Memory Isolation Guarantees", () => {
    it("does not mutate input matrix", () => {
      const matrix: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const matrixCopy = matrix.map((row) => [...row]);

      modularMatrixInverse({ matrix, modulus: 23 });
      expect(matrix).toEqual(matrixCopy);
    });

    it("does not mutate canonical matrices H and G", () => {
      const hCopy = H.map((row) => [...row]);
      const gCopy = G.map((row) => [...row]);

      modularMatrixInverse({ matrix: H, modulus: 37 });
      modularMatrixInverse({ matrix: G, modulus: 23 });

      expect(H).toEqual(hCopy);
      expect(G).toEqual(gCopy);
    });

    it("operates safely on deeply frozen input matrix", () => {
      const frozenMatrix: Matrix2D<number> = Object.freeze([
        Object.freeze([2, 5]),
        Object.freeze([1, 3]),
      ]);

      const result = modularMatrixInverse({
        matrix: frozenMatrix,
        modulus: 37,
      });

      expect(result.isInvertible).toBe(true);
      expect(result.inverse).toEqual([
        [3, 32],
        [36, 2],
      ]);
    });

    it("returns completely fresh matrix references for inverse and adjugate", () => {
      const matrix: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];

      const result = modularMatrixInverse({ matrix, modulus: 23 });

      expect(result.inverse).not.toBe(matrix as unknown as number[][]);
      expect(result.adjugate).not.toBe(matrix as unknown as number[][]);
      expect(result.inverse).not.toBe(result.adjugate);
      expect(result.inverse[0]).not.toBe(matrix[0] as unknown as number[]);
      expect(result.inverse[1]).not.toBe(matrix[1] as unknown as number[]);
    });

    it("guarantees pure determinism: repeated calls with identical inputs produce identical outputs", () => {
      const result1 = modularMatrixInverse({ matrix: H, modulus: 37 });
      const result2 = modularMatrixInverse({ matrix: H, modulus: 37 });

      expect(result1).toEqual(result2);
    });
  });
});
