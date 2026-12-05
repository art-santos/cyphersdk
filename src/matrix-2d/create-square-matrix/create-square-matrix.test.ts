/**
 * Universal Linguistic Matrix Model (ULMM) - Square Matrix Creation Test Suite
 *
 * Mathematical & Geometric Specifications:
 * - Arranges a linear sequence vector w ∈ ℳ_{1 × L}(T) or string where L ≥ d²
 *   into an immutable 2D planar square matrix M ∈ ℳ_{d × d}(T) via the canonical
 *   unvectorization isomorphism:
 *     vec_{d × d}^{-1}: ℳ_{1 × d²}(T) -> ℳ_{d × d}(T)
 *     where M_{i,j} = w_{i · d + j} for 0 ≤ i, j < d.
 * - Versicles: Canonical d = 4 for 16-character versicles (M ∈ ℳ_{4 × 4}(T)):
 *   * Line 2 "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ" -> 4x4 Keystone Matrix
 * - Generic Type Support: Works seamlessly on strings, numbers, objects, and booleans.
 * - Invariant Assertions:
 *   * Bilinear Form Grand Total: 1^T M 1 = 3916
 *   * Trace Operators: Tr(M) = 1720, Tr(M · J_4) = 92
 *   * Reflection Permutations: M · J_4 (horizontal), J_4 · M (vertical)
 *   * Projector Partitions: 1^T (M ⊙ Π_wall) 1 = 3794, 1^T (M ⊙ Π_throne) 1 = 122
 */

import { describe, it, expect } from "bun:test";
import { createSquareMatrix } from "./create-square-matrix.ts";
import type {
  CreateSquareMatrixParams,
  CreateSquareMatrixResult,
  Matrix2D,
} from "./create-square-matrix.types.ts";

describe("createSquareMatrix component (Universal Linguistic Matrix Model)", () => {
  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports positional signature with default dimension 4: createSquareMatrix(sequence)", () => {
      const result: CreateSquareMatrixResult<string> =
        createSquareMatrix("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result).toBeDefined();
      expect(result.length).toBe(4);
      expect(result[0]).toEqual(["Μ", "Ε", "Τ", "Α"]);
      expect(result[1]).toEqual(["Τ", "Ω", "Ν", "Α"]);
      expect(result[2]).toEqual(["Γ", "Ι", "Ω", "Ν"]);
      expect(result[3]).toEqual(["Α", "Μ", "Η", "Ν"]);
    });

    it("supports positional signature with explicit dimension: createSquareMatrix(sequence, dimension)", () => {
      const numbers = [1, 2, 3, 4];
      const result: CreateSquareMatrixResult<number> = createSquareMatrix(
        numbers,
        2
      );
      expect(result).toBeDefined();
      expect(result.length).toBe(2);
      expect(result).toEqual([
        [1, 2],
        [3, 4],
      ]);
    });

    it("supports parameter object signature with default dimension: createSquareMatrix({ sequence })", () => {
      const params: CreateSquareMatrixParams<string> = {
        sequence: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ",
      };
      const result: CreateSquareMatrixResult<string> =
        createSquareMatrix(params);
      expect(result).toBeDefined();
      expect(result.length).toBe(4);
      expect(result[0]).toEqual(["Μ", "Ε", "Τ", "Α"]);
      expect(result[1]).toEqual(["Τ", "Ω", "Ν", "Α"]);
      expect(result[2]).toEqual(["Γ", "Ι", "Ω", "Ν"]);
      expect(result[3]).toEqual(["Α", "Μ", "Η", "Ν"]);
    });

    it("supports parameter object signature with explicit dimension: createSquareMatrix({ sequence, dimension })", () => {
      const params: CreateSquareMatrixParams<number> = {
        sequence: [10, 20, 30, 40, 50, 60, 70, 80, 90],
        dimension: 3,
      };
      const result: CreateSquareMatrixResult<number> =
        createSquareMatrix(params);
      expect(result).toBeDefined();
      expect(result.length).toBe(3);
      expect(result).toEqual([
        [10, 20, 30],
        [40, 50, 60],
        [70, 80, 90],
      ]);
    });

    it("produces identical outputs between positional and parameter object signatures across types and dimensions", () => {
      const testCases: Array<{
        sequence: readonly (string | number)[] | string;
        dimension?: number;
      }> = [
        { sequence: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", dimension: undefined },
        { sequence: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", dimension: 4 },
        { sequence: "ΑΒΓΔ", dimension: 2 },
        { sequence: [1, 2, 3, 4, 5, 6, 7, 8, 9], dimension: 3 },
        { sequence: [100], dimension: 1 },
      ];

      for (const tc of testCases) {
        const direct =
          typeof tc.sequence === "string"
            ? createSquareMatrix(tc.sequence, tc.dimension)
            : createSquareMatrix(tc.sequence, tc.dimension);
        const wrapped =
          typeof tc.sequence === "string"
            ? createSquareMatrix({
                sequence: tc.sequence,
                dimension: tc.dimension,
              })
            : createSquareMatrix({
                sequence: tc.sequence,
                dimension: tc.dimension,
              });

        expect(direct).toEqual(wrapped);
      }
    });

    it("returns output strictly satisfying the Matrix2D<T> readonly structure", () => {
      const result: Matrix2D<string> = createSquareMatrix("ΑΒΓΔ", 2);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
      expect(Array.isArray(result[0])).toBe(true);
      expect(Array.isArray(result[1])).toBe(true);
    });
  });

  // ============================================================================
  // 2. STRING INPUT WITH DEFAULT DIMENSION 4 (KEYSTONE MATRIX INVARIANT)
  // ============================================================================
  describe("String Input with Default Dimension 4 (The 4x4 Keystone Matrix Invariant)", () => {
    it("embeds Line 2 'ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ' into the canonical 4x4 Keystone Matrix M ∈ ℳ_{4 × 4}(Σ)", () => {
      const line2 = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ"; // Revelation 22:21 Line 2
      const matrix = createSquareMatrix(line2);

      expect(matrix).toEqual([
        ["Μ", "Ε", "Τ", "Α"],
        ["Τ", "Ω", "Ν", "Α"],
        ["Γ", "Ι", "Ω", "Ν"],
        ["Α", "Μ", "Η", "Ν"],
      ]);
      expect(matrix.length).toBe(4);
      for (let r = 0; r < 4; r++) {
        expect(matrix[r]!.length).toBe(4);
      }
    });

    it("produces identical matrix when dimension 4 is explicitly passed", () => {
      const line2 = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      const withDefault = createSquareMatrix(line2);
      const withExplicit = createSquareMatrix(line2, 4);

      expect(withDefault).toEqual(withExplicit);
    });

    it("verifies row-by-row coordinates match canonical Cartesian indices (row, col)", () => {
      const line2 = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      const matrix = createSquareMatrix(line2);

      // Keystone Tav is at (0, 2)
      expect(matrix[0]![2]).toBe("Τ");
      // Northwest Corner is at (0, 0)
      expect(matrix[0]![0]).toBe("Μ");
      // Northeast Corner is at (0, 3)
      expect(matrix[0]![3]).toBe("Α");
      // Southwest Corner is at (3, 0)
      expect(matrix[3]![0]).toBe("Α");
      // Southeast Corner is at (3, 3)
      expect(matrix[3]![3]).toBe("Ν");
    });
  });

  // ============================================================================
  // 3. ARRAY OF NUMBERS & GENERIC OBJECTS
  // ============================================================================
  describe("Array of Numbers & Generic Objects", () => {
    it("creates a 4x4 numerical grid from an array of 16 sequential numbers", () => {
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
      const matrix = createSquareMatrix(numbers, 4);

      expect(matrix).toEqual([
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ]);
    });

    it("creates the canonical Hebrew Keystone Numerical Grid H (Mispar Gadol values, sum = 3916)", () => {
      const keystoneGematria = [
        800, 7, 400, 50,
        800, 40, 1, 7,
        40, 1, 80, 600,
        40, 200, 50, 800,
      ];
      const matrix = createSquareMatrix(keystoneGematria, 4);

      expect(matrix).toEqual([
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 800],
      ]);
    });

    it("creates a matrix of generic token objects preserving exact object references", () => {
      interface TokenNode {
        readonly id: number;
        readonly glyph: string;
        readonly isopsephy: number;
      }

      const tokens: TokenNode[] = [
        { id: 1, glyph: "Μ", isopsephy: 40 },
        { id: 2, glyph: "Ε", isopsephy: 5 },
        { id: 3, glyph: "Τ", isopsephy: 300 },
        { id: 4, glyph: "Α", isopsephy: 1 },
      ];

      const matrix = createSquareMatrix(tokens, 2);

      expect(matrix).toEqual([
        [tokens[0]!, tokens[1]!],
        [tokens[2]!, tokens[3]!],
      ]);
      // Verify exact memory reference identity
      expect(matrix[0]![0]).toBe(tokens[0]!);
      expect(matrix[0]![1]).toBe(tokens[1]!);
      expect(matrix[1]![0]).toBe(tokens[2]!);
      expect(matrix[1]![1]).toBe(tokens[3]!);
    });

    it("creates a matrix of booleans", () => {
      const bools = [true, false, false, true];
      const matrix = createSquareMatrix(bools, 2);

      expect(matrix).toEqual([
        [true, false],
        [false, true],
      ]);
    });

    it("creates a matrix of coordinate vector tuples", () => {
      const coords: readonly (readonly [number, number])[] = [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ];
      const matrix = createSquareMatrix(coords, 2);

      expect(matrix).toEqual([
        [
          [0, 0],
          [0, 1],
        ],
        [
          [1, 0],
          [1, 1],
        ],
      ]);
    });
  });

  // ============================================================================
  // 4. INSUFFICIENT SEQUENCE ERROR HANDLING
  // ============================================================================
  describe("Insufficient Sequence Error Handling", () => {
    it("throws Error matching 'Sequence length (.*) is insufficient for a (.*)x(.*) matrix' when string length is 15 for dimension 4", () => {
      const text15 = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗ"; // 15 characters, requires 16
      expect(text15.length).toBe(15);

      expect(() => createSquareMatrix(text15, 4)).toThrow(
        /Sequence length \(15\) is insufficient for a 4x4 matrix/
      );
      expect(() => createSquareMatrix(text15)).toThrow(
        /Sequence length (.*) is insufficient for a (.*)x(.*) matrix/
      );
    });

    it("throws Error matching pattern when given an empty string with default dimension 4", () => {
      expect(() => createSquareMatrix("")).toThrow(
        /Sequence length \(0\) is insufficient for a 4x4 matrix/
      );
      expect(() => createSquareMatrix("")).toThrow(
        /Sequence length (.*) is insufficient for a (.*)x(.*) matrix/
      );
    });

    it("throws Error matching pattern when given an empty array with dimension 1", () => {
      expect(() => createSquareMatrix([], 1)).toThrow(
        /Sequence length \(0\) is insufficient for a 1x1 matrix/
      );
      expect(() => createSquareMatrix([], 1)).toThrow(
        /Sequence length (.*) is insufficient for a (.*)x(.*) matrix/
      );
    });

    it("throws Error matching pattern when array length is 3 for dimension 2 (requires 4)", () => {
      const seq3 = [1, 2, 3];
      expect(() => createSquareMatrix(seq3, 2)).toThrow(
        /Sequence length \(3\) is insufficient for a 2x2 matrix/
      );
      expect(() => createSquareMatrix(seq3, 2)).toThrow(
        /Sequence length (.*) is insufficient for a (.*)x(.*) matrix/
      );
    });

    it("throws Error matching pattern when array length is 8 for dimension 3 (requires 9)", () => {
      const seq8 = [1, 2, 3, 4, 5, 6, 7, 8];
      expect(() => createSquareMatrix(seq8, 3)).toThrow(
        /Sequence length \(8\) is insufficient for a 3x3 matrix/
      );
      expect(() => createSquareMatrix(seq8, 3)).toThrow(
        /Sequence length (.*) is insufficient for a (.*)x(.*) matrix/
      );
    });

    it("throws Error matching pattern when string length is 24 for dimension 5 (requires 25)", () => {
      const text24 = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ"; // 24 uncials
      expect(text24.length).toBe(24);

      expect(() => createSquareMatrix(text24, 5)).toThrow(
        /Sequence length \(24\) is insufficient for a 5x5 matrix/
      );
      expect(() => createSquareMatrix(text24, 5)).toThrow(
        /Sequence length (.*) is insufficient for a (.*)x(.*) matrix/
      );
    });

    it("throws identical Error matching pattern when invoked via parameter object signature", () => {
      const params: CreateSquareMatrixParams<string> = {
        sequence: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗ",
        dimension: 4,
      };

      expect(() => createSquareMatrix(params)).toThrow(
        /Sequence length \(15\) is insufficient for a 4x4 matrix/
      );
      expect(() => createSquareMatrix(params)).toThrow(
        /Sequence length (.*) is insufficient for a (.*)x(.*) matrix/
      );
    });
  });

  // ============================================================================
  // 5. EXCESS ELEMENTS (USES FIRST d*d ELEMENTS)
  // ============================================================================
  describe("Excess Elements (Uses First d² Elements)", () => {
    it("uses first 16 characters from 27-character Line 1 sequence when dimension is 4", () => {
      // Line 1: "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 characters)
      const line1 = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ";
      expect(line1.length).toBe(27);

      const matrix = createSquareMatrix(line1, 4);

      expect(matrix.length).toBe(4);
      expect(matrix).toEqual([
        ["Η", "Χ", "Α", "Ρ"],
        ["Ι", "Σ", "Τ", "Ο"],
        ["Υ", "Κ", "Υ", "Ρ"],
        ["Ι", "Ο", "Υ", "Ι"],
      ]);
    });

    it("uses first 16 uncials from 17-character sequence", () => {
      const seq17 = "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣΚΑΙ"; // 17 characters
      expect(seq17.length).toBe(17);

      const matrix = createSquareMatrix(seq17, 4);

      expect(matrix).toEqual([
        ["Ε", "Ν", "Α", "Ρ"],
        ["Χ", "Η", "Η", "Ν"],
        ["Ο", "Λ", "Ο", "Γ"],
        ["Ο", "Σ", "Κ", "Α"],
      ]);
    });

    it("uses first 9 numbers from a 20-element array when dimension is 3", () => {
      const numbers20 = [
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
      ];
      const matrix = createSquareMatrix(numbers20, 3);

      expect(matrix.length).toBe(3);
      expect(matrix).toEqual([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ]);
    });

    it("uses first 4 elements from a 100-element array when dimension is 2", () => {
      const array100 = Array.from({ length: 100 }, (_, i) => (i + 1) * 10);
      const matrix = createSquareMatrix(array100, 2);

      expect(matrix.length).toBe(2);
      expect(matrix).toEqual([
        [10, 20],
        [30, 40],
      ]);
    });

    it("uses first 25 characters from 30-character sequence when dimension is 5", () => {
      const text30 = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΑΒΓΔΕΖ"; // 30 characters
      const matrix = createSquareMatrix(text30, 5);

      expect(matrix.length).toBe(5);
      for (let r = 0; r < 5; r++) {
        expect(matrix[r]!.length).toBe(5);
      }
      expect(matrix[0]).toEqual(["Α", "Β", "Γ", "Δ", "Ε"]);
      expect(matrix[4]).toEqual(["Φ", "Χ", "Ψ", "Ω", "Α"]);
    });
  });

  // ============================================================================
  // 6. CUSTOM DIMENSIONS (1x1, 2x2, 3x3, 5x5, 6x6)
  // ============================================================================
  describe("Custom Dimensions (1x1, 2x2, 3x3, 5x5, 6x6)", () => {
    it("creates a 1x1 scalar matrix in ℳ_{1 × 1}(Σ)", () => {
      const matrixStr = createSquareMatrix("Ω", 1);
      expect(matrixStr).toEqual([["Ω"]]);
      expect(matrixStr.length).toBe(1);
      expect(matrixStr[0]!.length).toBe(1);

      const matrixNum = createSquareMatrix([777], 1);
      expect(matrixNum).toEqual([[777]]);
    });

    it("creates a 2x2 planar matrix in ℳ_{2 × 2}(Σ)", () => {
      const matrixStr = createSquareMatrix("ΑΒΓΔ", 2);
      expect(matrixStr).toEqual([
        ["Α", "Β"],
        ["Γ", "Δ"],
      ]);

      const matrixNum = createSquareMatrix([1, 2, 3, 4], 2);
      expect(matrixNum).toEqual([
        [1, 2],
        [3, 4],
      ]);
    });

    it("creates a 3x3 planar matrix in ℳ_{3 × 3}(Σ)", () => {
      const matrixStr = createSquareMatrix("ΑΒΓΔΕΖΗΘΙ", 3);
      expect(matrixStr).toEqual([
        ["Α", "Β", "Γ"],
        ["Δ", "Ε", "Ζ"],
        ["Η", "Θ", "Ι"],
      ]);

      const matrixNum = createSquareMatrix([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
      expect(matrixNum).toEqual([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ]);
    });

    it("creates a 5x5 planar matrix in ℳ_{5 × 5}(Σ)", () => {
      const greek25 = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΑ";
      const matrixStr = createSquareMatrix(greek25, 5);

      expect(matrixStr.length).toBe(5);
      expect(matrixStr[0]).toEqual(["Α", "Β", "Γ", "Δ", "Ε"]);
      expect(matrixStr[1]).toEqual(["Ζ", "Η", "Θ", "Ι", "Κ"]);
      expect(matrixStr[2]).toEqual(["Λ", "Μ", "Ν", "Ξ", "Ο"]);
      expect(matrixStr[3]).toEqual(["Π", "Ρ", "Σ", "Τ", "Υ"]);
      expect(matrixStr[4]).toEqual(["Φ", "Χ", "Ψ", "Ω", "Α"]);

      const nums25 = Array.from({ length: 25 }, (_, i) => i + 1);
      const matrixNum = createSquareMatrix(nums25, 5);
      expect(matrixNum.length).toBe(5);
      expect(matrixNum[0]).toEqual([1, 2, 3, 4, 5]);
      expect(matrixNum[4]).toEqual([21, 22, 23, 24, 25]);
    });

    it("creates a 6x6 planar matrix in ℳ_{6 × 6}(Σ)", () => {
      const nums36 = Array.from({ length: 36 }, (_, i) => i * 2);
      const matrix = createSquareMatrix(nums36, 6);

      expect(matrix.length).toBe(6);
      for (let r = 0; r < 6; r++) {
        expect(matrix[r]!.length).toBe(6);
      }
      expect(matrix[0]![0]).toBe(0);
      expect(matrix[5]![5]).toBe(70);
    });
  });

  // ============================================================================
  // 7. MATRIX MULTIPLICATION PARADIGM & GEOMETRIC INVARIANTS
  // ============================================================================
  describe("Matrix Multiplication Paradigm & Geometric Invariants", () => {
    it("satisfies the canonical unvectorization isomorphism: M_{i,j} = w_{i · d + j}", () => {
      const sequence = "ABCDEFGHIJKLMNOP"; // 16 uncial characters
      const dim = 4;
      const matrix = createSquareMatrix(sequence, dim);

      for (let i = 0; i < dim; i++) {
        for (let j = 0; j < dim; j++) {
          const expectedChar = sequence[i * dim + j];
          expect(matrix[i]![j]).toBe(expectedChar);
        }
      }
    });

    it("satisfies bilinear form sum invariant: 1^T M 1 = 3916 for Hebrew Keystone Grid", () => {
      const keystoneGematria = [
        800, 7, 400, 50,
        800, 40, 1, 7,
        40, 1, 80, 600,
        40, 200, 50, 800,
      ];
      const M = createSquareMatrix(keystoneGematria, 4);

      // Bilinear form contraction: 1^T M 1 = \sum_{i,j} M_{i,j}
      let totalSum = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          totalSum += M[r]![c]!;
        }
      }
      expect(totalSum).toBe(3916);
    });

    it("satisfies Main Diagonal Trace invariant: Tr(M) = 1720 for Hebrew Keystone Grid", () => {
      const keystoneGematria = [
        800, 7, 400, 50,
        800, 40, 1, 7,
        40, 1, 80, 600,
        40, 200, 50, 800,
      ];
      const M = createSquareMatrix(keystoneGematria, 4);

      // Tr(M) = M[0,0] + M[1,1] + M[2,2] + M[3,3]
      const trace = M[0]![0]! + M[1]![1]! + M[2]![2]! + M[3]![3]!;
      expect(trace).toBe(1720); // 800 + 40 + 80 + 800
    });

    it("satisfies Anti-Diagonal Trace invariant: Tr(M · J_4) = 92 for Hebrew Keystone Grid", () => {
      const keystoneGematria = [
        800, 7, 400, 50,
        800, 40, 1, 7,
        40, 1, 80, 600,
        40, 200, 50, 800,
      ];
      const M = createSquareMatrix(keystoneGematria, 4);

      // Tr(M · J_4) = M[0,3] + M[1,2] + M[2,1] + M[3,0]
      const antiTrace = M[0]![3]! + M[1]![2]! + M[2]![1]! + M[3]![0]!;
      expect(antiTrace).toBe(92); // 50 + 1 + 1 + 40
    });

    it("satisfies Corner Sum invariant: M[0,0] + M[0,3] + M[3,0] + M[3,3] = 1690", () => {
      const keystoneGematria = [
        800, 7, 400, 50,
        800, 40, 1, 7,
        40, 1, 80, 600,
        40, 200, 50, 800,
      ];
      const M = createSquareMatrix(keystoneGematria, 4);

      const cornerSum = M[0]![0]! + M[0]![3]! + M[3]![0]! + M[3]![3]!;
      expect(cornerSum).toBe(1690); // 800 + 50 + 40 + 800
    });

    it("satisfies Temple Projector partition: Wall (3794) + Throne (122) = 3916", () => {
      const keystoneGematria = [
        800, 7, 400, 50,
        800, 40, 1, 7,
        40, 1, 80, 600,
        40, 200, 50, 800,
      ];
      const M = createSquareMatrix(keystoneGematria, 4);

      // Temple Inner Throne coordinates: (1,1), (1,2), (2,1), (2,2)
      let throneSum = 0;
      let wallSum = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const isThrone = (r === 1 || r === 2) && (c === 1 || c === 2);
          if (isThrone) {
            throneSum += M[r]![c]!;
          } else {
            wallSum += M[r]![c]!;
          }
        }
      }

      expect(throneSum).toBe(122); // 40 + 1 + 1 + 80
      expect(wallSum).toBe(3794);
      expect(throneSum + wallSum).toBe(3916);
    });

    it("supports horizontal reflection permutation: M · J_4 reverses columns", () => {
      const matrix = createSquareMatrix("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4);

      // Horizontal reflection via J_4: column c maps to 3 - c
      const reflectedCols = matrix.map((row) => [...row].reverse());
      expect(reflectedCols).toEqual([
        ["Α", "Τ", "Ε", "Μ"],
        ["Α", "Ν", "Ω", "Τ"],
        ["Ν", "Ω", "Ι", "Γ"],
        ["Ν", "Η", "Μ", "Α"],
      ]);
    });

    it("supports vertical reflection permutation: J_4 · M reverses rows", () => {
      const matrix = createSquareMatrix("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4);

      // Vertical reflection via J_4: row r maps to 3 - r
      const reflectedRows = [...matrix].reverse();
      expect(reflectedRows).toEqual([
        ["Α", "Μ", "Η", "Ν"],
        ["Γ", "Ι", "Ω", "Ν"],
        ["Τ", "Ω", "Ν", "Α"],
        ["Μ", "Ε", "Τ", "Α"],
      ]);
    });
  });

  // ============================================================================
  // 8. IMMUTABILITY, PURITY & DETERMINISM
  // ============================================================================
  describe("Immutability, Purity & Determinism", () => {
    it("never mutates the input array argument", () => {
      const input = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const snapshot = [...input];

      createSquareMatrix(input, 3);
      expect(input).toEqual(snapshot);
    });

    it("operates safely on deeply frozen input arrays", () => {
      const frozenInput = Object.freeze([10, 20, 30, 40]);
      const matrix = createSquareMatrix(frozenInput, 2);

      expect(matrix).toEqual([
        [10, 20],
        [30, 40],
      ]);
    });

    it("operates safely on deeply frozen parameter objects", () => {
      const frozenParams: CreateSquareMatrixParams<number> = Object.freeze({
        sequence: Object.freeze([1, 2, 3, 4]),
        dimension: 2,
      });

      const matrix = createSquareMatrix(frozenParams);
      expect(matrix).toEqual([
        [1, 2],
        [3, 4],
      ]);
    });

    it("returns fresh row arrays isolated from future mutations", () => {
      const input = [1, 2, 3, 4];
      const matrix = createSquareMatrix(input, 2);

      // Attempting to mutate returned row does not affect input array
      (matrix[0] as number[])[0] = 999;
      expect(input[0]).toBe(1);
    });

    it("guarantees pure determinism: multiple executions yield identical matrices", () => {
      const seq = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      const res1 = createSquareMatrix(seq, 4);
      const res2 = createSquareMatrix(seq, 4);
      const res3 = createSquareMatrix({ sequence: seq, dimension: 4 });

      expect(res1).toEqual(res2);
      expect(res2).toEqual(res3);
    });

    it("has zero side-effects on input string variables", () => {
      const text = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      const copy = text.slice();
      createSquareMatrix(text, 4);

      expect(text).toBe(copy);
      expect(text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });
  });
});
