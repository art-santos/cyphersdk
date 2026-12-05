/**
 * @file triad-tzeruf-permutation.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/triad-tzeruf-permutation
 * @description
 * Exhaustive BDD behavioral test suite for the Triad Tzeruf Permutation Engine Quad (Step 38e),
 * verifying multiset permutation combinatorics, Hebrew orthographic normalization,
 * invariant gematria conservation, and immutability guarantees.
 */

import { describe, it, expect } from "bun:test";
import {
  permuteTriad,
  triadTzerufPermutation,
} from "./triad-tzeruf-permutation.ts";
import {
  VectorDimensionMismatchError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import type {
  PermuteTriadResult,
  TriadPermutationRecord,
} from "./triad-tzeruf-permutation.types.ts";

describe("TB-142: Triad Tzeruf Permutation Engine Quad (Step 38e)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Input [0, 11, 16] (אלף) yields exactly 6 unique permutation records
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Input [0, 11, 16] (אלף) yields exactly 6 unique permutation records", () => {
    it("should generate exactly 6 unique permutations for distinct triad [0, 11, 16]", () => {
      const result: PermuteTriadResult = permuteTriad([0, 11, 16]);

      expect(result.count).toBe(6);
      expect(result.permutations.length).toBe(6);
      expect(result.sourceVector).toEqual([0, 11, 16]);
      expect(result.sourceText).toBe("אלף");
      expect(result.gematria).toBe(111);
    });

    it("should support triadTzerufPermutation functional alias", () => {
      const result = triadTzerufPermutation([0, 11, 16]);

      expect(result.count).toBe(6);
      expect(result.permutations.length).toBe(6);
      expect(result.sourceVector).toEqual([0, 11, 16]);
      expect(result.sourceText).toBe("אלף");
      expect(result.gematria).toBe(111);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Permutations include אלף, אפל, לאף, לפא, פאל, פלא
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Permutations include אלף, אפל, לאף, לפא, פאל, פלא", () => {
    it("should produce canonical permutations with correct terminal sofit forms", () => {
      const result = permuteTriad("אלף");

      const expectedTexts = ["אלף", "אפל", "לאף", "לפא", "פאל", "פלא"];
      const actualTexts = result.permutations.map((p) => p.text);

      expect(actualTexts).toEqual(expectedTexts);

      const expectedVectors: readonly (readonly [number, number, number])[] = [
        [0, 11, 16],
        [0, 16, 11],
        [11, 0, 16],
        [11, 16, 0],
        [16, 0, 11],
        [16, 11, 0],
      ];

      for (let i = 0; i < 6; i++) {
        expect(result.permutations[i]?.vector).toEqual(expectedVectors[i]!);
        expect(result.permutations[i]?.text).toBe(expectedTexts[i]!);
        expect(result.permutations[i]?.gematria).toBe(111);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Input [12, 9, 12] (מים) yields exactly 3 unique permutation records
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Input [12, 9, 12] (מים) yields exactly 3 unique permutation records", () => {
    it("should prune multiset duplicate branches to produce exactly 3 unique permutations", () => {
      const result = permuteTriad([12, 9, 12]);

      expect(result.count).toBe(3);
      expect(result.permutations.length).toBe(3);
      expect(result.sourceVector).toEqual([12, 9, 12]);
      expect(result.sourceText).toBe("מים");
      expect(result.gematria).toBe(90);

      const actualTexts = result.permutations.map((p) => p.text);
      expect(actualTexts).toContain("מים");
      expect(actualTexts).toContain("ממי");
      expect(actualTexts).toContain("ימם");

      // Verify each permutation record structure
      for (const record of result.permutations) {
        expect(record.gematria).toBe(90);
        expect(record.vector.length).toBe(3);
      }
    });

    it("should produce the same 3 unique permutations when passed string 'מים'", () => {
      const result = permuteTriad("מים");

      expect(result.count).toBe(3);
      const actualTexts = result.permutations.map((p) => p.text);
      expect(actualTexts).toContain("מים");
      expect(actualTexts).toContain("ממי");
      expect(actualTexts).toContain("ימם");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Input [0, 0, 0] (אאא) yields exactly 1 unique permutation record
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Input [0, 0, 0] (אאא) yields exactly 1 unique permutation record", () => {
    it("should produce exactly 1 unique permutation for triply repeated letters", () => {
      const result = permuteTriad([0, 0, 0]);

      expect(result.count).toBe(1);
      expect(result.permutations.length).toBe(1);
      expect(result.sourceVector).toEqual([0, 0, 0]);
      expect(result.sourceText).toBe("אאא");
      expect(result.gematria).toBe(3);

      const singleRecord = result.permutations[0]!;
      expect(singleRecord.vector).toEqual([0, 0, 0]);
      expect(singleRecord.text).toBe("אאא");
      expect(singleRecord.gematria).toBe(3);
    });

    it("should produce 1 unique permutation when passed string 'אאא'", () => {
      const result = permuteTriad("אאא");

      expect(result.count).toBe(1);
      expect(result.permutations[0]?.text).toBe("אאא");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: String glyph input ("אמת") equivalent to numerical vector
  // ---------------------------------------------------------------------------
  describe("Scenario 5: String glyph input ('אמת') equivalent to numerical vector", () => {
    it("should produce identical results from string 'אמת' and numerical vector [0, 12, 21]", () => {
      const resultFromString = permuteTriad("אמת");
      const resultFromVector = permuteTriad([0, 12, 21]);

      expect(resultFromString.count).toBe(resultFromVector.count);
      expect(resultFromString.count).toBe(6);
      expect(resultFromString.sourceVector).toEqual(resultFromVector.sourceVector);
      expect(resultFromString.sourceText).toBe(resultFromVector.sourceText);
      expect(resultFromString.gematria).toBe(resultFromVector.gematria);
      expect(resultFromString.gematria).toBe(441);

      expect(resultFromString.permutations.map((p) => p.text)).toEqual(
        resultFromVector.permutations.map((p) => p.text)
      );

      for (let i = 0; i < resultFromString.permutations.length; i++) {
        expect(resultFromString.permutations[i]?.vector).toEqual(
          resultFromVector.permutations[i]?.vector!
        );
        expect(resultFromString.permutations[i]?.text).toBe(
          resultFromVector.permutations[i]?.text!
        );
        expect(resultFromString.permutations[i]?.gematria).toBe(
          resultFromVector.permutations[i]?.gematria!
        );
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Gematria is strictly invariant across all permutations of the same triad
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Gematria is strictly invariant across all permutations of the same triad", () => {
    it("should conserve gematria across all 6 permutations of [1, 9, 21] (בית)", () => {
      const result = permuteTriad([1, 9, 21]);

      expect(result.gematria).toBe(412);
      expect(result.count).toBe(6);

      for (const record of result.permutations) {
        expect(record.gematria).toBe(result.gematria);
      }
    });

    it("should conserve gematria across all permutations of any arbitrary triad", () => {
      const triads: readonly [number, number, number][] = [
        [2, 12, 11], // גמל (73)
        [3, 11, 21], // דלת (434)
        [4, 4, 0],   // ההא (11)
        [5, 0, 5],   // ואו (13)
        [6, 9, 13],  // זין (67)
      ];

      for (const triad of triads) {
        const result = permuteTriad(triad);
        for (const record of result.permutations) {
          expect(record.gematria).toBe(result.gematria);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Non-triad inputs (length != 3) throw DomainError
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Non-triad inputs (length != 3) throw DomainError", () => {
    it("should throw VectorDimensionMismatchError when input array is empty", () => {
      expect(() => permuteTriad([])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when input array has length 1 or 2", () => {
      expect(() => permuteTriad([0])).toThrow(VectorDimensionMismatchError);
      expect(() => permuteTriad([0, 1])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when input array has length 4", () => {
      expect(() => permuteTriad([0, 1, 2, 3])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when string length is not 3", () => {
      expect(() => permuteTriad("")).toThrow(VectorDimensionMismatchError);
      expect(() => permuteTriad("א")).toThrow(VectorDimensionMismatchError);
      expect(() => permuteTriad("אל")).toThrow(VectorDimensionMismatchError);
      expect(() => permuteTriad("אלפי")).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when string contains non-Hebrew characters", () => {
      expect(() => permuteTriad("abc")).toThrow(UnmappedNumberError);
      expect(() => permuteTriad("123")).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when array contains non-integer or non-finite numbers", () => {
      expect(() => permuteTriad([NaN, 1, 2])).toThrow(UnmappedNumberError);
      expect(() => permuteTriad([1.5, 2, 3])).toThrow(UnmappedNumberError);
      expect(() => permuteTriad([Infinity, 1, 2])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Output array and records are deeply frozen via Object.isFrozen
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Output array and records are deeply frozen via Object.isFrozen", () => {
    it("should guarantee deep immutability of the result, permutations array, and records", () => {
      const result = permuteTriad("אלף");

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.sourceVector)).toBe(true);
      expect(Object.isFrozen(result.permutations)).toBe(true);

      for (const record of result.permutations) {
        expect(Object.isFrozen(record)).toBe(true);
        expect(Object.isFrozen(record.vector)).toBe(true);
      }
    });

    it("should prevent modification of permutations array", () => {
      const result = permuteTriad("אלף");

      expect(() => {
        const mutablePermutations = result.permutations as unknown as TriadPermutationRecord[];
        mutablePermutations.push({
          vector: [0, 0, 0],
          text: "אאא",
          gematria: 3,
        });
      }).toThrow();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 9: DevEx Inspection Methods toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 9: DevEx Inspection Methods toString() and toJSON()", () => {
    it("should format toString() to match canonical representation", () => {
      const result = permuteTriad("אלף");
      expect(result.toString()).toBe(
        "PermuteTriadResult(source=אלף, unique=6, gematria=111)"
      );
    });

    it("should serialize to plain JSON via toJSON()", () => {
      const result = permuteTriad("אלף");
      const json = result.toJSON();

      expect(json).toEqual({
        sourceVector: [0, 11, 16],
        sourceText: "אלף",
        count: 6,
        permutations: [
          { vector: [0, 11, 16], text: "אלף", gematria: 111 },
          { vector: [0, 16, 11], text: "אפל", gematria: 111 },
          { vector: [11, 0, 16], text: "לאף", gematria: 111 },
          { vector: [11, 16, 0], text: "לפא", gematria: 111 },
          { vector: [16, 0, 11], text: "פאל", gematria: 111 },
          { vector: [16, 11, 0], text: "פלא", gematria: 111 },
        ],
        gematria: 111,
      });

      const serialized = JSON.stringify(result);
      expect(JSON.parse(serialized)).toEqual(json);
    });
  });
});
