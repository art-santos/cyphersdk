/**
 * @file notarikon-keystone-slicer.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/notarikon-keystone-slicer
 * @description
 * Exhaustive BDD outside-in unit and invariant test suite for the Notarikon Keystone Slicer Quad
 * (Step 38j of the 50-step deciphering lifecycle).
 */

import { describe, it, expect } from "bun:test";
import {
  extractNotarikon,
  notarikonKeystoneSlicer,
} from "./notarikon-keystone-slicer.ts";
import { VectorDimensionMismatchError } from "../../../domain/errors/index.ts";
import type { NotarikonResult } from "./notarikon-keystone-slicer.types.ts";

describe("TB-147: Notarikon Keystone Slicer Quad (Step 38j)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Extract Rashei Tevot (initial letters)
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Extract Rashei Tevot from ['נאם', 'יהוה', 'אמת'] -> ['נ', 'י', 'א']", () => {
    it("should extract initial letters with correct vector, word, and gematria", () => {
      const words = ["נאם", "יהוה", "אמת"] as const;
      const result: NotarikonResult = extractNotarikon(words, "rashei-tevot");

      expect(result.mode).toBe("rashei-tevot");
      expect(result.sourceWords).toEqual(["נאם", "יהוה", "אמת"]);
      expect(result.letters).toEqual(["נ", "י", "א"]);
      expect(result.word).toBe("ניא");
      // נ = 13 (val 50), י = 9 (val 10), א = 0 (val 1) -> sum 61
      expect(result.vector).toEqual([13, 9, 0]);
      expect(result.gematria).toBe(61);
    });

    it("should default to rashei-tevot mode when mode argument is omitted", () => {
      const words = ["נאם", "יהוה", "אמת"] as const;
      const result = extractNotarikon(words);

      expect(result.mode).toBe("rashei-tevot");
      expect(result.letters).toEqual(["נ", "י", "א"]);
      expect(result.word).toBe("ניא");
    });

    it("should produce identical results via component alias notarikonKeystoneSlicer", () => {
      const words = ["נאם", "יהוה", "אמת"] as const;
      const result = notarikonKeystoneSlicer(words, "rashei-tevot");

      expect(result.letters).toEqual(["נ", "י", "א"]);
      expect(result.word).toBe("ניא");
      expect(result.gematria).toBe(61);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Extract Sofei Tevot (terminal letters)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Extract Sofei Tevot from ['נאם', 'יהוה', 'אמת'] -> ['ם', 'ה', 'ת']", () => {
    it("should extract terminal letters with correct vector, word, and gematria", () => {
      const words = ["נאם", "יהוה", "אמת"] as const;
      const result: NotarikonResult = extractNotarikon(words, "sofei-tevot");

      expect(result.mode).toBe("sofei-tevot");
      expect(result.sourceWords).toEqual(["נאם", "יהוה", "אמת"]);
      expect(result.letters).toEqual(["ם", "ה", "ת"]);
      expect(result.word).toBe("םהת");
      // ם = 12 (val 40), ה = 4 (val 5), ת = 21 (val 400) -> sum 445
      expect(result.vector).toEqual([12, 4, 21]);
      expect(result.gematria).toBe(445);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Extract Tocho (medial letters)
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Extract Tocho (medial letters) from ['נאם', 'יהוה', 'אמת']", () => {
    it("should extract medial letters between initial and terminal boundaries", () => {
      const words = ["נאם", "יהוה", "אמת"] as const;
      const result: NotarikonResult = extractNotarikon(words, "tocho");

      expect(result.mode).toBe("tocho");
      expect(result.sourceWords).toEqual(["נאם", "יהוה", "אמת"]);
      // נאם medial: א (0, val 1)
      // יהוה medial: ה, ו (4, 5, val 5, 6)
      // אמת medial: מ (12, val 40)
      expect(result.letters).toEqual(["א", "ה", "ו", "מ"]);
      expect(result.word).toBe("אהומ");
      expect(result.vector).toEqual([0, 4, 5, 12]);
      expect(result.gematria).toBe(1 + 5 + 6 + 40);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Genesis 1:1 test: ['בראשית', 'ברא', 'אלהים'] terminal letters spell אמת (Emet)
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Genesis 1:1 test: ['בראשית', 'ברא', 'אלהים'] terminal letters spell אמת (Emet)", () => {
    it("should extract terminal letters ת, א, ם summing to 441 (Emet gematria)", () => {
      const genesis1_1 = ["בראשית", "ברא", "אלהים"] as const;
      const result = extractNotarikon(genesis1_1, "sofei-tevot");

      expect(result.letters).toEqual(["ת", "א", "ם"]);
      expect(result.word).toBe("תאם");
      // ת = 400, א = 1, ם = 40 -> 441
      expect(result.gematria).toBe(441);
      // ת = 21, א = 0, ם = 12
      expect(result.vector).toEqual([21, 0, 12]);

      // Verify covenantal keystone seal: letters contain exactly the consonants of אמת (Emet)
      const sortedConsonants = [...result.letters].sort();
      const emetConsonants = ["א", "ם", "ת"].sort();
      expect(sortedConsonants).toEqual(emetConsonants);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Single-letter words handle gracefully without throwing
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Single-letter words handle gracefully without throwing", () => {
    it("should extract initial letter from single-letter words", () => {
      const words = ["ב", "ל", "ה"] as const;
      const result = extractNotarikon(words, "rashei-tevot");

      expect(result.letters).toEqual(["ב", "ל", "ה"]);
      expect(result.word).toBe("בלה");
      expect(result.vector).toEqual([1, 11, 4]);
      expect(result.gematria).toBe(2 + 30 + 5);
    });

    it("should extract terminal letter from single-letter words", () => {
      const words = ["ב", "ל", "ה"] as const;
      const result = extractNotarikon(words, "sofei-tevot");

      expect(result.letters).toEqual(["ב", "ל", "ה"]);
      expect(result.word).toBe("בלה");
      expect(result.vector).toEqual([1, 11, 4]);
    });

    it("should produce empty medial extraction for single-letter words without throwing", () => {
      const words = ["ב", "ל", "ה"] as const;
      const result = extractNotarikon(words, "tocho");

      expect(result.letters).toEqual([]);
      expect(result.word).toBe("");
      expect(result.vector).toEqual([]);
      expect(result.gematria).toBe(0);
    });

    it("should handle mixed single-letter and multi-letter words", () => {
      const words = ["ב", "ראשית", "מ"] as const;
      const result = extractNotarikon(words, "rashei-tevot");

      expect(result.letters).toEqual(["ב", "ר", "מ"]);
      expect(result.word).toBe("ברמ");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Empty array throws DomainError (VectorDimensionMismatchError)
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Empty array throws DomainError", () => {
    it("should throw VectorDimensionMismatchError when words array is empty", () => {
      expect(() => extractNotarikon([])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when words array contains only empty strings", () => {
      expect(() => extractNotarikon(["", ""])).toThrow(
        VectorDimensionMismatchError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Output records and string arrays are deeply frozen
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Output records and string arrays are deeply frozen", () => {
    it("should freeze result instance, sourceWords, letters, and vector", () => {
      const words = ["בראשית", "ברא", "אלהים"] as const;
      const result = extractNotarikon(words, "sofei-tevot");

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.sourceWords)).toBe(true);
      expect(Object.isFrozen(result.letters)).toBe(true);
      expect(Object.isFrozen(result.vector)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection formatters toString() and toJSON()", () => {
    it("should format toString() matching canonical DevEx representation", () => {
      const words = ["בראשית", "ברא", "אלהים"] as const;
      const result = extractNotarikon(words, "sofei-tevot");

      expect(result.toString()).toBe(
        "NotarikonResult(mode=sofei-tevot, word=תאם, gematria=441)"
      );
    });

    it("should format toJSON() into serializable dictionary", () => {
      const words = ["בראשית", "ברא", "אלהים"] as const;
      const result = extractNotarikon(words, "sofei-tevot");
      const json = result.toJSON();

      expect(json).toEqual({
        mode: "sofei-tevot",
        sourceWords: ["בראשית", "ברא", "אלהים"],
        letters: ["ת", "א", "ם"],
        word: "תאם",
        vector: [21, 0, 12],
        gematria: 441,
      });
    });
  });
});
