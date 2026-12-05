import { describe, expect, it } from "bun:test";
import { generateMagicSquareMatrix } from "./generate-magic-square-matrix.ts";
import type {
  GenerateMagicSquareMatrixParams,
  MagicSquareMatrixResult,
  MagicSquareType,
  Matrix2D,
} from "./generate-magic-square-matrix.types.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

/**
 * Pure mathematical test helper to compute the sum of an array of numbers.
 */
function sum(nums: readonly number[]): number {
  return nums.reduce((acc, val) => acc + val, 0);
}

/**
 * Pure mathematical test helper to compute row sums of a 2D matrix.
 */
function computeRowSums(matrix: Matrix2D<number>): number[] {
  return matrix.map((row) => sum(row));
}

/**
 * Pure mathematical test helper to compute column sums of a 2D matrix.
 */
function computeColSums(matrix: Matrix2D<number>): number[] {
  const numCols = matrix[0]?.length ?? 0;
  return Array.from({ length: numCols }, (_, colIdx) =>
    matrix.reduce((acc, row) => acc + (row[colIdx] ?? 0), 0)
  );
}

/**
 * Pure mathematical test helper to extract main diagonal elements (top-left to bottom-right).
 */
function computeMainDiagonal(matrix: Matrix2D<number>): number[] {
  return matrix.map((row, idx) => row[idx]!);
}

/**
 * Pure mathematical test helper to extract anti-diagonal elements (top-right to bottom-left).
 */
function computeAntiDiagonal(matrix: Matrix2D<number>): number[] {
  const n = matrix.length;
  return matrix.map((row, idx) => row[n - 1 - idx]!);
}

/**
 * Pure mathematical test helper to compute the sum of all elements in a matrix.
 */
function computeGrandTotal(matrix: Matrix2D<number>): number {
  return matrix.reduce((acc, row) => acc + sum(row), 0);
}

/**
 * Pure mathematical test helper to compute the exact determinant of an n x n matrix
 * using recursive cofactor expansion.
 */
function computeDeterminant(matrix: Matrix2D<number>): number {
  const n = matrix.length;
  if (n === 0) return 1;
  if (n === 1) return matrix[0]![0]!;
  if (n === 2) {
    return matrix[0]![0]! * matrix[1]![1]! - matrix[0]![1]! * matrix[1]![0]!;
  }
  let det = 0;
  for (let c = 0; c < n; c++) {
    const submatrix: number[][] = matrix
      .slice(1)
      .map((row) => row.filter((_, colIdx) => colIdx !== c));
    const sign = c % 2 === 0 ? 1 : -1;
    det += sign * matrix[0]![c]! * computeDeterminant(submatrix);
  }
  return det;
}

/**
 * Pure mathematical test helper to compute matrix multiplication (A · B).
 */
function multiplyMatrices(
  a: Matrix2D<number>,
  b: Matrix2D<number>
): Matrix2D<number> {
  const rowsA = a.length;
  const colsA = a[0]?.length ?? 0;
  const colsB = b[0]?.length ?? 0;
  const result: number[][] = [];

  for (let r = 0; r < rowsA; r++) {
    const row: number[] = [];
    for (let c = 0; c < colsB; c++) {
      let cell = 0;
      for (let k = 0; k < colsA; k++) {
        cell += a[r]![k]! * b[k]![c]!;
      }
      row.push(cell);
    }
    result.push(row);
  }
  return result;
}

/**
 * Pure mathematical test helper to compute the bilinear form sum: 1^T · M · 1
 */
function computeBilinearEnergy(matrix: Matrix2D<number>): number {
  return computeGrandTotal(matrix);
}

describe("generateMagicSquareMatrix (Phase 14: Task 14.1)", () => {
  // =========================================================================
  // 1. Default Invocations & Factory Contracts
  // =========================================================================
  describe("Default Invocations & Contract Validation", () => {
    it("should be a callable function", () => {
      expect(typeof generateMagicSquareMatrix).toBe("function");
    });

    it("should default to 'jupiter-34' when invoked with no arguments", () => {
      const result: MagicSquareMatrixResult = generateMagicSquareMatrix();

      expect(result).toBeDefined();
      expect(result.magicConstant).toBe(34);
      expect(result.grandTotal).toBe(136);
      expect(result.matrix.length).toBe(4);
      expect(result.matrix[0]?.length).toBe(4);
      expect(result.isSingular).toBe(true);
      expect(result.isUnimodularMod23).toBe(false);
    });

    it("should default to 'jupiter-34' when invoked with an empty params object", () => {
      const result: MagicSquareMatrixResult = generateMagicSquareMatrix({});

      expect(result.magicConstant).toBe(34);
      expect(result.grandTotal).toBe(136);
      expect(result.matrix).toEqual([
        [4, 14, 15, 1],
        [9, 7, 6, 12],
        [5, 11, 10, 8],
        [16, 2, 3, 13],
      ]);
    });

    it("should throw a descriptive error when an unsupported square type is requested", () => {
      expect(() => {
        generateMagicSquareMatrix({ type: "mars-65" as unknown as MagicSquareType });
      }).toThrow(/unsupported|invalid/i);
    });
  });

  // =========================================================================
  // 2. Jupiter-34 Archetype (M = 34, Agrippa Standard)
  // =========================================================================
  describe("Jupiter-34 Archetype (M = 34, Order 4, Agrippa Standard)", () => {
    const canonicalJupiterGrid: Matrix2D<number> = [
      [4, 14, 15, 1],
      [9, 7, 6, 12],
      [5, 11, 10, 8],
      [16, 2, 3, 13],
    ];

    it("should generate the exact Agrippa / Dürer Jupiter matrix", () => {
      const result: MagicSquareMatrixResult = generateMagicSquareMatrix({
        type: "jupiter-34",
      });

      expect(result.matrix).toEqual(canonicalJupiterGrid);
      expect(result.matrix.length).toBe(4);
      expect(result.matrix.every((row) => row.length === 4)).toBe(true);
    });

    it("should assert all rows sum exactly to M = 34", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });
      const rowSums = computeRowSums(result.matrix);

      expect(rowSums).toEqual([34, 34, 34, 34]);
      expect(result.matrix[0]![0]! + result.matrix[0]![1]! + result.matrix[0]![2]! + result.matrix[0]![3]!).toBe(34);
      expect(result.matrix[1]![0]! + result.matrix[1]![1]! + result.matrix[1]![2]! + result.matrix[1]![3]!).toBe(34);
      expect(result.matrix[2]![0]! + result.matrix[2]![1]! + result.matrix[2]![2]! + result.matrix[2]![3]!).toBe(34);
      expect(result.matrix[3]![0]! + result.matrix[3]![1]! + result.matrix[3]![2]! + result.matrix[3]![3]!).toBe(34);
    });

    it("should assert all columns sum exactly to M = 34", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });
      const colSums = computeColSums(result.matrix);

      expect(colSums).toEqual([34, 34, 34, 34]);
      expect(result.matrix[0]![0]! + result.matrix[1]![0]! + result.matrix[2]![0]! + result.matrix[3]![0]!).toBe(34);
      expect(result.matrix[0]![1]! + result.matrix[1]![1]! + result.matrix[2]![1]! + result.matrix[3]![1]!).toBe(34);
      expect(result.matrix[0]![2]! + result.matrix[1]![2]! + result.matrix[2]![2]! + result.matrix[3]![2]!).toBe(34);
      expect(result.matrix[0]![3]! + result.matrix[1]![3]! + result.matrix[2]![3]! + result.matrix[3]![3]!).toBe(34);
    });

    it("should assert both primary corner diagonals sum to M = 34", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });
      const mainDiag = computeMainDiagonal(result.matrix);
      const antiDiag = computeAntiDiagonal(result.matrix);

      expect(mainDiag).toEqual([4, 7, 10, 13]);
      expect(sum(mainDiag)).toBe(34);

      expect(antiDiag).toEqual([1, 6, 11, 16]);
      expect(sum(antiDiag)).toBe(34);
    });

    it("should assert grand total sum is 136 (Hismael = 136 = 16*17/2)", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });

      expect(result.grandTotal).toBe(136);
      expect(computeGrandTotal(result.matrix)).toBe(136);
      expect(result.magicConstant * 4).toBe(136);
      expect((16 * 17) / 2).toBe(136);
    });

    it("should assert distinct 16 consecutive numbers from 1 to 16 without repetitions", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });
      const expectedNumberSet = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

      expect(result.numberSet).toEqual(expectedNumberSet);
      expect(result.numberSet.length).toBe(16);

      const flattened = result.matrix.flat();
      expect(flattened.length).toBe(16);
      expect(new Set(flattened).size).toBe(16);
      expect([...flattened].sort((a, b) => a - b)).toEqual(expectedNumberSet);
    });

    it("should assert determinant is 0 and mark isSingular as true (singular projection operator)", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });

      expect(result.determinant).toBe(0);
      expect(computeDeterminant(result.matrix)).toBe(0);
      expect(result.isSingular).toBe(true);
    });

    it("should assert isUnimodularMod23 is false (0 mod 23 !== 1)", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });

      expect(result.isUnimodularMod23).toBe(false);
      expect(result.determinant % 23).not.toBe(1);
    });

    it("should satisfy classical Agrippa subgrid and corner symmetries", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });
      const m = result.matrix;

      // 4 corner cells sum to 34: 4 + 1 + 16 + 13 = 34
      const cornerSum = m[0]![0]! + m[0]![3]! + m[3]![0]! + m[3]![3]!;
      expect(cornerSum).toBe(34);

      // Center 2x2 core quad sums to 34: 7 + 6 + 11 + 10 = 34
      const centerQuadSum = m[1]![1]! + m[1]![2]! + m[2]![1]! + m[2]![2]!;
      expect(centerQuadSum).toBe(34);

      // Opposite flank pairs sum to 34:
      const topBottomFlankSum = (m[0]![1]! + m[0]![2]!) + (m[3]![1]! + m[3]![2]!); // (14+15) + (2+3) = 29 + 5 = 34
      const leftRightFlankSum = (m[1]![0]! + m[2]![0]!) + (m[1]![3]! + m[2]![3]!); // (9+5) + (12+8) = 14 + 20 = 34
      expect(topBottomFlankSum).toBe(34);
      expect(leftRightFlankSum).toBe(34);

      // Four 2x2 quadrants sum to 34 each:
      const topLeftQuadrant = m[0]![0]! + m[0]![1]! + m[1]![0]! + m[1]![1]!; // 4 + 14 + 9 + 7 = 34
      const topRightQuadrant = m[0]![2]! + m[0]![3]! + m[1]![2]! + m[1]![3]!; // 15 + 1 + 6 + 12 = 34
      const bottomLeftQuadrant = m[2]![0]! + m[2]![1]! + m[3]![0]! + m[3]![1]!; // 5 + 11 + 16 + 2 = 34
      const bottomRightQuadrant = m[2]![2]! + m[2]![3]! + m[3]![2]! + m[3]![3]!; // 10 + 8 + 3 + 13 = 34
      expect(topLeftQuadrant).toBe(34);
      expect(topRightQuadrant).toBe(34);
      expect(bottomLeftQuadrant).toBe(34);
      expect(bottomRightQuadrant).toBe(34);
    });

    it("should assert Bilinear Energy Conservation with Revelation Keystone Matrix H: 1^T · J · H · 1 = 34 * 3916 = 133,144", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });
      const J = result.matrix;
      const H = CANONICAL_KEYSTONE_NUMERICAL_GRID;

      // H grand total is invariant 3916
      const hTotal = computeGrandTotal(H);
      expect(hTotal).toBe(3916);

      // Product matrix J · H
      const JH = multiplyMatrices(J, H);
      const totalJH = computeBilinearEnergy(JH);

      // Product matrix H · J
      const HJ = multiplyMatrices(H, J);
      const totalHJ = computeBilinearEnergy(HJ);

      // Law 1: Bilinear Energy Conservation Law
      // 1^T · J · H · 1 = 34 * 3916 = 133,144
      expect(totalJH).toBe(133144);
      expect(totalHJ).toBe(133144);
      expect(totalJH).toBe(34 * 3916);
      expect(totalHJ).toBe(34 * 3916);
    });

    it("should verify coordinate sequence of Emet (אֱמֶת) sums to 33 on Jupiter square", () => {
      const result = generateMagicSquareMatrix({ type: "jupiter-34" });
      const m = result.matrix;

      // Keystone coordinates:
      // Alef: (2, 1) -> value 11
      // Mem:  (1, 1) -> value 7
      // Tav:  (0, 2) -> value 15
      const alefVal = m[2]![1]!;
      const memVal = m[1]![1]!;
      const tavVal = m[0]![2]!;

      expect(alefVal).toBe(11);
      expect(memVal).toBe(7);
      expect(tavVal).toBe(15);
      expect(alefVal + memVal + tavVal).toBe(33); // Sub-harmonic constant 33!
    });
  });

  // =========================================================================
  // 3. Harmonic-33 Archetype (M = 33, Solution A)
  // =========================================================================
  describe("Harmonic-33 Archetype (M = 33, Order 4, Solution A)", () => {
    const canonicalHarmonicGrid: Matrix2D<number> = [
      [0, 1, 13, 19],
      [11, 15, 3, 4],
      [16, 5, 10, 2],
      [6, 12, 7, 8],
    ];

    it("should generate the exact Harmonic-33 Solution A matrix", () => {
      const result: MagicSquareMatrixResult = generateMagicSquareMatrix({
        type: "harmonic-33",
      });

      expect(result.matrix).toEqual(canonicalHarmonicGrid);
      expect(result.matrix.length).toBe(4);
      expect(result.matrix.every((row) => row.length === 4)).toBe(true);
    });

    it("should assert all rows sum exactly to M = 33", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });
      const rowSums = computeRowSums(result.matrix);

      expect(rowSums).toEqual([33, 33, 33, 33]);
      expect(result.matrix[0]![0]! + result.matrix[0]![1]! + result.matrix[0]![2]! + result.matrix[0]![3]!).toBe(33);
      expect(result.matrix[1]![0]! + result.matrix[1]![1]! + result.matrix[1]![2]! + result.matrix[1]![3]!).toBe(33);
      expect(result.matrix[2]![0]! + result.matrix[2]![1]! + result.matrix[2]![2]! + result.matrix[2]![3]!).toBe(33);
      expect(result.matrix[3]![0]! + result.matrix[3]![1]! + result.matrix[3]![2]! + result.matrix[3]![3]!).toBe(33);
    });

    it("should assert all columns sum exactly to M = 33", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });
      const colSums = computeColSums(result.matrix);

      expect(colSums).toEqual([33, 33, 33, 33]);
      expect(result.matrix[0]![0]! + result.matrix[1]![0]! + result.matrix[2]![0]! + result.matrix[3]![0]!).toBe(33);
      expect(result.matrix[0]![1]! + result.matrix[1]![1]! + result.matrix[2]![1]! + result.matrix[3]![1]!).toBe(33);
      expect(result.matrix[0]![2]! + result.matrix[1]![2]! + result.matrix[2]![2]! + result.matrix[3]![2]!).toBe(33);
      expect(result.matrix[0]![3]! + result.matrix[1]![3]! + result.matrix[2]![3]! + result.matrix[3]![3]!).toBe(33);
    });

    it("should assert both primary corner diagonals sum to M = 33", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });
      const mainDiag = computeMainDiagonal(result.matrix);
      const antiDiag = computeAntiDiagonal(result.matrix);

      expect(mainDiag).toEqual([0, 15, 10, 8]);
      expect(sum(mainDiag)).toBe(33);

      expect(antiDiag).toEqual([19, 3, 5, 6]);
      expect(sum(antiDiag)).toBe(33);
    });

    it("should assert grand total sum is 132 (4 * 33 = 132)", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });

      expect(result.grandTotal).toBe(132);
      expect(computeGrandTotal(result.matrix)).toBe(132);
      expect(result.magicConstant * 4).toBe(132);
    });

    it("should assert distinct 16 numbers {0..19} with gaps at 9, 14, 17, 18", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });
      const expectedNumberSet = [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 19,
      ];

      expect(result.numberSet).toEqual(expectedNumberSet);
      expect(result.numberSet.length).toBe(16);

      const flattened = result.matrix.flat();
      expect(flattened.length).toBe(16);
      expect(new Set(flattened).size).toBe(16);
      expect([...flattened].sort((a, b) => a - b)).toEqual(expectedNumberSet);

      // Verify that gaps are exactly 9, 14, 17, 18
      const missing = Array.from({ length: 20 }, (_, i) => i).filter(
        (n) => !result.numberSet.includes(n)
      );
      expect(missing).toEqual([9, 14, 17, 18]);
    });

    it("should prove determinant det(S) = 10,857 = 33 * 329", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });

      expect(result.determinant).toBe(10857);
      expect(computeDeterminant(result.matrix)).toBe(10857);

      // Factorization proof: 10,857 = 33 * 329 = 3 * 11 * 7 * 47
      expect(10857 / 33).toBe(329);
      expect(33 * 329).toBe(10857);
      expect(3 * 11 * 7 * 47).toBe(10857);
    });

    it("should assert isSingular is false (det !== 0, invertible operator)", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });

      expect(result.isSingular).toBe(false);
      expect(result.determinant).not.toBe(0);
    });

    it("should prove unimodularity in SL_4(F_23): det(S) = +1 (mod 23)", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });

      expect(result.isUnimodularMod23).toBe(true);

      // 10,857 = 472 * 23 + 1
      const quotient = Math.floor(result.determinant / 23);
      const remainder = result.determinant % 23;
      expect(quotient).toBe(472);
      expect(remainder).toBe(1);
      expect(472 * 23 + 1).toBe(10857);
    });

    it("should assert Bilinear Energy Conservation with Revelation Keystone Matrix H: 1^T · S · H · 1 = 33 * 3916 = 129,228", () => {
      const result = generateMagicSquareMatrix({ type: "harmonic-33" });
      const S = result.matrix;
      const H = CANONICAL_KEYSTONE_NUMERICAL_GRID;

      const SH = multiplyMatrices(S, H);
      const totalSH = computeBilinearEnergy(SH);

      const HS = multiplyMatrices(H, S);
      const totalHS = computeBilinearEnergy(HS);

      // Law 1: Bilinear Energy Conservation Law
      // 1^T · S · H · 1 = 33 * 3916 = 129,228
      expect(totalSH).toBe(129228);
      expect(totalHS).toBe(129228);
      expect(totalSH).toBe(33 * 3916);
      expect(totalHS).toBe(33 * 3916);
    });

    it("should demonstrate why M = 33 is impossible with consecutive integers 1..16 (Theorems 1 & 3)", () => {
      // Theorem 1: Total Sum Invariant
      // Sum(1..16) = 136 -> M = 136 / 4 = 34 != 33
      const consecutiveSum = Array.from({ length: 16 }, (_, i) => i + 1).reduce(
        (a, b) => a + b,
        0
      );
      expect(consecutiveSum).toBe(136);
      expect(consecutiveSum / 4).toBe(34);

      // Theorem 3: Parity law for consecutive sequence starting at x:
      // M(x) = 4x + 34 = 2(2x + 17), which is strictly even for all integer x.
      // An odd magic constant (M = 33) strictly requires non-consecutive integers including 0.
      for (let x = -5; x <= 5; x++) {
        const magicConst = 4 * x + 34;
        expect(magicConst % 2).toBe(0); // Always even!
      }
    });

    it("should verify coordinate sequence of Emet (אֱמֶת) is invariant at 33 across both squares", () => {
      const resultHarmonic = generateMagicSquareMatrix({ type: "harmonic-33" });
      const resultJupiter = generateMagicSquareMatrix({ type: "jupiter-34" });

      const s = resultHarmonic.matrix;
      const j = resultJupiter.matrix;

      // Keystone coordinates: Alef (2, 1), Mem (1, 1), Tav (0, 2)
      const emetHarmonicSum = s[2]![1]! + s[1]![1]! + s[0]![2]!; // 5 + 15 + 13 = 33
      const emetJupiterSum = j[2]![1]! + j[1]![1]! + j[0]![2]!;  // 11 + 7 + 15 = 33

      expect(emetHarmonicSum).toBe(33);
      expect(emetJupiterSum).toBe(33);
      expect(emetHarmonicSum).toBe(emetJupiterSum);
    });
  });

  // =========================================================================
  // 4. Saturn-15 Archetype (M = 15, Classical Order 3)
  // =========================================================================
  describe("Saturn-15 Archetype (M = 15, Order 3, Classical Lo Shu / Agrippa)", () => {
    const canonicalSaturnGrid: Matrix2D<number> = [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ];

    it("should generate the exact classical 3x3 Saturn matrix", () => {
      const result: MagicSquareMatrixResult = generateMagicSquareMatrix({
        type: "saturn-15",
      });

      expect(result.matrix).toEqual(canonicalSaturnGrid);
      expect(result.matrix.length).toBe(3);
      expect(result.matrix.every((row) => row.length === 3)).toBe(true);
    });

    it("should assert all rows sum exactly to M = 15", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });
      const rowSums = computeRowSums(result.matrix);

      expect(rowSums).toEqual([15, 15, 15]);
      expect(result.matrix[0]![0]! + result.matrix[0]![1]! + result.matrix[0]![2]!).toBe(15);
      expect(result.matrix[1]![0]! + result.matrix[1]![1]! + result.matrix[1]![2]!).toBe(15);
      expect(result.matrix[2]![0]! + result.matrix[2]![1]! + result.matrix[2]![2]!).toBe(15);
    });

    it("should assert all columns sum exactly to M = 15", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });
      const colSums = computeColSums(result.matrix);

      expect(colSums).toEqual([15, 15, 15]);
      expect(result.matrix[0]![0]! + result.matrix[1]![0]! + result.matrix[2]![0]!).toBe(15);
      expect(result.matrix[0]![1]! + result.matrix[1]![1]! + result.matrix[2]![1]!).toBe(15);
      expect(result.matrix[0]![2]! + result.matrix[1]![2]! + result.matrix[2]![2]!).toBe(15);
    });

    it("should assert both primary corner diagonals sum to M = 15", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });
      const mainDiag = computeMainDiagonal(result.matrix);
      const antiDiag = computeAntiDiagonal(result.matrix);

      expect(mainDiag).toEqual([4, 5, 6]);
      expect(sum(mainDiag)).toBe(15);

      expect(antiDiag).toEqual([2, 5, 8]);
      expect(sum(antiDiag)).toBe(15);
    });

    it("should assert grand total sum is 45 (15 * 3 = 45 = 9*10/2)", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });

      expect(result.grandTotal).toBe(45);
      expect(computeGrandTotal(result.matrix)).toBe(45);
      expect(result.magicConstant * 3).toBe(45);
      expect((9 * 10) / 2).toBe(45);
    });

    it("should assert distinct numbers 1 to 9 without repetitions", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });
      const expectedNumberSet = [1, 2, 3, 4, 5, 6, 7, 8, 9];

      expect(result.numberSet).toEqual(expectedNumberSet);
      expect(result.numberSet.length).toBe(9);

      const flattened = result.matrix.flat();
      expect(flattened.length).toBe(9);
      expect(new Set(flattened).size).toBe(9);
      expect([...flattened].sort((a, b) => a - b)).toEqual(expectedNumberSet);
    });

    it("should assert determinant has absolute value 360 and isSingular is false", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });

      expect(Math.abs(result.determinant)).toBe(360);
      expect(computeDeterminant(result.matrix)).toBe(360);
      expect(result.isSingular).toBe(false);
    });

    it("should assert isUnimodularMod23 is false (360 mod 23 === 15 !== 1)", () => {
      const result = generateMagicSquareMatrix({ type: "saturn-15" });

      expect(result.isUnimodularMod23).toBe(false);
      expect(Math.abs(result.determinant) % 23).toBe(15);
    });
  });

  // =========================================================================
  // 5. Deep Immutability & Defensive Freezing
  // =========================================================================
  describe("Deep Immutability & Defensive Freezing", () => {
    const types: MagicSquareType[] = [
      "jupiter-34",
      "harmonic-33",
      "saturn-15",
    ];

    it.each(types)(
      "should return frozen result container and nested matrix rows for %s",
      (type: MagicSquareType) => {
        const result: MagicSquareMatrixResult = generateMagicSquareMatrix({ type });

        // Root container is frozen
        expect(Object.isFrozen(result)).toBe(true);

        // Matrix array is frozen
        expect(Object.isFrozen(result.matrix)).toBe(true);

        // Every row in the matrix is frozen
        result.matrix.forEach((row: readonly number[]) => {
          expect(Object.isFrozen(row)).toBe(true);
        });

        // NumberSet array is frozen
        expect(Object.isFrozen(result.numberSet)).toBe(true);
      }
    );

    it("should prevent mutation of the matrix structure or elements in strict mode", () => {
      const result: MagicSquareMatrixResult = generateMagicSquareMatrix({ type: "jupiter-34" });

      expect(() => {
        (result.matrix as unknown as number[][])[0] = [0, 0, 0, 0];
      }).toThrow();

      expect(() => {
        (result.matrix[0] as unknown as number[])[0] = 999;
      }).toThrow();

      expect(() => {
        (result.numberSet as unknown as number[]).push(999);
      }).toThrow();
    });

    it("should guarantee referential stability and idempotency across repeated invocations", () => {
      const run1 = generateMagicSquareMatrix({ type: "harmonic-33" });
      const run2 = generateMagicSquareMatrix({ type: "harmonic-33" });

      expect(run1).toEqual(run2);
      expect(run1.matrix).toEqual(run2.matrix);
      expect(run1.numberSet).toEqual(run2.numberSet);
    });
  });
});
