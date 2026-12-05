/**
 * @file shem-hamephorash-classifier.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/shem-hamephorash-classifier
 * @description
 * Exhaustive BDD outside-in unit and invariant test suite for the Shem HaMephorash
 * 72-Triad Catalog & Nodal Classifier Quad (Step 38g of the 50-step deciphering lifecycle).
 */

import { describe, it, expect } from "bun:test";
import {
  classifyShemTriad,
  shemHaMephorashClassifier,
  getShemHaMephorashCatalog,
  SHEM_HAMEPHORASH_CATALOG,
} from "./shem-hamephorash-classifier.ts";
import type {
  ShemNameEntry,
  ShemClassificationResult,
  ShemQuadrant,
} from "./shem-hamephorash-classifier.types.ts";

describe("TB-144: Shem HaMephorash Classifier Quad (Step 38g)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Catalog Cardinality & Structural Integrity
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Catalog Cardinality & Structural Integrity", () => {
    it("should provide a catalog with strictly 72 unique entries", () => {
      const catalog = getShemHaMephorashCatalog();
      expect(catalog).toHaveLength(72);
      expect(SHEM_HAMEPHORASH_CATALOG).toHaveLength(72);
      expect(catalog).toBe(SHEM_HAMEPHORASH_CATALOG);
    });

    it("should ensure every entry has 1-based index matching its array position", () => {
      const catalog = getShemHaMephorashCatalog();
      for (let i = 0; i < catalog.length; i++) {
        const entry = catalog[i];
        expect(entry).toBeDefined();
        expect(entry?.index).toBe(i + 1);
      }
    });

    it("should ensure every entry contains a valid 3-letter name and coordinate vector", () => {
      const catalog = getShemHaMephorashCatalog();
      for (const entry of catalog) {
        expect(entry.name.length).toBe(3);
        expect(entry.vector.length).toBe(3);
        for (const coord of entry.vector) {
          expect(coord).toBeGreaterThanOrEqual(0);
          expect(coord).toBeLessThanOrEqual(21);
          expect(Number.isInteger(coord)).toBe(true);
        }
        expect(entry.gematria).toBeGreaterThan(0);
        expect(Number.isInteger(entry.gematria)).toBe(true);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Boundary Names & Mathematical Properties
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Boundary Names & Mathematical Properties", () => {
    it("should verify Name 1 is והו ([5, 4, 5]) with gematria 17 in quadrant Yod", () => {
      const catalog = getShemHaMephorashCatalog();
      const name1 = catalog[0];
      expect(name1).toBeDefined();
      expect(name1?.index).toBe(1);
      expect(name1?.name).toBe("והו");
      expect(name1?.vector).toEqual([5, 4, 5]);
      expect(name1?.gematria).toBe(17);
      expect(name1?.quadrant).toBe("Yod");
    });

    it("should verify Name 72 is מום ([12, 5, 12]) with gematria 86 in quadrant He2", () => {
      const catalog = getShemHaMephorashCatalog();
      const name72 = catalog[71];
      expect(name72).toBeDefined();
      expect(name72?.index).toBe(72);
      expect(name72?.name).toBe("מום");
      expect(name72?.vector).toEqual([12, 5, 12]);
      expect(name72?.gematria).toBe(86);
      expect(name72?.quadrant).toBe("He2");
    });

    it("should verify milestone intermediate names match historical derivation", () => {
      const catalog = getShemHaMephorashCatalog();
      // Name 2: ילי [9, 11, 9] (10+30+10 = 50)
      const name2 = catalog[1];
      expect(name2?.name).toBe("ילי");
      expect(name2?.vector).toEqual([9, 11, 9]);
      expect(name2?.gematria).toBe(50);

      // Name 8: כהת [10, 4, 21] (20+5+400 = 425)
      const name8 = catalog[7];
      expect(name8?.name).toBe("כהת");
      expect(name8?.vector).toEqual([10, 4, 21]);
      expect(name8?.gematria).toBe(425);

      // Name 49: והו [5, 4, 5] (6+5+6 = 17) in quadrant Vav
      const name49 = catalog[48];
      expect(name49?.name).toBe("והו");
      expect(name49?.vector).toEqual([5, 4, 5]);
      expect(name49?.gematria).toBe(17);
      expect(name49?.quadrant).toBe("Vav");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Direct Triad Matching
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Direct Triad Matching", () => {
    it("should classify string 'והו' as direct match for Name 1", () => {
      const match = classifyShemTriad("והו");
      expect(match).not.toBeNull();
      expect(match?.index).toBe(1);
      expect(match?.canonicalName).toBe("והו");
      expect(match?.matchedText).toBe("והו");
      expect(match?.isDirectMatch).toBe(true);
      expect(match?.isPermutationMatch).toBe(false);
      expect(match?.quadrant).toBe("Yod");
      expect(match?.gematria).toBe(17);
    });

    it("should classify vector [5, 4, 5] as direct match for Name 1", () => {
      const match = classifyShemTriad([5, 4, 5]);
      expect(match).not.toBeNull();
      expect(match?.index).toBe(1);
      expect(match?.canonicalName).toBe("והו");
      expect(match?.isDirectMatch).toBe(true);
      expect(match?.isPermutationMatch).toBe(false);
      expect(match?.quadrant).toBe("Yod");
    });

    it("should classify Name 72 'מום' and [12, 5, 12] as direct matches", () => {
      const matchStr = classifyShemTriad("מום");
      expect(matchStr).not.toBeNull();
      expect(matchStr?.index).toBe(72);
      expect(matchStr?.canonicalName).toBe("מום");
      expect(matchStr?.isDirectMatch).toBe(true);
      expect(matchStr?.isPermutationMatch).toBe(false);
      expect(matchStr?.quadrant).toBe("He2");
      expect(matchStr?.gematria).toBe(86);

      const matchVec = classifyShemTriad([12, 5, 12]);
      expect(matchVec).not.toBeNull();
      expect(matchVec?.index).toBe(72);
      expect(matchVec?.isDirectMatch).toBe(true);
    });

    it("should provide identical classification via shemHaMephorashClassifier alias", () => {
      const match1 = classifyShemTriad("והו");
      const match2 = shemHaMephorashClassifier("והו");
      expect(match1).not.toBeNull();
      expect(match2).not.toBeNull();
      expect(match1?.index).toBe(match2?.index ?? -1);
      expect(match1?.canonicalName).toBe(match2?.canonicalName ?? "");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Anagram Permutation Matching
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Anagram Permutation Matching", () => {
    it("should classify anagram string 'הוו' as permutation match for Name 1", () => {
      const match = classifyShemTriad("הוו");
      expect(match).not.toBeNull();
      expect(match?.index).toBe(1);
      expect(match?.canonicalName).toBe("והו");
      expect(match?.matchedText).toBe("הוו");
      expect(match?.isDirectMatch).toBe(false);
      expect(match?.isPermutationMatch).toBe(true);
      expect(match?.quadrant).toBe("Yod");
      expect(match?.gematria).toBe(17);
    });

    it("should classify anagram vector [4, 5, 5] as permutation match for Name 1", () => {
      const match = classifyShemTriad([4, 5, 5]);
      expect(match).not.toBeNull();
      expect(match?.index).toBe(1);
      expect(match?.canonicalName).toBe("והו");
      expect(match?.isDirectMatch).toBe(false);
      expect(match?.isPermutationMatch).toBe(true);
      expect(match?.quadrant).toBe("Yod");
      expect(match?.gematria).toBe(17);
    });

    it("should classify anagram of Name 72 'ומם' as permutation match", () => {
      const match = classifyShemTriad("ומם");
      expect(match).not.toBeNull();
      expect(match?.index).toBe(72);
      expect(match?.canonicalName).toBe("מום");
      expect(match?.isDirectMatch).toBe(false);
      expect(match?.isPermutationMatch).toBe(true);
      expect(match?.quadrant).toBe("He2");
      expect(match?.gematria).toBe(86);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Quadrant Mapping (Tetragrammaton Y-H-V-H)
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Quadrant Mapping (Tetragrammaton Y-H-V-H)", () => {
    it("should map exactly 18 names to each of the 4 Tetragrammaton quadrants", () => {
      const catalog = getShemHaMephorashCatalog();
      const quadrantCounts: Record<ShemQuadrant, number> = {
        Yod: 0,
        He1: 0,
        Vav: 0,
        He2: 0,
      };

      for (const entry of catalog) {
        quadrantCounts[entry.quadrant]++;
      }

      expect(quadrantCounts.Yod).toBe(18);
      expect(quadrantCounts.He1).toBe(18);
      expect(quadrantCounts.Vav).toBe(18);
      expect(quadrantCounts.He2).toBe(18);
    });

    it("should map indices 1..18 to Yod, 19..36 to He1, 37..54 to Vav, 55..72 to He2", () => {
      const catalog = getShemHaMephorashCatalog();
      for (let i = 0; i < 72; i++) {
        const entry = catalog[i];
        expect(entry).toBeDefined();
        const expectedQuadrant: ShemQuadrant =
          i < 18 ? "Yod" : i < 36 ? "He1" : i < 54 ? "Vav" : "He2";
        expect(entry?.quadrant).toBe(expectedQuadrant);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Non-Matching Triads & Rejection
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Non-Matching Triads & Rejection", () => {
    it("should return null for valid Hebrew triads not found in the 72 names", () => {
      expect(classifyShemTriad("אבג")).toBeNull();
      expect(classifyShemTriad([0, 1, 2])).toBeNull();
      expect(classifyShemTriad("תתת")).toBeNull();
      expect(classifyShemTriad([21, 21, 21])).toBeNull();
    });

    it("should return null for invalid length or malformed inputs", () => {
      expect(classifyShemTriad("")).toBeNull();
      expect(classifyShemTriad("א")).toBeNull();
      expect(classifyShemTriad("אב")).toBeNull();
      expect(classifyShemTriad("אבגד")).toBeNull();
      expect(classifyShemTriad([])).toBeNull();
      expect(classifyShemTriad([1])).toBeNull();
      expect(classifyShemTriad([1, 2])).toBeNull();
      expect(classifyShemTriad([1, 2, 3, 4])).toBeNull();
      expect(classifyShemTriad("abc")).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Immutability & Deep Freezing Guarantees
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Immutability & Deep Freezing Guarantees", () => {
    it("should deeply freeze the catalog array and each entry record", () => {
      const catalog = getShemHaMephorashCatalog();
      expect(Object.isFrozen(catalog)).toBe(true);

      for (const entry of catalog) {
        expect(Object.isFrozen(entry)).toBe(true);
        expect(Object.isFrozen(entry.vector)).toBe(true);
      }
    });

    it("should deeply freeze returned classification results", () => {
      const directMatch = classifyShemTriad("והו");
      expect(directMatch).not.toBeNull();
      expect(Object.isFrozen(directMatch)).toBe(true);

      const permMatch = classifyShemTriad("הוו");
      expect(permMatch).not.toBeNull();
      expect(Object.isFrozen(permMatch)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx Inspection Formatters (toString, toJSON)
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx Inspection Formatters (toString, toJSON)", () => {
    it("should format toString() matching canonical DevEx representation", () => {
      const directMatch = classifyShemTriad("והו");
      expect(directMatch).not.toBeNull();
      expect(directMatch?.toString()).toBe(
        "ShemClassification(Name #1: והו, quadrant=Yod)"
      );

      const match72 = classifyShemTriad("מום");
      expect(match72).not.toBeNull();
      expect(match72?.toString()).toBe(
        "ShemClassification(Name #72: מום, quadrant=He2)"
      );
    });

    it("should format toJSON() containing all expected attributes", () => {
      const directMatch = classifyShemTriad("והו");
      expect(directMatch).not.toBeNull();
      const json = directMatch?.toJSON();
      expect(json).toEqual({
        index: 1,
        canonicalName: "והו",
        matchedText: "והו",
        isDirectMatch: true,
        isPermutationMatch: false,
        quadrant: "Yod",
        gematria: 17,
      });

      const permMatch = classifyShemTriad("הוו");
      expect(permMatch).not.toBeNull();
      const permJson = permMatch?.toJSON();
      expect(permJson).toEqual({
        index: 1,
        canonicalName: "והו",
        matchedText: "הוו",
        isDirectMatch: false,
        isPermutationMatch: true,
        quadrant: "Yod",
        gematria: 17,
      });
    });
  });
});
