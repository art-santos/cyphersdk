/**
 * Universal Linguistic Matrix Model (ULMM) - Numerical Grid to Hebrew Matrix Test Suite
 *
 * Mathematical & Cryptographic Specifications:
 * - The transformation Φ: ℳ_{r × c}(ℕ) -> ℳ_{r × c}(Σ) projects a 2D numerical grid
 *   into a 2D Hebrew matrix using Mispar Gadol valuation bijection v^{-1}.
 * - Revelation 22:21 Line 2 Canonical Keystone Grid:
 *   * Numerical Grid H (4 × 4):
 *       [800,   7, 400,  50]
 *       [800,  40,   1,   7]
 *       [ 40,   1,  80, 600]
 *       [ 40, 200,  50, 800]
 *   * Hebrew Matrix M_H (4 × 4):
 *       ["ף", "ז", "ת", "נ"]
 *       ["ף", "מ", "א", "ז"]
 *       ["מ", "א", "פ", "ם"]
 *       ["מ", "ר", "נ", "ף"]
 * - Invariant Properties:
 *   * Dimension conservation: dim(M_H) = dim(H) = 4 × 4.
 *   * Keystone Coordinate (0, 2): 400 -> "ת" (Tav).
 *   * Four Corners: (0,0)=800->ף, (0,3)=50->נ, (3,0)=40->מ, (3,3)=800->ף.
 *   * Immutability: input remains strictly pristine and unaffected by mutations of output.
 */

import { describe, it, expect } from "bun:test";
import {
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
} from "../../keystone/index.ts";
import { numericalGridToHebrewMatrix } from "./numerical-grid-to-hebrew-matrix.ts";
import type {
  NumericalGridToHebrewMatrixParams,
  NumericalGridToHebrewMatrixResult,
} from "./numerical-grid-to-hebrew-matrix.types.ts";

describe("numericalGridToHebrewMatrix component (Universal Linguistic Matrix Model)", () => {
  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct 2D grid signature: numericalGridToHebrewMatrix(grid)", () => {
      const grid = [[1, 2], [10, 20]];
      const result: NumericalGridToHebrewMatrixResult = numericalGridToHebrewMatrix(grid);
      expect(result).toEqual([["א", "ב"], ["י", "כ"]]);
    });

    it("supports parameter object signature: numericalGridToHebrewMatrix({ numGrid })", () => {
      const params: NumericalGridToHebrewMatrixParams = {
        numGrid: [[1, 2], [10, 20]],
      };
      const result: NumericalGridToHebrewMatrixResult = numericalGridToHebrewMatrix(params);
      expect(result).toEqual([["א", "ב"], ["י", "כ"]]);
    });

    it("yields identical output for direct grid and parameter object signatures", () => {
      const direct = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);
      const fromParams = numericalGridToHebrewMatrix({
        numGrid: CANONICAL_KEYSTONE_NUMERICAL_GRID,
      });
      expect(direct).toEqual(fromParams);
    });
  });

  // ============================================================================
  // 2. CANONICAL KEYSTONE NUMERICAL GRID CONVERSION
  // ============================================================================
  describe("Canonical Keystone 4x4 Grid Conversion", () => {
    it("converts CANONICAL_KEYSTONE_NUMERICAL_GRID to CANONICAL_KEYSTONE_HEBREW_MATRIX exactly", () => {
      const result = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);

      // Verify full matrix structure against canonical keystone hebrew matrix constant
      expect(result).toEqual(
        CANONICAL_KEYSTONE_HEBREW_MATRIX as unknown as string[][]
      );

      // Deep expectation of exact 4x4 Semitic matrix
      expect(result).toEqual([
        ["ף", "ז", "ת", "נ"],
        ["ף", "מ", "א", "ז"],
        ["מ", "א", "פ", "ם"],
        ["מ", "ר", "נ", "ף"],
      ]);
    });

    it("preserves exact 4x4 dimensions: 4 rows and 4 columns", () => {
      const result = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);
      expect(result.length).toBe(4);
      for (const row of result) {
        expect(row.length).toBe(4);
      }
    });

    it("preserves the Keystone Tav (ת = 400) at coordinate (0, 2)", () => {
      const result = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);
      expect(result[0]![2]).toBe("ת");
    });

    it("preserves the four corner characters correctly", () => {
      const result = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);
      expect(result[0]![0]).toBe("ף"); // Top-Left: 800
      expect(result[0]![3]).toBe("נ"); // Top-Right: 50
      expect(result[3]![0]).toBe("מ"); // Bottom-Left: 40
      expect(result[3]![3]).toBe("ף"); // Bottom-Right: 800
    });

    it("preserves the main diagonal characters (↘)", () => {
      const result = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);
      const mainDiag = [result[0]![0], result[1]![1], result[2]![2], result[3]![3]];
      expect(mainDiag).toEqual(["ף", "מ", "פ", "ף"]);
    });

    it("preserves the anti-diagonal characters (↙)", () => {
      const result = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);
      const antiDiag = [result[0]![3], result[1]![2], result[2]![1], result[3]![0]];
      expect(antiDiag).toEqual(["נ", "א", "א", "מ"]);
    });
  });

  // ============================================================================
  // 3. EMPTY & ARBITRARY MATRIX DIMENSIONS
  // ============================================================================
  describe("Empty & Arbitrary Grid Dimensions", () => {
    it("converts an empty grid [] to an empty matrix []", () => {
      expect(numericalGridToHebrewMatrix([])).toEqual([]);
      expect(numericalGridToHebrewMatrix({ numGrid: [] })).toEqual([]);
    });

    it("converts a single empty row [[]] to [[]]", () => {
      expect(numericalGridToHebrewMatrix([[]])).toEqual([[]]);
    });

    it("converts a 1x1 scalar grid", () => {
      expect(numericalGridToHebrewMatrix([[400]])).toEqual([["ת"]]);
      expect(numericalGridToHebrewMatrix([[1]])).toEqual([["א"]]);
      expect(numericalGridToHebrewMatrix([[900]])).toEqual([["ץ"]]);
    });

    it("converts a 1x3 row vector", () => {
      const rowVector = [[1, 10, 100]];
      expect(numericalGridToHebrewMatrix(rowVector)).toEqual([["א", "י", "ק"]]);
    });

    it("converts a 3x1 column vector", () => {
      const colVector = [[1], [10], [100]];
      expect(numericalGridToHebrewMatrix(colVector)).toEqual([["א"], ["י"], ["ק"]]);
    });

    it("converts a non-square rectangular 2x3 grid", () => {
      const rectangular = [
        [2, 20, 200],
        [3, 30, 300],
      ];
      expect(numericalGridToHebrewMatrix(rectangular)).toEqual([
        ["ב", "כ", "ר"],
        ["ג", "ל", "ש"],
      ]);
    });

    it("converts a 3x3 cube face slice", () => {
      const cubeFace = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      expect(numericalGridToHebrewMatrix(cubeFace)).toEqual([
        ["א", "ב", "ג"],
        ["ד", "ה", "ו"],
        ["ז", "ח", "ט"],
      ]);
    });
  });

  // ============================================================================
  // 4. IMMUTABILITY & PURITY
  // ============================================================================
  describe("Immutability & Purity", () => {
    it("returns a fresh matrix instance (decoupled reference)", () => {
      const input = [
        [1, 2],
        [3, 4],
      ];
      const result = numericalGridToHebrewMatrix(input);

      expect(result).not.toBe(input as unknown as string[][]);
      expect(result[0]).not.toBe(input[0] as unknown as string[]);
      expect(result[1]).not.toBe(input[1] as unknown as string[]);
    });

    it("does not mutate the original input grid when result is modified", () => {
      const input = [
        [100, 200],
        [300, 400],
      ];
      const result = numericalGridToHebrewMatrix(input);

      result[0]![0] = "MODIFIED";
      result.push(["NEW_ROW"]);

      expect(input[0]![0]).toBe(100);
      expect(input.length).toBe(2);
    });

    it("is strictly deterministic (identical inputs yield identical outputs)", () => {
      const run1 = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);
      const run2 = numericalGridToHebrewMatrix(CANONICAL_KEYSTONE_NUMERICAL_GRID);

      expect(run1).toEqual(run2);
      expect(run1).not.toBe(run2);
      expect(run1[0]).not.toBe(run2[0]);
    });
  });

  // ============================================================================
  // 5. ERROR PROPAGATION & VALIDATION
  // ============================================================================
  describe("Error Propagation & Validation", () => {
    it("propagates error when grid contains an unmapped value", () => {
      const invalidGrid = [
        [800, 7],
        [0, 50],
      ];
      expect(() => numericalGridToHebrewMatrix(invalidGrid)).toThrow(
        "Value 0 has no direct single Hebrew Mispar Gadol character representation."
      );
    });

    it("propagates error when grid contains composite or out-of-range value", () => {
      const invalidGrid = [
        [1, 2],
        [15, 4],
      ];
      expect(() => numericalGridToHebrewMatrix(invalidGrid)).toThrow(
        "Value 15 has no direct single Hebrew Mispar Gadol character representation."
      );
    });

    it("propagates error when using parameter object with invalid cell", () => {
      const params = {
        numGrid: [
          [100, 999],
        ],
      };
      expect(() => numericalGridToHebrewMatrix(params)).toThrow(
        "Value 999 has no direct single Hebrew Mispar Gadol character representation."
      );
    });

    it("throws when input is not an array and not a valid params object", () => {
      expect(() =>
        numericalGridToHebrewMatrix(null as unknown as readonly (readonly number[])[])
      ).toThrow("Invalid numGrid: expected 2D array.");

      expect(() =>
        numericalGridToHebrewMatrix(undefined as unknown as readonly (readonly number[])[])
      ).toThrow("Invalid numGrid: expected 2D array.");
    });
  });
});
