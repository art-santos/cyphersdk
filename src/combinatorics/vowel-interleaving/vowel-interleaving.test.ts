import { describe, expect, it } from "bun:test";
import { VectorDimensionMismatchError } from "../../domain/errors/index.ts";
import { vowelInterleaving } from "./vowel-interleaving.ts";
import type { VowelInterleavingInput } from "./vowel-interleaving.types.ts";

describe("vowelInterleaving (TB-97)", () => {
  describe("Scenario 1: Empty Slots Base Case", () => {
    it("should return the consonant sequence when vowel slots array is empty", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["ב", "ר"],
        vowelSlots: [],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(["ב", "ר"]);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result[0])).toBe(true);
    });

    it("should return [[]] when both consonants and vowel slots are empty", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: [],
        vowelSlots: [],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result[0])).toBe(true);
    });
  });

  describe("Scenario 2: Single Slot Interleaving", () => {
    it("should interleave a single vowel slot into consonants producing 2 candidates", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["ב", "ר"],
        vowelSlots: [["ַ", "ָ"]],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(2);
      expect(result).toEqual([
        ["ב", "ַ", "ר"],
        ["ב", "ָ", "ר"],
      ]);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result[0])).toBe(true);
      expect(Object.isFrozen(result[1])).toBe(true);
    });

    it("should handle a single consonant with a single vowel slot", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["מ"],
        vowelSlots: [["ַ", "ִ", "ֻ"]],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(3);
      expect(result).toEqual([
        ["מ", "ַ"],
        ["מ", "ִ"],
        ["מ", "ֻ"],
      ]);
    });
  });

  describe("Scenario 3: Multi-Slot Cartesian Product", () => {
    it("should compute Cartesian product of 2 slots with 2 vowels each for 3 consonants", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["ב", "ר", "א"],
        vowelSlots: [
          ["ַ", "ָ"], // Patach, Kamatz
          ["ֵ", "ְ"], // Tsere, Sheva
        ],
      };

      const result = vowelInterleaving(input);

      // Expected cardinality: 2 * 2 = 4 candidates
      expect(result).toHaveLength(4);

      const expected = [
        ["ב", "ַ", "ר", "ֵ", "א"],
        ["ב", "ַ", "ר", "ְ", "א"],
        ["ב", "ָ", "ר", "ֵ", "א"],
        ["ב", "ָ", "ר", "ְ", "א"],
      ];

      expect(result).toEqual(expected);

      // Verify joined string forms match historical Niqqud vocalizations
      const joinedWords = result.map((tokens) => tokens.join(""));
      expect(joinedWords).toEqual(["בַרֵא", "בַרְא", "בָרֵא", "בָרְא"]);
    });

    it("should produce 3 * 2 * 2 = 12 candidates across 3 vowel slots", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["ש", "ל", "מ"],
        vowelSlots: [
          ["ָ", "ַ", "ְ"],
          ["וֹ", "וּ"],
          ["ָ", "ֶ"],
        ],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(12);

      const uniqueForms = new Set(result.map((tokens) => tokens.join("")));
      expect(uniqueForms.size).toBe(12);
    });

    it("should return empty array when any vowel slot has 0 choices", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["ב", "ר", "א"],
        vowelSlots: [
          ["ַ", "ָ"],
          [], // Empty slot alternatives
        ],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(0);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });
  });

  describe("Scenario 4: Generic Type Support", () => {
    it("should operate generically on numeric consonant ordinals and vowel encodings", () => {
      const numericInput: VowelInterleavingInput<number> = {
        consonants: [2, 20, 1], // Beth=2, Resh=20, Aleph=1
        vowelSlots: [
          [100, 101],
          [102, 103],
        ],
      };

      const result = vowelInterleaving(numericInput);

      expect(result).toHaveLength(4);
      expect(result).toEqual([
        [2, 100, 20, 102, 1],
        [2, 100, 20, 103, 1],
        [2, 101, 20, 102, 1],
        [2, 101, 20, 103, 1],
      ]);
    });

    it("should preserve object references generically", () => {
      const c1 = { type: "consonant", char: "k" };
      const c2 = { type: "consonant", char: "t" };
      const v1 = { type: "vowel", char: "a" };
      const v2 = { type: "vowel", char: "u" };

      const objInput: VowelInterleavingInput<{ type: string; char: string }> = {
        consonants: [c1, c2],
        vowelSlots: [[v1, v2]],
      };

      const result = vowelInterleaving(objInput);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual([c1, v1, c2]);
      expect(result[1]).toEqual([c1, v2, c2]);
      expect(result[0]![0]).toBe(c1);
      expect(result[0]![1]).toBe(v1);
    });
  });

  describe("Scenario 5: Output Immutability & Defensive Freezing", () => {
    it("should not mutate the input consonants or vowelSlots", () => {
      const consonants = Object.freeze(["ב", "ר", "א"]);
      const slot1 = Object.freeze(["ַ", "ָ"]);
      const slot2 = Object.freeze(["ֵ", "ְ"]);
      const vowelSlots = Object.freeze([slot1, slot2]);

      const result = vowelInterleaving({ consonants, vowelSlots });

      expect(consonants).toEqual(["ב", "ר", "א"]);
      expect(vowelSlots).toHaveLength(2);
      expect(result).toHaveLength(4);
    });

    it("should deeply freeze the returned outer array", () => {
      const result = vowelInterleaving({
        consonants: ["ב", "ר"],
        vowelSlots: [["ַ"]],
      });

      expect(Object.isFrozen(result)).toBe(true);
      expect(() => {
        (result as unknown as string[][]).push(["x"]);
      }).toThrow();
    });

    it("should deeply freeze every inner candidate array", () => {
      const result = vowelInterleaving({
        consonants: ["ב", "ר"],
        vowelSlots: [["ַ", "ָ"]],
      });

      for (const candidate of result) {
        expect(Object.isFrozen(candidate)).toBe(true);
        expect(() => {
          (candidate as unknown as string[])[0] = "mutated";
        }).toThrow();
      }
    });
  });

  describe("Scenario 6: Architectural Invariants & Boundary Conditions", () => {
    it("should throw VectorDimensionMismatchError when vowel slots exceed consonants.length + 1", () => {
      const invalidInput: VowelInterleavingInput<string> = {
        consonants: ["ב", "ר"], // length = 2, max slots = 2 + 1 = 3
        vowelSlots: [
          ["ַ"],
          ["ֵ"],
          ["ִ"],
          ["ָ"], // 4th slot exceeds max allowable 3
        ],
      };

      expect(() => vowelInterleaving(invalidInput)).toThrow(VectorDimensionMismatchError);
    });

    it("should support slot at every consonant interstice including trailing position (k = consonants.length + 1)", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["ב"], // length = 1, max slots = 2
        vowelSlots: [
          ["ַ"],
          ["ָ"],
        ],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(["ב", "ַ", "ָ"]);
    });

    it("should interleave when slots count equals consonants count (k = consonants.length)", () => {
      const input: VowelInterleavingInput<string> = {
        consonants: ["ב", "ר"],
        vowelSlots: [
          ["ַ"],
          ["ָ"],
        ],
      };

      const result = vowelInterleaving(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(["ב", "ַ", "ר", "ָ"]);
    });
  });
});
