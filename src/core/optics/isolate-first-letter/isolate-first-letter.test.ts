import { describe, it, expect } from "bun:test";
import { isolateFirstLetter } from "./isolate-first-letter.ts";
import type {
  IsolateLetterOptions,
  IsolateFirstLetterFn,
} from "./isolate-first-letter.types.ts";
import { WordGroup } from "../../word-group/index.ts";

describe("isolateFirstLetter Optic Quad (Rashei Tevot - Step 11)", () => {
  describe("Scenario 1: Standard Rectangular Numerical Matrix", () => {
    it("projects column 0 across rectangular numerical rows", () => {
      // Numerical matrix representing [[ב, ר, א], [א, ל, ה], [י, ת, ה]]
      const matrix: readonly (readonly number[])[] = [
        [2, 20, 1],
        [1, 12, 5],
        [10, 21, 15],
      ];

      const acrostic = isolateFirstLetter(matrix);

      // Asserts column 0 extraction: [2, 1, 10] (Bet, Alef, Yod)
      expect(acrostic).toEqual([2, 1, 10]);
    });
  });

  describe("Scenario 2: Ragged String Matrix", () => {
    it("projects initial character across variable-length string rows", () => {
      // Hebrew word group with ragged row lengths: [3, 2, 1]
      const raggedMatrix: readonly (readonly string[])[] = [
        ["ב", "ר", "א"],
        ["א", "ל"],
        ["י"],
      ];

      const acrostic = isolateFirstLetter(raggedMatrix);

      // Asserts extraction from ragged rows: ["ב", "א", "י"]
      expect(acrostic).toEqual(["ב", "א", "י"]);
    });
  });

  describe("Scenario 3: Empty Rows with skipEmptyRows: true", () => {
    it("omits empty inner rows when skipEmptyRows is true", () => {
      const raggedWithEmpty: readonly (readonly number[])[] = [
        [1, 2],
        [],
        [3, 4],
      ];

      const result = isolateFirstLetter(raggedWithEmpty, {
        skipEmptyRows: true,
      });

      expect(result).toEqual([1, 3]);
    });

    it("preserves empty row slots as undefined when skipEmptyRows is false or omitted", () => {
      const raggedWithEmpty: readonly (readonly (number | undefined)[])[] = [
        [1, 2],
        [],
        [3, 4],
      ];

      const resultDefault = isolateFirstLetter(raggedWithEmpty);
      expect(resultDefault).toEqual([1, undefined, 3]);

      const resultExplicit = isolateFirstLetter(raggedWithEmpty, {
        skipEmptyRows: false,
      });
      expect(resultExplicit).toEqual([1, undefined, 3]);
    });
  });

  describe("Scenario 4: Empty Matrix Input", () => {
    it("returns an empty frozen array when given an empty outer matrix", () => {
      const emptyMatrix: readonly (readonly number[])[] = [];

      const result = isolateFirstLetter(emptyMatrix);

      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("returns an empty frozen array when all rows are empty and skipEmptyRows is true", () => {
      const allEmpty: readonly (readonly number[])[] = [[], [], []];

      const result = isolateFirstLetter(allEmpty, { skipEmptyRows: true });

      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });
  });

  describe("Scenario 5: Deep Immutability & Defensive Copying", () => {
    it("guarantees returned array is frozen and resists mutation", () => {
      const matrix: readonly (readonly number[])[] = [
        [7, 8],
        [9, 10],
      ];

      const result = isolateFirstLetter(matrix);

      expect(Object.isFrozen(result)).toBe(true);
      expect(() => {
        (result as unknown as number[])[0] = 999;
      }).toThrow();
    });

    it("is unaffected by subsequent mutations to the input matrix", () => {
      const mutableRow = [100, 200];
      const mutableMatrix = [mutableRow, [300, 400]];

      const result = isolateFirstLetter(mutableMatrix);

      // Mutate input source
      mutableRow[0] = 999;
      mutableMatrix.push([500, 600]);

      expect(result).toEqual([100, 300]);
    });

    it("does not mutate the options configuration object", () => {
      const options: IsolateLetterOptions = Object.freeze({
        skipEmptyRows: true,
      });

      const matrix: readonly (readonly number[])[] = [[1], [2]];
      const result = isolateFirstLetter(matrix, options);

      expect(result).toEqual([1, 2]);
      expect(options.skipEmptyRows).toBe(true);
    });
  });

  describe("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    // Safe modulo formula adhering to Ring Z/22Z: ((n % 22) + 22) % 22
    const safeMod22 = (n: number | undefined): number => (n !== undefined ? ((n % 22) + 22) % 22 : 0);

    it("maps extracted acrostic values into legitimate Z/22Z character residues", () => {
      // Large numerical coordinates and negative offsets
      const matrix: readonly (readonly number[])[] = [
        [22, 1],   // 22 % 22 = 0
        [23, 2],   // 23 % 22 = 1 (Alef)
        [-1, 3],   // -1 % 22 = 21 (Tav)
        [-22, 4],  // -22 % 22 = 0
        [45, 5],   // 45 % 22 = 1 (Alef)
      ];

      const acrostic = isolateFirstLetter(matrix);
      const residues = acrostic.map(safeMod22);

      expect(residues).toEqual([0, 1, 21, 0, 1]);
      for (const res of residues) {
        expect(res).toBeGreaterThanOrEqual(0);
        expect(res).toBeLessThan(22);
      }
    });

    it("preserves canonical Hebrew gematria acrostic values", () => {
      // Rashei Tevot: בראשית (2), אלהים (1), יום (10)
      const matrix: readonly (readonly number[])[] = [
        [2, 200, 1, 300, 10, 400],
        [1, 30, 5, 10, 40],
        [10, 6, 40],
      ];

      const acrostic = isolateFirstLetter(matrix);
      const residues = acrostic.map(safeMod22);

      expect(acrostic).toEqual([2, 1, 10]);
      expect(residues).toEqual([2, 1, 10]);
    });
  });

  describe("Scenario 7: DevEx Ergonomics & WordGroup Integration", () => {
    it("extracts acrostics directly from WordGroup.toMatrix()", () => {
      const wordGroup = new WordGroup([
        [2, 20, 1],
        [1, 12, 5],
        [10, 21, 15],
      ]);

      const acrostic = isolateFirstLetter(wordGroup.toMatrix());
      expect(acrostic).toEqual([2, 1, 10]);
    });

    it("extracts acrostics directly when passed a WordGroup instance", () => {
      const wordGroup = new WordGroup([
        [4, 10, 4],
        [1, 30, 5],
      ]);

      const acrostic = isolateFirstLetter(wordGroup);
      expect(acrostic).toEqual([4, 1]);
    });

    it("strictly conforms to the IsolateFirstLetterFn type contract", () => {
      const fn: IsolateFirstLetterFn = isolateFirstLetter;
      const result = fn([[5, 6], [7, 8]]);
      expect(result).toEqual([5, 7]);
    });
  });
});
