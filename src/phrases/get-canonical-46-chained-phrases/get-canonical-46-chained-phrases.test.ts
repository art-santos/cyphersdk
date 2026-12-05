import { describe, it, expect } from "bun:test";
import {
  getCanonical46ChainedPhrases,
  computeCanonical46GematriaSum,
  CANONICAL_46_CHAINED_PHRASES,
  CANONICAL_46_CHAINED_PHRASES_COUNT,
} from "./get-canonical-46-chained-phrases.ts";

describe("getCanonical46ChainedPhrases", () => {
  it("should contain exactly 46 chained phrases matching the canonical count invariant", () => {
    expect(CANONICAL_46_CHAINED_PHRASES_COUNT).toBe(46);
    expect(CANONICAL_46_CHAINED_PHRASES.length).toBe(46);
    expect(getCanonical46ChainedPhrases().length).toBe(46);
  });

  it("should verify every phrase has non-empty words, Hebrew text, and positive gematria", () => {
    const phrases = getCanonical46ChainedPhrases();

    for (const phrase of phrases) {
      expect(phrase.word1.length).toBeGreaterThan(0);
      expect(phrase.word2.length).toBeGreaterThan(0);
      expect(phrase.phraseHebrew.length).toBeGreaterThan(0);
      expect(phrase.combinedPhrase.length).toBeGreaterThan(0);
      expect(phrase.gematria).toBeGreaterThan(0);
      expect(typeof phrase.relationship).toBe("string");
      expect(phrase.relationship.length).toBeGreaterThan(0);
      expect(typeof phrase.syntacticRelationship).toBe("string");
      expect(phrase.syntacticRelationship.length).toBeGreaterThan(0);
    }
  });

  it("should verify all link coordinates are valid 4x4 matrix grid cells", () => {
    const phrases = getCanonical46ChainedPhrases();

    for (const phrase of phrases) {
      const { row, col } = phrase.linkCoordinate;
      expect(row).toBeGreaterThanOrEqual(0);
      expect(row).toBeLessThanOrEqual(3);
      expect(col).toBeGreaterThanOrEqual(0);
      expect(col).toBeLessThanOrEqual(3);

      expect(phrase.linkDescription).toBeDefined();
      expect(phrase.linkCoordinateDescription).toBeDefined();
    }
  });

  it("should verify specific canonical anchor pairs", () => {
    const phrases = getCanonical46ChainedPhrases();

    // Pair 1: נאם + מרנ -> 382 at (3,0)
    const p1 = phrases[0];
    expect(p1!.word1).toBe("נאם");
    expect(p1!.word2).toBe("מרנ");
    expect(p1!.gematria).toBe(382);
    expect(p1!.linkCoordinate).toEqual({ row: 3, col: 0 });

    // Pair 46: מתת + תרפא -> 1521 at (0,2) Keystone Tav
    const p46 = phrases[45];
    expect(p46!.word1).toBe("מתת");
    expect(p46!.word2).toBe("תרפא");
    expect(p46!.gematria).toBe(1521);
    expect(p46!.linkCoordinate).toEqual({ row: 0, col: 2 });
  });

  it("should support filtering by constituent word", () => {
    const maranPairs = getCanonical46ChainedPhrases({ filterByWord: "מרנ" });
    expect(maranPairs.length).toBeGreaterThan(0);
    for (const p of maranPairs) {
      expect(p.word1 === "מרנ" || p.word2 === "מרנ").toBe(true);
    }
  });

  it("should support filtering by link coordinate", () => {
    const originPairs = getCanonical46ChainedPhrases({
      filterByCoordinate: { row: 0, col: 3 },
    });
    expect(originPairs.length).toBeGreaterThan(0);
    for (const p of originPairs) {
      expect(p.linkCoordinate).toEqual({ row: 0, col: 3 });
    }
  });

  it("should compute canonical gematria sum via bilinear sum operator", () => {
    const total = computeCanonical46GematriaSum();
    expect(total).toBeGreaterThan(0);

    // Sum must match direct array reduce
    const manualSum = CANONICAL_46_CHAINED_PHRASES.reduce((acc, p) => acc + p.gematria, 0);
    expect(total).toBe(manualSum);
  });

  it("should return deeply frozen, immutable catalog structures", () => {
    expect(Object.isFrozen(CANONICAL_46_CHAINED_PHRASES)).toBe(true);
    for (const p of CANONICAL_46_CHAINED_PHRASES) {
      expect(Object.isFrozen(p)).toBe(true);
      expect(Object.isFrozen(p.linkCoordinate)).toBe(true);
    }
  });
});
