import { describe, it, expect } from "bun:test";
import {
  applyCordoveroTemurah,
  cordoveroTemurahTransformers,
  ALBAM_SHIFT,
  ATBASH_MODULUS,
  CANONICAL_ATBAH_TABLE,
} from "./cordovero-temurah-transformers.ts";
import type {
  TemurahResult,
  TemurahType,
} from "./cordovero-temurah-transformers.types.ts";
import {
  EntityNotFoundError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";

describe("TB-143: Cordovero Temurah Phase-Shift Transformers Quad (Step 38f)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Albam transforms index 0 (א) to 11 (ל)
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Albam transforms index 0 (א) to 11 (ל)", () => {
    it("should transform letter ordinal 0 to 11 under Albam", () => {
      const res: TemurahResult = applyCordoveroTemurah([0], "albam");

      expect(res.temurah).toBe("albam");
      expect(res.originalVector).toEqual([0]);
      expect(res.originalText).toBe("א");
      expect(res.transformedVector).toEqual([11]);
      expect(res.transformedText).toBe("ל");
      expect(res.text).toBe("ל");
    });

    it("should transform string character 'א' to 'ל' under Albam", () => {
      const res: TemurahResult = applyCordoveroTemurah("א", "albam");

      expect(res.temurah).toBe("albam");
      expect(res.originalVector).toEqual([0]);
      expect(res.originalText).toBe("א");
      expect(res.transformedVector).toEqual([11]);
      expect(res.transformedText).toBe("ל");
      expect(res.text).toBe("ל");
    });

    it("should provide cordoveroTemurahTransformers functional alias matching applyCordoveroTemurah", () => {
      const res1 = applyCordoveroTemurah([0], "albam");
      const res2 = cordoveroTemurahTransformers([0], "albam");

      expect(res1.transformedVector).toEqual(res2.transformedVector);
      expect(res1.transformedText).toBe(res2.transformedText);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Albam transforms index 11 (ל) to 0 (א)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Albam transforms index 11 (ל) to 0 (א)", () => {
    it("should transform letter ordinal 11 to 0 under Albam", () => {
      const res: TemurahResult = applyCordoveroTemurah([11], "albam");

      expect(res.temurah).toBe("albam");
      expect(res.originalVector).toEqual([11]);
      expect(res.originalText).toBe("ל");
      expect(res.transformedVector).toEqual([0]);
      expect(res.transformedText).toBe("א");
      expect(res.text).toBe("א");
    });

    it("should transform string character 'ל' to 'א' under Albam", () => {
      const res: TemurahResult = applyCordoveroTemurah("ל", "albam");

      expect(res.temurah).toBe("albam");
      expect(res.originalVector).toEqual([11]);
      expect(res.originalText).toBe("ל");
      expect(res.transformedVector).toEqual([0]);
      expect(res.transformedText).toBe("א");
      expect(res.text).toBe("א");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Albam satisfies general formula T(c) = (c + 11) mod 22
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Albam satisfies general formula T(c) = (c + 11) mod 22", () => {
    it("should satisfy T(c) = (c + 11) mod 22 across all 22 letter ordinals", () => {
      expect(ALBAM_SHIFT).toBe(11);

      for (let c = 0; c < 22; c++) {
        const expected = (c + 11) % 22;
        const res = applyCordoveroTemurah([c], "albam");

        expect(res.transformedVector[0]).toBe(expected);
      }
    });

    it("should transform multi-character vector under Albam formula", () => {
      // אלף -> [0, 11, 16] -> [(0+11)%22, (11+11)%22, (16+11)%22] = [11, 0, 5] (לאו)
      const res = applyCordoveroTemurah([0, 11, 16], "albam");

      expect(res.originalVector).toEqual([0, 11, 16]);
      expect(res.transformedVector).toEqual([11, 0, 5]);
      expect(res.transformedText).toBe("לאו");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Atbash transforms 0 (א) to 21 (ת)
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Atbash transforms 0 (א) to 21 (ת)", () => {
    it("should transform letter ordinal 0 to 21 under Atbash", () => {
      const res: TemurahResult = applyCordoveroTemurah([0], "atbash");

      expect(res.temurah).toBe("atbash");
      expect(res.originalVector).toEqual([0]);
      expect(res.originalText).toBe("א");
      expect(res.transformedVector).toEqual([21]);
      expect(res.transformedText).toBe("ת");
      expect(res.text).toBe("ת");
    });

    it("should transform string character 'א' to 'ת' under Atbash", () => {
      const res: TemurahResult = applyCordoveroTemurah("א", "atbash");

      expect(res.temurah).toBe("atbash");
      expect(res.originalVector).toEqual([0]);
      expect(res.originalText).toBe("א");
      expect(res.transformedVector).toEqual([21]);
      expect(res.transformedText).toBe("ת");
      expect(res.text).toBe("ת");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Atbash satisfies T(c) = 21 - c
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Atbash satisfies T(c) = 21 - c", () => {
    it("should satisfy T(c) = 21 - c across all 22 letter ordinals", () => {
      expect(ATBASH_MODULUS).toBe(21);

      for (let c = 0; c < 22; c++) {
        const expected = 21 - c;
        const res = applyCordoveroTemurah([c], "atbash");

        expect(res.transformedVector[0]).toBe(expected);
      }
    });

    it("should transform multi-character vector under Atbash reflection", () => {
      // אמת -> [0, 12, 21] -> [21-0, 21-12, 21-21] = [21, 9, 0] (תיא)
      const res = applyCordoveroTemurah("אמת", "atbash");

      expect(res.originalVector).toEqual([0, 12, 21]);
      expect(res.transformedVector).toEqual([21, 9, 0]);
      expect(res.transformedText).toBe("תיא");
      expect(res.text).toBe("תיא");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Reciprocal involution invariant holds: T(T(v)) === v
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Reciprocal involution invariant holds: T(T(v)) === v", () => {
    it("should preserve identity under Albam double transformation T(T(v)) === v", () => {
      const fullVector = Array.from({ length: 22 }, (_, i) => i);
      const first = applyCordoveroTemurah(fullVector, "albam");
      const second = applyCordoveroTemurah(first.transformedVector, "albam");

      expect(second.transformedVector).toEqual(fullVector);
    });

    it("should preserve identity under Atbash double transformation T(T(v)) === v", () => {
      const fullVector = Array.from({ length: 22 }, (_, i) => i);
      const first = applyCordoveroTemurah(fullVector, "atbash");
      const second = applyCordoveroTemurah(first.transformedVector, "atbash");

      expect(second.transformedVector).toEqual(fullVector);
    });

    it("should preserve identity under Atbah double transformation T(T(v)) === v", () => {
      const fullVector = Array.from({ length: 22 }, (_, i) => i);
      const first = applyCordoveroTemurah(fullVector, "atbah");
      const second = applyCordoveroTemurah(first.transformedVector, "atbah");

      expect(second.transformedVector).toEqual(fullVector);
    });

    it("should preserve text identity under double involution for strings", () => {
      const words = ["שלום", "אמת", "בראשית", "קדש"];
      const temurahs: readonly TemurahType[] = ["albam", "atbah", "atbash"];

      for (const word of words) {
        for (const temurah of temurahs) {
          const step1 = applyCordoveroTemurah(word, temurah);
          const step2 = applyCordoveroTemurah(step1.transformedText, temurah);

          expect(step2.transformedVector).toEqual(step1.originalVector);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Atbah transforms unit complements summing to 10
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Atbah transforms unit complements summing to 10", () => {
    it("should transform unit complement pairs summing to 10", () => {
      // Pairs summing to 10 in units: (א 1, ט 9), (ב 2, ח 8), (ג 3, ז 7), (ד 4, ו 6)
      const unitPairs: ReadonlyArray<[number, number]> = [
        [0, 8], // א <-> ט
        [1, 7], // ב <-> ח
        [2, 6], // ג <-> ז
        [3, 5], // ד <-> ו
      ];

      for (const [a, b] of unitPairs) {
        const resA = applyCordoveroTemurah([a], "atbah");
        expect(resA.transformedVector[0]).toBe(b);

        const resB = applyCordoveroTemurah([b], "atbah");
        expect(resB.transformedVector[0]).toBe(a);
      }
    });

    it("should preserve invariant fixed points in Atbah: 4 (ה) and 13 (נ)", () => {
      const resHe = applyCordoveroTemurah([4], "atbah");
      expect(resHe.transformedVector[0]).toBe(4);
      expect(resHe.transformedText).toBe("ה");

      const resNun = applyCordoveroTemurah([13], "atbah");
      expect(resNun.transformedVector[0]).toBe(13);
      expect(resNun.transformedText).toBe("נ");
    });

    it("should transform tens and hundreds complement pairs in Atbah", () => {
      // Tens (sum 100): (י 10, צ 90) -> (9, 17), (כ 20, פ 80) -> (10, 16), (ל 30, ע 70) -> (11, 15), (מ 40, ס 60) -> (12, 14)
      const tensPairs: ReadonlyArray<[number, number]> = [
        [9, 17],
        [10, 16],
        [11, 15],
        [12, 14],
      ];

      for (const [a, b] of tensPairs) {
        expect(applyCordoveroTemurah([a], "atbah").transformedVector[0]).toBe(b);
        expect(applyCordoveroTemurah([b], "atbah").transformedVector[0]).toBe(a);
      }

      // Hundreds (sum 500): (ק 100, ת 400) -> (18, 21), (ר 200, ש 300) -> (19, 20)
      const hundredsPairs: ReadonlyArray<[number, number]> = [
        [18, 21],
        [19, 20],
      ];

      for (const [a, b] of hundredsPairs) {
        expect(applyCordoveroTemurah([a], "atbah").transformedVector[0]).toBe(b);
        expect(applyCordoveroTemurah([b], "atbah").transformedVector[0]).toBe(a);
      }
    });

    it("should export canonical Atbah table matching 22 elements", () => {
      expect(CANONICAL_ATBAH_TABLE.length).toBe(22);
      for (let i = 0; i < 22; i++) {
        expect(CANONICAL_ATBAH_TABLE[CANONICAL_ATBAH_TABLE[i]!]).toBe(i);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Output records are deeply frozen with toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Output records are deeply frozen with toString() and toJSON()", () => {
    it("should return deeply frozen TemurahResult and array properties", () => {
      const res = applyCordoveroTemurah("אלף", "albam");

      expect(Object.isFrozen(res)).toBe(true);
      expect(Object.isFrozen(res.originalVector)).toBe(true);
      expect(Object.isFrozen(res.transformedVector)).toBe(true);
    });

    it("should produce canonical string representation via toString()", () => {
      const albamRes = applyCordoveroTemurah("אלף", "albam");
      expect(albamRes.toString()).toBe("TemurahResult(albam: אלף -> לאו)");

      const atbashRes = applyCordoveroTemurah("אמת", "atbash");
      expect(atbashRes.toString()).toBe("TemurahResult(atbash: אמת -> תיא)");
    });

    it("should produce serializable record via toJSON()", () => {
      const res = applyCordoveroTemurah("א", "albam");
      const json = res.toJSON();

      expect(json).toEqual({
        temurah: "albam",
        originalVector: [0],
        originalText: "א",
        transformedVector: [11],
        transformedText: "ל",
        text: "ל",
      });
    });

    it("should handle sofit characters in input string correctly", () => {
      // Final letters: ך (10), ם (12), ן (13), ף (16), ץ (17)
      const res = applyCordoveroTemurah("ךםןףץ", "albam");
      expect(res.originalVector).toEqual([10, 12, 13, 16, 17]);
      // Albam: (10+11)%22=21, (12+11)%22=1, (13+11)%22=2, (16+11)%22=5, (17+11)%22=6
      expect(res.transformedVector).toEqual([21, 1, 2, 5, 6]);
    });

    it("should safely reduce out-of-range integer vectors via modular reduction", () => {
      const res = applyCordoveroTemurah([-1, 22, 45], "albam");
      // -1 -> 21, 22 -> 0, 45 -> 1
      expect(res.originalVector).toEqual([21, 0, 1]);
      // Albam: 21 -> 10, 0 -> 11, 1 -> 12
      expect(res.transformedVector).toEqual([10, 11, 12]);
    });

    it("should handle empty vector and empty string inputs", () => {
      const resVec = applyCordoveroTemurah([], "albam");
      expect(resVec.originalVector).toEqual([]);
      expect(resVec.originalText).toBe("");
      expect(resVec.transformedVector).toEqual([]);
      expect(resVec.transformedText).toBe("");

      const resStr = applyCordoveroTemurah("", "atbash");
      expect(resStr.originalVector).toEqual([]);
      expect(resStr.originalText).toBe("");
      expect(resStr.transformedVector).toEqual([]);
      expect(resStr.transformedText).toBe("");
    });

    it("should throw EntityNotFoundError for unsupported Temurah type", () => {
      expect(() => {
        applyCordoveroTemurah([0], "invalid_cipher" as unknown as TemurahType);
      }).toThrow(EntityNotFoundError);
    });

    it("should throw UnmappedNumberError for invalid characters or numbers", () => {
      expect(() => {
        applyCordoveroTemurah("ABC", "albam");
      }).toThrow(UnmappedNumberError);

      expect(() => {
        applyCordoveroTemurah([1.5], "albam");
      }).toThrow(UnmappedNumberError);

      expect(() => {
        applyCordoveroTemurah([NaN], "albam");
      }).toThrow(UnmappedNumberError);
    });
  });
});
