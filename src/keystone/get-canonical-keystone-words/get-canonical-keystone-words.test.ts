import { describe, it, expect } from "bun:test";
import {
  getCanonicalKeystoneWords,
  computeCanonicalKeystoneGematriaSum,
} from "./get-canonical-keystone-words.ts";
import {
  CANONICAL_KEYSTONE_WORDS,
  CANONICAL_KEYSTONE_TOTAL_GEMATRIA,
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  type CanonicalKeystoneWord,
} from "./get-canonical-keystone-words.types.ts";
import { filterKeystoneWordPaths } from "../filter-keystone-word-paths/index.ts";

describe("get-canonical-keystone-words component", () => {
  describe("1. Exact 7 Canonical Words Definition", () => {
    it("should retrieve exactly 7 canonical covenant words anchored at Keystone (0, 2)ת", () => {
      const words = getCanonicalKeystoneWords();
      expect(Array.isArray(words)).toBe(true);
      expect(words.length).toBe(7);
      expect(CANONICAL_KEYSTONE_WORDS.length).toBe(7);
    });

    it("should contain all 7 canonical word strings in exact Hebrew orthography", () => {
      const words = getCanonicalKeystoneWords();
      const wordStrings = words.map((w) => w.word);

      expect(wordStrings).toContain("פתר");
      expect(wordStrings).toContain("מפת");
      expect(wordStrings).toContain("פאת");
      expect(wordStrings).toContain("נתז");
      expect(wordStrings).toContain("תרפא");
      expect(wordStrings).toContain("מתת");
      expect(wordStrings).toContain("תת");
    });

    it("should correctly define word 1: פתר (Patar - To decrypt / solve / interpret)", () => {
      const word = getCanonicalKeystoneWords().find((w) => w.word === "פתר");
      expect(word).toBeDefined();
      expect(word?.lemma).toBe("פָּתַר");
      expect(word?.transliteration).toBe("Patar");
      expect(word?.meaning).toContain("decrypt");
      expect(word?.gematria).toBe(680);
      expect(word?.gematriaSum).toBe(680);
      expect(word?.coordinates).toEqual([
        { row: 2, col: 2 },
        { row: 0, col: 2 },
        { row: 3, col: 1 },
      ]);
      expect(word?.scripturalReference).toBe("Genesis 40:8");
    });

    it("should correctly define word 2: מפת (Mofet - Wonder / sign / miracle)", () => {
      const word = getCanonicalKeystoneWords().find((w) => w.word === "מפת");
      expect(word).toBeDefined();
      expect(word?.lemma).toBe("מוֹפֵת");
      expect(word?.transliteration).toBe("Mofet");
      expect(word?.meaning).toContain("Wonder");
      expect(word?.gematria).toBe(520);
      expect(word?.gematriaSum).toBe(520);
      expect(word?.coordinates).toEqual([
        { row: 1, col: 1 },
        { row: 2, col: 2 },
        { row: 0, col: 2 },
      ]);
      expect(word?.scripturalReference).toBe("Exodus 7:9");
    });

    it("should correctly define word 3: פאת (Pe'at - Border / corner / edge)", () => {
      const word = getCanonicalKeystoneWords().find((w) => w.word === "פאת");
      expect(word).toBeDefined();
      expect(word?.lemma).toBe("פֵּאָה");
      expect(word?.transliteration).toBe("Pe'at");
      expect(word?.meaning).toContain("Border");
      expect(word?.gematria).toBe(481);
      expect(word?.gematriaSum).toBe(481);
      expect(word?.coordinates).toEqual([
        { row: 2, col: 2 },
        { row: 1, col: 2 },
        { row: 0, col: 2 },
      ]);
      expect(word?.scripturalReference).toBe("Leviticus 19:9");
    });

    it("should correctly define word 4: נתז (Nitaz - Sprinkled blood / splattered)", () => {
      const word = getCanonicalKeystoneWords().find((w) => w.word === "נתז");
      expect(word).toBeDefined();
      expect(word?.lemma).toBe("נָתַז");
      expect(word?.transliteration).toBe("Nitaz");
      expect(word?.meaning).toContain("Sprinkled blood");
      expect(word?.gematria).toBe(457);
      expect(word?.gematriaSum).toBe(457);
      expect(word?.coordinates).toEqual([
        { row: 0, col: 3 },
        { row: 0, col: 2 },
        { row: 0, col: 1 },
      ]);
      expect(word?.scripturalReference).toBe("Leviticus 6:20");
    });

    it("should correctly define word 5: תרפא (Tirpa - Healing of the nations)", () => {
      const word = getCanonicalKeystoneWords().find((w) => w.word === "תרפא");
      expect(word).toBeDefined();
      expect(word?.lemma).toBe("תִּרְפָּא");
      expect(word?.transliteration).toBe("Tirpa");
      expect(word?.meaning).toContain("Healing");
      expect(word?.gematria).toBe(681);
      expect(word?.gematriaSum).toBe(681);
      expect(word?.coordinates[0]).toEqual({ row: 0, col: 2 }); // Initiated at Keystone
      expect(word?.coordinates).toEqual([
        { row: 0, col: 2 },
        { row: 3, col: 1 },
        { row: 2, col: 2 },
        { row: 1, col: 2 },
      ]);
      expect(word?.scripturalReference).toBe("Revelation 22:2");
    });

    it("should correctly define word 6: מתת (Mattat - Gift / reward of God)", () => {
      const word = getCanonicalKeystoneWords().find((w) => w.word === "מתת");
      expect(word).toBeDefined();
      expect(word?.lemma).toBe("מַתָּת");
      expect(word?.transliteration).toBe("Mattat");
      expect(word?.meaning).toContain("Gift");
      expect(word?.gematria).toBe(840);
      expect(word?.gematriaSum).toBe(840);
      expect(word?.coordinates).toEqual([
        { row: 1, col: 1 },
        { row: 0, col: 2 },
        { row: 0, col: 2 },
      ]);
      expect(word?.scripturalReference).toBe("Ecclesiastes 3:13");
    });

    it("should correctly define word 7: תת (Tet - Double Seal / To give)", () => {
      const word = getCanonicalKeystoneWords().find((w) => w.word === "תת");
      expect(word).toBeDefined();
      expect(word?.lemma).toBe("תֵּת");
      expect(word?.transliteration).toBe("Tet");
      expect(word?.meaning).toContain("Double Seal");
      expect(word?.gematria).toBe(800);
      expect(word?.gematriaSum).toBe(800);
      expect(word?.coordinates).toEqual([
        { row: 0, col: 2 },
        { row: 0, col: 2 },
      ]);
      expect(word?.scripturalReference).toBe("Ezekiel 9:4");
    });
  });

  describe("2. Total Gematria Invariant (4459)", () => {
    it("should assert total gematria sum across all 7 canonical keystone words is exactly 4459", () => {
      const words = getCanonicalKeystoneWords();
      const total = words.reduce(
        (acc: number, w: CanonicalKeystoneWord) => acc + (w.gematriaSum ?? w.gematria),
        0
      );
      // 680 + 520 + 481 + 457 + 681 + 840 + 800 = 4459
      expect(total).toBe(4459);
      expect(total).toBe(CANONICAL_KEYSTONE_TOTAL_GEMATRIA);
    });

    it("should compute canonical gematria sum via matrix-vector multiplication 1^T · g = 4459", () => {
      const total = computeCanonicalKeystoneGematriaSum();
      expect(total).toBe(4459);
      expect(total).toBe(CANONICAL_KEYSTONE_TOTAL_GEMATRIA);
    });
  });

  describe("3. Keystone Coordinate Intersection (0, 2)ת", () => {
    it("should verify every single canonical word intersects cell (0, 2)ת", () => {
      const words = getCanonicalKeystoneWords();
      for (const word of words) {
        const intersects = word.coordinates.some(
          (c) => c.row === KEYSTONE_COORDINATE.row && c.col === KEYSTONE_COORDINATE.col
        );
        expect(intersects).toBe(true);
      }
    });

    it("should integrate with filterKeystoneWordPaths retaining all 7 words (100% match)", () => {
      const words = getCanonicalKeystoneWords();
      const filtered = filterKeystoneWordPaths(words, KEYSTONE_COORDINATE);
      expect(filtered.length).toBe(7);
      expect(filtered.map((w) => w.word)).toEqual(words.map((w) => w.word));
    });

    it("should reject words when filtering with an unrelated cell like (3, 3)", () => {
      const words = getCanonicalKeystoneWords();
      const filtered = filterKeystoneWordPaths(words, { row: 3, col: 3 });
      expect(filtered.length).toBe(0);
    });
  });

  describe("4. Immutability & Deep Freezing", () => {
    it("should ensure CANONICAL_KEYSTONE_WORDS is deeply frozen", () => {
      expect(Object.isFrozen(CANONICAL_KEYSTONE_WORDS)).toBe(true);
      for (const word of CANONICAL_KEYSTONE_WORDS) {
        expect(Object.isFrozen(word)).toBe(true);
        expect(Object.isFrozen(word.coordinates)).toBe(true);
        for (const coord of word.coordinates) {
          expect(Object.isFrozen(coord)).toBe(true);
        }
      }
    });

    it("should ensure getCanonicalKeystoneWords returns an immutable reference", () => {
      const words = getCanonicalKeystoneWords();
      expect(Object.isFrozen(words)).toBe(true);
      expect(words).toBe(CANONICAL_KEYSTONE_WORDS);
    });
  });

  describe("5. Dual Signature & Parameter Options", () => {
    it("should accept invocation with empty parameter object", () => {
      const words = getCanonicalKeystoneWords({});
      expect(words.length).toBe(7);
      expect(words).toBe(CANONICAL_KEYSTONE_WORDS);
    });

    it("should accept invocation with includeMetadata flag", () => {
      const words = getCanonicalKeystoneWords({ includeMetadata: true });
      expect(words.length).toBe(7);
    });
  });
});
