import { describe, expect, it } from "bun:test";
import { uniquePermutations } from "./unique-permutations.ts";
import type { PermutationOptions } from "./unique-permutations.types.ts";

describe("uniquePermutations (TB-96)", () => {
  describe("Scenario 1: Empty and Single-Element Base Cases", () => {
    it("should return [[]] for an empty array input", () => {
      const input: readonly number[] = [];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result[0])).toBe(true);
    });

    it("should return [[item]] for a single-element number array", () => {
      const input = [42] as const;
      const result = uniquePermutations(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual([42]);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result[0])).toBe(true);
    });

    it("should return [[char]] for a single Hebrew character", () => {
      const input = ["א"] as const;
      const result = uniquePermutations(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(["א"]);
      expect(Object.isFrozen(result[0])).toBe(true);
    });
  });

  describe("Scenario 2: Distinct Elements Full Factorial", () => {
    it("should return all 3! = 6 distinct permutations for [1, 2, 3]", () => {
      const input = [1, 2, 3];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(6);

      const expected = [
        [1, 2, 3],
        [1, 3, 2],
        [2, 1, 3],
        [2, 3, 1],
        [3, 1, 2],
        [3, 2, 1],
      ];

      // Verify every expected permutation is present
      const serializedResult = new Set(result.map((p: readonly number[]) => p.join(",")));
      expect(serializedResult.size).toBe(6);

      for (const exp of expected) {
        expect(serializedResult.has(exp.join(","))).toBe(true);
      }
    });

    it("should return all 4! = 24 distinct permutations for 4 unique characters", () => {
      const input = ["a", "b", "c", "d"];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(24);

      const serializedSet = new Set(result.map((p: readonly string[]) => p.join("")));
      expect(serializedSet.size).toBe(24);
    });

    it("should return all 2! = 2 permutations for [10, 20]", () => {
      const input = [10, 20];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(2);
      expect(result).toEqual([
        [10, 20],
        [20, 10],
      ]);
    });
  });

  describe("Scenario 3: Multiset Duplicate Pruning", () => {
    it("should return exactly 3! / 2! = 3 permutations without duplicates for [1, 2, 2]", () => {
      const input = [1, 2, 2];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(3);

      const expected = [
        [1, 2, 2],
        [2, 1, 2],
        [2, 2, 1],
      ];

      const serializedSet = new Set(result.map((p: readonly number[]) => p.join(",")));
      expect(serializedSet.size).toBe(3);

      for (const exp of expected) {
        expect(serializedSet.has(exp.join(","))).toBe(true);
      }
    });

    it("should return exactly 3 permutations for Hebrew multiset ['א', 'א', 'ב']", () => {
      const input = ["א", "א", "ב"];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(3);

      const serialized = result.map((p: readonly string[]) => p.join(""));
      const uniqueSet = new Set(serialized);

      expect(uniqueSet.size).toBe(3);
      expect(uniqueSet.has("אאב")).toBe(true);
      expect(uniqueSet.has("אבא")).toBe(true);
      expect(uniqueSet.has("באא")).toBe(true);
    });

    it("should return exactly 4! / (2! * 2!) = 6 permutations for [1, 1, 2, 2]", () => {
      const input = [1, 1, 2, 2];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(6);

      const serialized = new Set(result.map((p: readonly number[]) => p.join(",")));
      expect(serialized.size).toBe(6);

      const expected = [
        [1, 1, 2, 2],
        [1, 2, 1, 2],
        [1, 2, 2, 1],
        [2, 1, 1, 2],
        [2, 1, 2, 1],
        [2, 2, 1, 1],
      ];

      for (const exp of expected) {
        expect(serialized.has(exp.join(","))).toBe(true);
      }
    });

    it("should return exactly 1 permutation when all elements are identical", () => {
      const input = [7, 7, 7, 7];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual([7, 7, 7, 7]);
    });

    it("should return 5! / (3! * 2!) = 10 permutations for ['A', 'A', 'A', 'B', 'B']", () => {
      const input = ["A", "A", "A", "B", "B"];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(10);
      const uniqueSet = new Set(result.map((r: readonly string[]) => r.join("")));
      expect(uniqueSet.size).toBe(10);
    });

    it("should handle object references with identical vs distinct references", () => {
      const objA = { id: 1 };
      const objB = { id: 2 };
      // Multiset with two references to objA and one to objB: 3! / 2! = 3
      const input = [objA, objA, objB];
      const result = uniquePermutations(input);

      expect(result).toHaveLength(3);
    });
  });

  describe("Scenario 4: Limit Option Enforcement", () => {
    it("should limit output to exactly 5 when 24 permutations are available and limit is 5", () => {
      const input = [1, 2, 3, 4];
      const options: PermutationOptions = { limit: 5 };
      const result = uniquePermutations(input, options);

      expect(result).toHaveLength(5);

      const serializedSet = new Set(result.map((p: readonly number[]) => p.join(",")));
      expect(serializedSet.size).toBe(5);
    });

    it("should return empty array when limit is 0", () => {
      const input = [1, 2, 3];
      const result = uniquePermutations(input, { limit: 0 });

      expect(result).toHaveLength(0);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty array when limit is negative", () => {
      const input = [1, 2, 3];
      const result = uniquePermutations(input, { limit: -10 });

      expect(result).toHaveLength(0);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return exactly 1 item when limit is 1", () => {
      const input = [1, 2, 3];
      const result = uniquePermutations(input, { limit: 1 });

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual([1, 2, 3]);
    });

    it("should return all permutations without error when limit exceeds total permutations", () => {
      const input = [1, 2];
      const result = uniquePermutations(input, { limit: 100 });

      expect(result).toHaveLength(2);
      expect(result).toEqual([
        [1, 2],
        [2, 1],
      ]);
    });

    it("should respect limit when input is empty array", () => {
      const emptyResult0 = uniquePermutations([], { limit: 0 });
      expect(emptyResult0).toHaveLength(0);

      const emptyResult1 = uniquePermutations([], { limit: 1 });
      expect(emptyResult1).toHaveLength(1);
      expect(emptyResult1[0]).toEqual([]);
    });
    it("should handle undefined limit and empty options object identically", () => {
      const input = [1, 2, 3];
      const resUndefined = uniquePermutations(input, { limit: undefined });
      const resEmpty = uniquePermutations(input, {});
      const resDefault = uniquePermutations(input);

      expect(resUndefined).toHaveLength(6);
      expect(resEmpty).toHaveLength(6);
      expect(resDefault).toHaveLength(6);
      expect(resUndefined).toEqual(resDefault);
      expect(resEmpty).toEqual(resDefault);
    });

    it("should handle limit exactly matching total number of permutations", () => {
      const input = [1, 2, 3];
      const result = uniquePermutations(input, { limit: 6 });
      expect(result).toHaveLength(6);
    });
  });

  describe("Scenario 5: Input Immutability and Deep Freezing", () => {
    it("should not mutate the input array", () => {
      const original = Object.freeze([3, 1, 2]);
      const copy = [...original];

      const result = uniquePermutations(copy);

      expect(copy).toEqual([3, 1, 2]);
      expect(result).toHaveLength(6);
    });

    it("should deeply freeze the returned outer array", () => {
      const result = uniquePermutations([1, 2]);

      expect(Object.isFrozen(result)).toBe(true);

      // Attempting to push to a frozen array should throw in strict mode
      expect(() => {
        (result as unknown as number[][]).push([9, 9]);
      }).toThrow();
    });

    it("should deeply freeze every inner permutation array", () => {
      const result = uniquePermutations([1, 2, 2]);

      for (const row of result) {
        expect(Object.isFrozen(row)).toBe(true);

        expect(() => {
          (row as unknown as number[])[0] = 999;
        }).toThrow();
      }
    });
  });

  describe("Scenario 6: Mathematical Gilgul and Combinatorial Invariants", () => {
    it("should generate all 6 permutations of the Hebrew root אמת (Emet)", () => {
      const emet = ["א", "מ", "ת"] as const;
      const perms = uniquePermutations(emet);

      expect(perms).toHaveLength(6);

      const words = perms.map((p: readonly string[]) => p.join(""));
      const expectedWords = ["אמת", "אתמ", "מאת", "מתא", "תאמ", "תמא"];

      expect(words).toHaveLength(6);
      for (const w of expectedWords) {
        expect(words).toContain(w);
      }
    });

    it("should satisfy multinomial formula for multiset with 3 unique symbols and frequencies 2, 2, 1", () => {
      // Input: [1, 1, 2, 2, 3] -> 5! / (2! * 2! * 1!) = 120 / 4 = 30
      const input = [1, 1, 2, 2, 3];
      const perms = uniquePermutations(input);

      expect(perms).toHaveLength(30);

      const uniqueKeys = new Set(perms.map((p: readonly number[]) => p.join(",")));
      expect(uniqueKeys.size).toBe(30);
    });

    it("should handle Ring Z/22Z modular residues preserving distinct element identity", () => {
      // Ring Z/22Z elements: 0, 1, 21, 21
      const residues = [0, 1, 21, 21];
      const perms = uniquePermutations(residues);

      // 4! / 2! = 12
      expect(perms).toHaveLength(12);
      const uniqueKeys = new Set(perms.map((p: readonly number[]) => p.join(",")));
      expect(uniqueKeys.size).toBe(12);
    });
  });
});
