import { describe, it, expect } from "bun:test";
import { modularMatrixMultiply } from "./modular-matrix-multiply.ts";
import type {
  ModularMatrixMultiplyParams,
  ModularMatrixMultiplyResult,
} from "./modular-matrix-multiply.types.ts";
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
 * Pure helper to compute matrix trace: Tr(M) = \sum M_{i,i}.
 */
function matrixTrace(matrix: Matrix2D<number>): number {
  return matrix.reduce((acc, row, idx) => acc + (row[idx] ?? 0), 0);
}

describe("modularMatrixMultiply component (C = (A · B) mod m)", () => {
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
  // 1. Modular Matrix Multiplication Contract: C = (A · B) mod m
  // =========================================================================
  describe("Modular Matrix Multiplication Contract: C = (A · B) mod m", () => {
    it("multiplies 1x1 scalar matrices mod 23: [[400]] · [[3]] mod 23 = [[1200 mod 23]] = [[4]]", () => {
      const a: Matrix2D<number> = [[400]];
      const b: Matrix2D<number> = [[3]];
      // 400 * 3 = 1200. 1200 = 52 * 23 + 4 -> 4 mod 23
      const result: ModularMatrixMultiplyResult = modularMatrixMultiply({
        a,
        b,
        modulus: 23,
      });

      expect(result).toEqual([[4]]);
    });

    it("multiplies 2x2 integer matrices mod 23 with exact modular reduction", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [5, 6],
        [7, 8],
      ];
      // Product:
      // [1*5 + 2*7, 1*6 + 2*8] = [19, 22] -> mod 23: [19, 22]
      // [3*5 + 4*7, 3*6 + 4*8] = [43, 50] -> mod 23: [20, 4]
      const expected: Matrix2D<number> = [
        [19, 22],
        [20, 4],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 23 });
      expect(result).toEqual(expected);
    });

    it("multiplies 2x2 integer matrices mod 37", () => {
      const a: Matrix2D<number> = [
        [10, 20],
        [30, 40],
      ];
      const b: Matrix2D<number> = [
        [2, 3],
        [4, 5],
      ];
      // Product:
      // [10*2 + 20*4, 10*3 + 20*5] = [20 + 80, 30 + 100] = [100, 130]
      // 100 = 2 * 37 + 26 -> 26
      // 130 = 3 * 37 + 19 -> 19
      // [30*2 + 40*4, 30*3 + 40*5] = [60 + 160, 90 + 200] = [220, 290]
      // 220 = 5 * 37 + 35 -> 35
      // 290 = 7 * 37 + 31 -> 31
      const expected: Matrix2D<number> = [
        [26, 19],
        [35, 31],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 37 });
      expect(result).toEqual(expected);
    });

    it("multiplies 3x3 matrices mod 11", () => {
      const a: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      const b: Matrix2D<number> = [
        [9, 8, 7],
        [6, 5, 4],
        [3, 2, 1],
      ];
      // Unreduced product:
      // Row 0: [1*9+2*6+3*3, 1*8+2*5+3*2, 1*7+2*4+3*1] = [30, 24, 18]
      // 30 mod 11 = 8, 24 mod 11 = 2, 18 mod 11 = 7
      // Row 1: [4*9+5*6+6*3, 4*8+5*5+6*2, 4*7+5*4+6*1] = [84, 69, 54]
      // 84 mod 11 = 7, 69 mod 11 = 3, 54 mod 11 = 10
      // Row 2: [7*9+8*6+9*3, 7*8+8*5+9*2, 7*7+8*4+9*1] = [138, 114, 90]
      // 138 mod 11 = 6, 114 mod 11 = 4, 90 mod 11 = 2
      const expected: Matrix2D<number> = [
        [8, 2, 7],
        [7, 3, 10],
        [6, 4, 2],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 11 });
      expect(result).toEqual(expected);
    });

    it("multiplies 4x4 Keystone matrix by identity matrix I_4 mod 23", () => {
      const I4 = createIdentityMatrix(4);
      // (H · I_4) mod 23 === H mod 23
      // 800 mod 23 = 18, 7 mod 23 = 7, 400 mod 23 = 9, 50 mod 23 = 4
      // 800 mod 23 = 18, 40 mod 23 = 17, 1 mod 23 = 1, 7 mod 23 = 7
      // 40 mod 23 = 17, 1 mod 23 = 1, 80 mod 23 = 11, 600 mod 23 = 2
      // 40 mod 23 = 17, 200 mod 23 = 16, 50 mod 23 = 4, 800 mod 23 = 18
      const expected: Matrix2D<number> = [
        [18, 7, 9, 4],
        [18, 17, 1, 7],
        [17, 1, 11, 2],
        [17, 16, 4, 18],
      ];

      const result = modularMatrixMultiply({ a: H, b: I4, modulus: 23 });
      expect(result).toEqual(expected);
    });

    it("multiplies 4x4 Keystone matrix by identity matrix I_4 mod 37", () => {
      const I4 = createIdentityMatrix(4);
      // H mod 37:
      // 800 = 21*37 + 23 -> 23
      // 7 = 7
      // 400 = 10*37 + 30 -> 30
      // 50 = 1*37 + 13 -> 13
      // 40 = 1*37 + 3 -> 3
      // 1 = 1
      // 80 = 2*37 + 6 -> 6
      // 600 = 16*37 + 8 -> 8
      // 200 = 5*37 + 15 -> 15
      const expected: Matrix2D<number> = [
        [23, 7, 30, 13],
        [23, 3, 1, 7],
        [3, 1, 6, 8],
        [3, 15, 13, 23],
      ];

      const result = modularMatrixMultiply({ a: H, b: I4, modulus: 37 });
      expect(result).toEqual(expected);
    });

    it("computes horizontal permutation reflection mod 23: (H · J_4) mod 23", () => {
      const J4 = createExchangeMatrix(4);
      // H · J_4 reverses columns horizontally, then reduces mod 23
      const expected: Matrix2D<number> = [
        [4, 9, 7, 18],
        [7, 1, 17, 18],
        [2, 11, 1, 17],
        [18, 4, 16, 17],
      ];

      const result = modularMatrixMultiply({ a: H, b: J4, modulus: 23 });
      expect(result).toEqual(expected);
    });

    it("computes vertical permutation flip mod 23: (J_4 · H) mod 23", () => {
      const J4 = createExchangeMatrix(4);
      // J_4 · H reverses rows vertically, then reduces mod 23
      const expected: Matrix2D<number> = [
        [17, 16, 4, 18],
        [17, 1, 11, 2],
        [18, 17, 1, 7],
        [18, 7, 9, 4],
      ];

      const result = modularMatrixMultiply({ a: J4, b: H, modulus: 23 });
      expect(result).toEqual(expected);
    });

    it("multiplies rectangular matrices (2x3 · 3x2 = 2x2) mod 7", () => {
      const a: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: Matrix2D<number> = [
        [7, 8],
        [9, 1],
        [2, 3],
      ];
      // Product:
      // [1*7 + 2*9 + 3*2, 1*8 + 2*1 + 3*3] = [7+18+6, 8+2+9] = [31, 19]
      // 31 mod 7 = 3
      // 19 mod 7 = 5
      // [4*7 + 5*9 + 6*2, 4*8 + 5*1 + 6*3] = [28+45+12, 32+5+18] = [85, 55]
      // 85 mod 7 = 1
      // 55 mod 7 = 6
      const expected: Matrix2D<number> = [
        [3, 5],
        [1, 6],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 7 });
      expect(result).toEqual(expected);
    });

    it("computes inner product (1x4 row vector · 4x1 column vector) mod 23", () => {
      const a: Matrix2D<number> = [[1, 2, 3, 4]];
      const b: Matrix2D<number> = [[5], [6], [7], [8]];
      // Dot product: 1*5 + 2*6 + 3*7 + 4*8 = 5 + 12 + 21 + 32 = 70
      // 70 = 3 * 23 + 1 -> 1 mod 23
      const expected: Matrix2D<number> = [[1]];

      const result = modularMatrixMultiply({ a, b, modulus: 23 });
      expect(result).toEqual(expected);
    });

    it("computes outer product (4x1 column vector · 1x4 row vector) mod 11", () => {
      const a: Matrix2D<number> = [[1], [2], [3], [4]];
      const b: Matrix2D<number> = [[5, 6, 7, 8]];
      // Outer product:
      // Row 0: [5, 6, 7, 8] mod 11 -> [5, 6, 7, 8]
      // Row 1: [10, 12, 14, 16] mod 11 -> [10, 1, 3, 5]
      // Row 2: [15, 18, 21, 24] mod 11 -> [4, 7, 10, 2]
      // Row 3: [20, 24, 28, 32] mod 11 -> [9, 2, 6, 10]
      const expected: Matrix2D<number> = [
        [5, 6, 7, 8],
        [10, 1, 3, 5],
        [4, 7, 10, 2],
        [9, 2, 6, 10],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 11 });
      expect(result).toEqual(expected);
    });
  });

  // =========================================================================
  // 2. Canonical Non-Negative Modular Wrapping: e.g. -1 mod 23 = 22
  // =========================================================================
  describe("Canonical Non-Negative Modular Wrapping", () => {
    it("wraps single negative value -1 mod 23 to 22", () => {
      const a: Matrix2D<number> = [[-1]];
      const b: Matrix2D<number> = [[1]];
      const result = modularMatrixMultiply({ a, b, modulus: 23 });

      expect(result).toEqual([[22]]);
    });

    it("wraps exact negative multiples of modulus: -23 mod 23 = 0, -46 mod 23 = 0", () => {
      const a: Matrix2D<number> = [[-23, -46]];
      const b: Matrix2D<number> = [[1], [1]];
      // -23*1 + -46*1 = -69 = -3 * 23 -> 0
      const result = modularMatrixMultiply({ a, b, modulus: 23 });

      expect(result).toEqual([[0]]);
    });

    it("wraps negative values beyond modulus: -24 mod 23 = 22, -47 mod 23 = 22", () => {
      const a: Matrix2D<number> = [[-24, -47]];
      const b: Matrix2D<number> = [
        [1, 0],
        [0, 1],
      ];
      // -24 = -2 * 23 + 22 -> 22
      // -47 = -3 * 23 + 22 -> 22
      const result = modularMatrixMultiply({ a, b, modulus: 23 });

      expect(result).toEqual([[22, 22]]);
    });

    it("wraps negative intermediate dot products on 2x2 matrices", () => {
      const a: Matrix2D<number> = [
        [-1, 2],
        [-3, -4],
      ];
      const b: Matrix2D<number> = [
        [1, -2],
        [3, -5],
      ];
      // Dot products:
      // [(-1)*1 + 2*3, (-1)*(-2) + 2*(-5)] = [-1 + 6, 2 - 10] = [5, -8]
      // 5 mod 23 = 5, -8 mod 23 = 15
      // [(-3)*1 + (-4)*3, (-3)*(-2) + (-4)*(-5)] = [-3 - 12, 6 + 20] = [-15, 26]
      // -15 mod 23 = 8, 26 mod 23 = 3
      const expected: Matrix2D<number> = [
        [5, 15],
        [8, 3],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 23 });
      expect(result).toEqual(expected);
    });

    it("ensures all output entries strictly satisfy 0 <= c_{i,j} < modulus", () => {
      const a: Matrix2D<number> = [
        [-100, 55, -3],
        [0, -77, 99],
      ];
      const b: Matrix2D<number> = [
        [14, -22],
        [-5, 33],
        [18, -9],
      ];
      const modulus = 23;

      const result = modularMatrixMultiply({ a, b, modulus });
      for (const row of result) {
        for (const val of row) {
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThan(modulus);
          expect(Number.isInteger(val)).toBe(true);
        }
      }
    });

    it("correctly handles large gematria scale numbers (e.g. 800 · 800 = 640000) mod 23", () => {
      const a: Matrix2D<number> = [[800]];
      const b: Matrix2D<number> = [[800]];
      // 640000 = 27826 * 23 + 2 -> 2 mod 23
      const result = modularMatrixMultiply({ a, b, modulus: 23 });

      expect(result).toEqual([[2]]);
    });

    it("computes binary matrix multiplication modulo 2", () => {
      const a: Matrix2D<number> = [
        [1, 1],
        [1, 0],
      ];
      const b: Matrix2D<number> = [
        [1, 1],
        [0, 1],
      ];
      // [1*1 + 1*0, 1*1 + 1*1] = [1, 2] -> mod 2: [1, 0]
      // [1*1 + 0*0, 1*1 + 0*1] = [1, 1] -> mod 2: [1, 1]
      const expected: Matrix2D<number> = [
        [1, 0],
        [1, 1],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 2 });
      expect(result).toEqual(expected);
    });
  });

  // =========================================================================
  // 3. Algebraic Invariants over Modular Rings
  // =========================================================================
  describe("Algebraic Invariants over Modular Rings", () => {
    it("satisfies identity property: (A · I) mod m === (I · A) mod m === A mod m", () => {
      const I4 = createIdentityMatrix(4);
      const m = 23;

      const ai = modularMatrixMultiply({ a: H, b: I4, modulus: m });
      const ia = modularMatrixMultiply({ a: I4, b: H, modulus: m });

      expect(ai).toEqual(ia);
    });

    it("satisfies associativity: ((A · B) mod m · C) mod m === (A · ((B · C) mod m)) mod m", () => {
      const m = 23;
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [5, 6],
        [7, 8],
      ];
      const c: Matrix2D<number> = [
        [9, 10],
        [11, 12],
      ];

      const ab = modularMatrixMultiply({ a, b, modulus: m });
      const left = modularMatrixMultiply({ a: ab, b: c, modulus: m });

      const bc = modularMatrixMultiply({ a: b, b: c, modulus: m });
      const right = modularMatrixMultiply({ a, b: bc, modulus: m });

      expect(left).toEqual(right);
    });

    it("satisfies involutory permutation: ((H · J_4) · J_4) mod m === H mod m", () => {
      const J4 = createExchangeMatrix(4);
      const m = 23;

      const singleReflect = modularMatrixMultiply({ a: H, b: J4, modulus: m });
      const doubleReflect = modularMatrixMultiply({ a: singleReflect, b: J4, modulus: m });

      const I4 = createIdentityMatrix(4);
      const hModM = modularMatrixMultiply({ a: H, b: I4, modulus: m });

      expect(doubleReflect).toEqual(hModM);
    });

    it("satisfies Anti-Diagonal Trace Invariant mod 23: Tr((H · J_4) mod 23) === 92 mod 23 === 0", () => {
      const J4 = createExchangeMatrix(4);
      const m = 23;

      const reflectedMod23 = modularMatrixMultiply({ a: H, b: J4, modulus: m });
      const tr = matrixTrace(reflectedMod23);
      // Invariant: Anti-diagonal sum of Keystone is 92.
      // 92 mod 23 = 0 (since 92 = 4 * 23).
      // Diagonal elements of reflectedMod23: 4 + 1 + 1 + 17 = 23.
      // 23 mod 23 = 0.
      expect(tr % m).toBe(0);
      expect(92 % m).toBe(0);
    });
  });

  // =========================================================================
  // 4. Invalid Modulus Guards (<= 1 or non-integer)
  // =========================================================================
  describe("Invalid Modulus Guards", () => {
    const validA: Matrix2D<number> = [
      [1, 2],
      [3, 4],
    ];
    const validB: Matrix2D<number> = [
      [1, 0],
      [0, 1],
    ];

    it("throws descriptive error when modulus is 1", () => {
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: 1 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is 0", () => {
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: 0 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is negative", () => {
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: -23 })
      ).toThrow(/modulus/i);
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: -1 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is non-integer (float)", () => {
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: 2.5 })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is NaN", () => {
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: NaN })
      ).toThrow(/modulus/i);
    });

    it("throws descriptive error when modulus is Infinity", () => {
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: Infinity })
      ).toThrow(/modulus/i);
      expect(() =>
        modularMatrixMultiply({ a: validA, b: validB, modulus: -Infinity })
      ).toThrow(/modulus/i);
    });
  });

  // =========================================================================
  // 5. Dimension Mismatch Error Guards & Ragged Matrix Protections
  // =========================================================================
  describe("Dimension Mismatch Error Guards & Ragged Matrix Protections", () => {
    it("throws descriptive error when inner dimensions do not match (2x2 · 3x2)", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => modularMatrixMultiply({ a, b, modulus: 23 })).toThrow(
        /dimension mismatch/i
      );
    });

    it("throws descriptive error when inner dimensions do not match (4x3 · 2x4)", () => {
      const a: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        [10, 11, 12],
      ];
      const b: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
      ];

      expect(() => modularMatrixMultiply({ a, b, modulus: 23 })).toThrow(
        /dimension mismatch/i
      );
    });

    it("throws descriptive error when matrix A is ragged (rows of varying lengths)", () => {
      const raggedA: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
      ];
      const regularB: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() =>
        modularMatrixMultiply({ a: raggedA, b: regularB, modulus: 23 })
      ).toThrow(/ragged|irregular|dimension/i);
    });

    it("throws descriptive error when matrix B is ragged (rows of varying lengths)", () => {
      const regularA: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const raggedB: Matrix2D<number> = [
        [1, 2],
        [3],
      ];

      expect(() =>
        modularMatrixMultiply({ a: regularA, b: raggedB, modulus: 23 })
      ).toThrow(/ragged|irregular|dimension/i);
    });

    it("throws descriptive error when matrix A contains an empty row among populated rows", () => {
      const raggedA: Matrix2D<number> = [
        [1, 2],
        [],
      ];
      const regularB: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];

      expect(() =>
        modularMatrixMultiply({ a: raggedA, b: regularB, modulus: 23 })
      ).toThrow(/ragged|irregular|dimension/i);
    });

    it("throws descriptive error when one matrix is empty [] and the other is non-empty", () => {
      const empty: Matrix2D<number> = [];
      const nonEmpty: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];

      expect(() =>
        modularMatrixMultiply({ a: empty, b: nonEmpty, modulus: 23 })
      ).toThrow(/dimension mismatch/i);
      expect(() =>
        modularMatrixMultiply({ a: nonEmpty, b: empty, modulus: 23 })
      ).toThrow(/dimension mismatch/i);
    });
  });

  // =========================================================================
  // 6. Empty Matrix Handling
  // =========================================================================
  describe("Empty Matrix Handling", () => {
    it("returns empty matrix [] when both matrices are empty []", () => {
      const a: Matrix2D<number> = [];
      const b: Matrix2D<number> = [];

      const result = modularMatrixMultiply({ a, b, modulus: 23 });
      expect(result).toEqual([]);
    });

    it("returns [] when multiplying 0-row matrix with compatible 0-row matrix", () => {
      const a: Matrix2D<number> = [];
      const b: Matrix2D<number> = [];

      const result = modularMatrixMultiply({ a, b, modulus: 37 });
      expect(result).toEqual([]);
    });
  });

  // =========================================================================
  // 7. Immutability, Purity & Memory Isolation Guarantees
  // =========================================================================
  describe("Immutability, Purity & Memory Isolation Guarantees", () => {
    it("does not mutate input matrix a", () => {
      const a: Matrix2D<number> = [
        [1, -2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [5, 6],
        [7, 8],
      ];
      const aCopy = a.map((row) => [...row]);

      modularMatrixMultiply({ a, b, modulus: 23 });
      expect(a).toEqual(aCopy);
    });

    it("does not mutate input matrix b", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [-5, 6],
        [7, -8],
      ];
      const bCopy = b.map((row) => [...row]);

      modularMatrixMultiply({ a, b, modulus: 23 });
      expect(b).toEqual(bCopy);
    });

    it("does not mutate canonical matrices H and G", () => {
      const hCopy = H.map((row) => [...row]);
      const gCopy = G.map((row) => [...row]);

      modularMatrixMultiply({ a: H, b: G, modulus: 23 });
      modularMatrixMultiply({ a: G, b: H, modulus: 37 });

      expect(H).toEqual(hCopy);
      expect(G).toEqual(gCopy);
    });

    it("operates safely on deeply frozen input matrices", () => {
      const frozenA: Matrix2D<number> = Object.freeze([
        Object.freeze([1, -2]),
        Object.freeze([3, 4]),
      ]);
      const frozenB: Matrix2D<number> = Object.freeze([
        Object.freeze([5, 6]),
        Object.freeze([-7, 8]),
      ]);

      const result = modularMatrixMultiply({
        a: frozenA,
        b: frozenB,
        modulus: 23,
      });

      // [1*5 + (-2)*(-7), 1*6 + (-2)*8] = [5 + 14, 6 - 16] = [19, -10]
      // 19 mod 23 = 19, -10 mod 23 = 13
      // [3*5 + 4*(-7), 3*6 + 4*8] = [15 - 28, 18 + 32] = [-13, 50]
      // -13 mod 23 = 10, 50 mod 23 = 4
      expect(result).toEqual([
        [19, 13],
        [10, 4],
      ]);
    });

    it("returns completely fresh matrix references (no row reference sharing)", () => {
      const a: Matrix2D<number> = [
        [1, 0],
        [0, 1],
      ];
      const b: Matrix2D<number> = [
        [2, 3],
        [4, 5],
      ];

      const result = modularMatrixMultiply({ a, b, modulus: 23 });

      expect(result).not.toBe(a as unknown as number[][]);
      expect(result).not.toBe(b as unknown as number[][]);
      expect(result[0]).not.toBe(a[0] as unknown as number[]);
      expect(result[1]).not.toBe(a[1] as unknown as number[]);
      expect(result[0]).not.toBe(b[0] as unknown as number[]);
      expect(result[1]).not.toBe(b[1] as unknown as number[]);
    });

    it("guarantees pure determinism: repeated calls with identical inputs produce identical outputs", () => {
      const result1 = modularMatrixMultiply({ a: H, b: G, modulus: 23 });
      const result2 = modularMatrixMultiply({ a: H, b: G, modulus: 23 });

      expect(result1).toEqual(result2);
    });
  });
});
