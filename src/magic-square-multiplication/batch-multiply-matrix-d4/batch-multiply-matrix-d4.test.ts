import { describe, expect, it } from "bun:test";
import { batchMultiplyMatrixD4 } from "./batch-multiply-matrix-d4.ts";
import type {
  BatchMultiplyMatrixD4Params,
  BatchMultiplyMatrixD4Result,
  D4DecryptedMatrix,
  D4Direction,
  D4MagicSquareEntry,
  D4SymmetryType,
  Matrix2D,
} from "./batch-multiply-matrix-d4.types.ts";
import { D4_SYMMETRIES } from "../generate-d4-magic-matrices/index.ts";
import {
  generateMagicSquareMatrix,
  computeDeterminant,
} from "../generate-magic-square-matrix/index.ts";
import { generateD4MagicMatrices } from "../generate-d4-magic-matrices/index.ts";
import { STANDARD_HEBREW_ALPHABET_22 } from "../decrypt-matrix-by-magic-square/index.ts";
import { CANONICAL_DECRYPTED_GRID_33 } from "../trace-magic-decrypted-rays/index.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

// ============================================================================
// Mathematical Test Helpers & Operators (Phase 14 Master Invariants)
// ============================================================================

/**
 * Pure helper to sum an array of numbers.
 */
function sum(nums: readonly number[]): number {
  return nums.reduce((acc, val) => acc + val, 0);
}

/**
 * Pure helper to compute row sums of a 2D matrix.
 */
function computeRowSums(matrix: Matrix2D<number>): number[] {
  return matrix.map((row) => sum(row));
}

/**
 * Pure helper to compute column sums of a 2D matrix.
 */
function computeColSums(matrix: Matrix2D<number>): number[] {
  const numCols = matrix[0]?.length ?? 0;
  return Array.from({ length: numCols }, (_, colIdx) =>
    matrix.reduce((acc, row) => acc + (row[colIdx] ?? 0), 0)
  );
}

/**
 * Pure helper to extract main diagonal elements (top-left to bottom-right).
 */
function computeMainDiagonal(matrix: Matrix2D<number>): number[] {
  return matrix.map((row, idx) => row[idx]!);
}

/**
 * Pure helper to extract anti-diagonal elements (top-right to bottom-left).
 */
function computeAntiDiagonal(matrix: Matrix2D<number>): number[] {
  const n = matrix.length;
  return matrix.map((row, idx) => row[n - 1 - idx]!);
}

/**
 * Pure helper to compute grand total sum of all elements in a 2D matrix.
 */
function computeMatrixSum(matrix: Matrix2D<number>): number {
  return matrix.reduce((acc, row) => acc + sum(row), 0);
}

/**
 * Pure helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

/**
 * Pure helper to multiply two matrices over integers: C = A · B.
 */
function multiplyMatrix(
  a: Matrix2D<number>,
  b: Matrix2D<number>
): Matrix2D<number> {
  const rowsA = a.length;
  const colsA = a[0]!.length;
  const colsB = b[0]!.length;
  const res: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const row: number[] = new Array(colsB);
    for (let c = 0; c < colsB; c++) {
      let cellSum = 0;
      for (let k = 0; k < colsA; k++) {
        cellSum += a[r]![k]! * b[k]![c]!;
      }
      row[c] = cellSum;
    }
    res.push(row);
  }
  return res;
}

/**
 * Pure helper to multiply two matrices modulo m: C = (A · B) mod m.
 */
function multiplyMatrixMod(
  a: Matrix2D<number>,
  b: Matrix2D<number>,
  modulus: number
): Matrix2D<number> {
  const rowsA = a.length;
  const colsA = a[0]!.length;
  const colsB = b[0]!.length;
  const res: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const row: number[] = new Array(colsB);
    for (let c = 0; c < colsB; c++) {
      let cellSum = 0;
      for (let k = 0; k < colsA; k++) {
        cellSum += a[r]![k]! * b[k]![c]!;
      }
      const rem = ((cellSum % modulus) + modulus) % modulus;
      row[c] = rem === 0 ? 0 : rem;
    }
    res.push(row);
  }
  return res;
}

/**
 * Pure helper to compute greatest common divisor using Euclidean algorithm.
 */
function computeGcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Pure helper to serialize a 2D matrix into a canonical string hash.
 */
function serializeMatrix(matrix: Matrix2D<unknown>): string {
  return matrix.map((row) => row.join(",")).join(";");
}

/**
 * Pure helper to transform an n x n matrix according to D_4 dihedral group operation.
 */
function applyD4Transformation(
  matrix: Matrix2D<number>,
  symmetry: D4SymmetryType
): Matrix2D<number> {
  const n = matrix.length;
  const res: number[][] = Array.from({ length: n }, () => new Array(n));

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      switch (symmetry) {
        case "R0":
          res[r]![c] = matrix[r]![c]!;
          break;
        case "R90":
          res[c]![n - 1 - r] = matrix[r]![c]!;
          break;
        case "R180":
          res[n - 1 - r]![n - 1 - c] = matrix[r]![c]!;
          break;
        case "R270":
          res[n - 1 - c]![r] = matrix[r]![c]!;
          break;
        case "FV":
          res[n - 1 - r]![c] = matrix[r]![c]!;
          break;
        case "FH":
          res[r]![n - 1 - c] = matrix[r]![c]!;
          break;
        case "T":
          res[c]![r] = matrix[r]![c]!;
          break;
        case "FA":
          res[n - 1 - c]![n - 1 - r] = matrix[r]![c]!;
          break;
      }
    }
  }

  return res;
}

// ============================================================================
// Canonical Revelation & Magic Square Data Fixtures
// ============================================================================

/**
 * Canonical Revelation Line 2 Hebrew index matrix H:
 * Mod 22 consonant alphabet indices (Alef=0 ... Tav=21).
 * Row 0: [Pe-sofit (16), Zayin (6), Tav (21), Nun (13)]
 * Row 1: [Pe-sofit (16), Mem (12), Alef (0), Zayin (6)]
 * Row 2: [Mem (12), Alef (0), Pe (16), Mem (12)]
 * Row 3: [Mem (12), Resh (19), Nun (13), Pe-sofit (16)]
 */
const CANONICAL_MESSAGE_MATRIX_H: Matrix2D<number> = Object.freeze([
  Object.freeze([16, 6, 21, 13]),
  Object.freeze([16, 12, 0, 6]),
  Object.freeze([12, 0, 16, 12]),
  Object.freeze([12, 19, 13, 16]),
]);

/**
 * Canonical Revelation Line 2 Hebrew Gematria Matrix H_gem:
 * Mispar Gadol values totaling exactly 3,916.
 */
const H_gem: Matrix2D<number> = Object.freeze([
  Object.freeze([800, 7, 400, 50]),
  Object.freeze([800, 40, 1, 7]),
  Object.freeze([40, 1, 80, 600]),
  Object.freeze([40, 200, 50, 800]),
]);

/**
 * Canonical Harmonic-33 Magic Square S (Order 4, Solution A, M = 33):
 * det(S) = 10,857 = 33 * 329 ≡ +1 mod 23.
 */
const CANONICAL_HARMONIC_33: Matrix2D<number> = Object.freeze([
  Object.freeze([0, 1, 13, 19]),
  Object.freeze([11, 15, 3, 4]),
  Object.freeze([16, 5, 10, 2]),
  Object.freeze([6, 12, 7, 8]),
]);

/**
 * Canonical Agrippa / Dürer Jupiter Magic Square J (Order 4, M = 34):
 * det(J) = 0 (singular projection operator).
 */
const CANONICAL_JUPITER_34: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 14, 15, 1]),
  Object.freeze([9, 7, 6, 12]),
  Object.freeze([5, 11, 10, 8]),
  Object.freeze([16, 2, 3, 13]),
]);

/**
 * Canonical Saturn Magic Square (Order 3, Lo Shu, M = 15):
 */
const CANONICAL_SATURN_15: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 9, 2]),
  Object.freeze([3, 5, 7]),
  Object.freeze([8, 1, 6]),
]);

/**
 * Master Invariant 2: Expected Decrypted Index Matrix (S · H mod 22):
 */
const EXPECTED_LEFT_R0_INDEX: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 21, 15, 4]),
  Object.freeze([16, 14, 1, 3]),
  Object.freeze([18, 18, 16, 16]),
  Object.freeze([6, 2, 12, 10]),
]);

/**
 * Master Invariant 2: Expected Decrypted Character Matrix (S · H mod 22):
 */
const EXPECTED_LEFT_R0_CHAR: Matrix2D<string> = Object.freeze([
  Object.freeze(["ה", "ת", "ע", "ה"]),
  Object.freeze(["פ", "ס", "ב", "ד"]),
  Object.freeze(["ק", "ק", "פ", "פ"]),
  Object.freeze(["ז", "ג", "מ", "כ"]),
]);

/**
 * Expected Right-Multiplication Index Matrix for Harmonic-33 (H · S mod 22):
 */
const EXPECTED_RIGHT_R0_INDEX: Matrix2D<number> = Object.freeze([
  Object.freeze([18, 15, 21, 12]),
  Object.freeze([14, 4, 0, 4]),
  Object.freeze([20, 16, 4, 4]),
  Object.freeze([7, 4, 15, 18]),
]);

/**
 * Expected Right-Multiplication Character Matrix for Harmonic-33 (H · S mod 22):
 */
const EXPECTED_RIGHT_R0_CHAR: Matrix2D<string> = Object.freeze([
  Object.freeze(["ק", "ע", "ת", "מ"]),
  Object.freeze(["ס", "ה", "א", "ה"]),
  Object.freeze(["ש", "פ", "ה", "ה"]),
  Object.freeze(["ח", "ה", "ע", "ק"]),
]);

/**
 * Expected Left-Multiplication Index Matrix for Jupiter-34 (J · H mod 22):
 */
const EXPECTED_JUPITER_LEFT_R0_INDEX: Matrix2D<number> = Object.freeze([
  Object.freeze([18, 13, 7, 2]),
  Object.freeze([10, 14, 1, 5]),
  Object.freeze([10, 6, 17, 5]),
  Object.freeze([18, 15, 3, 2]),
]);

/**
 * Expected Left-Multiplication Character Matrix for Jupiter-34 (J · H mod 22):
 */
const EXPECTED_JUPITER_LEFT_R0_CHAR: Matrix2D<string> = Object.freeze([
  Object.freeze(["ק", "נ", "ח", "ג"]),
  Object.freeze(["כ", "ס", "ב", "ו"]),
  Object.freeze(["כ", "ז", "צ", "ו"]),
  Object.freeze(["ק", "ע", "ד", "ג"]),
]);

/**
 * Expected Right-Multiplication Index Matrix for Jupiter-34 (H · J mod 22):
 */
const EXPECTED_JUPITER_RIGHT_R0_INDEX: Matrix2D<number> = Object.freeze([
  Object.freeze([13, 17, 19, 7]),
  Object.freeze([4, 12, 0, 18]),
  Object.freeze([12, 16, 2, 10]),
  Object.freeze([12, 14, 10, 2]),
]);

/**
 * Expected Right-Multiplication Character Matrix for Jupiter-34 (H · J mod 22):
 */
const EXPECTED_JUPITER_RIGHT_R0_CHAR: Matrix2D<string> = Object.freeze([
  Object.freeze(["נ", "צ", "ר", "ח"]),
  Object.freeze(["ה", "מ", "א", "ק"]),
  Object.freeze(["מ", "פ", "ג", "כ"]),
  Object.freeze(["מ", "ס", "כ", "ג"]),
]);

// ============================================================================
// Test Suite: batchMultiplyMatrixD4 (Phase 14: Tasks 14.8–14.10)
// ============================================================================

describe("batchMultiplyMatrixD4 (Phase 14: Tasks 14.8–14.10)", () => {
  // =========================================================================
  // Section 1: Canonical Decrypted Batch (M = 33, H index matrix mod 22)
  // =========================================================================
  describe("1. Canonical Decrypted Batch (M = 33, H index matrix mod 22)", () => {
    it("should execute with zero arguments defaulting to Harmonic-33, canonical H, and modulus 22", () => {
      const result: BatchMultiplyMatrixD4Result = batchMultiplyMatrixD4();

      expect(result).toBeDefined();
      expect(result.modulus).toBe(22);
      expect(result.leftMatrices.length).toBe(8);
      expect(result.rightMatrices.length).toBe(8);
      expect(result.allMatrices.length).toBe(16);
      expect(result.areAll16Distinct).toBe(true);
    });

    it("should produce exactly 8 left matrices ('left-R0' to 'left-FA') in canonical symmetry order", () => {
      const result = batchMultiplyMatrixD4();

      expect(result.leftMatrices.length).toBe(8);
      const expectedLeftIds = D4_SYMMETRIES.map((sym) => `left-${sym}`);
      const actualLeftIds = result.leftMatrices.map((m) => m.id);
      expect(actualLeftIds).toEqual(expectedLeftIds);

      result.leftMatrices.forEach((m, idx) => {
        const expectedSym = D4_SYMMETRIES[idx]!;
        expect(m.direction).toBe("left");
        expect(m.symmetry).toBe(expectedSym);
        expect(m.id).toBe(`left-${expectedSym}`);
        expect(m.modulus).toBe(22);
        expect(m.indexMatrix.length).toBe(4);
        expect(m.characterMatrix.length).toBe(4);
      });
    });

    it("should produce exactly 8 right matrices ('right-R0' to 'right-FA') in canonical symmetry order", () => {
      const result = batchMultiplyMatrixD4();

      expect(result.rightMatrices.length).toBe(8);
      const expectedRightIds = D4_SYMMETRIES.map((sym) => `right-${sym}`);
      const actualRightIds = result.rightMatrices.map((m) => m.id);
      expect(actualRightIds).toEqual(expectedRightIds);

      result.rightMatrices.forEach((m, idx) => {
        const expectedSym = D4_SYMMETRIES[idx]!;
        expect(m.direction).toBe("right");
        expect(m.symmetry).toBe(expectedSym);
        expect(m.id).toBe(`right-${expectedSym}`);
        expect(m.modulus).toBe(22);
        expect(m.indexMatrix.length).toBe(4);
        expect(m.characterMatrix.length).toBe(4);
      });
    });

    it("should produce exactly 16 total matrices in allMatrices (8 left followed by 8 right)", () => {
      const result = batchMultiplyMatrixD4();

      expect(result.allMatrices.length).toBe(16);
      expect(result.allMatrices.slice(0, 8)).toEqual(result.leftMatrices as D4DecryptedMatrix[]);
      expect(result.allMatrices.slice(8, 16)).toEqual(result.rightMatrices as D4DecryptedMatrix[]);

      const allIds = result.allMatrices.map((m) => m.id);
      const expectedAllIds = [
        ...D4_SYMMETRIES.map((sym) => `left-${sym}`),
        ...D4_SYMMETRIES.map((sym) => `right-${sym}`),
      ];
      expect(allIds).toEqual(expectedAllIds);
    });

    it("should assert all 16 matrices are mutually distinct (areAll16Distinct === true and 16 unique serialized grids)", () => {
      const result = batchMultiplyMatrixD4();

      expect(result.areAll16Distinct).toBe(true);

      const serializedHashes = result.allMatrices.map((m) =>
        JSON.stringify(m.indexMatrix)
      );
      const uniqueHashes = new Set(serializedHashes);
      expect(uniqueHashes.size).toBe(16);

      // Pairwise distinction across all 16 index matrices
      for (let i = 0; i < result.allMatrices.length; i++) {
        for (let j = i + 1; j < result.allMatrices.length; j++) {
          const matrixA = result.allMatrices[i]!;
          const matrixB = result.allMatrices[j]!;
          expect(matrixA.indexMatrix).not.toEqual(matrixB.indexMatrix);
        }
      }
    });

    it("should assert left-R0 exact numerical index grid is [[4,21,15,4],[16,14,1,3],[18,18,16,16],[6,2,12,10]]", () => {
      const result = batchMultiplyMatrixD4();
      const leftR0 = result.matrixMap["left-R0"];

      expect(leftR0).toBeDefined();
      expect(leftR0!.indexMatrix).toEqual(EXPECTED_LEFT_R0_INDEX);
      expect(leftR0!.indexMatrix).toEqual([
        [4, 21, 15, 4],
        [16, 14, 1, 3],
        [18, 18, 16, 16],
        [6, 2, 12, 10],
      ]);
    });

    it("should assert left-R0 exact character grid matches CANONICAL_DECRYPTED_GRID_33", () => {
      const result = batchMultiplyMatrixD4();
      const leftR0 = result.matrixMap["left-R0"];

      expect(leftR0).toBeDefined();
      expect(leftR0!.characterMatrix).toEqual(CANONICAL_DECRYPTED_GRID_33);
      expect(leftR0!.characterMatrix).toEqual(EXPECTED_LEFT_R0_CHAR);
      expect(leftR0!.characterMatrix).toEqual([
        ["ה", "ת", "ע", "ה"],
        ["פ", "ס", "ב", "ד"],
        ["ק", "ק", "פ", "פ"],
        ["ז", "ג", "מ", "כ"],
      ]);
    });

    it("should assert right-R0 matches non-commutative right multiplication (H · S mod 22)", () => {
      const result = batchMultiplyMatrixD4();
      const rightR0 = result.matrixMap["right-R0"];

      expect(rightR0).toBeDefined();
      expect(rightR0!.indexMatrix).toEqual(EXPECTED_RIGHT_R0_INDEX);
      expect(rightR0!.indexMatrix).toEqual([
        [18, 15, 21, 12],
        [14, 4, 0, 4],
        [20, 16, 4, 4],
        [7, 4, 15, 18],
      ]);
      expect(rightR0!.characterMatrix).toEqual(EXPECTED_RIGHT_R0_CHAR);
      expect(rightR0!.characterMatrix).toEqual([
        ["ק", "ע", "ת", "מ"],
        ["ס", "ה", "א", "ה"],
        ["ש", "פ", "ה", "ה"],
        ["ח", "ה", "ע", "ק"],
      ]);
    });

    it("should assert non-commutative asymmetry: left-sym !== right-sym for all 8 symmetries", () => {
      const result = batchMultiplyMatrixD4();

      for (const sym of D4_SYMMETRIES) {
        const leftEntry = result.matrixMap[`left-${sym}`]!;
        const rightEntry = result.matrixMap[`right-${sym}`]!;

        expect(leftEntry).toBeDefined();
        expect(rightEntry).toBeDefined();
        expect(leftEntry.indexMatrix).not.toEqual(rightEntry.indexMatrix);
        expect(leftEntry.characterMatrix).not.toEqual(rightEntry.characterMatrix);
      }
    });

    it("should produce identical output when explicitly providing { magicSquareType: 'harmonic-33', modulus: 22, messageMatrix: CANONICAL_MESSAGE_MATRIX_H }", () => {
      const defaultRun = batchMultiplyMatrixD4();
      const explicitRun = batchMultiplyMatrixD4({
        magicSquareType: "harmonic-33",
        modulus: 22,
        messageMatrix: CANONICAL_MESSAGE_MATRIX_H,
        alphabet: STANDARD_HEBREW_ALPHABET_22,
      });

      expect(explicitRun.modulus).toBe(defaultRun.modulus);
      expect(explicitRun.areAll16Distinct).toBe(defaultRun.areAll16Distinct);
      expect(explicitRun.allMatrices.length).toBe(defaultRun.allMatrices.length);

      for (let i = 0; i < 16; i++) {
        expect(explicitRun.allMatrices[i]!.indexMatrix).toEqual(
          defaultRun.allMatrices[i]!.indexMatrix
        );
        expect(explicitRun.allMatrices[i]!.characterMatrix).toEqual(
          defaultRun.allMatrices[i]!.characterMatrix
        );
      }
    });
  });

  // =========================================================================
  // Section 2: Structure and Map Indexing
  // =========================================================================
  describe("2. Structure and Map Indexing", () => {
    it("should populate matrixMap with all 16 keys correctly mapped", () => {
      const result = batchMultiplyMatrixD4();
      const mapKeys = Object.keys(result.matrixMap);

      expect(mapKeys.length).toBe(16);
      const expectedKeys = [
        ...D4_SYMMETRIES.map((sym) => `left-${sym}`),
        ...D4_SYMMETRIES.map((sym) => `right-${sym}`),
      ];
      expect(new Set(mapKeys)).toEqual(new Set(expectedKeys));
    });

    it("should verify matrixMap['left-R0'] references leftMatrices[0]", () => {
      const result = batchMultiplyMatrixD4();
      expect(result.matrixMap["left-R0"]).toBe(result.leftMatrices[0]!);
      expect(result.matrixMap["left-R0"]!.id).toBe("left-R0");
      expect(result.matrixMap["left-R0"]!.symmetry).toBe("R0");
      expect(result.matrixMap["left-R0"]!.direction).toBe("left");
    });

    it("should verify matrixMap['right-R90'] references rightMatrices[1]", () => {
      const result = batchMultiplyMatrixD4();
      expect(result.matrixMap["right-R90"]).toBe(result.rightMatrices[1]!);
      expect(result.matrixMap["right-R90"]!.id).toBe("right-R90");
      expect(result.matrixMap["right-R90"]!.symmetry).toBe("R90");
      expect(result.matrixMap["right-R90"]!.direction).toBe("right");
    });

    it("should verify all 16 entries in matrixMap match corresponding entries in leftMatrices and rightMatrices", () => {
      const result = batchMultiplyMatrixD4();

      D4_SYMMETRIES.forEach((sym, idx) => {
        const leftKey = `left-${sym}`;
        const rightKey = `right-${sym}`;

        expect(result.matrixMap[leftKey]).toBe(result.leftMatrices[idx]!);
        expect(result.matrixMap[rightKey]).toBe(result.rightMatrices[idx]!);
        expect(result.matrixMap[leftKey]!.symmetry).toBe(sym);
        expect(result.matrixMap[rightKey]!.symmetry).toBe(sym);
        expect(result.matrixMap[leftKey]!.direction).toBe("left");
        expect(result.matrixMap[rightKey]!.direction).toBe("right");
      });
    });

    it("should verify every entry contains consistent id, symmetry, direction, modulus, and keyMatrix", () => {
      const result = batchMultiplyMatrixD4();
      const harmonicD4 = generateD4MagicMatrices({ type: "harmonic-33" });

      for (const entry of result.allMatrices) {
        expect(typeof entry.id).toBe("string");
        expect(entry.id).toBe(`${entry.direction}-${entry.symmetry}`);
        expect(entry.modulus).toBe(22);
        expect(entry.keyMatrix).toBeDefined();
        expect(entry.keyMatrix).toEqual(harmonicD4.symmetries[entry.symmetry].matrix);
        expect(entry.indexMatrix.length).toBe(4);
        expect(entry.characterMatrix.length).toBe(4);
      }
    });
  });

  // =========================================================================
  // Section 3: Deep Immutability & Defensive Freezing
  // =========================================================================
  describe("3. Deep Immutability & Defensive Freezing", () => {
    it("should deeply freeze the root result object", () => {
      const result = batchMultiplyMatrixD4();
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should deeply freeze leftMatrices, rightMatrices, and allMatrices arrays", () => {
      const result = batchMultiplyMatrixD4();
      expect(Object.isFrozen(result.leftMatrices)).toBe(true);
      expect(Object.isFrozen(result.rightMatrices)).toBe(true);
      expect(Object.isFrozen(result.allMatrices)).toBe(true);
    });

    it("should deeply freeze matrixMap record", () => {
      const result = batchMultiplyMatrixD4();
      expect(Object.isFrozen(result.matrixMap)).toBe(true);
    });

    it("should deeply freeze every entry, keyMatrix, indexMatrix, and characterMatrix", () => {
      const result = batchMultiplyMatrixD4();

      for (const entry of result.allMatrices) {
        expect(Object.isFrozen(entry)).toBe(true);

        expect(Object.isFrozen(entry.keyMatrix)).toBe(true);
        entry.keyMatrix.forEach((row) => {
          expect(Object.isFrozen(row)).toBe(true);
        });

        expect(Object.isFrozen(entry.indexMatrix)).toBe(true);
        entry.indexMatrix.forEach((row) => {
          expect(Object.isFrozen(row)).toBe(true);
        });

        expect(Object.isFrozen(entry.characterMatrix)).toBe(true);
        entry.characterMatrix.forEach((row) => {
          expect(Object.isFrozen(row)).toBe(true);
        });
      }
    });

    it("should throw when attempting mutation in strict mode", () => {
      const result = batchMultiplyMatrixD4();

      expect(() => {
        (result as unknown as { modulus: number }).modulus = 99;
      }).toThrow();

      expect(() => {
        (result.leftMatrices as unknown as unknown[]).push(result.leftMatrices[0]);
      }).toThrow();

      expect(() => {
        (result.matrixMap as unknown as Record<string, unknown>)["custom"] = {};
      }).toThrow();

      expect(() => {
        (result.matrixMap["left-R0"]!.indexMatrix[0] as unknown as number[])[0] = 999;
      }).toThrow();

      expect(() => {
        (result.matrixMap["left-R0"]!.characterMatrix[0] as unknown as string[])[0] = "X";
      }).toThrow();
    });

    it("should defensively clone caller input matrices and prevent external mutation leakage", () => {
      const mutableMessage: number[][] = [
        [16, 6, 21, 13],
        [16, 12, 0, 6],
        [12, 0, 16, 12],
        [12, 19, 13, 16],
      ];

      const result = batchMultiplyMatrixD4({ messageMatrix: mutableMessage });

      // Mutate caller's original grid
      mutableMessage[0]![0] = 9999;
      mutableMessage[1]![1] = -8888;

      // Result left-R0 remains unaffected
      expect(result.matrixMap["left-R0"]!.indexMatrix[0]![0]).toBe(4);
      expect(result.matrixMap["left-R0"]!.characterMatrix[0]![0]).toBe("ה");
    });
  });

  // =========================================================================
  // Section 4: Custom Options & Archetypes
  // =========================================================================
  describe("4. Custom Options & Archetypes", () => {
    it("should execute cleanly with { magicSquareType: 'jupiter-34' }", () => {
      const result = batchMultiplyMatrixD4({ magicSquareType: "jupiter-34" });

      expect(result).toBeDefined();
      expect(result.modulus).toBe(22);
      expect(result.leftMatrices.length).toBe(8);
      expect(result.rightMatrices.length).toBe(8);
      expect(result.allMatrices.length).toBe(16);
      expect(result.areAll16Distinct).toBe(true);
    });

    it("should assert Jupiter-34 left-R0 matches (J · H) mod 22", () => {
      const result = batchMultiplyMatrixD4({ magicSquareType: "jupiter-34" });
      const leftR0 = result.matrixMap["left-R0"]!;

      expect(leftR0).toBeDefined();
      expect(leftR0.keyMatrix).toEqual(CANONICAL_JUPITER_34);
      expect(leftR0.indexMatrix).toEqual(EXPECTED_JUPITER_LEFT_R0_INDEX);
      expect(leftR0.indexMatrix).toEqual([
        [18, 13, 7, 2],
        [10, 14, 1, 5],
        [10, 6, 17, 5],
        [18, 15, 3, 2],
      ]);
      expect(leftR0.characterMatrix).toEqual(EXPECTED_JUPITER_LEFT_R0_CHAR);
      expect(leftR0.characterMatrix).toEqual([
        ["ק", "נ", "ח", "ג"],
        ["כ", "ס", "ב", "ו"],
        ["כ", "ז", "צ", "ו"],
        ["ק", "ע", "ד", "ג"],
      ]);
    });

    it("should assert Jupiter-34 right-R0 matches (H · J) mod 22", () => {
      const result = batchMultiplyMatrixD4({ magicSquareType: "jupiter-34" });
      const rightR0 = result.matrixMap["right-R0"]!;

      expect(rightR0).toBeDefined();
      expect(rightR0.keyMatrix).toEqual(CANONICAL_JUPITER_34);
      expect(rightR0.indexMatrix).toEqual(EXPECTED_JUPITER_RIGHT_R0_INDEX);
      expect(rightR0.indexMatrix).toEqual([
        [13, 17, 19, 7],
        [4, 12, 0, 18],
        [12, 16, 2, 10],
        [12, 14, 10, 2],
      ]);
      expect(rightR0.characterMatrix).toEqual(EXPECTED_JUPITER_RIGHT_R0_CHAR);
      expect(rightR0.characterMatrix).toEqual([
        ["נ", "צ", "ר", "ח"],
        ["ה", "מ", "א", "ק"],
        ["מ", "פ", "ג", "כ"],
        ["מ", "ס", "כ", "ג"],
      ]);
    });

    it("should assert all 16 Jupiter-34 decrypted matrices are mutually distinct", () => {
      const result = batchMultiplyMatrixD4({ magicSquareType: "jupiter-34" });

      expect(result.areAll16Distinct).toBe(true);

      const hashes = result.allMatrices.map((m) =>
        JSON.stringify(m.indexMatrix)
      );
      expect(new Set(hashes).size).toBe(16);
    });

    it("should support custom modulus (e.g. mod 7)", () => {
      const result = batchMultiplyMatrixD4({ modulus: 7 });

      expect(result.modulus).toBe(7);
      expect(result.allMatrices.length).toBe(16);

      for (const m of result.allMatrices) {
        expect(m.modulus).toBe(7);
        for (const row of m.indexMatrix) {
          for (const val of row) {
            expect(val).toBeGreaterThanOrEqual(0);
            expect(val).toBeLessThan(7);
          }
        }
      }
    });

    it("should support custom alphabet with modulus matching alphabet size (e.g. 26 Latin letters)", () => {
      const LATIN_26 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      const result = batchMultiplyMatrixD4({
        modulus: 26,
        alphabet: LATIN_26,
      });

      expect(result.modulus).toBe(26);
      for (const m of result.allMatrices) {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const idx = m.indexMatrix[r]![c]!;
            expect(m.characterMatrix[r]![c]).toBe(LATIN_26[idx]);
          }
        }
      }
    });

    it("should support custom user-provided key matrices via customKeyMatrices", () => {
      const jupiterOrbit = generateD4MagicMatrices({ type: "jupiter-34" });
      const result = batchMultiplyMatrixD4({
        customKeyMatrices: jupiterOrbit.entries,
      });

      expect(result.matrixMap["left-R0"]!.keyMatrix).toEqual(CANONICAL_JUPITER_34);
      expect(result.matrixMap["left-R0"]!.indexMatrix).toEqual(EXPECTED_JUPITER_LEFT_R0_INDEX);
    });

    it("should support arbitrary custom 4x4 message matrices", () => {
      const customMsg: Matrix2D<number> = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ]; // Identity matrix I_4

      const result = batchMultiplyMatrixD4({
        messageMatrix: customMsg,
        modulus: 22,
      });

      // Left-R0: (S · I) mod 22 = S mod 22
      const expectedSMod22 = CANONICAL_HARMONIC_33.map((row) =>
        row.map((v) => v % 22)
      );
      expect(result.matrixMap["left-R0"]!.indexMatrix).toEqual(expectedSMod22);

      // Right-R0: (I · S) mod 22 = S mod 22
      expect(result.matrixMap["right-R0"]!.indexMatrix).toEqual(expectedSMod22);
    });
  });

  // =========================================================================
  // Section 5: Input Validation & Error Handling
  // =========================================================================
  describe("5. Input Validation & Error Handling", () => {
    it("should throw descriptive error on non-positive modulus (modulus <= 0)", () => {
      expect(() => batchMultiplyMatrixD4({ modulus: 0 })).toThrow(
        /modulus/i
      );
      expect(() => batchMultiplyMatrixD4({ modulus: -22 })).toThrow(
        /modulus/i
      );
    });

    it("should throw descriptive error on non-integer or non-finite modulus (NaN, Infinity, 22.5)", () => {
      expect(() => batchMultiplyMatrixD4({ modulus: 22.5 })).toThrow(
        /modulus/i
      );
      expect(() => batchMultiplyMatrixD4({ modulus: NaN })).toThrow(
        /modulus/i
      );
      expect(() => batchMultiplyMatrixD4({ modulus: Infinity })).toThrow(
        /modulus/i
      );
    });

    it("should throw descriptive error if messageMatrix is empty or empty array", () => {
      expect(() =>
        batchMultiplyMatrixD4({ messageMatrix: [] as unknown as Matrix2D<number> })
      ).toThrow(/empty|dimension|messageMatrix/i);

      expect(() =>
        batchMultiplyMatrixD4({ messageMatrix: [[]] as unknown as Matrix2D<number> })
      ).toThrow(/empty|dimension|messageMatrix/i);
    });

    it("should throw descriptive error if messageMatrix is ragged", () => {
      const raggedMsg: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6],
        [7, 8, 9, 10],
        [11, 12, 13, 14],
      ];

      expect(() =>
        batchMultiplyMatrixD4({ messageMatrix: raggedMsg })
      ).toThrow(/ragged|irregular|dimension/i);
    });

    it("should throw descriptive error if messageMatrix dimensions are incompatible (non-square or mismatched inner dimension)", () => {
      const matrix3x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      // 4x4 key matrices cannot multiply 3x3 message matrix
      expect(() =>
        batchMultiplyMatrixD4({ messageMatrix: matrix3x3 })
      ).toThrow(/dimension|mismatch|compatible/i);

      const matrix3x4: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
      ];

      expect(() =>
        batchMultiplyMatrixD4({ messageMatrix: matrix3x4 })
      ).toThrow(/dimension|square|mismatch/i);
    });

    it("should throw descriptive error if messageMatrix contains non-finite values (NaN, Infinity)", () => {
      const msgWithNaN: Matrix2D<number> = [
        [NaN, 6, 21, 13],
        [16, 12, 0, 6],
        [12, 0, 16, 12],
        [12, 19, 13, 16],
      ];

      expect(() =>
        batchMultiplyMatrixD4({ messageMatrix: msgWithNaN })
      ).toThrow(/nan|finite|invalid/i);
    });

    it("should throw descriptive error if alphabet length is less than modulus", () => {
      const shortAlphabet = ["A", "B", "C"]; // length 3, modulus 22

      expect(() =>
        batchMultiplyMatrixD4({ alphabet: shortAlphabet, modulus: 22 })
      ).toThrow(/alphabet.*modulus|length/i);
    });

    it("should throw descriptive error for unknown/unsupported magicSquareType", () => {
      expect(() =>
        batchMultiplyMatrixD4({
          magicSquareType: "saturn-15" as unknown as BatchMultiplyMatrixD4Params["magicSquareType"],
        })
      ).toThrow(/unsupported|unknown|invalid.*type/i);

      expect(() =>
        batchMultiplyMatrixD4({
          magicSquareType: "mars-65" as unknown as BatchMultiplyMatrixD4Params["magicSquareType"],
        })
      ).toThrow(/unsupported|unknown|invalid.*type/i);
    });

    it("should throw descriptive error if customKeyMatrices is empty or has mismatched dimensions", () => {
      expect(() =>
        batchMultiplyMatrixD4({ customKeyMatrices: [] })
      ).toThrow(/empty|customKeyMatrices/i);

      const invalidEntry: D4MagicSquareEntry = {
        symmetry: "R0",
        name: "Invalid",
        matrix: [
          [1, 2],
          [3, 4],
        ], // 2x2 while message is 4x4
        magicConstant: 3,
        determinant: -2,
      };

      expect(() =>
        batchMultiplyMatrixD4({ customKeyMatrices: [invalidEntry] })
      ).toThrow(/dimension|mismatch|customKeyMatrices/i);
    });
  });

  // =========================================================================
  // Section 6: Master Mathematical Proof Invariants (Laws 1 & 2)
  // =========================================================================
  describe("6. Master Mathematical Proof Invariants (Laws 1 & 2)", () => {
    it("should assert Jupiter M=34 is a singular projection operator with det(J) = 0 and all row/col/diag sums = 34", () => {
      const rowSums = computeRowSums(CANONICAL_JUPITER_34);
      const colSums = computeColSums(CANONICAL_JUPITER_34);
      const mainDiag = sum(computeMainDiagonal(CANONICAL_JUPITER_34));
      const antiDiag = sum(computeAntiDiagonal(CANONICAL_JUPITER_34));

      expect(rowSums).toEqual([34, 34, 34, 34]);
      expect(colSums).toEqual([34, 34, 34, 34]);
      expect(mainDiag).toBe(34);
      expect(antiDiag).toBe(34);

      // Singular projection operator: det(J) = 0
      const detJ = computeDeterminant(CANONICAL_JUPITER_34);
      expect(detJ).toBe(0);
    });

    it("should assert Harmonic M=33 is invertible with det(S) = 10,857 = 33 * 329 and all row/col/diag sums = 33", () => {
      const rowSums = computeRowSums(CANONICAL_HARMONIC_33);
      const colSums = computeColSums(CANONICAL_HARMONIC_33);
      const mainDiag = sum(computeMainDiagonal(CANONICAL_HARMONIC_33));
      const antiDiag = sum(computeAntiDiagonal(CANONICAL_HARMONIC_33));

      expect(rowSums).toEqual([33, 33, 33, 33]);
      expect(colSums).toEqual([33, 33, 33, 33]);
      expect(mainDiag).toBe(33);
      expect(antiDiag).toBe(33);

      // Invertible operator: det(S) = 10,857 = 33 * 329
      const detS = computeDeterminant(CANONICAL_HARMONIC_33);
      expect(detS).toBe(10857);
      expect(detS).toBe(33 * 329);
    });

    it("should assert Unimodular Proof: det(S) ≡ +1 mod 23 in SL_4(𝔽_23)", () => {
      const detS = computeDeterminant(CANONICAL_HARMONIC_33);
      const mod23Residue = ((detS % 23) + 23) % 23;
      expect(mod23Residue).toBe(1);

      // Invertibility in SL_4(F_23): gcd(det(S), 23) = 1
      expect(computeGcd(detS, 23)).toBe(1);
    });

    it("should assert Bilinear Energy Conservation Law: 1^T J H_gem 1 = 34 * 3916 = 133,144 and 1^T S H_gem 1 = 33 * 3916 = 129,228", () => {
      const hSum = computeMatrixSum(H_gem);
      expect(hSum).toBe(3916);

      // Jupiter bilinear energy form
      const jh = multiplyMatrix(CANONICAL_JUPITER_34, H_gem);
      const jhGrandTotal = computeMatrixSum(jh);
      expect(jhGrandTotal).toBe(133144);
      expect(jhGrandTotal).toBe(34 * 3916);

      // Harmonic bilinear energy form
      const sh = multiplyMatrix(CANONICAL_HARMONIC_33, H_gem);
      const shGrandTotal = computeMatrixSum(sh);
      expect(shGrandTotal).toBe(129228);
      expect(shGrandTotal).toBe(33 * 3916);
    });

    it("should assert algebraic modular matrix multiplication laws: associativity, identity key law, and non-commutativity", () => {
      const I4 = createIdentityMatrix(4);
      const S = CANONICAL_HARMONIC_33;
      const H = CANONICAL_MESSAGE_MATRIX_H;

      // Identity Key Law: (H · I) mod 22 ≡ (I · H) mod 22 ≡ H mod 22
      const idLeft = multiplyMatrixMod(I4, H, 22);
      const idRight = multiplyMatrixMod(H, I4, 22);
      const hMod22 = H.map((row) => row.map((v) => v % 22));
      expect(idLeft).toEqual(hMod22);
      expect(idRight).toEqual(hMod22);

      // Associativity Law over Z_22: ((S · S) · H) mod 22 ≡ (S · (S · H)) mod 22
      const sSquaredMod = multiplyMatrixMod(S, S, 22);
      const leftGrouped = multiplyMatrixMod(sSquaredMod, H, 22);
      const sH = multiplyMatrixMod(S, H, 22);
      const rightGrouped = multiplyMatrixMod(S, sH, 22);
      expect(leftGrouped).toEqual(rightGrouped);

      // Non-commutativity: (S · H) mod 22 !== (H · S) mod 22
      const sHMod22 = multiplyMatrixMod(S, H, 22);
      const hSMod22 = multiplyMatrixMod(H, S, 22);
      expect(sHMod22).not.toEqual(hSMod22);
    });
  });

  // =========================================================================
  // Section 7: Cardan Stencil Assertions (Task 14.6 - The Emet Pinwheel)
  // =========================================================================
  describe("7. Cardan Stencil Assertions (Task 14.6: The Emet Pinwheel)", () => {
    const J = CANONICAL_JUPITER_34;

    it("should assert 4 rotation yields: Emet (33), Imma (21), Rafa (18), Appa (30)", () => {
      // Rotation yields from the 4-phase rotating stencil on Jupiter 34 square:
      // 0°:   Emet (אֱמֶת)  -> cells [(2,1), (0,2), (1,1)] -> values [11, 15, 7] -> sum = 33
      // 90°:  Imma (אִמָּא)  -> cells [(1,0), (2,0), (1,1)] -> values [ 9,  5, 7] -> sum = 21
      // 180°: Rafa (רָפָא)  -> cells [(1,2), (3,1), (2,2)] -> values [ 6,  2, 10] -> sum = 18
      // 270°: Appa (אַפָּא)  -> cells [(2,3), (1,3), (2,2)] -> values [ 8, 12, 10] -> sum = 30

      const yield0Emet = [J[2]![1]!, J[0]![2]!, J[1]![1]!];
      const yield90Imma = [J[1]![0]!, J[2]![0]!, J[1]![1]!];
      const yield180Rafa = [J[1]![2]!, J[3]![1]!, J[2]![2]!];
      const yield270Appa = [J[2]![3]!, J[1]![3]!, J[2]![2]!];

      const sum0 = sum(yield0Emet);
      const sum90 = sum(yield90Imma);
      const sum180 = sum(yield180Rafa);
      const sum270 = sum(yield270Appa);

      expect(sum0).toBe(33);   // אֱמֶת (Emet, Truth)
      expect(sum90).toBe(21);  // אִמָּא (Imma, Mother / Origin)
      expect(sum180).toBe(18); // רָפָא (Rafa, He Heals)
      expect(sum270).toBe(30); // אַפָּא (Appa, The Father / Countenance)

      // Total energy across all 4 rotations is strictly 102 = 3 * 34
      const totalEnergy = sum0 + sum90 + sum180 + sum270;
      expect(totalEnergy).toBe(102);
      expect(totalEnergy).toBe(3 * 34);
    });

    it("should assert outer apex cells sum to 15 + 8 + 2 + 9 = 34", () => {
      // Outer apex coordinates: [(0,2), (2,3), (3,1), (1,0)]
      const apexCoords: [number, number][] = [
        [0, 2], // 15
        [2, 3], // 8
        [3, 1], // 2
        [1, 0], // 9
      ];

      const apexValues = apexCoords.map(([r, c]) => J[r]![c]!);
      expect(apexValues).toEqual([15, 8, 2, 9]);

      const apexSum = sum(apexValues);
      expect(apexSum).toBe(34); // Conserved Jupiter constant M = 34
    });
  });

  // =========================================================================
  // Section 8: Emet Modular Checksum Assertions (Task 14.7 - Zero-Knowledge MAC)
  // =========================================================================
  describe("8. Emet Modular Checksum Assertions (Task 14.7)", () => {
    // Emet (אֱמֶת) Mispar Gadol Gematria:
    // א = 1, מ = 40, ת = 400 -> 1 + 40 + 400 = 441 = 21^2
    const emetGematria = 441;
    const rootSquare = 21;

    it("should assert 441 = 21^2 is a perfect square", () => {
      expect(rootSquare * rootSquare).toBe(emetGematria);
    });

    it("should assert 441 ≡ 1 mod 22 (multiplicative identity in Z_22)", () => {
      const mod22 = ((emetGematria % 22) + 22) % 22;
      expect(mod22).toBe(1);
    });

    it("should assert 441 ≡ 33 mod 34 (Jupiter sub-harmonic constant)", () => {
      const mod34 = ((emetGematria % 34) + 34) % 34;
      expect(mod34).toBe(33);
    });

    it("should assert 441 ≡ 34 mod 37 (Genesis prime constant yields Jupiter constant)", () => {
      const mod37 = ((emetGematria % 37) + 37) % 37;
      expect(mod37).toBe(34);
    });

    it("should assert circular harmonic chain: 441 mod 37 = 34 -> 441 mod 34 = 33 -> 441 mod 22 = 1", () => {
      const step1Genesis = emetGematria % 37; // 34
      const step2Jupiter = emetGematria % step1Genesis; // 441 % 34 = 33
      const step3Identity = emetGematria % 22; // 1

      expect(step1Genesis).toBe(34);
      expect(step2Jupiter).toBe(33);
      expect(step3Identity).toBe(1);
    });
  });

  // =========================================================================
  // Section 9: D_4 Symmetries & Batch Multiplication Assertions (Tasks 14.8–14.10)
  // =========================================================================
  describe("9. D_4 Symmetries & Batch Multiplication Assertions (Tasks 14.8–14.10)", () => {
    it("should assert all 8 D_4 layouts of Harmonic square preserve magic constant M = 33", () => {
      const harmonicD4 = generateD4MagicMatrices({ type: "harmonic-33" });

      expect(harmonicD4.isMagicConstantPreserved).toBe(true);
      for (const entry of harmonicD4.entries) {
        expect(computeRowSums(entry.matrix)).toEqual([33, 33, 33, 33]);
        expect(computeColSums(entry.matrix)).toEqual([33, 33, 33, 33]);
        expect(sum(computeMainDiagonal(entry.matrix))).toBe(33);
        expect(sum(computeAntiDiagonal(entry.matrix))).toBe(33);
      }
    });

    it("should assert all 8 D_4 layouts of Jupiter square preserve magic constant M = 34", () => {
      const jupiterD4 = generateD4MagicMatrices({ type: "jupiter-34" });

      expect(jupiterD4.isMagicConstantPreserved).toBe(true);
      for (const entry of jupiterD4.entries) {
        expect(computeRowSums(entry.matrix)).toEqual([34, 34, 34, 34]);
        expect(computeColSums(entry.matrix)).toEqual([34, 34, 34, 34]);
        expect(sum(computeMainDiagonal(entry.matrix))).toBe(34);
        expect(sum(computeAntiDiagonal(entry.matrix))).toBe(34);
      }
    });

    it("should assert all 8 D_4 layouts of Harmonic square are mutually distinct", () => {
      const harmonicD4 = generateD4MagicMatrices({ type: "harmonic-33" });
      expect(harmonicD4.areAllDistinct).toBe(true);

      const hashes = new Set(harmonicD4.entries.map((e) => serializeMatrix(e.matrix)));
      expect(hashes.size).toBe(8);
    });

    it("should assert all 8 D_4 layouts of Jupiter square are mutually distinct", () => {
      const jupiterD4 = generateD4MagicMatrices({ type: "jupiter-34" });
      expect(jupiterD4.areAllDistinct).toBe(true);

      const hashes = new Set(jupiterD4.entries.map((e) => serializeMatrix(e.matrix)));
      expect(hashes.size).toBe(8);
    });

    it("should assert all 16 left and right multiplied matrices for Harmonic-33 are mutually distinct", () => {
      const result = batchMultiplyMatrixD4({ magicSquareType: "harmonic-33" });
      expect(result.areAll16Distinct).toBe(true);

      const hashes = new Set(
        result.allMatrices.map((m) => JSON.stringify(m.indexMatrix))
      );
      expect(hashes.size).toBe(16);
    });

    it("should assert all 16 left and right multiplied matrices for Jupiter-34 are mutually distinct", () => {
      const result = batchMultiplyMatrixD4({ magicSquareType: "jupiter-34" });
      expect(result.areAll16Distinct).toBe(true);

      const hashes = new Set(
        result.allMatrices.map((m) => JSON.stringify(m.indexMatrix))
      );
      expect(hashes.size).toBe(16);
    });
  });

  // =========================================================================
  // Section 10: Golem Cryptograph Assertions (Task 14.11 - The Alef Deactivation Key)
  // =========================================================================
  describe("10. Golem Cryptograph Assertions (Task 14.11: The Alef Deactivation Key)", () => {
    const J = CANONICAL_JUPITER_34;

    it("should assert active gematria is 4,144 and deactivated gematria is 4,143", () => {
      const activeGematria = 4144;
      const deactivatedGematria = 4143;
      const alefDelta = activeGematria - deactivatedGematria;

      expect(alefDelta).toBe(1); // Exactly Alef (א = 1) removed
      expect(activeGematria).toBe(16 * 7 * 37); // 16 cells * 259
      expect(4181 - activeGematria).toBe(37); // F_19 - 4144 = 37
    });

    it("should assert Jupiter sum drops from 33 (Emet) to 22 (Met), confirming 22-letter boundary", () => {
      // Emet cells on Jupiter square:
      // Alef: (2, 1) -> value 11
      // Tav:  (0, 2) -> value 15
      // Mem:  (1, 1) -> value 7
      const activeJupiterSum = J[2]![1]! + J[0]![2]! + J[1]![1]!; // 11 + 15 + 7 = 33
      expect(activeJupiterSum).toBe(33);

      // Deactivated Met (removing cell (2,1) Alef):
      const deactivatedJupiterSum = J[0]![2]! + J[1]![1]!; // 15 + 7 = 22
      expect(deactivatedJupiterSum).toBe(22);

      // Jupiter delta is cell value 11
      const jupiterDelta = activeJupiterSum - deactivatedJupiterSum;
      expect(jupiterDelta).toBe(11);
      expect(jupiterDelta).toBe(J[2]![1]!);

      // Deactivated sum precisely matches the 22-letter Hebrew alphabet boundary
      expect(deactivatedJupiterSum).toBe(STANDARD_HEBREW_ALPHABET_22.length);
    });

    it("should assert spatial bypass: deactivated path routes directly from Keystone (0, 2)ת to Inner Sanctuary (1, 1)מ via Δ(+1, -1), skipping (2, 1)א", () => {
      const keystone = { row: 0, col: 2 }; // Tav
      const sanctuary = { row: 1, col: 1 }; // Mem
      const alefNode = { row: 2, col: 1 }; // Alef

      const deltaRow = sanctuary.row - keystone.row;
      const deltaCol = sanctuary.col - keystone.col;

      expect(deltaRow).toBe(1);  // +1
      expect(deltaCol).toBe(-1); // -1

      // Verifies step lands directly on Sanctuary Mem skipping (2,1) Alef
      expect(keystone.row + deltaRow).toBe(sanctuary.row);
      expect(keystone.col + deltaCol).toBe(sanctuary.col);
      expect(sanctuary.row).not.toBe(alefNode.row);
    });

    it("should assert liturgical crown shifts from 620 (Keter) to 619 (irreducible prime)", () => {
      const appa = 82;   // אַפָּא = 1 + 80 + 1
      const vAmen = 97;  // וְאָמֵן = 6 + 1 + 40 + 50

      // Active: אַפָּא אֱמֶת וְאָמֵן = 82 + 441 + 97 = 620 = כֶּתֶר (Keter)
      const emet = 441;
      const crownActive = appa + emet + vAmen;
      expect(crownActive).toBe(620);

      // Deactivated: אַפָּא מֵת וְאָמֵן = 82 + 440 + 97 = 619
      const met = 440;
      const crownDeactivated = appa + met + vAmen;
      expect(crownDeactivated).toBe(619); // Irreducible prime 619

      expect(crownActive - crownDeactivated).toBe(1);
    });
  });
});
