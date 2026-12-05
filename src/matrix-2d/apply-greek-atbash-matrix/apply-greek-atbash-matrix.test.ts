/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Atbash Matrix Transformation Test Suite
 *
 * Mathematical & Cryptographic Specifications:
 * - In the ULMM paradigm, a planar linguistic versicle is modeled as an immutable 2D matrix
 *   M ∈ ℳ_{r × c}(Σ) (canonical r = 4, c = 4 for 16-character versicles).
 * - The Greek Atbash matrix operator 𝒜: ℳ_{r × c}(Σ) -> ℳ_{r × c}(Σ) applies the scalar
 *   reciprocal involution element-wise across all lattice coordinates (i, j):
 *   [𝒜(M)]_{i,j} = 𝒜(M_{i,j})  ∀ 0 ≤ i < r, 0 ≤ j < c.
 * - Under modular affine representation over ℤ_24:
 *   𝒜(M) ≡ -M + 23 · J_{r × c} (mod 24)
 * - Fundamental Linear Algebra Invariants:
 *   1. Dimension Conservation: dim(𝒜(M)) = dim(M) = r × c.
 *   2. Involution Invariant: 𝒜(𝒜(M)) = M.
 *   3. Bilinear Form Conservation: Grand Total 1^T A 1 = 3916 (88th Triangular Number T_88).
 *   4. Main Diagonal Trace Invariant: Tr(A) = 92 (equal to the corner sum of G).
 *   5. Anti-Diagonal Trace Invariant: Tr(A · J_4) = 1720.
 *   6. Four Corner Sum Invariant: C(A) = 1690 (equal to the main diagonal trace of G).
 *   7. Projector Partitions: 1^T (A ⊙ Π_wall) 1 = 3794, 1^T (A ⊙ Π_throne) 1 = 122.
 */

import { describe, it, expect } from "bun:test";
import { applyGreekAtbashMatrix } from "./apply-greek-atbash-matrix.ts";
import type {
  Matrix2D,
  ApplyGreekAtbashMatrixInput,
  ApplyGreekAtbashMatrixParams,
  ApplyGreekAtbashMatrixResult,
} from "./apply-greek-atbash-matrix.types.ts";

describe("applyGreekAtbashMatrix component (Universal Linguistic Matrix Model)", () => {
  // Canonical Greek Isopsephy lookup for verification of linear algebra invariants
  const GREEK_ISOPSEPHY: Readonly<Record<string, number>> = Object.freeze({
    "Α": 1, "Β": 2, "Γ": 3, "Δ": 4, "Ε": 5, "Ζ": 7, "Η": 8, "Θ": 9,
    "Ι": 10, "Κ": 20, "Λ": 30, "Μ": 40, "Ν": 50, "Ξ": 60, "Ο": 70, "Π": 80,
    "Ρ": 100, "Σ": 200, "Τ": 300, "Υ": 400, "Φ": 500, "Χ": 600, "Ψ": 700, "Ω": 800,
  });

  // Canonical Revelation 22:21 Line 2 Greek Plaintext Matrix G (4x4)
  // Source: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ"
  const LINE_2_GREEK_G: Matrix2D = Object.freeze([
    Object.freeze(["Μ", "Ε", "Τ", "Α"]),
    Object.freeze(["Τ", "Ω", "Ν", "Α"]),
    Object.freeze(["Γ", "Ι", "Ω", "Ν"]),
    Object.freeze(["Α", "Μ", "Η", "Ν"]),
  ]);

  // Expected Classical Greek Atbash Matrix A = 𝒜(G) (Pre-Reflection)
  const EXPECTED_LINE_2_A: Matrix2D = Object.freeze([
    Object.freeze(["Ν", "Υ", "Ζ", "Ω"]),
    Object.freeze(["Ζ", "Α", "Μ", "Ω"]),
    Object.freeze(["Χ", "Π", "Α", "Μ"]),
    Object.freeze(["Ω", "Ν", "Σ", "Μ"]),
  ]);

  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct matrix signature: applyGreekAtbashMatrix(matrix)", () => {
      const result: ApplyGreekAtbashMatrixResult = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      expect(result).toBeDefined();
      expect(result.length).toBe(4);
      expect(result).toEqual(EXPECTED_LINE_2_A);
    });

    it("supports parameter object signature: applyGreekAtbashMatrix({ matrix })", () => {
      const params: ApplyGreekAtbashMatrixParams = { matrix: LINE_2_GREEK_G };
      const result: ApplyGreekAtbashMatrixResult = applyGreekAtbashMatrix(params);
      expect(result).toBeDefined();
      expect(result.length).toBe(4);
      expect(result).toEqual(EXPECTED_LINE_2_A);
    });

    it("produces strictly identical output between direct and parameter object signatures", () => {
      const direct = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const wrapped = applyGreekAtbashMatrix({ matrix: LINE_2_GREEK_G });
      expect(direct).toEqual(wrapped);
    });

    it("handles typed input union ApplyGreekAtbashMatrixInput seamlessly", () => {
      const matrixInput: ApplyGreekAtbashMatrixInput = LINE_2_GREEK_G;
      const objectInput: ApplyGreekAtbashMatrixInput = { matrix: LINE_2_GREEK_G };

      expect(applyGreekAtbashMatrix(matrixInput)).toEqual(EXPECTED_LINE_2_A);
      expect(applyGreekAtbashMatrix(objectInput)).toEqual(EXPECTED_LINE_2_A);
    });
  });

  // ============================================================================
  // 2. LINE 2 GREEK MATRIX G TRANSFORMED TO A
  // ============================================================================
  describe("Line 2 Greek Matrix G Transformed to A", () => {
    it("transforms Line 2 Greek Matrix G into expected Atbash matrix A", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      expect(A).toEqual(EXPECTED_LINE_2_A);
    });

    it("transforms Row 0 correctly: ['Μ', 'Ε', 'Τ', 'Α'] -> ['Ν', 'Υ', 'Ζ', 'Ω']", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      expect(A[0]).toEqual(["Ν", "Υ", "Ζ", "Ω"]);
    });

    it("transforms Row 1 correctly: ['Τ', 'Ω', 'Ν', 'Α'] -> ['Ζ', 'Α', 'Μ', 'Ω']", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      expect(A[1]).toEqual(["Ζ", "Α", "Μ", "Ω"]);
    });

    it("transforms Row 2 correctly: ['Γ', 'Ι', 'Ω', 'Ν'] -> ['Χ', 'Π', 'Α', 'Μ']", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      expect(A[2]).toEqual(["Χ", "Π", "Α", "Μ"]);
    });

    it("transforms Row 3 correctly: ['Α', 'Μ', 'Η', 'Ν'] -> ['Ω', 'Ν', 'Σ', 'Μ']", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      expect(A[3]).toEqual(["Ω", "Ν", "Σ", "Μ"]);
    });

    it("preserves exact coordinate mapping for all 16 cells (i, j)", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          expect(A[r]![c]).toBe(EXPECTED_LINE_2_A[r]![c]!);
        }
      }
    });
  });

  // ============================================================================
  // 3. MATRIX MULTIPLICATION PARADIGM & LINEAR ALGEBRA INVARIANTS
  // ============================================================================
  describe("Matrix Multiplication Paradigm & Linear Algebra Invariants", () => {
    // Helper to map letter matrix to numerical isopsephy matrix
    const toNumericalMatrix = (m: Matrix2D): number[][] =>
      m.map(row => row.map(char => GREEK_ISOPSEPHY[char] ?? 0));

    it("conserves Bilinear Form Grand Total: 1^T · A_num · 1 = 3916 (T_88 = 44 × 89)", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const Anum = toNumericalMatrix(A);

      let grandTotal = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          grandTotal += Anum[r]![c]!;
        }
      }

      expect(grandTotal).toBe(3916);
      expect(grandTotal).toBe(44 * 89); // Euler totient phi(92) * Fibonacci F_11
    });

    it("verifies row sum vector: A_num · 1 = [1257, 848, 721, 1090]^T", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const Anum = toNumericalMatrix(A);

      const rowSums = Anum.map(row => row.reduce((sum, val) => sum + val, 0));
      expect(rowSums).toEqual([1257, 848, 721, 1090]);
      expect(rowSums.reduce((a, b) => a + b, 0)).toBe(3916);
    });

    it("verifies column sum vector: 1^T · A_num = [1457, 531, 248, 1680]", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const Anum = toNumericalMatrix(A);

      const colSums = [0, 1, 2, 3].map(col =>
        Anum.reduce((sum, row) => sum + row[col]!, 0)
      );
      expect(colSums).toEqual([1457, 531, 248, 1680]);
      expect(colSums.reduce((a, b) => a + b, 0)).toBe(3916);
    });

    it("conserves Main Diagonal Trace: Tr(A) = 92 ('Ν' + 'Α' + 'Α' + 'Μ')", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const Anum = toNumericalMatrix(A);

      // Tr(A) = sum_{i=0..3} A_{i,i}
      const traceLetters = [A[0]![0], A[1]![1], A[2]![2], A[3]![3]];
      expect(traceLetters).toEqual(["Ν", "Α", "Α", "Μ"]);

      const trace = Anum[0]![0]! + Anum[1]![1]! + Anum[2]![2]! + Anum[3]![3]!;
      expect(trace).toBe(92); // 50 + 1 + 1 + 40 = 92
    });

    it("conserves Anti-Diagonal Trace: Tr(A · J_4) = 1720 ('Ω' + 'Μ' + 'Π' + 'Ω')", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const Anum = toNumericalMatrix(A);

      // Anti-diagonal: A_{0,3}, A_{1,2}, A_{2,1}, A_{3,0}
      const antiDiagLetters = [A[0]![3], A[1]![2], A[2]![1], A[3]![0]];
      expect(antiDiagLetters).toEqual(["Ω", "Μ", "Π", "Ω"]);

      const antiDiagSum = Anum[0]![3]! + Anum[1]![2]! + Anum[2]![1]! + Anum[3]![0]!;
      expect(antiDiagSum).toBe(1720); // 800 + 40 + 80 + 800 = 1720
    });

    it("conserves Four Corners Invariant: C(A) = 1690 ('Ν' + 'Ω' + 'Ω' + 'Μ')", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const Anum = toNumericalMatrix(A);

      const cornerLetters = [A[0]![0], A[0]![3], A[3]![0], A[3]![3]];
      expect(cornerLetters).toEqual(["Ν", "Ω", "Ω", "Μ"]);

      const cornerSum = Anum[0]![0]! + Anum[0]![3]! + Anum[3]![0]! + Anum[3]![3]!;
      expect(cornerSum).toBe(1690); // 50 + 800 + 800 + 40 = 1690
    });

    it("verifies Horizontal Permutation: (A · J_4) reverses columns", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      // J_4 reflection exchanges column j with 3 - j
      const horizontalMirrored = A.map(row => [...row].reverse());

      expect(horizontalMirrored[0]).toEqual(["Ω", "Ζ", "Υ", "Ν"]);
      expect(horizontalMirrored[1]).toEqual(["Ω", "Μ", "Α", "Ζ"]);
      expect(horizontalMirrored[2]).toEqual(["Μ", "Α", "Π", "Χ"]);
      expect(horizontalMirrored[3]).toEqual(["Μ", "Σ", "Ν", "Ω"]);
    });

    it("verifies Vertical Permutation: (J_4 · A) reverses rows", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      // J_4 reflection exchanges row i with 3 - i
      const verticalMirrored = [...A].reverse();

      expect(verticalMirrored[0]).toEqual(["Ω", "Ν", "Σ", "Μ"]);
      expect(verticalMirrored[1]).toEqual(["Χ", "Π", "Α", "Μ"]);
      expect(verticalMirrored[2]).toEqual(["Ζ", "Α", "Μ", "Ω"]);
      expect(verticalMirrored[3]).toEqual(["Ν", "Υ", "Ζ", "Ω"]);
    });

    it("verifies Temple Partition Projectors: 1^T (A ⊙ Π_throne) 1 = 122 and 1^T (A ⊙ Π_wall) 1 = 3794", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const Anum = toNumericalMatrix(A);

      // Throne projector: 1 at (1,1), (1,2), (2,1), (2,2); 0 elsewhere
      let throneSum = 0;
      let wallSum = 0;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const isThrone = (r === 1 || r === 2) && (c === 1 || c === 2);
          if (isThrone) {
            throneSum += Anum[r]![c]!;
          } else {
            wallSum += Anum[r]![c]!;
          }
        }
      }

      expect(throneSum).toBe(122); // 1 + 40 + 80 + 1
      expect(wallSum).toBe(3794);
      expect(throneSum + wallSum).toBe(3916);
    });
  });

  // ============================================================================
  // 5. INVOLUTION INVARIANT: 𝒜(𝒜(M)) === M
  // ============================================================================
  describe("Involution Invariant: 𝒜(𝒜(M)) === M", () => {
    it("satisfies involution on Line 2 Matrix: 𝒜(𝒜(G)) === G", () => {
      const A = applyGreekAtbashMatrix(LINE_2_GREEK_G);
      const GPrime = applyGreekAtbashMatrix(A);
      expect(GPrime).toEqual(LINE_2_GREEK_G);
    });

    it("satisfies involution on 1x1 scalar matrix", () => {
      const M1x1: Matrix2D = [["Α"]];
      const transformedOnce = applyGreekAtbashMatrix(M1x1);
      expect(transformedOnce).toEqual([["Ω"]]);

      const transformedTwice = applyGreekAtbashMatrix(transformedOnce);
      expect(transformedTwice).toEqual(M1x1);
    });

    it("satisfies involution on 2x2 matrix", () => {
      const M2x2: Matrix2D = [
        ["Α", "Β"],
        ["Γ", "Δ"],
      ];
      const once = applyGreekAtbashMatrix(M2x2);
      expect(once).toEqual([
        ["Ω", "Ψ"],
        ["Χ", "Φ"],
      ]);

      const twice = applyGreekAtbashMatrix(once);
      expect(twice).toEqual(M2x2);
    });

    it("satisfies involution on 3x3 matrix (Cube layer slice)", () => {
      const M3x3: Matrix2D = [
        ["Η", "Χ", "Α"],
        ["Ρ", "Ι", "Σ"],
        ["Τ", "Ο", "Υ"],
      ];
      const once = applyGreekAtbashMatrix(M3x3);
      const twice = applyGreekAtbashMatrix(once);
      expect(twice).toEqual(M3x3);
    });

    it("satisfies involution on rectangular matrices (2x3 and 3x2)", () => {
      const M2x3: Matrix2D = [
        ["Α", "Ε", "Ι"],
        ["Ο", "Υ", "Ω"],
      ];
      const twice2x3 = applyGreekAtbashMatrix(applyGreekAtbashMatrix(M2x3));
      expect(twice2x3).toEqual(M2x3);

      const M3x2: Matrix2D = [
        ["Α", "Β"],
        ["Κ", "Λ"],
        ["Ψ", "Ω"],
      ];
      const twice3x2 = applyGreekAtbashMatrix(applyGreekAtbashMatrix(M3x2));
      expect(twice3x2).toEqual(M3x2);
    });

    it("satisfies involution on mixed matrices containing non-Greek and Greek characters", () => {
      const mixed: Matrix2D = [
        ["Α", "1", "."],
        ["#", "Ω", "z"],
      ];
      const once = applyGreekAtbashMatrix(mixed);
      expect(once).toEqual([
        ["Ω", "1", "."],
        ["#", "Α", "z"],
      ]);

      const twice = applyGreekAtbashMatrix(once);
      expect(twice).toEqual(mixed);
    });
  });

  // ============================================================================
  // 6. EMPTY MATRIX & BOUNDARY EDGE CASES
  // ============================================================================
  describe("Empty Matrix & Boundary Edge Cases", () => {
    it("handles empty matrix []: returns []", () => {
      const empty: Matrix2D = [];
      const result = applyGreekAtbashMatrix(empty);
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });

    it("handles empty row matrix [[]]: returns [[]]", () => {
      const emptyRow: Matrix2D = [[]];
      const result = applyGreekAtbashMatrix(emptyRow);
      expect(result).toEqual([[]]);
      expect(result.length).toBe(1);
      expect(result[0]!.length).toBe(0);
    });

    it("handles multiple empty rows [[], []]: returns [[], []]", () => {
      const multiEmpty: Matrix2D = [[], []];
      const result = applyGreekAtbashMatrix(multiEmpty);
      expect(result).toEqual([[], []]);
      expect(result.length).toBe(2);
      expect(result[0]!.length).toBe(0);
      expect(result[1]!.length).toBe(0);
    });

    it("handles parameter object with empty matrix: { matrix: [] }", () => {
      expect(applyGreekAtbashMatrix({ matrix: [] })).toEqual([]);
      expect(applyGreekAtbashMatrix({ matrix: [[]] })).toEqual([[]]);
    });

    it("preserves non-Greek characters unchanged throughout matrix", () => {
      const nonGreekGrid: Matrix2D = [
        ["A", "B", "C"],
        ["1", "2", "3"],
        [".", "-", "!"],
      ];
      const result = applyGreekAtbashMatrix(nonGreekGrid);
      expect(result).toEqual(nonGreekGrid);
    });

    it("converts lowercase Greek letters in matrix to uppercase reciprocals", () => {
      const lowerMatrix: Matrix2D = [
        ["α", "β"],
        ["γ", "δ"],
      ];
      const result = applyGreekAtbashMatrix(lowerMatrix);
      expect(result).toEqual([
        ["Ω", "Ψ"],
        ["Χ", "Φ"],
      ]);
    });

    it("preserves jagged row lengths in non-square matrices", () => {
      const jagged: Matrix2D = [
        ["Α", "Β"],
        ["Γ", "Δ", "Ε"],
        ["Ζ"],
      ];
      const result = applyGreekAtbashMatrix(jagged);
      expect(result.length).toBe(3);
      expect(result[0]!.length).toBe(2);
      expect(result[1]!.length).toBe(3);
      expect(result[2]!.length).toBe(1);
      expect(result[0]).toEqual(["Ω", "Ψ"]);
      expect(result[1]).toEqual(["Χ", "Φ", "Υ"]);
      expect(result[2]).toEqual(["Τ"]);
    });
  });

  // ============================================================================
  // 7. IMMUTABILITY & REFERENCE ISOLATION
  // ============================================================================
  describe("Immutability & Reference Isolation", () => {
    it("returns a fresh outer matrix array reference", () => {
      const input = [["Α", "Β"], ["Γ", "Δ"]];
      const result = applyGreekAtbashMatrix(input);
      expect(result).not.toBe(input);
    });

    it("returns fresh row array references for each row", () => {
      const row0 = ["Α", "Β"];
      const row1 = ["Γ", "Δ"];
      const input = [row0, row1];
      const result = applyGreekAtbashMatrix(input);

      expect(result[0]).not.toBe(row0);
      expect(result[1]).not.toBe(row1);
    });

    it("does not mutate the input matrix or its rows", () => {
      const row0 = ["Μ", "Ε", "Τ", "Α"];
      const row1 = ["Τ", "Ω", "Ν", "Α"];
      const row2 = ["Γ", "Ι", "Ω", "Ν"];
      const row3 = ["Α", "Μ", "Η", "Ν"];
      const input = [row0, row1, row2, row3];

      applyGreekAtbashMatrix(input);

      expect(row0).toEqual(["Μ", "Ε", "Τ", "Α"]);
      expect(row1).toEqual(["Τ", "Ω", "Ν", "Α"]);
      expect(row2).toEqual(["Γ", "Ι", "Ω", "Ν"]);
      expect(row3).toEqual(["Α", "Μ", "Η", "Ν"]);
      expect(input.length).toBe(4);
    });

    it("operates cleanly on deeply frozen input matrices", () => {
      const frozenMatrix: Matrix2D = Object.freeze([
        Object.freeze(["Α", "Β"]),
        Object.freeze(["Γ", "Δ"]),
      ]);

      expect(() => applyGreekAtbashMatrix(frozenMatrix)).not.toThrow();
      expect(() => applyGreekAtbashMatrix({ matrix: frozenMatrix })).not.toThrow();
    });

    it("mutations on the returned matrix do not propagate to the input matrix", () => {
      const input = [["Α", "Β"], ["Γ", "Δ"]];
      const result = applyGreekAtbashMatrix(input) as string[][];

      result[0]![0] = "MODIFIED";
      expect(input[0]![0]).toBe("Α");
    });
  });
});
