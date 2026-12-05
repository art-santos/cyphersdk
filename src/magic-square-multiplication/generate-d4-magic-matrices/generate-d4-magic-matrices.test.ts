import { describe, expect, it } from "bun:test";
import { generateD4MagicMatrices } from "./generate-d4-magic-matrices.ts";
import type {
  D4SymmetryType,
  D4Symmetry,
  D4MagicSquareEntry,
  GenerateD4MagicMatricesParams,
  GenerateD4MagicMatricesResult,
  Matrix2D,
} from "./generate-d4-magic-matrices.types.ts";
import { D4_SYMMETRIES } from "./generate-d4-magic-matrices.types.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

// ============================================================================
// Mathematical Test Helpers & Operators (Phase 14 Master Invariants)
// ============================================================================

/**
 * Pure mathematical test helper to sum an array of numbers.
 */
function sum(nums: readonly number[]): number {
  return nums.reduce((acc, val) => acc + val, 0);
}

/**
 * Pure mathematical test helper to compute row sums of an n x n matrix.
 */
function computeRowSums(matrix: Matrix2D<number>): number[] {
  return matrix.map((row) => sum(row));
}

/**
 * Pure mathematical test helper to compute column sums of an n x n matrix.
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
 * Pure mathematical test helper to compute the grand total sum of all elements in a matrix.
 */
function computeGrandTotal(matrix: Matrix2D<number>): number {
  return matrix.reduce((acc, row) => acc + sum(row), 0);
}

/**
 * Pure mathematical test helper to serialize a 2D matrix into a deterministic canonical hash string.
 */
function serializeMatrix(matrix: Matrix2D<unknown>): string {
  return matrix.map((row) => row.join(",")).join(";");
}

/**
 * Pure mathematical test helper to compute standard matrix multiplication (A · B).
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
 * Pure mathematical test helper to compute the bilinear energy form: 1^T · M · 1.
 */
function computeBilinearEnergy(matrix: Matrix2D<number>): number {
  return computeGrandTotal(matrix);
}

/**
 * Pure reference helper applying D_4 dihedral group transformation to an n x n matrix:
 * - R0: Identity (0°)
 * - R90: Clockwise rotation 90°
 * - R180: Half-turn rotation 180°
 * - R270: Clockwise rotation 270°
 * - FV: Vertical reflection (across horizontal axis: row flip)
 * - FH: Horizontal reflection (across vertical axis: col flip)
 * - T: Transposition (across main diagonal)
 * - FA: Anti-diagonal reflection (across anti-diagonal)
 */
function applyReferenceD4(
  matrix: Matrix2D<number>,
  sym: D4SymmetryType
): Matrix2D<number> {
  const n = matrix.length;
  const res: number[][] = Array.from({ length: n }, () => new Array(n));

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      switch (sym) {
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
// Canonical Fixture Matrices
// ============================================================================

/**
 * Canonical Harmonic-33 Magic Square Matrix S (Solution A, Order 4, M = 33):
 * det(S) = 10,857 = 33 * 329 ≡ +1 (mod 23).
 */
const CANONICAL_HARMONIC_33: Matrix2D<number> = [
  [0, 1, 13, 19],
  [11, 15, 3, 4],
  [16, 5, 10, 2],
  [6, 12, 7, 8],
];

/**
 * Canonical Jupiter-34 Magic Square Matrix J (Agrippa / Dürer Standard, Order 4, M = 34):
 * det(J) = 0 (singular projection operator), Grand Total = 136.
 */
const CANONICAL_JUPITER_34: Matrix2D<number> = [
  [4, 14, 15, 1],
  [9, 7, 6, 12],
  [5, 11, 10, 8],
  [16, 2, 3, 13],
];

/**
 * Canonical Saturn-15 Magic Square Matrix (Lo Shu / Agrippa Standard, Order 3, M = 15):
 * |det| = 360, Grand Total = 45.
 */
const CANONICAL_SATURN_15: Matrix2D<number> = [
  [4, 9, 2],
  [3, 5, 7],
  [8, 1, 6],
];

/**
 * Group D_4 partition into rotations (chirality-preserving, det = +1)
 * and reflections (chirality-reversing, det = -1).
 */
const D4_ROTATIONS: readonly D4SymmetryType[] = ["R0", "R90", "R180", "R270"] as const;
const D4_REFLECTIONS: readonly D4SymmetryType[] = ["FV", "FH", "T", "FA"] as const;

// ============================================================================
// Test Suite: generateD4MagicMatrices (Phase 14: Task 14.8)
// ============================================================================

describe("generateD4MagicMatrices (Phase 14: Task 14.8)", () => {
  // =========================================================================
  // 1. Harmonic-33 D_4 Orbit (Default Invocations & Master Invariants)
  // =========================================================================
  describe("1. Harmonic-33 D_4 Orbit (M = 33, Order 4, Solution A)", () => {
    it("should be a callable function", () => {
      expect(typeof generateD4MagicMatrices).toBe("function");
    });

    it("should default to 'harmonic-33' when invoked with no arguments", () => {
      const result: GenerateD4MagicMatricesResult = generateD4MagicMatrices();

      expect(result).toBeDefined();
      expect(result.magicConstant).toBe(33);
      expect(result.baseMatrix).toEqual(CANONICAL_HARMONIC_33);
      expect(result.entries.length).toBe(8);
      expect(result.areAllDistinct).toBe(true);
      expect(result.isMagicConstantPreserved).toBe(true);
    });

    it("should default to 'harmonic-33' when invoked with empty options object ({})", () => {
      const result: GenerateD4MagicMatricesResult = generateD4MagicMatrices({});

      expect(result).toBeDefined();
      expect(result.magicConstant).toBe(33);
      expect(result.baseMatrix).toEqual(CANONICAL_HARMONIC_33);
      expect(result.entries.length).toBe(8);
      expect(result.areAllDistinct).toBe(true);
      expect(result.isMagicConstantPreserved).toBe(true);
    });

    it("should generate all 8 symmetries when explicitly requested with { type: 'harmonic-33' }", () => {
      const result: GenerateD4MagicMatricesResult = generateD4MagicMatrices({
        type: "harmonic-33",
      });

      expect(result.magicConstant).toBe(33);
      expect(result.baseMatrix).toEqual(CANONICAL_HARMONIC_33);
      expect(result.entries.length).toBe(8);
    });

    it("should generate all 8 canonical symmetries in exact canonical order [R0, R90, R180, R270, FV, FH, T, FA]", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      const entrySymmetries = result.entries.map((e) => e.symmetry);
      expect(entrySymmetries).toEqual([...D4_SYMMETRIES]);
      expect(entrySymmetries).toEqual([
        "R0",
        "R90",
        "R180",
        "R270",
        "FV",
        "FH",
        "T",
        "FA",
      ]);
    });

    it("should populate result.symmetries record with all 8 symmetry keys matching result.entries", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      const recordKeys = Object.keys(result.symmetries);
      expect(recordKeys.length).toBe(8);
      expect(new Set(recordKeys)).toEqual(new Set(D4_SYMMETRIES));

      for (const sym of D4_SYMMETRIES) {
        const fromRecord = result.symmetries[sym];
        const fromArray = result.entries.find((e) => e.symmetry === sym);

        expect(fromRecord).toBeDefined();
        expect(fromArray).toBeDefined();
        expect(fromRecord).toBe(fromArray!);
        expect(fromRecord.symmetry).toBe(sym);
        expect(fromRecord.matrix).toEqual(fromArray!.matrix);
        expect(typeof fromRecord.name).toBe("string");
        expect(fromRecord.name.length).toBeGreaterThan(0);
      }
    });

    it("should assign descriptive human-readable names to all 8 entries", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      expect(result.symmetries["R0"].name).toMatch(/identity|0°|r0/i);
      expect(result.symmetries["R90"].name).toMatch(/90°|clockwise|r90/i);
      expect(result.symmetries["R180"].name).toMatch(/180°|half-turn|r180/i);
      expect(result.symmetries["R270"].name).toMatch(/270°|r270/i);
      expect(result.symmetries["FV"].name).toMatch(/vertical|flip|horizontal axis|fv/i);
      expect(result.symmetries["FH"].name).toMatch(/horizontal|flip|vertical axis|fh/i);
      expect(result.symmetries["T"].name).toMatch(/transpose|main diagonal|t/i);
      expect(result.symmetries["FA"].name).toMatch(/anti-diagonal|fa/i);
    });

    it("should assert all 8 matrices strictly preserve row sums = 33, col sums = 33, main diag = 33, anti-diag = 33", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      expect(result.isMagicConstantPreserved).toBe(true);

      for (const entry of result.entries) {
        const m = entry.matrix;

        // Row sums
        const rowSums = computeRowSums(m);
        expect(rowSums).toEqual([33, 33, 33, 33]);
        expect(m[0]![0]! + m[0]![1]! + m[0]![2]! + m[0]![3]!).toBe(33);
        expect(m[1]![0]! + m[1]![1]! + m[1]![2]! + m[1]![3]!).toBe(33);
        expect(m[2]![0]! + m[2]![1]! + m[2]![2]! + m[2]![3]!).toBe(33);
        expect(m[3]![0]! + m[3]![1]! + m[3]![2]! + m[3]![3]!).toBe(33);

        // Column sums
        const colSums = computeColSums(m);
        expect(colSums).toEqual([33, 33, 33, 33]);
        expect(m[0]![0]! + m[1]![0]! + m[2]![0]! + m[3]![0]!).toBe(33);
        expect(m[0]![1]! + m[1]![1]! + m[2]![1]! + m[3]![1]!).toBe(33);
        expect(m[0]![2]! + m[1]![2]! + m[2]![2]! + m[3]![2]!).toBe(33);
        expect(m[0]![3]! + m[1]![3]! + m[2]![3]! + m[3]![3]!).toBe(33);

        // Main diagonal sum
        const mainDiag = computeMainDiagonal(m);
        expect(sum(mainDiag)).toBe(33);

        // Anti-diagonal sum
        const antiDiag = computeAntiDiagonal(m);
        expect(sum(antiDiag)).toBe(33);

        // Grand total sum
        expect(computeGrandTotal(m)).toBe(132);
        expect(entry.magicConstant).toBe(33);
      }
    });

    it("should assert all 8 matrices are mutually distinct (areAllDistinct === true, 8 unique serialized hashes)", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      expect(result.areAllDistinct).toBe(true);

      const serializedHashes = result.entries.map((e) => serializeMatrix(e.matrix));
      expect(serializedHashes.length).toBe(8);

      const uniqueHashes = new Set(serializedHashes);
      expect(uniqueHashes.size).toBe(8);

      // Pairwise distinction check
      for (let i = 0; i < result.entries.length; i++) {
        for (let j = i + 1; j < result.entries.length; j++) {
          const entryA = result.entries[i]!;
          const entryB = result.entries[j]!;
          expect(entryA.matrix).not.toEqual(entryB.matrix);
          expect(serializeMatrix(entryA.matrix)).not.toBe(
            serializeMatrix(entryB.matrix)
          );
        }
      }
    });

    it("should assert determinants: rotations have det = 10,857; reflections have det = -10,857", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      // All 4 rotational symmetries preserve orientation: det = +10,857
      for (const sym of D4_ROTATIONS) {
        const entry = result.symmetries[sym];
        expect(entry.determinant).toBe(10857);
      }

      // All 4 planar reflections reverse orientation: det = -10,857
      for (const sym of D4_REFLECTIONS) {
        const entry = result.symmetries[sym];
        expect(entry.determinant).toBe(-10857);
      }

      // Absolute determinant is invariant across the entire D_4 orbit
      for (const entry of result.entries) {
        expect(Math.abs(entry.determinant)).toBe(10857);
      }

      // Factorization proof: 10,857 = 33 * 329 = 3 * 11 * 7 * 47
      expect(10857 / 33).toBe(329);
      expect(33 * 329).toBe(10857);
      expect(3 * 11 * 7 * 47).toBe(10857);
    });

    it("should assert unimodular proof: rotations det ≡ +1 (mod 23); reflections det ≡ -1 ≡ 22 (mod 23)", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      // Rotations: 10,857 = 472 * 23 + 1 ≡ +1 (mod 23)
      for (const sym of D4_ROTATIONS) {
        const det = result.symmetries[sym].determinant;
        const mod23 = ((det % 23) + 23) % 23;
        expect(mod23).toBe(1);
      }

      // Reflections: -10,857 = -473 * 23 + 22 ≡ -1 ≡ 22 (mod 23)
      for (const sym of D4_REFLECTIONS) {
        const det = result.symmetries[sym].determinant;
        const mod23 = ((det % 23) + 23) % 23;
        expect(mod23).toBe(22);
      }
    });

    it("should verify exact cell values for all 8 D_4 transformed matrices of Harmonic-33", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      // R0: Identity (Base Matrix)
      expect(result.symmetries["R0"].matrix).toEqual([
        [0, 1, 13, 19],
        [11, 15, 3, 4],
        [16, 5, 10, 2],
        [6, 12, 7, 8],
      ]);

      // R90: 90° Clockwise Rotation
      expect(result.symmetries["R90"].matrix).toEqual([
        [6, 16, 11, 0],
        [12, 5, 15, 1],
        [7, 10, 3, 13],
        [8, 2, 4, 19],
      ]);

      // R180: 180° Half-Turn Rotation
      expect(result.symmetries["R180"].matrix).toEqual([
        [8, 7, 12, 6],
        [2, 10, 5, 16],
        [4, 3, 15, 11],
        [19, 13, 1, 0],
      ]);

      // R270: 270° Clockwise Rotation
      expect(result.symmetries["R270"].matrix).toEqual([
        [19, 4, 2, 8],
        [13, 3, 10, 7],
        [1, 15, 5, 12],
        [0, 11, 16, 6],
      ]);

      // FV: Vertical Reflection (flip rows across horizontal midline)
      expect(result.symmetries["FV"].matrix).toEqual([
        [6, 12, 7, 8],
        [16, 5, 10, 2],
        [11, 15, 3, 4],
        [0, 1, 13, 19],
      ]);

      // FH: Horizontal Reflection (flip columns across vertical midline)
      expect(result.symmetries["FH"].matrix).toEqual([
        [19, 13, 1, 0],
        [4, 3, 15, 11],
        [2, 10, 5, 16],
        [8, 7, 12, 6],
      ]);

      // T: Transpose (flip across main diagonal)
      expect(result.symmetries["T"].matrix).toEqual([
        [0, 11, 16, 6],
        [1, 15, 5, 12],
        [13, 3, 10, 7],
        [19, 4, 2, 8],
      ]);

      // FA: Anti-diagonal Reflection (flip across anti-diagonal)
      expect(result.symmetries["FA"].matrix).toEqual([
        [8, 2, 4, 19],
        [7, 10, 3, 13],
        [12, 5, 15, 1],
        [6, 16, 11, 0],
      ]);
    });

    it("should match mathematical reference transformation algorithm for all 8 symmetries", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      for (const sym of D4_SYMMETRIES) {
        const expected = applyReferenceD4(CANONICAL_HARMONIC_33, sym);
        expect(result.symmetries[sym].matrix).toEqual(expected);
      }
    });

    it("should assert Bilinear Energy Conservation with Revelation Keystone Grid H: 1^T · S_i · H · 1 = 33 * 3916 = 129,228 for all 8 symmetries", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });
      const H = CANONICAL_KEYSTONE_NUMERICAL_GRID;

      // H grand total is the invariant 3916
      expect(computeGrandTotal(H)).toBe(3916);

      for (const entry of result.entries) {
        const Si = entry.matrix;

        // Left product: Si · H
        const SiH = multiplyMatrices(Si, H);
        const energyLeft = computeBilinearEnergy(SiH);
        expect(energyLeft).toBe(129228);
        expect(energyLeft).toBe(33 * 3916);

        // Right product: H · Si
        const HSi = multiplyMatrices(H, Si);
        const energyRight = computeBilinearEnergy(HSi);
        expect(energyRight).toBe(129228);
        expect(energyRight).toBe(33 * 3916);
      }
    });
  });

  // =========================================================================
  // 2. Jupiter-34 D_4 Orbit (Agrippa Standard, M = 34)
  // =========================================================================
  describe("2. Jupiter-34 D_4 Orbit (M = 34, Order 4, Agrippa Standard)", () => {
    it("should generate the Jupiter-34 orbit when requested with { type: 'jupiter-34' }", () => {
      const result: GenerateD4MagicMatricesResult = generateD4MagicMatrices({
        type: "jupiter-34",
      });

      expect(result).toBeDefined();
      expect(result.magicConstant).toBe(34);
      expect(result.baseMatrix).toEqual(CANONICAL_JUPITER_34);
      expect(result.entries.length).toBe(8);
      expect(result.areAllDistinct).toBe(true);
      expect(result.isMagicConstantPreserved).toBe(true);
    });

    it("should assert all 8 matrices preserve magic constant M = 34", () => {
      const result = generateD4MagicMatrices({ type: "jupiter-34" });

      expect(result.isMagicConstantPreserved).toBe(true);

      for (const entry of result.entries) {
        const m = entry.matrix;

        // All rows sum to 34
        const rowSums = computeRowSums(m);
        expect(rowSums).toEqual([34, 34, 34, 34]);

        // All columns sum to 34
        const colSums = computeColSums(m);
        expect(colSums).toEqual([34, 34, 34, 34]);

        // Main diagonal sums to 34
        const mainDiag = computeMainDiagonal(m);
        expect(sum(mainDiag)).toBe(34);

        // Anti-diagonal sums to 34
        const antiDiag = computeAntiDiagonal(m);
        expect(sum(antiDiag)).toBe(34);

        // Grand total sum is Hismael constant 136 (4 * 34 = 16 * 17 / 2)
        expect(computeGrandTotal(m)).toBe(136);
        expect(entry.magicConstant).toBe(34);
      }
    });

    it("should assert all 8 Jupiter matrices are mutually distinct (areAllDistinct === true, 8 unique serialized hashes)", () => {
      const result = generateD4MagicMatrices({ type: "jupiter-34" });

      expect(result.areAllDistinct).toBe(true);

      const serializedHashes = result.entries.map((e) => serializeMatrix(e.matrix));
      expect(serializedHashes.length).toBe(8);

      const uniqueHashes = new Set(serializedHashes);
      expect(uniqueHashes.size).toBe(8);

      for (let i = 0; i < result.entries.length; i++) {
        for (let j = i + 1; j < result.entries.length; j++) {
          const entryA = result.entries[i]!;
          const entryB = result.entries[j]!;
          expect(entryA.matrix).not.toEqual(entryB.matrix);
        }
      }
    });

    it("should assert all 8 Jupiter determinants are strictly 0 (singular projection operator)", () => {
      const result = generateD4MagicMatrices({ type: "jupiter-34" });

      for (const entry of result.entries) {
        expect(entry.determinant).toBe(0);
      }

      // Individual symmetry checks
      for (const sym of D4_SYMMETRIES) {
        expect(result.symmetries[sym].determinant).toBe(0);
      }
    });

    it("should verify exact cell values for all 8 D_4 transformed matrices of Jupiter-34", () => {
      const result = generateD4MagicMatrices({ type: "jupiter-34" });

      // R0: Identity
      expect(result.symmetries["R0"].matrix).toEqual([
        [4, 14, 15, 1],
        [9, 7, 6, 12],
        [5, 11, 10, 8],
        [16, 2, 3, 13],
      ]);

      // R90: 90° Clockwise
      expect(result.symmetries["R90"].matrix).toEqual([
        [16, 5, 9, 4],
        [2, 11, 7, 14],
        [3, 10, 6, 15],
        [13, 8, 12, 1],
      ]);

      // R180: 180° Rotation
      expect(result.symmetries["R180"].matrix).toEqual([
        [13, 3, 2, 16],
        [8, 10, 11, 5],
        [12, 6, 7, 9],
        [1, 15, 14, 4],
      ]);

      // R270: 270° Clockwise
      expect(result.symmetries["R270"].matrix).toEqual([
        [1, 12, 8, 13],
        [15, 6, 10, 3],
        [14, 7, 11, 2],
        [4, 9, 5, 16],
      ]);

      // FV: Vertical Reflection (across horizontal midline)
      expect(result.symmetries["FV"].matrix).toEqual([
        [16, 2, 3, 13],
        [5, 11, 10, 8],
        [9, 7, 6, 12],
        [4, 14, 15, 1],
      ]);

      // FH: Horizontal Reflection (across vertical midline)
      expect(result.symmetries["FH"].matrix).toEqual([
        [1, 15, 14, 4],
        [12, 6, 7, 9],
        [8, 10, 11, 5],
        [13, 3, 2, 16],
      ]);

      // T: Transpose
      expect(result.symmetries["T"].matrix).toEqual([
        [4, 9, 5, 16],
        [14, 7, 11, 2],
        [15, 6, 10, 3],
        [1, 12, 8, 13],
      ]);

      // FA: Anti-diagonal Reflection
      expect(result.symmetries["FA"].matrix).toEqual([
        [13, 8, 12, 1],
        [3, 10, 6, 15],
        [2, 11, 7, 14],
        [16, 5, 9, 4],
      ]);
    });

    it("should preserve Agrippa classical subgrid and corner symmetries across all 8 D_4 layouts", () => {
      const result = generateD4MagicMatrices({ type: "jupiter-34" });

      for (const entry of result.entries) {
        const m = entry.matrix;

        // 4 corner cells sum to 34
        const cornerSum = m[0]![0]! + m[0]![3]! + m[3]![0]! + m[3]![3]!;
        expect(cornerSum).toBe(34);

        // Center 2x2 core quad sums to 34
        const centerQuadSum = m[1]![1]! + m[1]![2]! + m[2]![1]! + m[2]![2]!;
        expect(centerQuadSum).toBe(34);

        // Four 2x2 quadrants sum to 34 each
        const topLeftQuadrant = m[0]![0]! + m[0]![1]! + m[1]![0]! + m[1]![1]!;
        const topRightQuadrant = m[0]![2]! + m[0]![3]! + m[1]![2]! + m[1]![3]!;
        const bottomLeftQuadrant = m[2]![0]! + m[2]![1]! + m[3]![0]! + m[3]![1]!;
        const bottomRightQuadrant = m[2]![2]! + m[2]![3]! + m[3]![2]! + m[3]![3]!;
        expect(topLeftQuadrant).toBe(34);
        expect(topRightQuadrant).toBe(34);
        expect(bottomLeftQuadrant).toBe(34);
        expect(bottomRightQuadrant).toBe(34);
      }
    });

    it("should assert Bilinear Energy Conservation with Revelation Keystone Grid H: 1^T · J_i · H · 1 = 34 * 3916 = 133,144 for all 8 symmetries", () => {
      const result = generateD4MagicMatrices({ type: "jupiter-34" });
      const H = CANONICAL_KEYSTONE_NUMERICAL_GRID;

      for (const entry of result.entries) {
        const Ji = entry.matrix;

        // Left product: Ji · H
        const JiH = multiplyMatrices(Ji, H);
        const energyLeft = computeBilinearEnergy(JiH);
        expect(energyLeft).toBe(133144);
        expect(energyLeft).toBe(34 * 3916);

        // Right product: H · Ji
        const HJi = multiplyMatrices(H, Ji);
        const energyRight = computeBilinearEnergy(HJi);
        expect(energyRight).toBe(133144);
        expect(energyRight).toBe(34 * 3916);
      }
    });
  });

  // =========================================================================
  // 3. Custom Base Matrix & Saturn-15 Archetype
  // =========================================================================
  describe("3. Custom Base Matrix & Saturn-15 Archetype", () => {
    it("should support explicit baseMatrix parameter with Harmonic-33", () => {
      const result = generateD4MagicMatrices({
        baseMatrix: CANONICAL_HARMONIC_33,
      });

      expect(result.magicConstant).toBe(33);
      expect(result.baseMatrix).toEqual(CANONICAL_HARMONIC_33);
      expect(result.entries.length).toBe(8);
      expect(result.areAllDistinct).toBe(true);
      expect(result.isMagicConstantPreserved).toBe(true);
    });

    it("should support explicit baseMatrix parameter with Jupiter-34", () => {
      const result = generateD4MagicMatrices({
        baseMatrix: CANONICAL_JUPITER_34,
      });

      expect(result.magicConstant).toBe(34);
      expect(result.baseMatrix).toEqual(CANONICAL_JUPITER_34);
      expect(result.entries.length).toBe(8);
      expect(result.areAllDistinct).toBe(true);
      expect(result.isMagicConstantPreserved).toBe(true);
    });

    it("should generate all 8 symmetries for Saturn-15 archetype (3x3 Lo Shu standard)", () => {
      const result = generateD4MagicMatrices({ type: "saturn-15" });

      expect(result).toBeDefined();
      expect(result.magicConstant).toBe(15);
      expect(result.baseMatrix).toEqual(CANONICAL_SATURN_15);
      expect(result.entries.length).toBe(8);
      expect(result.areAllDistinct).toBe(true);
      expect(result.isMagicConstantPreserved).toBe(true);

      for (const entry of result.entries) {
        const m = entry.matrix;

        // Matrix dimensions 3x3
        expect(m.length).toBe(3);
        expect(m.every((r) => r.length === 3)).toBe(true);

        // Row sums = 15, col sums = 15, diag sums = 15
        expect(computeRowSums(m)).toEqual([15, 15, 15]);
        expect(computeColSums(m)).toEqual([15, 15, 15]);
        expect(sum(computeMainDiagonal(m))).toBe(15);
        expect(sum(computeAntiDiagonal(m))).toBe(15);
        expect(computeGrandTotal(m)).toBe(45);

        // Saturn Lo Shu determinant has absolute value 360
        expect(Math.abs(entry.determinant)).toBe(360);
      }
    });

    it("should support custom arbitrary 4x4 magic matrix passed via baseMatrix", () => {
      // Shifted Jupiter grid where every element has 1 added: M = 34 + 4 = 38
      const shiftedGrid: Matrix2D<number> = CANONICAL_JUPITER_34.map((row) =>
        row.map((val) => val + 1)
      );

      const result = generateD4MagicMatrices({ baseMatrix: shiftedGrid });

      expect(result.magicConstant).toBe(38);
      expect(result.baseMatrix).toEqual(shiftedGrid);
      expect(result.entries.length).toBe(8);
      expect(result.isMagicConstantPreserved).toBe(true);
      expect(result.areAllDistinct).toBe(true);

      for (const entry of result.entries) {
        expect(computeRowSums(entry.matrix)).toEqual([38, 38, 38, 38]);
        expect(computeColSums(entry.matrix)).toEqual([38, 38, 38, 38]);
        expect(sum(computeMainDiagonal(entry.matrix))).toBe(38);
        expect(sum(computeAntiDiagonal(entry.matrix))).toBe(38);
      }
    });
  });

  // =========================================================================
  // 4. Group-Theoretic Involutions & Algebraic Identities of D_4
  // =========================================================================
  describe("4. Group-Theoretic Involutions & Algebraic Identities of D_4", () => {
    it("should satisfy reflection involutions: FV^2 = FH^2 = T^2 = FA^2 = Identity (R0)", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      const base = result.symmetries["R0"].matrix;
      const fv = result.symmetries["FV"].matrix;
      const fh = result.symmetries["FH"].matrix;
      const t = result.symmetries["T"].matrix;
      const fa = result.symmetries["FA"].matrix;

      // Applying reference reflection twice recovers original base matrix
      expect(applyReferenceD4(fv, "FV")).toEqual(base);
      expect(applyReferenceD4(fh, "FH")).toEqual(base);
      expect(applyReferenceD4(t, "T")).toEqual(base);
      expect(applyReferenceD4(fa, "FA")).toEqual(base);
    });

    it("should satisfy rotational group cycle: R90^2 = R180, R90^3 = R270, R90^4 = R0", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      const r0 = result.symmetries["R0"].matrix;
      const r90 = result.symmetries["R90"].matrix;
      const r180 = result.symmetries["R180"].matrix;
      const r270 = result.symmetries["R270"].matrix;

      // R90 applied to R90 is R180
      expect(applyReferenceD4(r90, "R90")).toEqual(r180);

      // R90 applied to R180 is R270
      expect(applyReferenceD4(r180, "R90")).toEqual(r270);

      // R90 applied to R270 is R0
      expect(applyReferenceD4(r270, "R90")).toEqual(r0);
    });

    it("should satisfy reflection composition identity: FV ∘ FH = R180", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      const fh = result.symmetries["FH"].matrix;
      const r180 = result.symmetries["R180"].matrix;

      // Vertical flip of horizontal flip equals 180° rotation
      expect(applyReferenceD4(fh, "FV")).toEqual(r180);
    });

    it("should preserve main diagonal under transpose: diag(T(M)) === diag(M)", () => {
      const resultHarmonic = generateD4MagicMatrices({ type: "harmonic-33" });
      const diagHarmonic = computeMainDiagonal(resultHarmonic.symmetries["R0"].matrix);
      const diagTransposedHarmonic = computeMainDiagonal(resultHarmonic.symmetries["T"].matrix);
      expect(diagTransposedHarmonic).toEqual(diagHarmonic);

      const resultJupiter = generateD4MagicMatrices({ type: "jupiter-34" });
      const diagJupiter = computeMainDiagonal(resultJupiter.symmetries["R0"].matrix);
      const diagTransposedJupiter = computeMainDiagonal(resultJupiter.symmetries["T"].matrix);
      expect(diagTransposedJupiter).toEqual(diagJupiter);
    });

    it("should preserve anti-diagonal under anti-diagonal reflection: antidiag(FA(M)) === antidiag(M)", () => {
      const resultHarmonic = generateD4MagicMatrices({ type: "harmonic-33" });
      const antiDiagHarmonic = computeAntiDiagonal(resultHarmonic.symmetries["R0"].matrix);
      const antiDiagFAHarmonic = computeAntiDiagonal(resultHarmonic.symmetries["FA"].matrix);
      expect(antiDiagFAHarmonic).toEqual(antiDiagHarmonic);

      const resultJupiter = generateD4MagicMatrices({ type: "jupiter-34" });
      const antiDiagJupiter = computeAntiDiagonal(resultJupiter.symmetries["R0"].matrix);
      const antiDiagFAJupiter = computeAntiDiagonal(resultJupiter.symmetries["FA"].matrix);
      expect(antiDiagFAJupiter).toEqual(antiDiagJupiter);
    });
  });

  // =========================================================================
  // 5. Deep Immutability & Defensive Freezing
  // =========================================================================
  describe("5. Deep Immutability & Defensive Freezing", () => {
    it("should deeply freeze the root result object and all nested containers for Harmonic-33", () => {
      const result: GenerateD4MagicMatricesResult = generateD4MagicMatrices({
        type: "harmonic-33",
      });

      // Root container is frozen
      expect(Object.isFrozen(result)).toBe(true);

      // Base matrix and its rows are frozen
      expect(Object.isFrozen(result.baseMatrix)).toBe(true);
      result.baseMatrix.forEach((row) => {
        expect(Object.isFrozen(row)).toBe(true);
      });

      // Entries array is frozen
      expect(Object.isFrozen(result.entries)).toBe(true);

      // Symmetries record is frozen
      expect(Object.isFrozen(result.symmetries)).toBe(true);

      // Every entry in entries is deeply frozen
      for (const entry of result.entries) {
        expect(Object.isFrozen(entry)).toBe(true);
        expect(Object.isFrozen(entry.matrix)).toBe(true);
        entry.matrix.forEach((row) => {
          expect(Object.isFrozen(row)).toBe(true);
        });
      }

      // Every entry in symmetries record is deeply frozen
      for (const sym of D4_SYMMETRIES) {
        const entry = result.symmetries[sym];
        expect(Object.isFrozen(entry)).toBe(true);
        expect(Object.isFrozen(entry.matrix)).toBe(true);
        entry.matrix.forEach((row) => {
          expect(Object.isFrozen(row)).toBe(true);
        });
      }
    });

    it("should deeply freeze the root result object and all nested containers for Jupiter-34", () => {
      const result: GenerateD4MagicMatricesResult = generateD4MagicMatrices({
        type: "jupiter-34",
      });

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.baseMatrix)).toBe(true);
      result.baseMatrix.forEach((row) => {
        expect(Object.isFrozen(row)).toBe(true);
      });
      expect(Object.isFrozen(result.entries)).toBe(true);
      expect(Object.isFrozen(result.symmetries)).toBe(true);

      for (const entry of result.entries) {
        expect(Object.isFrozen(entry)).toBe(true);
        expect(Object.isFrozen(entry.matrix)).toBe(true);
        entry.matrix.forEach((row) => {
          expect(Object.isFrozen(row)).toBe(true);
        });
      }
    });

    it("should throw when attempting to mutate any result property in strict mode", () => {
      const result = generateD4MagicMatrices({ type: "harmonic-33" });

      // Attempting to overwrite root property
      expect(() => {
        (result as unknown as { magicConstant: number }).magicConstant = 999;
      }).toThrow();

      // Attempting to push to entries array
      expect(() => {
        (result.entries as unknown as unknown[]).push(result.entries[0]);
      }).toThrow();

      // Attempting to replace an entry in entries array
      expect(() => {
        (result.entries as unknown as unknown[])[0] = result.entries[1];
      }).toThrow();

      // Attempting to modify symmetries record
      expect(() => {
        (result.symmetries as unknown as Record<string, unknown>)["R0"] = null;
      }).toThrow();

      // Attempting to mutate baseMatrix cell
      expect(() => {
        (result.baseMatrix[0] as unknown as number[])[0] = 999;
      }).toThrow();

      // Attempting to mutate entry matrix cell
      expect(() => {
        (result.entries[0]!.matrix[0] as unknown as number[])[0] = 999;
      }).toThrow();
    });

    it("should guarantee referential independence across multiple invocations (pure factory)", () => {
      const run1 = generateD4MagicMatrices({ type: "harmonic-33" });
      const run2 = generateD4MagicMatrices({ type: "harmonic-33" });

      // Equal in value
      expect(run1).toEqual(run2);
      expect(run1.baseMatrix).toEqual(run2.baseMatrix);

      // Distinct in memory reference
      expect(run1).not.toBe(run2);
      expect(run1.entries).not.toBe(run2.entries);
      expect(run1.symmetries).not.toBe(run2.symmetries);
      expect(run1.baseMatrix).not.toBe(run2.baseMatrix);
    });

    it("should defensively clone caller's mutable baseMatrix so post-call mutation does not affect result", () => {
      const mutableGrid: number[][] = [
        [0, 1, 13, 19],
        [11, 15, 3, 4],
        [16, 5, 10, 2],
        [6, 12, 7, 8],
      ];

      const result = generateD4MagicMatrices({ baseMatrix: mutableGrid });

      // Mutate caller's original grid
      mutableGrid[0]![0] = 99999;
      mutableGrid[1]![1] = -88888;

      // Result remains completely unaffected
      expect(result.baseMatrix[0]![0]!).toBe(0);
      expect(result.baseMatrix[1]![1]!).toBe(15);
      expect(result.symmetries["R0"].matrix[0]![0]!).toBe(0);
    });
  });

  // =========================================================================
  // 6. Input Validation & Error Handling
  // =========================================================================
  describe("6. Input Validation & Error Handling", () => {
    it("should throw descriptive error for non-square rectangular matrix (rows !== cols)", () => {
      // 3x4 rectangular matrix
      const rect3x4: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
      ];

      expect(() => {
        generateD4MagicMatrices({ baseMatrix: rect3x4 });
      }).toThrow(/square|dimensions|rectangular/i);

      // 4x3 rectangular matrix
      const rect4x3: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        [10, 11, 12],
      ];

      expect(() => {
        generateD4MagicMatrices({ baseMatrix: rect4x3 });
      }).toThrow(/square|dimensions|rectangular/i);
    });

    it("should throw descriptive error for ragged / jagged matrix with uneven row lengths", () => {
      const ragged: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6],
        [7, 8, 9, 10],
        [11, 12, 13, 14],
      ];

      expect(() => {
        generateD4MagicMatrices({ baseMatrix: ragged });
      }).toThrow(/ragged|jagged|row length|square/i);
    });

    it("should throw descriptive error for completely empty matrix ([])", () => {
      expect(() => {
        generateD4MagicMatrices({ baseMatrix: [] });
      }).toThrow(/empty|invalid|square/i);
    });

    it("should throw descriptive error for matrix of empty rows ([[]])", () => {
      expect(() => {
        generateD4MagicMatrices({ baseMatrix: [[]] });
      }).toThrow(/empty|invalid|square/i);
    });

    it("should throw descriptive error for degenerate 1x1 matrix", () => {
      expect(() => {
        generateD4MagicMatrices({ baseMatrix: [[42]] });
      }).toThrow(/dimension|size|order|at least 2/i);
    });

    it("should throw descriptive error when unsupported archetype type is requested", () => {
      expect(() => {
        generateD4MagicMatrices({
          type: "mars-65" as unknown as GenerateD4MagicMatricesParams["type"],
        });
      }).toThrow(/unsupported|unknown|invalid.*type/i);

      expect(() => {
        generateD4MagicMatrices({
          type: "sun-111" as unknown as GenerateD4MagicMatricesParams["type"],
        });
      }).toThrow(/unsupported|unknown|invalid.*type/i);
    });

    it("should throw descriptive error if baseMatrix contains NaN or non-finite elements", () => {
      const matrixWithNaN: Matrix2D<number> = [
        [NaN, 1, 13, 19],
        [11, 15, 3, 4],
        [16, 5, 10, 2],
        [6, 12, 7, 8],
      ];

      expect(() => {
        generateD4MagicMatrices({ baseMatrix: matrixWithNaN });
      }).toThrow(/nan|finite|invalid number/i);

      const matrixWithInfinity: Matrix2D<number> = [
        [0, 1, 13, 19],
        [11, Infinity, 3, 4],
        [16, 5, 10, 2],
        [6, 12, 7, 8],
      ];

      expect(() => {
        generateD4MagicMatrices({ baseMatrix: matrixWithInfinity });
      }).toThrow(/infinity|finite|invalid number/i);
    });

    it("should throw descriptive error if baseMatrix contains undefined or null rows", () => {
      const matrixWithNull = [
        [0, 1, 13, 19],
        null as unknown as number[],
        [16, 5, 10, 2],
        [6, 12, 7, 8],
      ];

      expect(() => {
        generateD4MagicMatrices({
          baseMatrix: matrixWithNull as unknown as Matrix2D<number>,
        });
      }).toThrow(/null|undefined|row/i);
    });
  });
});
