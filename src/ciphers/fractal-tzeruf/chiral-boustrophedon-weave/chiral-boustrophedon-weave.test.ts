/**
 * @file chiral-boustrophedon-weave.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/chiral-boustrophedon-weave
 * @description
 * Exhaustive BDD outside-in unit and invariant test suite for the Chiral Boustrophedon Weave Quad
 * (Step 38h of the 50-step deciphering lifecycle).
 */

import { describe, it, expect } from "bun:test";
import {
  weaveBoustrophedon,
  chiralBoustrophedonWeave,
} from "./chiral-boustrophedon-weave.ts";
import type {
  BoustrophedonWeaveResult,
  BoustrophedonWeaveOptions,
} from "./chiral-boustrophedon-weave.types.ts";

describe("TB-145: Chiral Boustrophedon Weave Quad (Step 38h)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: 3x3 Matrix Alternating Row Reflection
  // ---------------------------------------------------------------------------
  describe("Scenario 1: 3x3 Matrix Alternating Row Reflection", () => {
    it("should keep row 0 and 2 unchanged while strictly reversing row 1", () => {
      const input = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      const result: BoustrophedonWeaveResult = weaveBoustrophedon(input);

      expect(result.matrix).toEqual([
        [1, 2, 3],
        [6, 5, 4],
        [7, 8, 9],
      ]);
      expect(result.reversedIndices).toEqual([1]);
      expect(result.axis).toBe("rows");
    });

    it("should behave identically when invoked via chiralBoustrophedonWeave alias", () => {
      const input = [
        [10, 20, 30],
        [40, 50, 60],
        [70, 80, 90],
      ];

      const res1 = weaveBoustrophedon(input);
      const res2 = chiralBoustrophedonWeave(input);

      expect(res1.matrix).toEqual(res2.matrix);
      expect(res1.reversedIndices).toEqual(res2.reversedIndices);
      expect(res1.axis).toEqual(res2.axis);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: 9x9 Matrix Multi-Tier Alternating Reversals
  // ---------------------------------------------------------------------------
  describe("Scenario 2: 9x9 Matrix Multi-Tier Alternating Reversals", () => {
    it("should reverse all odd rows (1, 3, 5, 7) and keep even rows (0, 2, 4, 6, 8) unchanged", () => {
      const matrix9x9: number[][] = Array.from({ length: 9 }, (_, r) =>
        Array.from({ length: 9 }, (_, c) => r * 9 + c)
      );

      const result = weaveBoustrophedon(matrix9x9);

      expect(result.reversedIndices).toEqual([1, 3, 5, 7]);
      expect(result.matrix.length).toBe(9);

      for (let r = 0; r < 9; r++) {
        const originalRow = matrix9x9[r]!;
        const outputRow = result.matrix[r]!;

        if (r % 2 === 1) {
          expect(outputRow).toEqual([...originalRow].reverse());
        } else {
          expect(outputRow).toEqual(originalRow);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Reversal Involution Proof W(W(M)) === M
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Reversal Involution Proof W(W(M)) === M", () => {
    it("should satisfy the algebraic involution property for 3x3 matrix", () => {
      const original = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      const woven = weaveBoustrophedon(original);
      const restored = weaveBoustrophedon(woven.matrix);

      expect(restored.matrix).toEqual(original);
    });

    it("should satisfy the algebraic involution property for arbitrary MxN rectangular matrices", () => {
      const rectangular = [
        [10, 20, 30, 40, 50],
        [60, 70, 80, 90, 100],
        [110, 120, 130, 140, 150],
        [160, 170, 180, 190, 200],
      ];

      const woven = weaveBoustrophedon(rectangular);
      const restored = weaveBoustrophedon(woven.matrix);

      expect(restored.matrix).toEqual(rectangular);
    });

    it("should satisfy involution for column-weave mode", () => {
      const square = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];

      const wovenCols = weaveBoustrophedon(square, { axis: "columns" });
      const restoredCols = weaveBoustrophedon(wovenCols.matrix, { axis: "columns" });

      expect(restoredCols.matrix).toEqual(square);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Empty Matrix Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Empty Matrix Edge Cases", () => {
    it("should return an empty matrix when given an empty array", () => {
      const result = weaveBoustrophedon([]);

      expect(result.matrix).toEqual([]);
      expect(result.reversedIndices).toEqual([]);
      expect(result.axis).toBe("rows");
      expect(Object.isFrozen(result.matrix)).toBe(true);
      expect(Object.isFrozen(result.reversedIndices)).toBe(true);
    });

    it("should handle empty matrix with column axis", () => {
      const result = weaveBoustrophedon([], { axis: "columns" });

      expect(result.matrix).toEqual([]);
      expect(result.reversedIndices).toEqual([]);
      expect(result.axis).toBe("columns");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Single Row Matrix Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Single Row Matrix Edge Cases", () => {
    it("should return unchanged row when matrix has only 1 row (row 0 is even)", () => {
      const singleRow = [[10, 20, 30, 40]];
      const result = weaveBoustrophedon(singleRow);

      expect(result.matrix).toEqual([[10, 20, 30, 40]]);
      expect(result.reversedIndices).toEqual([]);
      expect(result.axis).toBe("rows");
    });

    it("should handle 2-row matrix reversing only row 1", () => {
      const twoRows = [
        [1, 2],
        [3, 4],
      ];
      const result = weaveBoustrophedon(twoRows);

      expect(result.matrix).toEqual([
        [1, 2],
        [4, 3],
      ]);
      expect(result.reversedIndices).toEqual([1]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Column-Weave Mode (Alternating Columns)
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Column-Weave Mode", () => {
    it("should reverse odd columns vertically while preserving even columns", () => {
      const input = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      const result = weaveBoustrophedon(input, { axis: "columns" });

      // Column 0 (even): [1, 4, 7] -> [1, 4, 7]
      // Column 1 (odd):  [2, 5, 8] -> [8, 5, 2]
      // Column 2 (even): [3, 6, 9] -> [3, 6, 9]
      expect(result.matrix).toEqual([
        [1, 8, 3],
        [4, 5, 6],
        [7, 2, 9],
      ]);
      expect(result.reversedIndices).toEqual([1]);
      expect(result.axis).toBe("columns");
    });

    it("should correctly identify reversed indices in 4-column matrix", () => {
      const input = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
      ];

      const result = weaveBoustrophedon(input, { axis: "columns" });

      // Col 0: [1, 5] -> [1, 5]
      // Col 1: [2, 6] -> [6, 2]
      // Col 2: [3, 7] -> [3, 7]
      // Col 3: [4, 8] -> [8, 4]
      expect(result.matrix).toEqual([
        [1, 6, 3, 8],
        [5, 2, 7, 4],
      ]);
      expect(result.reversedIndices).toEqual([1, 3]);
      expect(result.axis).toBe("columns");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Deep Immutability & Non-Mutation
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Deep Immutability & Non-Mutation", () => {
    it("should return deeply frozen matrix, rows, reversedIndices, and result object", () => {
      const input = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      const result = weaveBoustrophedon(input);

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.matrix)).toBe(true);
      for (const row of result.matrix) {
        expect(Object.isFrozen(row)).toBe(true);
      }
      expect(Object.isFrozen(result.reversedIndices)).toBe(true);
    });

    it("should never mutate the input matrix or its constituent rows", () => {
      const row0 = [1, 2, 3];
      const row1 = [4, 5, 6];
      const row2 = [7, 8, 9];
      const input = [row0, row1, row2];

      weaveBoustrophedon(input);

      expect(row0).toEqual([1, 2, 3]);
      expect(row1).toEqual([4, 5, 6]);
      expect(row2).toEqual([7, 8, 9]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx Inspection Formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx Inspection Formatters toString() and toJSON()", () => {
    it("should format string summary correctly for row weaving", () => {
      const result = weaveBoustrophedon([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ]);

      expect(result.toString()).toBe("BoustrophedonWeave(3x3, reversedRows=[1])");
    });

    it("should format string summary correctly for 9x9 row weaving", () => {
      const matrix9x9 = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => 0));
      const result = weaveBoustrophedon(matrix9x9);

      expect(result.toString()).toBe("BoustrophedonWeave(9x9, reversedRows=[1, 3, 5, 7])");
    });

    it("should format string summary correctly for column weaving", () => {
      const result = weaveBoustrophedon(
        [
          [1, 2, 3],
          [4, 5, 6],
        ],
        { axis: "columns" }
      );

      expect(result.toString()).toBe("BoustrophedonWeave(2x3, reversedCols=[1])");
    });

    it("should serialize to plain JSON-compatible record via toJSON()", () => {
      const input = [
        [1, 2],
        [3, 4],
      ];
      const result = weaveBoustrophedon(input);
      const json = result.toJSON();

      expect(json).toEqual({
        matrix: [
          [1, 2],
          [4, 3],
        ],
        reversedIndices: [1],
        axis: "rows",
      });
      expect(JSON.stringify(result)).toBe(
        JSON.stringify({
          matrix: [
            [1, 2],
            [4, 3],
          ],
          reversedIndices: [1],
          axis: "rows",
        })
      );
    });
  });
});
