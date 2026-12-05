/**
 * @file vowel-permutation-resolver.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/vowel-permutation-resolver
 * @description
 * Exhaustive BDD Unit & Invariant Test Suite for TB-153 Vocalized Branch Permutation & Coherence Resolver Quad.
 * Operating at Step 38p of the 50-step deciphering lifecycle.
 */

import { describe, expect, it } from "bun:test";
import { VectorDimensionMismatchError } from "../../../domain/errors/index.ts";
import {
  calculateVocalizedGematria,
  getNiqqudGematria,
  resolveVocalizedBranch,
  vowelPermutationResolver,
} from "./vowel-permutation-resolver.ts";
import type {
  CoherentPhraseReading,
  VocalizedBranchResult,
  VocalizedWordCandidate,
} from "./vowel-permutation-resolver.types.ts";

describe("vowelPermutationResolver (TB-153 / Step 38p)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Resolves consonantal root "ברא" into valid vocalizations בָּרָא and בֹּרֵא
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Resolves consonantal root 'ברא' into valid vocalizations", () => {
    it("should resolve root 'ברא' into valid vocalizations בָּרָא [H1254] and בֹּרֵא", () => {
      const result: VocalizedBranchResult = resolveVocalizedBranch(["ברא"]);

      expect(result.wordVocalizations).toHaveLength(1);
      const candidates: readonly VocalizedWordCandidate[] = result.wordVocalizations[0]!;
      expect(candidates.length).toBeGreaterThanOrEqual(2);

      // Verify presence of bara [H1254]
      const bara = candidates.find(
        (c) =>
          c.pointedHebrew.normalize("NFC") === "בָּרָא".normalize("NFC") ||
          c.pointedHebrew.normalize("NFC") === "בָּרָא".normalize("NFC") ||
          c.strongsNumber === "H1254"
      );
      expect(bara).toBeDefined();
      expect(bara?.strongsNumber).toBe("H1254");
      expect(bara?.unpointedNormalized).toBe("ברא");

      // Verify presence of bore (Creator)
      const bore = candidates.find(
        (c) =>
          c.pointedHebrew.normalize("NFC") === "בֹּרֵא".normalize("NFC") ||
          c.pointedHebrew.normalize("NFC") === "בֹּרֵא".normalize("NFC") ||
          c.definition?.toLowerCase().includes("creator")
      );
      expect(bore).toBeDefined();
      expect(bore?.unpointedNormalized).toBe("ברא");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Resolves 2-word branch ["ברא", "שית"] into coherent phrase בָּרָא שִׁית
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Resolves 2-word branch into coherent phrase", () => {
    it("should resolve ['ברא', 'שית'] into בָּרָא שִׁית ('He created the Foundation of Six')", () => {
      const result = resolveVocalizedBranch(["ברא", "שית"]);

      expect(result.consonantalWords).toEqual(["ברא", "שית"]);
      expect(result.primaryReading).toBeDefined();
      expect(result.primaryReading.pointedSentence.normalize("NFC")).toBe(
        "בָּרָא שִׁית".normalize("NFC")
      );
      expect(result.primaryReading.translation).toBe(
        "He created the Foundation of Six"
      );
      expect(result.primaryReading.grammaticalConfidence).toBe(0.95);
      expect(result.primaryReading.totalGematria).toBe(913);
      expect(result.primaryReading.words).toHaveLength(2);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Grammatical agreement scoring elevates Verb+Noun combinations
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Grammatical agreement scoring elevates Verb+Noun combinations", () => {
    it("should rank Verb+Noun combinations higher than invalid or weak pairings", () => {
      const result = resolveVocalizedBranch(["ברא", "שית"], {
        minConfidence: 0.1,
      });

      expect(result.coherentReadings.length).toBeGreaterThan(1);
      const topReading = result.primaryReading;
      expect(topReading.grammaticalConfidence).toBeGreaterThanOrEqual(0.9);

      const verbNoun = result.coherentReadings.find(
        (r: CoherentPhraseReading) =>
          r.words[0]?.partOfSpeech?.startsWith("v") &&
          r.words[1]?.partOfSpeech?.startsWith("n")
      );
      const invalidPair = result.coherentReadings.find(
        (r: CoherentPhraseReading) =>
          r.words[0]?.partOfSpeech?.startsWith("v") &&
          r.words[1]?.partOfSpeech?.startsWith("v")
      );

      expect(verbNoun).toBeDefined();
      if (invalidPair) {
        expect(verbNoun!.grammaticalConfidence).toBeGreaterThan(
          invalidPair.grammaticalConfidence
        );
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Non-matching consonantal tokens retain fallback unpointed form gracefully
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Non-matching consonantal tokens retain fallback unpointed form gracefully", () => {
    it("should retain fallback unpointed candidate for unrecognized consonantal tokens", () => {
      const result = resolveVocalizedBranch(["קרטז"]);

      expect(result.wordVocalizations).toHaveLength(1);
      const fallback = result.wordVocalizations[0]![0]!;
      expect(fallback.pointedHebrew).toBe("קרטז");
      expect(fallback.unpointedNormalized).toBe("קרטז");
      expect(fallback.strongsNumber).toBeUndefined();
      expect(result.primaryReading.pointedSentence).toBe("קרטז");
      expect(result.primaryReading.totalGematria).toBe(316); // ק(100)+ר(200)+ט(9)+ז(7)
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty word array throws DomainError
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty word array throws DomainError", () => {
    it("should throw VectorDimensionMismatchError when words array is empty", () => {
      expect(() => resolveVocalizedBranch([])).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw VectorDimensionMismatchError when words array contains only blank strings", () => {
      expect(() => resolveVocalizedBranch(["", "   "])).toThrow(
        VectorDimensionMismatchError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Calculates vocalized gematria taking Niqqud values into account
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Calculates vocalized gematria taking Niqqud values into account", () => {
    it("should calculate vocalized gematria where vowel points add to consonantal sum", () => {
      const pointed = "בָּרָא";
      const consonantalVal = calculateVocalizedGematria(pointed, {
        includeNiqqud: false,
      });
      const vocalizedVal = calculateVocalizedGematria(pointed, {
        includeNiqqud: true,
      });

      expect(consonantalVal).toBe(203);
      expect(vocalizedVal).toBeGreaterThan(consonantalVal);
      expect(getNiqqudGematria(pointed)).toBe(vocalizedVal - consonantalVal);
    });

    it("should differentiate vocalized gematria between distinct vocalizations of the same root", () => {
      const valBara = calculateVocalizedGematria("בָּרָא", {
        includeNiqqud: true,
      });
      const valBore = calculateVocalizedGematria("בֹּרֵא", {
        includeNiqqud: true,
      });
      expect(valBara).not.toBe(valBore);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Output records and candidate arrays are deeply frozen via Object.isFrozen
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Output records and candidate arrays are deeply frozen via Object.isFrozen", () => {
    it("should deeply freeze all returned records and nested arrays", () => {
      const result = resolveVocalizedBranch(["ברא", "שית"]);

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.consonantalWords)).toBe(true);
      expect(Object.isFrozen(result.wordVocalizations)).toBe(true);
      expect(Object.isFrozen(result.wordVocalizations[0])).toBe(true);
      expect(Object.isFrozen(result.wordVocalizations[0]![0])).toBe(true);
      expect(Object.isFrozen(result.coherentReadings)).toBe(true);
      expect(Object.isFrozen(result.primaryReading)).toBe(true);
      expect(Object.isFrozen(result.primaryReading.words)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection formatters toString() and toJSON()", () => {
    it("should match canonical DevEx string representation in toString()", () => {
      const result = resolveVocalizedBranch(["ברא", "שית"]);
      expect(result.toString().normalize("NFC")).toBe(
        "VocalizedBranchResult(phrase=בָּרָא שִׁית, readings=3, gematria=913)".normalize("NFC")
      );
    });

    it("should serialize to JSON matching dictionary shape", () => {
      const result = resolveVocalizedBranch(["ברא", "שית"]);
      const json = result.toJSON();

      expect(json.consonantalWords).toEqual(["ברא", "שית"]);
      expect(Array.isArray(json.wordVocalizations)).toBe(true);
      expect(Array.isArray(json.coherentReadings)).toBe(true);
      expect(json.primaryReading).toBeDefined();

      const primary = json.primaryReading as CoherentPhraseReading;
      expect(primary.pointedSentence.normalize("NFC")).toBe(
        "בָּרָא שִׁית".normalize("NFC")
      );
      expect(primary.totalGematria).toBe(913);
    });

    it("should verify vowelPermutationResolver alias identity", () => {
      expect(vowelPermutationResolver).toBe(resolveVocalizedBranch);
    });
  });
});
