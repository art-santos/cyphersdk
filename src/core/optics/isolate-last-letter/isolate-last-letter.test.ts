import { describe, it, expect } from "bun:test";
import { isolateLastLetter } from "./isolate-last-letter.ts";
import type {
  IsolateLetterOptions,
  IsolateLastLetterFn,
} from "./isolate-last-letter.types.ts";
import { WordGroup } from "../../word-group/index.ts";

describe("isolateLastLetter Optic Quad (Sofei Tevot - Step 12)", () => {
  describe("Scenario 1: Standard & Ragged Numerical Matrix", () => {
    it("projects terminal element across ragged numerical rows", () => {
      // ברא (terminal 1) and אלהים (terminal 13)
      const matrix: readonly (readonly number[])[] = [
        [2, 20, 1],
        [1, 12, 5, 10, 13],
      ];

      const telestic = isolateLastLetter(matrix);

      expect(telestic).toEqual([1, 13]);
    });

    it("projects terminal element across rectangular numerical rows", () => {
      const matrix: readonly (readonly number[])[] = [
        [2, 20, 1],
        [1, 12, 5],
        [10, 21, 15],
      ];

      const telestic = isolateLastLetter(matrix);

      expect(telestic).toEqual([1, 5, 15]);
    });
  });

  describe("Scenario 2: Ragged String Matrix", () => {
    it("projects terminal character across variable-length string rows", () => {
      const raggedMatrix: readonly (readonly string[])[] = [
        ["ב", "ר", "א"],
        ["א", "ל", "ה", "י", "ם"],
      ];

      const telestic = isolateLastLetter(raggedMatrix);

      expect(telestic).toEqual(["א", "ם"]);
    });

    it("correctly extracts from single-character rows where first and last coincide", () => {
      const singleCharMatrix: readonly (readonly string[])[] = [
        ["ב"],
        ["א", "ל"],
        ["ם"],
      ];

      const telestic = isolateLastLetter(singleCharMatrix);

      expect(telestic).toEqual(["ב", "ל", "ם"]);
    });
  });

  describe("Scenario 3: Empty Rows with skipEmptyRows Configuration", () => {
    it("omits empty inner rows when skipEmptyRows is true", () => {
      const raggedWithEmpty: readonly (readonly number[])[] = [
        [1, 2],
        [],
        [3, 4, 5],
      ];

      const result = isolateLastLetter(raggedWithEmpty, {
        skipEmptyRows: true,
      });

      expect(result).toEqual([2, 5]);
    });

    it("preserves empty row slots as undefined when skipEmptyRows is false or omitted", () => {
      const raggedWithEmpty: readonly (readonly (number | undefined)[])[] = [
        [1, 2],
        [],
        [3, 4, 5],
      ];

      const resultDefault = isolateLastLetter(raggedWithEmpty);
      expect(resultDefault).toEqual([2, undefined, 5]);

      const resultExplicit = isolateLastLetter(raggedWithEmpty, {
        skipEmptyRows: false,
      });
      expect(resultExplicit).toEqual([2, undefined, 5]);
    });
  });

  describe("Scenario 4: Empty Matrix Input", () => {
    it("returns an empty frozen array when given an empty outer matrix", () => {
      const emptyMatrix: readonly (readonly number[])[] = [];

      const result = isolateLastLetter(emptyMatrix);

      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("returns an empty frozen array when all rows are empty and skipEmptyRows is true", () => {
      const allEmpty: readonly (readonly number[])[] = [[], [], []];

      const result = isolateLastLetter(allEmpty, { skipEmptyRows: true });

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

      const result = isolateLastLetter(matrix);

      expect(Object.isFrozen(result)).toBe(true);
      expect(() => {
        (result as unknown as number[])[0] = 999;
      }).toThrow();
    });

    it("is unaffected by subsequent mutations to the input matrix", () => {
      const mutableRow = [100, 200];
      const mutableMatrix = [mutableRow, [300, 400]];

      const result = isolateLastLetter(mutableMatrix);

      // Mutate input source
      mutableRow.push(999);
      mutableMatrix.push([500, 600]);

      expect(result).toEqual([200, 400]);
    });

    it("does not mutate the options configuration object", () => {
      const options: IsolateLetterOptions = Object.freeze({
        skipEmptyRows: true,
      });

      const matrix: readonly (readonly number[])[] = [[1], [2]];
      const result = isolateLastLetter(matrix, options);

      expect(result).toEqual([1, 2]);
      expect(options.skipEmptyRows).toBe(true);
    });
  });

  describe("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    const safeMod22 = (n: number | undefined): number =>
      n !== undefined ? ((n % 22) + 22) % 22 : 0;

    it("maps extracted telestic values into legitimate Z/22Z character residues", () => {
      const matrix: readonly (readonly number[])[] = [
        [1, 22],   // 22 % 22 = 0
        [2, 23],   // 23 % 22 = 1 (Alef)
        [3, -1],   // -1 % 22 = 21 (Tav)
        [4, -22],  // -22 % 22 = 0
        [5, 45],   // 45 % 22 = 1 (Alef)
      ];

      const telestic = isolateLastLetter(matrix);
      const residues = telestic.map(safeMod22);

      expect(residues).toEqual([0, 1, 21, 0, 1]);
      for (const res of residues) {
        expect(res).toBeGreaterThanOrEqual(0);
        expect(res).toBeLessThan(22);
      }
    });

    it("preserves canonical Hebrew gematria telestic values", () => {
      // Sofei Tevot: בראשית (Tav=400), אלהים (Mem=40), יום (Mem=40)
      const matrix: readonly (readonly number[])[] = [
        [2, 200, 1, 300, 10, 400],
        [1, 30, 5, 10, 40],
        [10, 6, 40],
      ];

      const telestic = isolateLastLetter(matrix);
      const residues = telestic.map(safeMod22);

      expect(telestic).toEqual([400, 40, 40]);
      expect(residues).toEqual([4, 18, 18]);
    });
  });

  describe("Scenario 7: DevEx Ergonomics & WordGroup Integration", () => {
    it("extracts telestics directly from WordGroup.toMatrix()", () => {
      const wordGroup = new WordGroup([
        [2, 20, 1],
        [1, 12, 5],
        [10, 21, 15],
      ]);

      const telestic = isolateLastLetter(wordGroup.toMatrix());
      expect(telestic).toEqual([1, 5, 15]);
    });

    it("extracts telestics directly when passed a WordGroup instance", () => {
      const wordGroup = new WordGroup([
        [4, 10, 4],
        [1, 30, 5],
      ]);

      const telestic = isolateLastLetter(wordGroup);
      expect(telestic).toEqual([4, 5]);
    });

    it("strictly conforms to the IsolateLastLetterFn type contract", () => {
      const fn: IsolateLastLetterFn = isolateLastLetter;
      const result = fn([[5, 6], [7, 8]]);
      expect(result).toEqual([6, 8]);
    });
  });
});
