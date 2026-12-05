/**
 * @file dual-word-cross-tensor.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/dual-word-cross-tensor
 * @description
 * BDD Outside-In Behavioral Test Suite for TB-141: Dual-Word Cross-Tensor Generator Quad (Step 38d).
 */

import { describe, it, expect } from "bun:test";
import {
  generateDualWordMatrix,
  dualWordCrossTensor,
} from "./dual-word-cross-tensor.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import type {
  DualWordMatrixResult,
  MatrixOperator,
} from "./dual-word-cross-tensor.types.ts";

describe("TB-141: Dual-Word Cross-Tensor Generator Quad (Step 38d)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Two 3-letter words produce a 3x3 matrix
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Two 3-letter words produce a 3x3 matrix", () => {
    it("should generate a 3x3 matrix canvas from two 3-letter words", () => {
      // "אמת" -> [0, 12, 21], "חסד" -> [7, 14, 3]
      const result: DualWordMatrixResult = generateDualWordMatrix("אמת", "חסד", {
        operator: "add",
      });

      expect(result.dimensions).toEqual({ rows: 3, cols: 3 });
      expect(result.word1).toEqual([0, 12, 21]);
      expect(result.word2).toEqual([7, 14, 3]);
      expect(result.matrix.length).toBe(3);
      expect(result.matrix[0]?.length).toBe(3);
      expect(result.matrix[1]?.length).toBe(3);
      expect(result.matrix[2]?.length).toBe(3);

      // Expected matrix:
      // Row 0 (0): [(0+7)%22, (0+14)%22, (0+3)%22] = [7, 14, 3]
      // Row 1 (12): [(12+7)%22, (12+14)%22, (12+3)%22] = [19, 4, 15]
      // Row 2 (21): [(21+7)%22, (21+14)%22, (21+3)%22] = [6, 13, 2]
      expect(result.matrix).toEqual([
        [7, 14, 3],
        [19, 4, 15],
        [6, 13, 2],
      ]);
      expect(result.grandSum).toBe(83);
      expect(result.operator).toBe("add");
    });

    it("should accept 3-element numerical vectors directly", () => {
      const result = generateDualWordMatrix([0, 12, 21], [7, 14, 3]);

      expect(result.dimensions).toEqual({ rows: 3, cols: 3 });
      expect(result.matrix).toEqual([
        [7, 14, 3],
        [19, 4, 15],
        [6, 13, 2],
      ]);
      expect(result.grandSum).toBe(83);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Two 9-letter words produce a 9x9 matrix
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Two 9-letter words produce a 9x9 matrix", () => {
    it("should generate a 9x9 matrix canvas from two 9-letter fractal vectors", () => {
      const word1_9 = [0, 11, 16, 11, 12, 3, 16, 0, 4];
      const word2_9 = [1, 9, 21, 9, 5, 3, 21, 9, 5];

      const result = generateDualWordMatrix(word1_9, word2_9, {
        operator: "add",
      });

      expect(result.dimensions).toEqual({ rows: 9, cols: 9 });
      expect(result.matrix.length).toBe(9);
      for (let i = 0; i < 9; i++) {
        expect(result.matrix[i]?.length).toBe(9);
        for (let j = 0; j < 9; j++) {
          const w1Val = word1_9[i] ?? 0;
          const w2Val = word2_9[j] ?? 0;
          const expected = (w1Val + w2Val) % 22;
          expect(result.matrix[i]?.[j]).toBe(expected);
        }
      }
    });

    it("should handle rectangular dimensions (e.g. 3x9 or 9x3)", () => {
      const word3 = [0, 12, 21];
      const word9 = [1, 2, 3, 4, 5, 6, 7, 8, 9];

      const result = generateDualWordMatrix(word3, word9);
      expect(result.dimensions).toEqual({ rows: 3, cols: 9 });
      expect(result.matrix.length).toBe(3);
      expect(result.matrix[0]?.length).toBe(9);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Operator "add" computes (a_i + b_j) mod 22
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Operator 'add' computes (a_i + b_j) mod 22", () => {
    it("should correctly compute modular sum in Ring Z/22Z", () => {
      const w1 = [10, 15, 20];
      const w2 = [12, 18, 5];
      const result = generateDualWordMatrix(w1, w2, { operator: "add" });

      expect(result.operator).toBe("add");
      expect(result.matrix[0]?.[0]).toBe((10 + 12) % 22); // 22 % 22 = 0
      expect(result.matrix[0]?.[1]).toBe((10 + 18) % 22); // 28 % 22 = 6
      expect(result.matrix[1]?.[0]).toBe((15 + 12) % 22); // 27 % 22 = 5
      expect(result.matrix[2]?.[1]).toBe((20 + 18) % 22); // 38 % 22 = 16
      expect(result.matrix[2]?.[2]).toBe((20 + 5) % 22);  // 25 % 22 = 3
    });

    it("should default operator to 'add' when options omitted", () => {
      const result = generateDualWordMatrix([1, 2], [3, 4]);
      expect(result.operator).toBe("add");
      expect(result.matrix).toEqual([
        [4, 5],
        [5, 6],
      ]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Operator "subtract" computes (a_i - b_j) mod 22 without negative outputs
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Operator 'subtract' computes (a_i - b_j) mod 22 without negative outputs", () => {
    it("should compute strictly non-negative residues under subtraction", () => {
      const w1 = [3, 5, 0];
      const w2 = [7, 14, 21];
      const result = generateDualWordMatrix(w1, w2, { operator: "subtract" });

      expect(result.operator).toBe("subtract");
      // 3 - 7 = -4 -> 18
      expect(result.matrix[0]?.[0]).toBe(18);
      // 3 - 14 = -11 -> 11
      expect(result.matrix[0]?.[1]).toBe(11);
      // 3 - 21 = -18 -> 4
      expect(result.matrix[0]?.[2]).toBe(4);
      // 5 - 7 = -2 -> 20
      expect(result.matrix[1]?.[0]).toBe(20);
      // 0 - 21 = -21 -> 1
      expect(result.matrix[2]?.[2]).toBe(1);

      // Verify every cell is in [0..21]
      for (let i = 0; i < result.dimensions.rows; i++) {
        for (let j = 0; j < result.dimensions.cols; j++) {
          const val = result.matrix[i]?.[j];
          expect(val).toBeDefined();
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThan(22);
          expect(Number.isInteger(val)).toBe(true);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Operator "multiply" computes (a_i * b_j) mod 22
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Operator 'multiply' computes (a_i * b_j) mod 22", () => {
    it("should compute modular outer product under multiplication", () => {
      // "אמת" -> [0, 12, 21], "חסד" -> [7, 14, 3]
      const result = generateDualWordMatrix("אמת", "חסד", {
        operator: "multiply",
      });

      expect(result.operator).toBe("multiply");
      // Row 0 (0): 0 * anything = 0
      expect(result.matrix[0]).toEqual([0, 0, 0]);
      // Row 1 (12):
      // 12 * 7 = 84 -> 84 % 22 = 18
      // 12 * 14 = 168 -> 168 % 22 = 14
      // 12 * 3 = 36 -> 36 % 22 = 14
      expect(result.matrix[1]).toEqual([18, 14, 14]);
      // Row 2 (21):
      // 21 * 7 = 147 -> 147 % 22 = 15
      // 21 * 14 = 294 -> 294 % 22 = 8
      // 21 * 3 = 63 -> 63 % 22 = 19
      expect(result.matrix[2]).toEqual([15, 8, 19]);

      const expectedGrandSum = 0 + 0 + 0 + 18 + 14 + 14 + 15 + 8 + 19;
      expect(result.grandSum).toBe(expectedGrandSum);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Equal inputs W_1 = W_2 with "add" yield symmetric matrix (M = M^T)
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Equal inputs W_1 = W_2 with 'add' yield symmetric matrix (M = M^T)", () => {
    it("should produce a symmetric matrix when inputs are identical under addition", () => {
      const word = "שלום";
      const result = generateDualWordMatrix(word, word, { operator: "add" });

      const n = result.dimensions.rows;
      expect(result.dimensions.cols).toBe(n);

      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          expect(result.matrix[i]?.[j]).toBe(result.matrix[j]?.[i]);
        }
      }
    });

    it("should produce a symmetric matrix when inputs are identical under multiplication", () => {
      const word = [3, 7, 11, 15];
      const result = generateDualWordMatrix(word, word, {
        operator: "multiply",
      });

      const n = result.dimensions.rows;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          expect(result.matrix[i]?.[j]).toBe(result.matrix[j]?.[i]);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Empty inputs throw DomainError (MatrixDimensionError)
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Empty inputs throw DomainError (MatrixDimensionError)", () => {
    it("should throw MatrixDimensionError when word1 is an empty string", () => {
      expect(() => generateDualWordMatrix("", "אמת")).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when word2 is an empty string", () => {
      expect(() => generateDualWordMatrix("אמת", "")).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when word1 is an empty array", () => {
      expect(() => generateDualWordMatrix([], [1, 2, 3])).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when word2 is an empty array", () => {
      expect(() => generateDualWordMatrix([1, 2, 3], [])).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when both inputs are empty", () => {
      expect(() => generateDualWordMatrix("", "")).toThrow(
        MatrixDimensionError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Returned matrix and rows are deeply frozen via Object.isFrozen
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Returned matrix and rows are deeply frozen via Object.isFrozen", () => {
    it("should deeply freeze the result instance, dimensions, words, and matrix rows", () => {
      const result = generateDualWordMatrix("אמת", "חסד");

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.dimensions)).toBe(true);
      expect(Object.isFrozen(result.word1)).toBe(true);
      expect(Object.isFrozen(result.word2)).toBe(true);
      expect(Object.isFrozen(result.matrix)).toBe(true);

      for (let i = 0; i < result.matrix.length; i++) {
        expect(Object.isFrozen(result.matrix[i])).toBe(true);
      }
    });

    it("should prevent modification of matrix cells in strict mode", () => {
      const result = generateDualWordMatrix("אמת", "חסד");

      expect(() => {
        // Attempt mutation on frozen row
        const row = result.matrix[0] as unknown as number[];
        row[0] = 999;
      }).toThrow();
    });
  });

  // ---------------------------------------------------------------------------
  // DevEx & Formatting Tests
  // ---------------------------------------------------------------------------
  describe("DevEx & Formatting Specifications", () => {
    it("should format toString() matching canonical DevEx representation", () => {
      const result = generateDualWordMatrix("אמת", "חסד", {
        operator: "add",
      });

      expect(result.toString()).toBe(
        "DualWordMatrix(3x3, operator=add, grandSum=83)"
      );
    });

    it("should serialize to plain JSON via toJSON()", () => {
      const result = generateDualWordMatrix("אב", "גד", {
        operator: "add",
      });

      const json = result.toJSON();
      expect(json).toEqual({
        word1: [0, 1],
        word2: [2, 3],
        dimensions: { rows: 2, cols: 2 },
        matrix: [
          [2, 3],
          [3, 4],
        ],
        operator: "add",
        grandSum: 12,
      });
    });

    it("should provide dualWordCrossTensor functional alias matching generateDualWordMatrix", () => {
      const r1 = generateDualWordMatrix("אמת", "חסד");
      const r2 = dualWordCrossTensor("אמת", "חסד");

      expect(r1.matrix).toEqual(r2.matrix);
      expect(r1.grandSum).toBe(r2.grandSum);
      expect(r1.operator).toBe(r2.operator);
    });

    it("should normalize Sofit final letters to base consonant ordinals", () => {
      // final Mem "ם" -> 12 (same as base Mem "מ")
      const result = generateDualWordMatrix("ם", "א");
      expect(result.word1).toEqual([12]);
      expect(result.word2).toEqual([0]);
      expect(result.matrix).toEqual([[12]]);
    });

    it("should normalize negative number inputs via safe modulo 22", () => {
      // -1 mod 22 = 21, -23 mod 22 = 21
      const result = generateDualWordMatrix([-1], [-23]);
      expect(result.word1).toEqual([21]);
      expect(result.word2).toEqual([21]);
      expect(result.matrix).toEqual([[(21 + 21) % 22]]);
    });

    it("should throw UnmappedNumberError for non-Hebrew characters", () => {
      expect(() => generateDualWordMatrix("abc", "אמת")).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError for non-finite or non-integer numbers", () => {
      expect(() => generateDualWordMatrix([NaN], [1])).toThrow(
        UnmappedNumberError
      );
      expect(() => generateDualWordMatrix([1.5], [1])).toThrow(
        UnmappedNumberError
      );
    });
  });
});
