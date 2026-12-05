import { describe, expect, it } from "bun:test";
import { decryptMatrixByMagicSquare } from "./decrypt-matrix-by-magic-square.ts";
import type {
  Matrix2D,
  DecryptMatrixByMagicSquareParams,
  DecryptMatrixByMagicSquareResult,
  DecryptDirection,
} from "./decrypt-matrix-by-magic-square.types.ts";
import { STANDARD_HEBREW_ALPHABET_22 } from "./decrypt-matrix-by-magic-square.types.ts";
import {
  generateMagicSquareMatrix,
  computeDeterminant,
} from "../generate-magic-square-matrix/index.ts";

// ============================================================================
// Mathematical Test Helpers & Operators
// ============================================================================

/**
 * Pure helper to compute row sums of a 2D matrix.
 */
function computeRowSums(matrix: Matrix2D<number>): number[] {
  return matrix.map((row) => row.reduce((acc, val) => acc + val, 0));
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
  return matrix.reduce(
    (acc, row) => acc + row.reduce((rAcc, val) => rAcc + val, 0),
    0
  );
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
 * Pure helper to multiply two matrices over the real/integer domain: C = A · B.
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
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += a[r]![k]! * b[k]![c]!;
      }
      row[c] = sum;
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
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += a[r]![k]! * b[k]![c]!;
      }
      const rem = ((sum % modulus) + modulus) % modulus;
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
 * Supported dihedral group D_4 symmetries of a 4x4 square matrix:
 * - R0: Identity (0°)
 * - R90: Clockwise rotation 90°
 * - R180: Half-turn rotation 180°
 * - R270: Clockwise rotation 270°
 * - FV: Vertical reflection across horizontal midline
 * - FH: Horizontal reflection across vertical midline
 * - T: Transposition across main diagonal
 * - FA: Anti-diagonal reflection
 */
type D4Symmetry = "R0" | "R90" | "R180" | "R270" | "FV" | "FH" | "T" | "FA";

/**
 * Pure helper to apply a D_4 dihedral transformation to a 4x4 matrix.
 */
function applyD4Transformation(
  matrix: Matrix2D<number>,
  symmetry: D4Symmetry
): Matrix2D<number> {
  const n = matrix.length;
  const result: number[][] = Array.from({ length: n }, () => new Array(n));

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      switch (symmetry) {
        case "R0":
          result[r]![c] = matrix[r]![c]!;
          break;
        case "R90":
          result[c]![n - 1 - r] = matrix[r]![c]!;
          break;
        case "R180":
          result[n - 1 - r]![n - 1 - c] = matrix[r]![c]!;
          break;
        case "R270":
          result[n - 1 - c]![r] = matrix[r]![c]!;
          break;
        case "FV":
          result[n - 1 - r]![c] = matrix[r]![c]!;
          break;
        case "FH":
          result[r]![n - 1 - c] = matrix[r]![c]!;
          break;
        case "T":
          result[c]![r] = matrix[r]![c]!;
          break;
        case "FA":
          result[n - 1 - c]![n - 1 - r] = matrix[r]![c]!;
          break;
      }
    }
  }

  return result;
}

/**
 * Pure helper to serialize a 2D matrix to a deterministic string hash.
 */
function serializeMatrix(matrix: Matrix2D<any>): string {
  return matrix.map((row) => row.join(",")).join(";");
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
const H: Matrix2D<number> = [
  [16,  6, 21, 13],
  [16, 12,  0,  6],
  [12,  0, 16, 12],
  [12, 19, 13, 16],
];

/**
 * Canonical Revelation Line 2 Hebrew Gematria Matrix H_gem:
 * Mispar Gadol values totaling exactly 3,916.
 */
const H_gem: Matrix2D<number> = [
  [800,   7, 400,  50],
  [800,  40,   1,   7],
  [ 40,   1,  80, 600],
  [ 40, 200,  50, 800],
];

/**
 * Canonical Harmonic-33 Magic Square S (Order 4, Solution A, M = 33):
 * S = [[ 0,  1, 13, 19],
 *      [11, 15,  3,  4],
 *      [16,  5, 10,  2],
 *      [ 6, 12,  7,  8]]
 */
const S: Matrix2D<number> = generateMagicSquareMatrix({
  type: "harmonic-33",
}).matrix;

/**
 * Canonical Agrippa / Dürer Jupiter Magic Square J (Order 4, M = 34):
 * J = [[ 4, 14, 15,  1],
 *      [ 9,  7,  6, 12],
 *      [ 5, 11, 10,  8],
 *      [16,  2,  3, 13]]
 */
const J: Matrix2D<number> = generateMagicSquareMatrix({
  type: "jupiter-34",
}).matrix;

/**
 * Canonical Saturn Magic Square (Order 3, Lo Shu, M = 15):
 */
const SATURN_3x3: Matrix2D<number> = generateMagicSquareMatrix({
  type: "saturn-15",
}).matrix;

// ============================================================================
// Test Suite: decryptMatrixByMagicSquare (Phase 14: Task 14.4)
// ============================================================================

describe("decryptMatrixByMagicSquare (Phase 14: Task 14.4)", () => {
  // =========================================================================
  // Section 1: Decrypted Grid Assertions (S · H mod 22) [Task 14.4 Core Contract]
  // =========================================================================
  describe("1. Decrypted Grid Assertions (S · H mod 22)", () => {
    it("should decrypt canonical matrix H with harmonic square S mod 22 via default left multiplication", () => {
      const result: DecryptMatrixByMagicSquareResult =
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: 22,
        });

      // Contract metadata
      expect(result.modulus).toBe(22);
      expect(result.direction).toBe("left");

      // Master Invariant 2: Exact numerical index matrix
      expect(result.indexMatrix).toEqual([
        [ 4, 21, 15,  4],
        [16, 14,  1,  3],
        [18, 18, 16, 16],
        [ 6,  2, 12, 10],
      ]);

      // Master Invariant 2: Exact character matrix
      expect(result.characterMatrix).toEqual([
        ["ה", "ת", "ע", "ה"],
        ["פ", "ס", "ב", "ד"],
        ["ק", "ק", "פ", "פ"],
        ["ז", "ג", "מ", "כ"],
      ]);
    });

    it("should yield identical result when direction is explicitly set to 'left'", () => {
      const defaultResult = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
      });

      const explicitLeftResult = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
        direction: "left",
      });

      expect(explicitLeftResult.indexMatrix).toEqual(defaultResult.indexMatrix);
      expect(explicitLeftResult.characterMatrix).toEqual(
        defaultResult.characterMatrix
      );
      expect(explicitLeftResult.direction).toBe("left");
    });

    it("should return deeply frozen immutable structures", () => {
      const result = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
      });

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.indexMatrix)).toBe(true);
      expect(result.indexMatrix.every((row) => Object.isFrozen(row))).toBe(true);
      expect(Object.isFrozen(result.characterMatrix)).toBe(true);
      expect(
        result.characterMatrix.every((row) => Object.isFrozen(row))
      ).toBe(true);
    });

    it("should verify structural row, column, and diagonal sums of the decrypted grid", () => {
      const result = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
      });

      const indexGrid = result.indexMatrix;

      // Row sums: [44, 34, 68, 30]
      const rowSums = computeRowSums(indexGrid);
      expect(rowSums).toEqual([44, 34, 68, 30]);

      // Invariant: Row 1 sum equals Jupiter constant M = 34!
      expect(rowSums[1]).toBe(34);

      // Invariant: Row 2 sum equals 2 * 34 = 68!
      expect(rowSums[2]).toBe(68);

      // Invariant: Row 0 sum is 44 = 2 * 22 (0 mod 22)!
      expect(rowSums[0]).toBe(44);

      // Column sums: [44, 55, 44, 33]
      const colSums = computeColSums(indexGrid);
      expect(colSums).toEqual([44, 55, 44, 33]);

      // Invariant: Column 3 sum equals Harmonic constant M = 33!
      expect(colSums[3]).toBe(33);

      // Invariant: Column 1 sum is 55 = 5 * 11!
      expect(colSums[1]).toBe(55);

      // Grand total sum is exactly 176 = 16 * 11 = 4 * 44
      const grandTotal = computeMatrixSum(indexGrid);
      expect(grandTotal).toBe(176);
      expect(grandTotal % 22).toBe(0);

      // Diagonal sums
      const mainDiag = computeMainDiagonal(indexGrid);
      const antiDiag = computeAntiDiagonal(indexGrid);
      expect(mainDiag.reduce((a, b) => a + b, 0)).toBe(44); // [4, 14, 16, 10] -> 44
      expect(antiDiag.reduce((a, b) => a + b, 0)).toBe(29); // [4, 1, 18, 6] -> 29

      // Corner cells: (0,0)=4, (0,3)=4, (3,0)=6, (3,3)=10
      const cornerSum =
        indexGrid[0]![0]! +
        indexGrid[0]![3]! +
        indexGrid[3]![0]! +
        indexGrid[3]![3]!;
      expect(cornerSum).toBe(24);

      // Central sanctuary quad {(1,1), (1,2), (2,1), (2,2)}: 14 + 1 + 18 + 16 = 49 = 7^2
      const sanctuarySum =
        indexGrid[1]![1]! +
        indexGrid[1]![2]! +
        indexGrid[2]![1]! +
        indexGrid[2]![2]!;
      expect(sanctuarySum).toBe(49);
    });

    it("should verify extraction of the Ezekiel 9 prophetic vocabulary cluster in character grid", () => {
      const result = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
      });

      const grid = result.characterMatrix;

      // 1. קֶסֶת [H7083] "The Scribe's Inkhorn" - Column 1 Bottom-to-Top (BTT)
      // (3,1)ג -> (2,1)ק -> (1,1)ס -> (0,1)ת
      const qesetLetters = [
        grid[2]![1]!, // ק
        grid[1]![1]!, // ס
        grid[0]![1]!, // ת
      ].join("");
      expect(qesetLetters).toBe("קסת");
      expect(grid[3]![1]!).toBe("ג"); // Origin anchor Gimel

      // 2. פָּדָה [H6299] "To Redeem / Ransom" - Column 3 Bottom-to-Top (BTT)
      // (3,3)כ -> (2,3)פ -> (1,3)ד -> (0,3)ה
      const padahLetters = [
        grid[2]![3]!, // פ
        grid[1]![3]!, // ד
        grid[0]![3]!, // ה
      ].join("");
      expect(padahLetters).toBe("פדה");

      // 3. עַתָּה [H6258] "Now / At this Present Hour" - Row 0 Right-to-Left (RTL)
      // (0,2)ע -> (0,1)ת -> (0,0)ה
      const attahLetters = [
        grid[0]![2]!, // ע
        grid[0]![1]!, // ת
        grid[0]![0]!, // ה
      ].join("");
      expect(attahLetters).toBe("עתה");

      // 4. בַּד [H906] "White Linen" - Row 1 Left-to-Right (LTR)
      // (1,2)ב -> (1,3)ד
      const badLetters = [
        grid[1]![2]!, // ב
        grid[1]![3]!, // ד
      ].join("");
      expect(badLetters).toBe("בד");

      // 5. דַּעַת [H1847] "Divine Knowledge" - Inscribed Midpoint Diamond
      // (1,3)ד -> (0,2)ע -> (0,1)ת
      const daatLetters = [
        grid[1]![3]!, // ד
        grid[0]![2]!, // ע
        grid[0]![1]!, // ת
      ].join("");
      expect(daatLetters).toBe("דעת");

      // 6. כָּפַס [H3721] "To Rafter / Tie Together the Temple" - Main Diagonal Ascent
      // (3,3)כ -> (2,2)פ -> (1,1)ס
      const kafasLetters = [
        grid[3]![3]!, // כ
        grid[2]![2]!, // פ
        grid[1]![1]!, // ס
      ].join("");
      expect(kafasLetters).toBe("כפס");
    });
  });

  // =========================================================================
  // Section 2: Right Multiplication & Non-Commutativity
  // =========================================================================
  describe("2. Right-Multiplication Decryption & Non-Commutative Asymmetry", () => {
    it("should decrypt canonical matrix H with harmonic square S mod 22 via right multiplication (C' = H · S mod 22)", () => {
      const result: DecryptMatrixByMagicSquareResult =
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: 22,
          direction: "right",
        });

      expect(result.modulus).toBe(22);
      expect(result.direction).toBe("right");

      // Expected right-multiplication index matrix:
      // Row 0: [18, 15, 21, 12]
      // Row 1: [14,  4,  0,  4]
      // Row 2: [20, 16,  4,  4]
      // Row 3: [ 7,  4, 15, 18]
      expect(result.indexMatrix).toEqual([
        [18, 15, 21, 12],
        [14,  4,  0,  4],
        [20, 16,  4,  4],
        [ 7,  4, 15, 18],
      ]);

      // Mapped characters:
      // 18=ק, 15=ע, 21=ת, 12=מ
      // 14=ס, 4=ה,  0=א,  4=ה
      // 20=ש, 16=פ, 4=ה,  4=ה
      //  7=ח, 4=ה, 15=ע, 18=ק
      expect(result.characterMatrix).toEqual([
        ["ק", "ע", "ת", "מ"],
        ["ס", "ה", "א", "ה"],
        ["ש", "פ", "ה", "ה"],
        ["ח", "ה", "ע", "ק"],
      ]);
    });

    it("should mathematically demonstrate non-commutativity: (S · H) mod 22 !== (H · S) mod 22", () => {
      const leftResult = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
        direction: "left",
      });

      const rightResult = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
        direction: "right",
      });

      expect(leftResult.indexMatrix).not.toEqual(rightResult.indexMatrix);
      expect(leftResult.characterMatrix).not.toEqual(
        rightResult.characterMatrix
      );

      // Cell (0,0): left gives 4 ('ה'), right gives 18 ('ק')
      expect(leftResult.indexMatrix[0]![0]).toBe(4);
      expect(rightResult.indexMatrix[0]![0]).toBe(18);

      // Row sums differ: Left has [44, 34, 68, 30], Right has [66, 22, 44, 44]
      expect(computeRowSums(leftResult.indexMatrix)).toEqual([44, 34, 68, 30]);
      expect(computeRowSums(rightResult.indexMatrix)).toEqual([66, 22, 44, 44]);
    });
  });

  // =========================================================================
  // Section 3: Master Mathematical Proof Invariants (Laws 1 & 2)
  // =========================================================================
  describe("3. Master Mathematical Proof Invariants (Laws 1 & 2)", () => {
    it("should assert Jupiter M=34 is a singular projection operator with det(J) = 0", () => {
      // 1. All rows, columns, and diagonals sum to 34
      const rowSums = computeRowSums(J);
      const colSums = computeColSums(J);
      const mainDiag = computeMainDiagonal(J).reduce((a, b) => a + b, 0);
      const antiDiag = computeAntiDiagonal(J).reduce((a, b) => a + b, 0);

      expect(rowSums).toEqual([34, 34, 34, 34]);
      expect(colSums).toEqual([34, 34, 34, 34]);
      expect(mainDiag).toBe(34);
      expect(antiDiag).toBe(34);

      // 2. Singular projection operator: det(J) = 0
      const detJ = computeDeterminant(J);
      expect(detJ).toBe(0);
    });

    it("should assert Harmonic M=33 is invertible with det(S) = 10,857 = 33 * 329", () => {
      // 1. All rows, columns, and diagonals sum to 33
      const rowSums = computeRowSums(S);
      const colSums = computeColSums(S);
      const mainDiag = computeMainDiagonal(S).reduce((a, b) => a + b, 0);
      const antiDiag = computeAntiDiagonal(S).reduce((a, b) => a + b, 0);

      expect(rowSums).toEqual([33, 33, 33, 33]);
      expect(colSums).toEqual([33, 33, 33, 33]);
      expect(mainDiag).toBe(33);
      expect(antiDiag).toBe(33);

      // 2. Determinant: det(S) = 10,857 = 33 * 329
      const detS = computeDeterminant(S);
      expect(detS).toBe(10857);
      expect(detS).toBe(33 * 329);
    });

    it("should assert Unimodular Proof: det(S) ≡ +1 mod 23 in SL_4(𝔽_23)", () => {
      const detS = computeDeterminant(S);
      const mod23Residue = ((detS % 23) + 23) % 23;
      expect(mod23Residue).toBe(1);

      // Invertibility in SL_4(F_23): gcd(det(S), 23) = 1
      expect(computeGcd(detS, 23)).toBe(1);
    });

    it("should assert Bilinear Energy Conservation Law: 1^T J H_gem 1 = 34 * 3916 = 133,144", () => {
      // Grand total of H_gem is 3,916
      const hSum = computeMatrixSum(H_gem);
      expect(hSum).toBe(3916);

      // Linear matrix product J · H_gem
      const jh = multiplyMatrix(J, H_gem);
      const jhGrandTotal = computeMatrixSum(jh);

      expect(jhGrandTotal).toBe(133144);
      expect(jhGrandTotal).toBe(34 * 3916);

      // Linear matrix product H_gem · J
      const hj = multiplyMatrix(H_gem, J);
      const hjGrandTotal = computeMatrixSum(hj);

      expect(hjGrandTotal).toBe(133144);
      expect(hjGrandTotal).toBe(3916 * 34);

      // Bilinear Energy Conservation for Harmonic Square S: 33 * 3916 = 129,228
      const sh = multiplyMatrix(S, H_gem);
      const shGrandTotal = computeMatrixSum(sh);

      expect(shGrandTotal).toBe(129228);
      expect(shGrandTotal).toBe(33 * 3916);
    });

    it("should assert algebraic modular matrix laws: associativity and identity key", () => {
      const I4 = createIdentityMatrix(4);

      // Identity Key Law: (H · I) mod 22 ≡ (I · H) mod 22 ≡ H mod 22
      const idDecrypt = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: I4,
        modulus: 22,
        direction: "left",
      });

      const expectedHMod22 = H.map((row) => row.map((v) => v % 22));
      expect(idDecrypt.indexMatrix).toEqual(expectedHMod22);

      // Associativity Law over Z_22: ((S · S) · H) mod 22 ≡ (S · (S · H)) mod 22
      const sSquaredMod = multiplyMatrixMod(S, S, 22);

      const leftGrouped = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: sSquaredMod,
        modulus: 22,
        direction: "left",
      });

      const sHResult = decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
        direction: "left",
      });

      const rightGrouped = decryptMatrixByMagicSquare({
        messageMatrix: sHResult.indexMatrix,
        magicSquare: S,
        modulus: 22,
        direction: "left",
      });

      expect(leftGrouped.indexMatrix).toEqual(rightGrouped.indexMatrix);
    });
  });

  // =========================================================================
  // Section 4: Cardan Stencil Assertions (Task 14.6 - The Emet Pinwheel)
  // =========================================================================
  describe("4. Cardan Stencil Assertions (Task 14.6: The Emet Pinwheel)", () => {
    it("should assert 4 rotation yields: Emet (33), Imma (21), Rafa (18), Appa (30)", () => {
      // Rotation yields from the 4-phase rotating stencil on the Jupiter 34 square:
      // 0°:   Emet (אֱמֶת)  -> cells [(2,1), (0,2), (1,1)] -> values [11, 15, 7] -> sum = 33
      // 90°:  Imma (אִמָּא)  -> cells [(1,0), (2,0), (1,1)] -> values [ 9,  5, 7] -> sum = 21
      // 180°: Rafa (רָפָא)  -> cells [(1,2), (3,1), (2,2)] -> values [ 6,  2, 10] -> sum = 18
      // 270°: Appa (אַפָּא)  -> cells [(2,3), (1,3), (2,2)] -> values [ 8, 12, 10] -> sum = 30

      const yield0Emet = [J[2]![1]!, J[0]![2]!, J[1]![1]!]; // [11, 15, 7]
      const yield90Imma = [J[1]![0]!, J[2]![0]!, J[1]![1]!]; // [9, 5, 7]
      const yield180Rafa = [J[1]![2]!, J[3]![1]!, J[2]![2]!]; // [6, 2, 10]
      const yield270Appa = [J[2]![3]!, J[1]![3]!, J[2]![2]!]; // [8, 12, 10]

      const sum0 = yield0Emet.reduce((a, b) => a + b, 0);
      const sum90 = yield90Imma.reduce((a, b) => a + b, 0);
      const sum180 = yield180Rafa.reduce((a, b) => a + b, 0);
      const sum270 = yield270Appa.reduce((a, b) => a + b, 0);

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
      // Outer apex coordinates of the 4 rotations: [(0,2), (2,3), (3,1), (1,0)]
      const apexCoords: [number, number][] = [
        [0, 2], // 15
        [2, 3], // 8
        [3, 1], // 2
        [1, 0], // 9
      ];

      const apexValues = apexCoords.map(([r, c]) => J[r]![c]!);
      expect(apexValues).toEqual([15, 8, 2, 9]);

      const apexSum = apexValues.reduce((a, b) => a + b, 0);
      expect(apexSum).toBe(34); // Conserved Jupiter constant M = 34!
    });
  });

  // =========================================================================
  // Section 5: Emet Modular Checksum Assertions (Task 14.7 - Zero-Knowledge MAC)
  // =========================================================================
  describe("5. Emet Modular Checksum Assertions (Task 14.7)", () => {
    // Emet (אֱמֶת) Mispar Gadol Gematria:
    // א = 1, מ = 40, ת = 400 -> 1 + 40 + 400 = 441 = 21^2
    const emetGematria = 441;
    const rootSquare = 21;

    it("should assert 441 = 21^2 is a perfect square", () => {
      expect(rootSquare * rootSquare).toBe(emetGematria);
    });

    it("should assert 441 ≡ 1 mod 22 (multiplicative identity in Z_22)", () => {
      // Multiplicative identity: Preserves any multiplied modular vector
      const mod22 = ((emetGematria % 22) + 22) % 22;
      expect(mod22).toBe(1);
    });

    it("should assert 441 ≡ 33 mod 34 (Jupiter sub-harmonic constant)", () => {
      // Matches the Jupiter sequence sum of Emet (11 + 15 + 7 = 33)
      const mod34 = ((emetGematria % 34) + 34) % 34;
      expect(mod34).toBe(33);
    });

    it("should assert 441 ≡ 34 mod 37 (Genesis prime constant yields Jupiter constant)", () => {
      // Genesis prime 37 yields Jupiter magic constant 34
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
  // Section 6: D_4 Symmetries & Batch Multiplication (Tasks 14.8–14.10)
  // =========================================================================
  describe("6. D_4 Symmetries & Batch Multiplication Assertions (Tasks 14.8–14.10)", () => {
    const symmetries: D4Symmetry[] = [
      "R0",
      "R90",
      "R180",
      "R270",
      "FV",
      "FH",
      "T",
      "FA",
    ];

    it("should assert all 8 D_4 layouts of Harmonic square preserve magic constant M = 33", () => {
      for (const sym of symmetries) {
        const transformed = applyD4Transformation(S, sym);
        const rowSums = computeRowSums(transformed);
        const colSums = computeColSums(transformed);
        const mainDiag = computeMainDiagonal(transformed).reduce((a, b) => a + b, 0);
        const antiDiag = computeAntiDiagonal(transformed).reduce((a, b) => a + b, 0);

        expect(rowSums).toEqual([33, 33, 33, 33]);
        expect(colSums).toEqual([33, 33, 33, 33]);
        expect(mainDiag).toBe(33);
        expect(antiDiag).toBe(33);
      }
    });

    it("should assert all 8 D_4 layouts of Jupiter square preserve magic constant M = 34", () => {
      for (const sym of symmetries) {
        const transformed = applyD4Transformation(J, sym);
        const rowSums = computeRowSums(transformed);
        const colSums = computeColSums(transformed);
        const mainDiag = computeMainDiagonal(transformed).reduce((a, b) => a + b, 0);
        const antiDiag = computeAntiDiagonal(transformed).reduce((a, b) => a + b, 0);

        expect(rowSums).toEqual([34, 34, 34, 34]);
        expect(colSums).toEqual([34, 34, 34, 34]);
        expect(mainDiag).toBe(34);
        expect(antiDiag).toBe(34);
      }
    });

    it("should assert all 8 D_4 layouts of Harmonic square are mutually distinct", () => {
      const hashes = new Set<string>();
      for (const sym of symmetries) {
        const transformed = applyD4Transformation(S, sym);
        hashes.add(serializeMatrix(transformed));
      }
      expect(hashes.size).toBe(8);
    });

    it("should assert all 16 left and right multiplied matrices (8 left, 8 right) are mutually distinct", () => {
      const matrixHashes = new Set<string>();

      // 8 left multiplications: C_i = (S_i · H) mod 22
      for (const sym of symmetries) {
        const sTransformed = applyD4Transformation(S, sym);
        const result = decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: sTransformed,
          modulus: 22,
          direction: "left",
        });
        matrixHashes.add(`left-${serializeMatrix(result.indexMatrix)}`);
      }

      // 8 right multiplications: C'_i = (H · S_i) mod 22
      for (const sym of symmetries) {
        const sTransformed = applyD4Transformation(S, sym);
        const result = decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: sTransformed,
          modulus: 22,
          direction: "right",
        });
        matrixHashes.add(`right-${serializeMatrix(result.indexMatrix)}`);
      }

      // Assert that all 16 matrices are mutually distinct
      expect(matrixHashes.size).toBe(16);
    });
  });

  // =========================================================================
  // Section 7: Golem Cryptograph Assertions (Task 14.11)
  // =========================================================================
  describe("7. Golem Cryptograph Assertions (Task 14.11: The Alef Deactivation Key)", () => {
    it("should assert active gematria is 4,144 and deactivated gematria is 4,143", () => {
      // 10-node Eulerian circuit active vs deactivated
      const activeGematria = 4144;
      const deactivatedGematria = 4143;
      const alefDelta = activeGematria - deactivatedGematria;

      expect(alefDelta).toBe(1); // Exactly Alef (א = 1) removed!
      expect(activeGematria).toBe(16 * 7 * 37); // 16 cells * 259
      expect(4181 - activeGematria).toBe(37); // F_19 - 4144 = 37
    });

    it("should assert Jupiter sum drops from 33 (Emet) to 22 (Met), confirming 22-letter boundary", () => {
      // Coordinates of Emet on Jupiter square:
      // Alef: (2, 1) -> value 11
      // Tav:  (0, 2) -> value 15
      // Mem:  (1, 1) -> value 7
      const activeJupiterSum = J[2]![1]! + J[0]![2]! + J[1]![1]!; // 11 + 15 + 7 = 33
      expect(activeJupiterSum).toBe(33);

      // Deactivated Met (removing cell (2,1) Alef):
      const deactivatedJupiterSum = J[0]![2]! + J[1]![1]!; // 15 + 7 = 22
      expect(deactivatedJupiterSum).toBe(22);

      // Jupiter delta is exactly the cell value 11 of (2,1)
      const jupiterDelta = activeJupiterSum - deactivatedJupiterSum;
      expect(jupiterDelta).toBe(11);
      expect(jupiterDelta).toBe(J[2]![1]!);

      // Jupiter ratio: 22 / 33 = 2/3 mortal form vs 1/3 divine breath
      expect(deactivatedJupiterSum / activeJupiterSum).toBeCloseTo(2 / 3, 5);

      // Deactivated sum 22 precisely matches the 22-letter Hebrew alphabet modulus Z_22
      expect(deactivatedJupiterSum).toBe(STANDARD_HEBREW_ALPHABET_22.length);
    });

    it("should assert spatial bypass: deactivated path routes directly from Keystone (0,2) to Sanctuary (1,1) via Δ(+1,-1)", () => {
      const keystone = { row: 0, col: 2 }; // Tav
      const sanctuary = { row: 1, col: 1 }; // Mem
      const alefNode = { row: 2, col: 1 }; // Alef

      // Delta vector bypassing Alef
      const deltaRow = sanctuary.row - keystone.row;
      const deltaCol = sanctuary.col - keystone.col;

      expect(deltaRow).toBe(1);  // +1
      expect(deltaCol).toBe(-1); // -1

      // Verifies step lands directly on Sanctuary Mem without visiting (2,1) Alef
      expect(keystone.row + deltaRow).toBe(sanctuary.row);
      expect(keystone.col + deltaCol).toBe(sanctuary.col);
      expect(sanctuary.row).not.toBe(alefNode.row);
    });

    it("should assert liturgical crown shifts from 620 (Keter) to 619 (irreducible prime)", () => {
      // אַפָּא = 1 + 80 + 1 = 82
      // וְאָמֵן = 6 + 1 + 40 + 50 = 97
      const appa = 82;
      const vAmen = 97;

      // Active: אַפָּא אֱמֶת וְאָמֵן = 82 + 441 + 97 = 620 = כֶּתֶר (Keter)
      const emet = 441;
      const crownActive = appa + emet + vAmen;
      expect(crownActive).toBe(620); // Keter (The Crown)

      // Deactivated: אַפָּא מֵת וְאָמֵן = 82 + 440 + 97 = 619
      const met = 440;
      const crownDeactivated = appa + met + vAmen;
      expect(crownDeactivated).toBe(619); // Irreducible prime 619

      expect(crownActive - crownDeactivated).toBe(1);
    });
  });

  // =========================================================================
  // Section 8: Custom Alphabets, Modular Rings & Parameter Handling
  // =========================================================================
  describe("8. Custom Alphabets, Modular Rings & Parameter Handling", () => {
    it("should support custom 26-letter Latin alphabet decryption with modulus 26", () => {
      const LATIN_26 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

      const msg: Matrix2D<number> = [
        [3, 4],
        [5, 6],
      ];
      const key: Matrix2D<number> = [
        [1, 2],
        [3, 5],
      ];

      // Left multiplication: key · msg mod 26
      // row 0: [1*3 + 2*5, 1*4 + 2*6] = [13, 16] -> [13 mod 26 = 13 ('N'), 16 mod 26 = 16 ('Q')]
      // row 1: [3*3 + 5*5, 3*4 + 5*6] = [34, 42] -> [34 mod 26 = 8 ('I'), 42 mod 26 = 16 ('Q')]
      const result = decryptMatrixByMagicSquare({
        messageMatrix: msg,
        magicSquare: key,
        modulus: 26,
        alphabet: LATIN_26,
      });

      expect(result.modulus).toBe(26);
      expect(result.indexMatrix).toEqual([
        [13, 16],
        [ 8, 16],
      ]);
      expect(result.characterMatrix).toEqual([
        ["N", "Q"],
        ["I", "Q"],
      ]);
    });

    it("should support 3x3 Saturn magic square decrypting 3x3 message matrix mod 22", () => {
      const msg3x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      const result = decryptMatrixByMagicSquare({
        messageMatrix: msg3x3,
        magicSquare: SATURN_3x3,
        modulus: 22,
      });

      expect(result.indexMatrix.length).toBe(3);
      expect(result.indexMatrix[0]!.length).toBe(3);
      expect(result.characterMatrix.length).toBe(3);
      expect(result.characterMatrix[0]!.length).toBe(3);

      // Verify each mapped character matches STANDARD_HEBREW_ALPHABET_22
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = result.indexMatrix[r]![c]!;
          expect(result.characterMatrix[r]![c]).toBe(
            STANDARD_HEBREW_ALPHABET_22[idx]
          );
        }
      }
    });

    it("should wrap negative numbers canonically into [0, modulus - 1]", () => {
      const negMsg: Matrix2D<number> = [
        [-1, -2],
        [-3, -4],
      ];
      const id2 = createIdentityMatrix(2);

      const result = decryptMatrixByMagicSquare({
        messageMatrix: negMsg,
        magicSquare: id2,
        modulus: 22,
      });

      // -1 mod 22 = 21 ('ת')
      // -2 mod 22 = 20 ('ש')
      // -3 mod 22 = 19 ('ר')
      // -4 mod 22 = 18 ('ק')
      expect(result.indexMatrix).toEqual([
        [21, 20],
        [19, 18],
      ]);
      expect(result.characterMatrix).toEqual([
        ["ת", "ש"],
        ["ר", "ק"],
      ]);
    });

    it("should not mutate the input message or key matrices", () => {
      const msgCopy = H.map((row) => [...row]);
      const sCopy = S.map((row) => [...row]);

      decryptMatrixByMagicSquare({
        messageMatrix: H,
        magicSquare: S,
        modulus: 22,
      });

      expect(H).toEqual(msgCopy);
      expect(S).toEqual(sCopy);
    });
  });

  // =========================================================================
  // Section 9: Error Handling & Validation
  // =========================================================================
  describe("9. Error Handling & Validation", () => {
    it("should throw error if modulus is non-positive (<= 0)", () => {
      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: 0,
        })
      ).toThrow();

      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: -22,
        })
      ).toThrow();
    });

    it("should throw error if modulus is non-integer or non-finite", () => {
      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: 22.5,
        })
      ).toThrow();

      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: NaN,
        })
      ).toThrow();

      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: Infinity,
        })
      ).toThrow();
    });

    it("should throw error if messageMatrix is empty", () => {
      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: [],
          magicSquare: S,
          modulus: 22,
        })
      ).toThrow();

      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: [[]],
          magicSquare: S,
          modulus: 22,
        })
      ).toThrow();
    });

    it("should throw error if magicSquare is empty", () => {
      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: [],
          modulus: 22,
        })
      ).toThrow();

      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: [[]],
          modulus: 22,
        })
      ).toThrow();
    });

    it("should throw error if matrix dimensions mismatch", () => {
      const matrix3x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      // 4x4 magic square cannot multiply 3x3 message matrix
      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: matrix3x3,
          magicSquare: S,
          modulus: 22,
        })
      ).toThrow();
    });

    it("should throw error if messageMatrix is ragged", () => {
      const raggedMsg: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6],
        [7, 8, 9, 10],
        [11, 12, 13, 14],
      ];

      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: raggedMsg,
          magicSquare: S,
          modulus: 22,
        })
      ).toThrow();
    });

    it("should throw error if custom alphabet length is insufficient for the modulus", () => {
      const shortAlphabet = ["A", "B", "C"]; // length 3, but modulus is 5
      const msg: Matrix2D<number> = [[1, 2], [3, 4]];
      const key: Matrix2D<number> = [[1, 0], [0, 1]];

      expect(() =>
        decryptMatrixByMagicSquare({
          messageMatrix: msg,
          magicSquare: key,
          modulus: 5,
          alphabet: shortAlphabet,
        })
      ).toThrow();
    });
  });
});
