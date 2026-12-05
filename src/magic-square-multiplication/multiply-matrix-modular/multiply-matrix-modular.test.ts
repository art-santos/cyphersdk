import { describe, expect, it } from "bun:test";
import { multiplyMatrixModular } from "./multiply-matrix-modular.ts";
import type {
  Matrix2D,
  MultiplyMatrixModularParams,
  MultiplyMatrixModularResult,
} from "./multiply-matrix-modular.types.ts";
import { generateMagicSquareMatrix } from "../generate-magic-square-matrix/index.ts";

/**
 * Pure helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

/**
 * Pure helper to construct an r x c zero matrix 0_{r x c}.
 */
function createZeroMatrix(rows: number, cols: number): Matrix2D<number> {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0)
  );
}

/**
 * Standard 22-letter Semitic Hebrew Alphabet (0-indexed: Alef=0 ... Tav=21).
 */
const HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Pure test helper to map a 0..21 numerical index matrix to Hebrew characters.
 */
function mapIndexMatrixToHebrew(matrix: Matrix2D<number>): Matrix2D<string> {
  return matrix.map((row) =>
    row.map((idx) => {
      const char = HEBREW_ALPHABET_22[idx];
      if (char === undefined) {
        throw new Error(`Index ${idx} is outside the 22-letter Hebrew alphabet.`);
      }
      return char;
    })
  );
}

/**
 * Canonical Harmonic-33 Magic Square (Order 4, Solution A, M = 33).
 * S = [[ 0,  1, 13, 19],
 *      [11, 15,  3,  4],
 *      [16,  5, 10,  2],
 *      [ 6, 12,  7,  8]]
 */
const CANONICAL_HARMONIC_33_MATRIX: Matrix2D<number> = Object.freeze([
  Object.freeze([0, 1, 13, 19]),
  Object.freeze([11, 15, 3, 4]),
  Object.freeze([16, 5, 10, 2]),
  Object.freeze([6, 12, 7, 8]),
]);

/**
 * Canonical Revelation Line 2 Hebrew Index Matrix (Order 4, Mod 22 Alphabet Indices).
 * Derived from Keystone Grid [Pe-sofit (16), Zayin (6), Tav (21), Nun (13), ...]:
 * H = [[16,  6, 21, 13],
 *      [16, 12,  0,  6],
 *      [12,  0, 16, 12],
 *      [12, 19, 13, 16]]
 */
const REVELATION_LINE_2_HEBREW_INDEX_MATRIX: Matrix2D<number> = Object.freeze([
  Object.freeze([16, 6, 21, 13]),
  Object.freeze([16, 12, 0, 6]),
  Object.freeze([12, 0, 16, 12]),
  Object.freeze([12, 19, 13, 16]),
]);

/**
 * Expected Decrypted Index Matrix C = (S · H) mod 22:
 * C = [[ 4, 21, 15,  4],
 *      [16, 14,  1,  3],
 *      [18, 18, 16, 16],
 *      [ 6,  2, 12, 10]]
 */
const EXPECTED_DECRYPTED_INDEX_MATRIX: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 21, 15, 4]),
  Object.freeze([16, 14, 1, 3]),
  Object.freeze([18, 18, 16, 16]),
  Object.freeze([6, 2, 12, 10]),
]);

/**
 * Expected Decrypted Character Matrix decoded from C via the 22 Hebrew consonants:
 * Row 0: [ ה, ת, ע, ה ]
 * Row 1: [ פ, ס, ב, ד ]
 * Row 2: [ ק, ק, פ, פ ]
 * Row 3: [ ז, ג, מ, כ ]
 */
const EXPECTED_DECRYPTED_CHAR_MATRIX: Matrix2D<string> = Object.freeze([
  Object.freeze(["ה", "ת", "ע", "ה"]),
  Object.freeze(["פ", "ס", "ב", "ד"]),
  Object.freeze(["ק", "ק", "פ", "פ"]),
  Object.freeze(["ז", "ג", "מ", "כ"]),
]);

describe("multiplyMatrixModular (Phase 14: Task 14.2)", () => {
  // =========================================================================
  // 1. Pure Modular Matrix Multiplication: C = (A · B) mod m
  // =========================================================================
  describe("1. Pure Modular Matrix Multiplication: C = (A · B) mod m", () => {
    it("should correctly compute 1x1 scalar modular matrix multiplication", () => {
      // 400 * 3 = 1200 = 52 * 23 + 4 -> 4 mod 23
      const a: Matrix2D<number> = [[400]];
      const b: Matrix2D<number> = [[3]];
      const result: MultiplyMatrixModularResult = multiplyMatrixModular({
        a,
        b,
        modulus: 23,
      });

      expect(result.matrix).toEqual([[4]]);
      expect(result.modulus).toBe(23);
      expect(result.rows).toBe(1);
      expect(result.cols).toBe(1);
    });

    it("should multiply 2x2 integer matrices modulo 23 with exact residue reduction", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [5, 6],
        [7, 8],
      ];
      // Product:
      // Row 0: [1*5 + 2*7, 1*6 + 2*8] = [19, 22] -> mod 23: [19, 22]
      // Row 1: [3*5 + 4*7, 3*6 + 4*8] = [43, 50] -> mod 23: [20, 4]
      const result = multiplyMatrixModular({ a, b, modulus: 23 });

      expect(result.matrix).toEqual([
        [19, 22],
        [20, 4],
      ]);
      expect(result.modulus).toBe(23);
      expect(result.rows).toBe(2);
      expect(result.cols).toBe(2);
    });

    it("should multiply 2x2 integer matrices modulo 37 (Genesis prime invariant)", () => {
      const a: Matrix2D<number> = [
        [10, 20],
        [30, 40],
      ];
      const b: Matrix2D<number> = [
        [2, 3],
        [4, 5],
      ];
      // Product:
      // Row 0: [10*2 + 20*4, 10*3 + 20*5] = [100, 130]
      // 100 = 2 * 37 + 26 -> 26
      // 130 = 3 * 37 + 19 -> 19
      // Row 1: [30*2 + 40*4, 30*3 + 40*5] = [220, 290]
      // 220 = 5 * 37 + 35 -> 35
      // 290 = 7 * 37 + 31 -> 31
      const result = multiplyMatrixModular({ a, b, modulus: 37 });

      expect(result.matrix).toEqual([
        [26, 19],
        [35, 31],
      ]);
      expect(result.modulus).toBe(37);
      expect(result.rows).toBe(2);
      expect(result.cols).toBe(2);
    });

    it("should multiply 2x2 integer matrices modulo 22 (Hebrew consonant alphabet modulus)", () => {
      const a: Matrix2D<number> = [
        [7, 15],
        [3, 11],
      ];
      const b: Matrix2D<number> = [
        [4, 2],
        [5, 9],
      ];
      // Product:
      // Row 0: [7*4 + 15*5, 7*2 + 15*9] = [28 + 75, 14 + 135] = [103, 149]
      // 103 = 4 * 22 + 15 -> 15
      // 149 = 6 * 22 + 17 -> 17
      // Row 1: [3*4 + 11*5, 3*2 + 11*9] = [12 + 55, 6 + 99] = [67, 105]
      // 67 = 3 * 22 + 1 -> 1
      // 105 = 4 * 22 + 17 -> 17
      const result = multiplyMatrixModular({ a, b, modulus: 22 });

      expect(result.matrix).toEqual([
        [15, 17],
        [1, 17],
      ]);
      expect(result.modulus).toBe(22);
    });

    it("should multiply 3x3 integer matrices modulo 11", () => {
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
      // Unreduced dot products:
      // Row 0: [30, 24, 18] -> mod 11: [8, 2, 7]
      // Row 1: [84, 69, 54] -> mod 11: [7, 3, 10]
      // Row 2: [138, 114, 90] -> mod 11: [6, 4, 2]
      const result = multiplyMatrixModular({ a, b, modulus: 11 });

      expect(result.matrix).toEqual([
        [8, 2, 7],
        [7, 3, 10],
        [6, 4, 2],
      ]);
      expect(result.rows).toBe(3);
      expect(result.cols).toBe(3);
    });

    it("should multiply rectangular matrices (2x3 · 3x2 = 2x2) modulo 7", () => {
      const a: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: Matrix2D<number> = [
        [7, 8],
        [9, 1],
        [2, 3],
      ];
      // Row 0: [1*7 + 2*9 + 3*2, 1*8 + 2*1 + 3*3] = [31, 19] -> mod 7: [3, 5]
      // Row 1: [4*7 + 5*9 + 6*2, 4*8 + 5*1 + 6*3] = [85, 55] -> mod 7: [1, 6]
      const result = multiplyMatrixModular({ a, b, modulus: 7 });

      expect(result.matrix).toEqual([
        [3, 5],
        [1, 6],
      ]);
      expect(result.rows).toBe(2);
      expect(result.cols).toBe(2);
      expect(result.modulus).toBe(7);
    });

    it("should multiply rectangular matrices (3x2 · 2x3 = 3x3) modulo 7", () => {
      const a: Matrix2D<number> = [
        [7, 8],
        [9, 1],
        [2, 3],
      ];
      const b: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      // Row 0: [7*1+8*4, 7*2+8*5, 7*3+8*6] = [39, 54, 69] -> mod 7: [4, 5, 6]
      // Row 1: [9*1+1*4, 9*2+1*5, 9*3+1*6] = [13, 23, 33] -> mod 7: [6, 2, 5]
      // Row 2: [2*1+3*4, 2*2+3*5, 2*3+3*6] = [14, 19, 24] -> mod 7: [0, 5, 3]
      const result = multiplyMatrixModular({ a, b, modulus: 7 });

      expect(result.matrix).toEqual([
        [4, 5, 6],
        [6, 2, 5],
        [0, 5, 3],
      ]);
      expect(result.rows).toBe(3);
      expect(result.cols).toBe(3);
    });

    it("should compute vector inner product (1x4 row vector · 4x1 column vector) modulo 23", () => {
      const a: Matrix2D<number> = [[1, 2, 3, 4]];
      const b: Matrix2D<number> = [[5], [6], [7], [8]];
      // 1*5 + 2*6 + 3*7 + 4*8 = 5 + 12 + 21 + 32 = 70 = 3 * 23 + 1 -> 1 mod 23
      const result = multiplyMatrixModular({ a, b, modulus: 23 });

      expect(result.matrix).toEqual([[1]]);
      expect(result.rows).toBe(1);
      expect(result.cols).toBe(1);
    });

    it("should compute vector outer product (4x1 column vector · 1x4 row vector) modulo 11", () => {
      const a: Matrix2D<number> = [[1], [2], [3], [4]];
      const b: Matrix2D<number> = [[5, 6, 7, 8]];
      // Row 0: [5, 6, 7, 8] mod 11 -> [5, 6, 7, 8]
      // Row 1: [10, 12, 14, 16] mod 11 -> [10, 1, 3, 5]
      // Row 2: [15, 18, 21, 24] mod 11 -> [4, 7, 10, 2]
      // Row 3: [20, 24, 28, 32] mod 11 -> [9, 2, 6, 10]
      const result = multiplyMatrixModular({ a, b, modulus: 11 });

      expect(result.matrix).toEqual([
        [5, 6, 7, 8],
        [10, 1, 3, 5],
        [4, 7, 10, 2],
        [9, 2, 6, 10],
      ]);
      expect(result.rows).toBe(4);
      expect(result.cols).toBe(4);
    });

    it("should reduce all elements of zero matrix product strictly to 0", () => {
      const zero4x4 = createZeroMatrix(4, 4);
      const J = generateMagicSquareMatrix({ type: "jupiter-34" }).matrix;

      const resultLeft = multiplyMatrixModular({ a: zero4x4, b: J, modulus: 34 });
      const resultRight = multiplyMatrixModular({ a: J, b: zero4x4, modulus: 34 });

      expect(resultLeft.matrix).toEqual(zero4x4);
      expect(resultRight.matrix).toEqual(zero4x4);
    });
  });

  // =========================================================================
  // 2. Identity Key Invariant: (A · I) mod m ≡ (I · A) mod m ≡ A mod m
  // =========================================================================
  describe("2. Identity Key Invariant: (A · I) mod m ≡ (I · A) mod m ≡ A mod m", () => {
    it("should satisfy 4x4 identity key for Jupiter-34 matrix mod 23: (J · I_4) ≡ (I_4 · J) ≡ J mod 23", () => {
      const I4 = createIdentityMatrix(4);
      const J = generateMagicSquareMatrix({ type: "jupiter-34" }).matrix;
      const m = 23;

      const expectedJMod23 = J.map((row) => row.map((val) => val % m));

      const rightIdentity = multiplyMatrixModular({ a: J, b: I4, modulus: m });
      const leftIdentity = multiplyMatrixModular({ a: I4, b: J, modulus: m });

      expect(rightIdentity.matrix).toEqual(expectedJMod23);
      expect(leftIdentity.matrix).toEqual(expectedJMod23);
      expect(rightIdentity.matrix).toEqual(leftIdentity.matrix);
    });

    it("should satisfy 4x4 identity key for Harmonic-33 matrix mod 22: (S · I_4) ≡ S mod 22", () => {
      const I4 = createIdentityMatrix(4);
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const m = 22;

      // Because S entries are all in {0..19} < 22, S mod 22 is strictly equal to S!
      const rightIdentity = multiplyMatrixModular({ a: S, b: I4, modulus: m });
      const leftIdentity = multiplyMatrixModular({ a: I4, b: S, modulus: m });

      expect(rightIdentity.matrix).toEqual(S);
      expect(leftIdentity.matrix).toEqual(S);
      expect(rightIdentity.matrix).toEqual(leftIdentity.matrix);
    });

    it("should satisfy 4x4 identity key for Revelation Line 2 Hebrew index matrix mod 22: (H · I_4) ≡ H", () => {
      const I4 = createIdentityMatrix(4);
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;
      const m = 22;

      // H entries are all in {0..21} < 22, so H mod 22 === H
      const rightIdentity = multiplyMatrixModular({ a: H, b: I4, modulus: m });
      const leftIdentity = multiplyMatrixModular({ a: I4, b: H, modulus: m });

      expect(rightIdentity.matrix).toEqual(H);
      expect(leftIdentity.matrix).toEqual(H);
      expect(rightIdentity.matrix).toEqual(leftIdentity.matrix);
    });

    it("should satisfy 3x3 identity key for Saturn-15 matrix mod 13: (Saturn · I_3) ≡ Saturn mod 13", () => {
      const I3 = createIdentityMatrix(3);
      const saturn = generateMagicSquareMatrix({ type: "saturn-15" }).matrix;
      const m = 13;

      // Saturn-15 numbers are 1..9 < 13, so saturn mod 13 === saturn
      const rightIdentity = multiplyMatrixModular({ a: saturn, b: I3, modulus: m });
      const leftIdentity = multiplyMatrixModular({ a: I3, b: saturn, modulus: m });

      expect(rightIdentity.matrix).toEqual(saturn);
      expect(leftIdentity.matrix).toEqual(saturn);
      expect(rightIdentity.matrix).toEqual(leftIdentity.matrix);
    });

    it("should satisfy 3x3 identity key for arbitrary non-magic matrix with entries > modulus", () => {
      const I3 = createIdentityMatrix(3);
      const m = 11;
      const A: Matrix2D<number> = [
        [25, 48, 72],
        [19, 33, 50],
        [66, 81, 99],
      ];
      const expectedAMod11: Matrix2D<number> = [
        [3, 4, 6],
        [8, 0, 6],
        [0, 4, 0],
      ];

      const rightIdentity = multiplyMatrixModular({ a: A, b: I3, modulus: m });
      const leftIdentity = multiplyMatrixModular({ a: I3, b: A, modulus: m });

      expect(rightIdentity.matrix).toEqual(expectedAMod11);
      expect(leftIdentity.matrix).toEqual(expectedAMod11);
      expect(rightIdentity.matrix).toEqual(leftIdentity.matrix);
    });
  });

  // =========================================================================
  // 3. Associative Law: ((A · B) · C) mod m ≡ (A · (B · C)) mod m
  // =========================================================================
  describe("3. Associative Law: ((A · B) · C) mod m ≡ (A · (B · C)) mod m", () => {
    it("should satisfy the associative law for 4x4 matrices (S, H, J) modulo 22", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;
      const J = generateMagicSquareMatrix({ type: "jupiter-34" }).matrix;
      const m = 22;

      // Left-grouped product: ((S · H) · J) mod 22
      const sh = multiplyMatrixModular({ a: S, b: H, modulus: m });
      const leftGrouped = multiplyMatrixModular({
        a: sh.matrix,
        b: J,
        modulus: m,
      });

      // Right-grouped product: (S · (H · J)) mod 22
      const hj = multiplyMatrixModular({ a: H, b: J, modulus: m });
      const rightGrouped = multiplyMatrixModular({
        a: S,
        b: hj.matrix,
        modulus: m,
      });

      expect(leftGrouped.matrix).toEqual(rightGrouped.matrix);
      expect(leftGrouped.modulus).toBe(22);
      expect(rightGrouped.modulus).toBe(22);
    });

    it("should satisfy the associative law for 4x4 matrices (S, H, J) modulo 23", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;
      const J = generateMagicSquareMatrix({ type: "jupiter-34" }).matrix;
      const m = 23;

      const sh = multiplyMatrixModular({ a: S, b: H, modulus: m });
      const leftGrouped = multiplyMatrixModular({
        a: sh.matrix,
        b: J,
        modulus: m,
      });

      const hj = multiplyMatrixModular({ a: H, b: J, modulus: m });
      const rightGrouped = multiplyMatrixModular({
        a: S,
        b: hj.matrix,
        modulus: m,
      });

      expect(leftGrouped.matrix).toEqual(rightGrouped.matrix);
    });

    it("should satisfy the associative law for 3x3 matrices modulo 17", () => {
      const m = 17;
      const A = generateMagicSquareMatrix({ type: "saturn-15" }).matrix;
      const B: Matrix2D<number> = [
        [2, 5, 8],
        [3, 7, 1],
        [4, 6, 9],
      ];
      const C: Matrix2D<number> = [
        [10, 11, 12],
        [13, 14, 15],
        [16, 17, 18],
      ];

      const ab = multiplyMatrixModular({ a: A, b: B, modulus: m });
      const leftGrouped = multiplyMatrixModular({
        a: ab.matrix,
        b: C,
        modulus: m,
      });

      const bc = multiplyMatrixModular({ a: B, b: C, modulus: m });
      const rightGrouped = multiplyMatrixModular({
        a: A,
        b: bc.matrix,
        modulus: m,
      });

      expect(leftGrouped.matrix).toEqual(rightGrouped.matrix);
    });

    it("should satisfy the associative law for 2x2 integer matrices modulo 23", () => {
      const m = 23;
      const A: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const B: Matrix2D<number> = [
        [5, 6],
        [7, 8],
      ];
      const C: Matrix2D<number> = [
        [9, 10],
        [11, 12],
      ];

      const ab = multiplyMatrixModular({ a: A, b: B, modulus: m });
      const leftGrouped = multiplyMatrixModular({
        a: ab.matrix,
        b: C,
        modulus: m,
      });

      const bc = multiplyMatrixModular({ a: B, b: C, modulus: m });
      const rightGrouped = multiplyMatrixModular({
        a: A,
        b: bc.matrix,
        modulus: m,
      });

      expect(leftGrouped.matrix).toEqual(rightGrouped.matrix);
    });

    it("should satisfy the associative law across non-square compatible dimensions (2x3 · 3x4 · 4x2) modulo 19", () => {
      const m = 19;
      const A: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ]; // 2 x 3
      const B: Matrix2D<number> = [
        [7, 8, 9, 1],
        [2, 3, 4, 5],
        [6, 7, 8, 9],
      ]; // 3 x 4
      const C: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
        [7, 8],
      ]; // 4 x 2

      // (A · B) is 2 x 4; (A · B) · C is 2 x 2
      const ab = multiplyMatrixModular({ a: A, b: B, modulus: m });
      expect(ab.rows).toBe(2);
      expect(ab.cols).toBe(4);
      const leftGrouped = multiplyMatrixModular({
        a: ab.matrix,
        b: C,
        modulus: m,
      });

      // (B · C) is 3 x 2; A · (B · C) is 2 x 2
      const bc = multiplyMatrixModular({ a: B, b: C, modulus: m });
      expect(bc.rows).toBe(3);
      expect(bc.cols).toBe(2);
      const rightGrouped = multiplyMatrixModular({
        a: A,
        b: bc.matrix,
        modulus: m,
      });

      expect(leftGrouped.matrix).toEqual(rightGrouped.matrix);
      expect(leftGrouped.rows).toBe(2);
      expect(leftGrouped.cols).toBe(2);
    });
  });

  // =========================================================================
  // 4. Non-Commutativity & Directional Asymmetry: (A · B) mod m ≠ (B · A) mod m
  // =========================================================================
  describe("4. Non-Commutativity & Directional Asymmetry: (A · B) mod m ≠ (B · A) mod m", () => {
    it("should prove strict non-commutativity between Harmonic square S and Revelation matrix H mod 22", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;
      const m = 22;

      const leftDecrypted = multiplyMatrixModular({ a: S, b: H, modulus: m });
      const rightDecrypted = multiplyMatrixModular({ a: H, b: S, modulus: m });

      // Master Invariant: (S · H) mod 22 !== (H · S) mod 22
      expect(leftDecrypted.matrix).not.toEqual(rightDecrypted.matrix);

      // Verify specific cell contrasts:
      // (S · H)[0][0] = 4 vs (H · S)[0][0]:
      // Row 0 of H: [16, 6, 21, 13] · Col 0 of S: [0, 11, 16, 6]
      // 16*0 + 6*11 + 21*16 + 13*6 = 0 + 66 + 336 + 78 = 480 = 21 * 22 + 18 -> 18 mod 22
      expect(leftDecrypted.matrix[0]![0]!).toBe(4);
      expect(rightDecrypted.matrix[0]![0]!).toBe(18);
      expect(leftDecrypted.matrix[0]![0]!).not.toBe(rightDecrypted.matrix[0]![0]!);

      // (S · H)[0][1] = 21 vs (H · S)[0][1]:
      // Row 0 of H: [16, 6, 21, 13] · Col 1 of S: [1, 15, 5, 12]
      // 16*1 + 6*15 + 21*5 + 13*12 = 16 + 90 + 105 + 156 = 367 = 16 * 22 + 15 -> 15 mod 22
      expect(leftDecrypted.matrix[0]![1]!).toBe(21);
      expect(rightDecrypted.matrix[0]![1]!).toBe(15);
      expect(leftDecrypted.matrix[0]![1]!).not.toBe(rightDecrypted.matrix[0]![1]!);

      // Every single row of (S · H) and (H · S) must differ
      for (let r = 0; r < 4; r++) {
        expect(leftDecrypted.matrix[r]).not.toEqual(rightDecrypted.matrix[r]);
      }
    });

    it("should prove strict non-commutativity between Harmonic square S and Jupiter square J mod 23", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const J = generateMagicSquareMatrix({ type: "jupiter-34" }).matrix;
      const m = 23;

      const sj = multiplyMatrixModular({ a: S, b: J, modulus: m });
      const js = multiplyMatrixModular({ a: J, b: S, modulus: m });

      expect(sj.matrix).not.toEqual(js.matrix);
    });

    it("should prove strict non-commutativity between Keystone matrix H and Jupiter square J mod 23", () => {
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;
      const J = generateMagicSquareMatrix({ type: "jupiter-34" }).matrix;
      const m = 23;

      const hj = multiplyMatrixModular({ a: H, b: J, modulus: m });
      const jh = multiplyMatrixModular({ a: J, b: H, modulus: m });

      expect(hj.matrix).not.toEqual(jh.matrix);
    });

    it("should demonstrate non-commutativity on simple 2x2 integer matrices mod 13", () => {
      const m = 13;
      const A: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const B: Matrix2D<number> = [
        [0, 1],
        [1, 0],
      ];
      // A · B = [[2, 1], [4, 3]]
      // B · A = [[3, 4], [1, 2]]
      const ab = multiplyMatrixModular({ a: A, b: B, modulus: m });
      const ba = multiplyMatrixModular({ a: B, b: A, modulus: m });

      expect(ab.matrix).toEqual([
        [2, 1],
        [4, 3],
      ]);
      expect(ba.matrix).toEqual([
        [3, 4],
        [1, 2],
      ]);
      expect(ab.matrix).not.toEqual(ba.matrix);
    });
  });

  // =========================================================================
  // 5. Decrypted Matrix Test: S · H mod 22 (Task 14 Master Invariant #2)
  // =========================================================================
  describe("5. Decrypted Matrix Test: (S · H) mod 22", () => {
    it("should generate exact Harmonic-33 matrix S from generateMagicSquareMatrix", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });

      expect(result.matrix).toEqual(CANONICAL_HARMONIC_33_MATRIX);
      expect(result.magicConstant).toBe(33);
      expect(result.determinant).toBe(10857);
      expect(result.isUnimodularMod23).toBe(true);
    });

    it("should decrypt S · H mod 22 to produce the exact Master Invariant Index Matrix", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;

      const result: MultiplyMatrixModularResult = multiplyMatrixModular({
        a: S,
        b: H,
        modulus: 22,
      });

      // Assert exact index matrix:
      // [[ 4, 21, 15,  4],
      //  [16, 14,  1,  3],
      //  [18, 18, 16, 16],
      //  [ 6,  2, 12, 10]]
      expect(result.matrix).toEqual(EXPECTED_DECRYPTED_INDEX_MATRIX);
      expect(result.modulus).toBe(22);
      expect(result.rows).toBe(4);
      expect(result.cols).toBe(4);
    });

    it("should verify exact unreduced dot products for all 16 cells before modular reduction", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;

      // Compute unreduced integer dot products:
      const unreduced: number[][] = [];
      for (let r = 0; r < 4; r++) {
        const row: number[] = [];
        for (let c = 0; c < 4; c++) {
          let sum = 0;
          for (let k = 0; k < 4; k++) {
            sum += S[r]![k]! * H[k]![c]!;
          }
          row.push(sum);
        }
        unreduced.push(row);
      }

      // Assert exact mathematical sums:
      expect(unreduced).toEqual([
        [400, 373, 455, 466], // Row 0
        [500, 322, 331, 333], // Row 1
        [480, 194, 522, 390], // Row 2
        [468, 332, 342, 362], // Row 3
      ]);

      // Assert residues mod 22 match each cell of EXPECTED_DECRYPTED_INDEX_MATRIX:
      // Row 0:
      expect(400 % 22).toBe(4);  // 400 = 18 * 22 + 4
      expect(373 % 22).toBe(21); // 373 = 16 * 22 + 21
      expect(455 % 22).toBe(15); // 455 = 20 * 22 + 15
      expect(466 % 22).toBe(4);  // 466 = 21 * 22 + 4

      // Row 1:
      expect(500 % 22).toBe(16); // 500 = 22 * 22 + 16
      expect(322 % 22).toBe(14); // 322 = 14 * 22 + 14
      expect(331 % 22).toBe(1);  // 331 = 15 * 22 + 1
      expect(333 % 22).toBe(3);  // 333 = 15 * 22 + 3

      // Row 2:
      expect(480 % 22).toBe(18); // 480 = 21 * 22 + 18
      expect(194 % 22).toBe(18); // 194 = 8 * 22 + 18
      expect(522 % 22).toBe(16); // 522 = 23 * 22 + 16
      expect(390 % 22).toBe(16); // 390 = 17 * 22 + 16

      // Row 3:
      expect(468 % 22).toBe(6);  // 468 = 21 * 22 + 6
      expect(332 % 22).toBe(2);  // 332 = 15 * 22 + 2
      expect(342 % 22).toBe(12); // 342 = 15 * 22 + 12
      expect(362 % 22).toBe(10); // 362 = 16 * 22 + 10
    });

    it("should assert exact Hebrew consonant decoding matches Master Testing Invariants #2", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;

      const result = multiplyMatrixModular({ a: S, b: H, modulus: 22 });
      const charMatrix = mapIndexMatrixToHebrew(result.matrix);

      // Assert exact character matrix:
      // Row 0: [ ה, ת, ע, ה ]
      // Row 1: [ פ, ס, ב, ד ]
      // Row 2: [ ק, ק, פ, פ ]
      // Row 3: [ ז, ג, מ, כ ]
      expect(charMatrix).toEqual(EXPECTED_DECRYPTED_CHAR_MATRIX);
    });

    it("should verify prophetic word vectors embedded within decrypted grid", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;

      const result = multiplyMatrixModular({ a: S, b: H, modulus: 22 });
      const charGrid = mapIndexMatrixToHebrew(result.matrix);

      // Word 1: קֶסֶת (Qeset, H7083 - Writer's Inkhorn, Ezekiel 9:2-4)
      // Path: Column 1 Vertical Ascent: (3,1)ג -> (2,1)ק -> (1,1)ס -> (0,1)ת
      const qesetLetters = [
        charGrid[2]![1]!, // ק
        charGrid[1]![1]!, // ס
        charGrid[0]![1]!, // ת
      ].join("");
      expect(qesetLetters).toBe("קסת");

      // Word 2: בַּד (Bad, H906 - White Linen, Ezekiel 9:2)
      // Path: Row 1 Horizontal: (1,2)ב -> (1,3)ד
      const badLetters = [charGrid[1]![2]!, charGrid[1]![3]!].join("");
      expect(badLetters).toBe("בד");

      // Word 3: פָּדָה (Padah, H6299 - To Ransom / Redeem)
      // Path: Column 3 Vertical Ascent: (2,3)פ -> (1,3)ד -> (0,3)ה
      const padahLetters = [
        charGrid[2]![3]!, // פ
        charGrid[1]![3]!, // ד
        charGrid[0]![3]!, // ה
      ].join("");
      expect(padahLetters).toBe("פדה");

      // Word 4: עַתָּה (Attah, H6258 - Now / At this hour)
      // Path: Row 0 RTL: (0,2)ע -> (0,1)ת -> (0,0)ה
      const attahLetters = [
        charGrid[0]![2]!, // ע
        charGrid[0]![1]!, // ת
        charGrid[0]![0]!, // ה
      ].join("");
      expect(attahLetters).toBe("עתה");

      // Word 5: כָּפַס (Kafas, H3721 - To connect / rafter)
      // Path: Main Diagonal Ascent: (3,3)כ -> (2,2)פ -> (1,1)ס
      const kafasLetters = [
        charGrid[3]![3]!, // כ
        charGrid[2]![2]!, // פ
        charGrid[1]![1]!, // ס
      ].join("");
      expect(kafasLetters).toBe("כפס");
    });
  });

  // =========================================================================
  // 6. Canonical Non-Negative Modular Wrapping: e.g. -5 mod 22 = 17, -1 mod 22 = 21
  // =========================================================================
  describe("6. Canonical Non-Negative Modular Wrapping", () => {
    it("should wrap negative values canonically: -5 mod 22 = 17, -1 mod 22 = 21", () => {
      const a: Matrix2D<number> = [[-5]];
      const b: Matrix2D<number> = [[1]];
      const resultNeg5 = multiplyMatrixModular({ a, b, modulus: 22 });
      expect(resultNeg5.matrix).toEqual([[17]]);

      const c: Matrix2D<number> = [[-1]];
      const resultNeg1 = multiplyMatrixModular({ a: c, b, modulus: 22 });
      expect(resultNeg1.matrix).toEqual([[21]]);
    });

    it("should wrap exact negative multiples of modulus to 0: -22 mod 22 = 0, -44 mod 22 = 0", () => {
      const a: Matrix2D<number> = [[-22, -44]];
      const b: Matrix2D<number> = [[1], [1]];
      // -22*1 + -44*1 = -66 = -3 * 22 + 0 -> 0 mod 22
      const result = multiplyMatrixModular({ a, b, modulus: 22 });

      expect(result.matrix).toEqual([[0]]);
    });

    it("should wrap negative numbers exceeding the modulus: -23 mod 22 = 21, -45 mod 22 = 21", () => {
      const a: Matrix2D<number> = [
        [-23, -45],
        [-67, -89],
      ];
      const I2 = createIdentityMatrix(2);
      // -23 = -2 * 22 + 21 -> 21
      // -45 = -3 * 22 + 21 -> 21
      // -67 = -4 * 22 + 21 -> 21
      // -89 = -5 * 22 + 21 -> 21
      const result = multiplyMatrixModular({ a, b: I2, modulus: 22 });

      expect(result.matrix).toEqual([
        [21, 21],
        [21, 21],
      ]);
    });

    it("should wrap negative intermediate dot products with mixed signs", () => {
      const a: Matrix2D<number> = [
        [-5, 3],
        [4, -7],
      ];
      const b: Matrix2D<number> = [
        [2, -6],
        [-1, 5],
      ];
      // Dot products:
      // Row 0:
      // (-5)*2 + 3*(-1) = -10 - 3 = -13 -> -13 = -1 * 22 + 9 -> 9 mod 22
      // (-5)*(-6) + 3*5 = 30 + 15 = 45 -> 45 = 2 * 22 + 1 -> 1 mod 22
      // Row 1:
      // 4*2 + (-7)*(-1) = 8 + 7 = 15 -> 15 mod 22
      // 4*(-6) + (-7)*5 = -24 - 35 = -59 -> -59 = -3 * 22 + 7 -> 7 mod 22
      const result = multiplyMatrixModular({ a, b, modulus: 22 });

      expect(result.matrix).toEqual([
        [9, 1],
        [15, 7],
      ]);
    });

    it("should guarantee all output cells strictly satisfy 0 <= C_{i,j} < modulus", () => {
      const a: Matrix2D<number> = [
        [-1000, 500, -333],
        [44, -88, 123],
      ];
      const b: Matrix2D<number> = [
        [-15, 25],
        [30, -45],
        [-60, 75],
      ];
      const modulus = 22;

      const result = multiplyMatrixModular({ a, b, modulus });

      for (const row of result.matrix) {
        for (const cell of row) {
          expect(cell).toBeGreaterThanOrEqual(0);
          expect(cell).toBeLessThan(modulus);
          expect(Number.isInteger(cell)).toBe(true);
          // Zero should never be serialized as -0
          expect(Object.is(cell, -0)).toBe(false);
        }
      }
    });

    it("should handle large negative numbers: -1000 mod 22 = 12", () => {
      const a: Matrix2D<number> = [[-1000]];
      const b: Matrix2D<number> = [[1]];
      // -1000 = -46 * 22 + 12
      const result = multiplyMatrixModular({ a, b, modulus: 22 });

      expect(result.matrix).toEqual([[12]]);
    });
  });

  // =========================================================================
  // 7. Input Validation & Mathematical Guard Protections
  // =========================================================================
  describe("7. Input Validation & Mathematical Guard Protections", () => {
    const valid4x4 = createIdentityMatrix(4);
    const valid3x3 = createIdentityMatrix(3);
    const valid2x2 = createIdentityMatrix(2);

    it("should throw a descriptive error when matrix inner dimensions do not match (4x4 · 3x3)", () => {
      expect(() => {
        multiplyMatrixModular({
          a: valid4x4,
          b: valid3x3,
          modulus: 22,
        });
      }).toThrow(/dimension mismatch/i);
    });

    it("should throw a descriptive error when matrix inner dimensions do not match (2x3 · 2x3)", () => {
      const a2x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b2x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => {
        multiplyMatrixModular({
          a: a2x3,
          b: b2x3,
          modulus: 22,
        });
      }).toThrow(/dimension mismatch/i);
    });

    it("should throw when matrix A is ragged (inconsistent row lengths)", () => {
      const raggedA: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
      ];
      const regularB: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => {
        multiplyMatrixModular({
          a: raggedA,
          b: regularB,
          modulus: 22,
        });
      }).toThrow(/ragged|irregular|dimension/i);
    });

    it("should throw when matrix B is ragged (inconsistent row lengths)", () => {
      const regularA: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const raggedB: Matrix2D<number> = [
        [1, 2],
        [3, 4, 5],
        [6, 7],
      ];

      expect(() => {
        multiplyMatrixModular({
          a: regularA,
          b: raggedB,
          modulus: 22,
        });
      }).toThrow(/ragged|irregular|dimension/i);
    });

    it("should throw when matrix A contains an empty row", () => {
      const raggedA: Matrix2D<number> = [
        [1, 2],
        [],
      ];

      expect(() => {
        multiplyMatrixModular({
          a: raggedA,
          b: valid2x2,
          modulus: 22,
        });
      }).toThrow(/ragged|irregular|dimension/i);
    });

    it("should throw when modulus is <= 0 (0, -1, -22)", () => {
      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: 0 });
      }).toThrow(/modulus/i);

      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: -1 });
      }).toThrow(/modulus/i);

      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: -22 });
      }).toThrow(/modulus/i);
    });

    it("should throw when modulus is not an integer (non-integer floats)", () => {
      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: 22.5 });
      }).toThrow(/modulus/i);

      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: 3.14159 });
      }).toThrow(/modulus/i);

      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: 0.5 });
      }).toThrow(/modulus/i);
    });

    it("should throw when modulus is NaN or non-finite", () => {
      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: NaN });
      }).toThrow(/modulus/i);

      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: Infinity });
      }).toThrow(/modulus/i);

      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: valid2x2, modulus: -Infinity });
      }).toThrow(/modulus/i);
    });

    it("should throw dimension mismatch when one matrix is empty [] and the other is non-empty", () => {
      const empty: Matrix2D<number> = [];

      expect(() => {
        multiplyMatrixModular({ a: empty, b: valid2x2, modulus: 22 });
      }).toThrow(/dimension mismatch/i);

      expect(() => {
        multiplyMatrixModular({ a: valid2x2, b: empty, modulus: 22 });
      }).toThrow(/dimension mismatch/i);
    });

    it("should return an empty result when both matrices are empty []", () => {
      const empty: Matrix2D<number> = [];
      const result = multiplyMatrixModular({ a: empty, b: empty, modulus: 22 });

      expect(result.matrix).toEqual([]);
      expect(result.modulus).toBe(22);
      expect(result.rows).toBe(0);
      expect(result.cols).toBe(0);
    });
  });

  // =========================================================================
  // 8. Deep Immutability, Memory Isolation & Purity Guarantees
  // =========================================================================
  describe("8. Deep Immutability, Memory Isolation & Purity Guarantees", () => {
    it("should deeply freeze the returned result object, matrix, and each row", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;

      const result = multiplyMatrixModular({ a: S, b: H, modulus: 22 });

      // Root result object is frozen
      expect(Object.isFrozen(result)).toBe(true);

      // Matrix 2D container is frozen
      expect(Object.isFrozen(result.matrix)).toBe(true);

      // Every nested row is frozen
      result.matrix.forEach((row: readonly number[]) => {
        expect(Object.isFrozen(row)).toBe(true);
      });
    });

    it("should prevent mutation of the output matrix structure or elements in strict mode", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;

      const result = multiplyMatrixModular({ a: S, b: H, modulus: 22 });

      // Attempting to overwrite a row throws
      expect(() => {
        (result.matrix as unknown as number[][])[0] = [0, 0, 0, 0];
      }).toThrow();

      // Attempting to overwrite an element throws
      expect(() => {
        (result.matrix[0] as unknown as number[])[0] = 999;
      }).toThrow();
    });

    it("should guarantee input matrices are never mutated by the function", () => {
      const a: Matrix2D<number> = [
        [1, -2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [5, 6],
        [-7, 8],
      ];
      const aCopy = a.map((row) => [...row]);
      const bCopy = b.map((row) => [...row]);

      multiplyMatrixModular({ a, b, modulus: 22 });

      expect(a).toEqual(aCopy);
      expect(b).toEqual(bCopy);
    });

    it("should guarantee memory reference isolation (no row reference sharing)", () => {
      const a: Matrix2D<number> = [
        [1, 0],
        [0, 1],
      ];
      const b: Matrix2D<number> = [
        [4, 5],
        [6, 7],
      ];

      const result = multiplyMatrixModular({ a, b, modulus: 22 });

      expect(result.matrix).not.toBe(a as unknown as number[][]);
      expect(result.matrix).not.toBe(b as unknown as number[][]);
      expect(result.matrix[0]).not.toBe(a[0] as unknown as number[]);
      expect(result.matrix[1]).not.toBe(a[1] as unknown as number[]);
      expect(result.matrix[0]).not.toBe(b[0] as unknown as number[]);
      expect(result.matrix[1]).not.toBe(b[1] as unknown as number[]);
    });

    it("should operate safely on deeply frozen input matrices", () => {
      const frozenA: Matrix2D<number> = Object.freeze([
        Object.freeze([1, -2]),
        Object.freeze([3, 4]),
      ]);
      const frozenB: Matrix2D<number> = Object.freeze([
        Object.freeze([5, 6]),
        Object.freeze([-7, 8]),
      ]);

      const result = multiplyMatrixModular({
        a: frozenA,
        b: frozenB,
        modulus: 22,
      });

      expect(result.matrix).toBeDefined();
      expect(result.rows).toBe(2);
      expect(result.cols).toBe(2);
    });

    it("should guarantee pure determinism and referential stability across repeated calls", () => {
      const S = CANONICAL_HARMONIC_33_MATRIX;
      const H = REVELATION_LINE_2_HEBREW_INDEX_MATRIX;

      const run1 = multiplyMatrixModular({ a: S, b: H, modulus: 22 });
      const run2 = multiplyMatrixModular({ a: S, b: H, modulus: 22 });

      expect(run1).toEqual(run2);
      expect(run1.matrix).toEqual(run2.matrix);
      expect(run1.rows).toBe(run2.rows);
      expect(run1.cols).toBe(run2.cols);
      expect(run1.modulus).toBe(run2.modulus);
    });
  });
});
