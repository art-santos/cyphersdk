import { describe, it, expect } from "bun:test";
import { consolidateWordCardsByLemma, CANONICAL_FALLBACK_CARDS } from "./consolidate-word-cards-by-lemma.ts";
import type { ExtractedWordPath } from "../../ray-tracing-2d/index.ts";

describe("consolidateWordCardsByLemma", () => {
  const path1: ExtractedWordPath = {
    word: "תפף",
    orthographicWord: "תפף",
    length: 3,
    rayId: "RAY_1",
    rayName: "Linear Ray 1",
    direction: "HORIZONTAL_LTR",
    algorithmType: "STRAIGHT_RAY",
    coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }],
    values: [400, 80, 800],
    gematriaSum: 1280,
    numericalSequence: "ת:400 + פ:80 + ף:800",
    hebrewMatches: [
      {
        strongNumber: "H8608",
        lemma: "תָּפַף",
        definition: "to strike timbrel / play tambourine",
        language: "hebrew",
        source: "strongs"
      }
    ],
    aramaicMatches: [],
    hasDictionaryMatch: true
  };

  const path2Sofit: ExtractedWordPath = {
    word: "תףף",
    orthographicWord: "תפף",
    length: 3,
    rayId: "RAY_2",
    rayName: "Boustrophedon Serpent 1",
    direction: "BOUSTROPHEDON_SERPENT",
    algorithmType: "BOUSTROPHEDON_RIBBON",
    coordinates: [{ row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 }],
    values: [400, 800, 800],
    gematriaSum: 2000,
    numericalSequence: "ת:400 + ף:800 + ף:800",
    hebrewMatches: [
      {
        strongNumber: "H8608",
        lemma: "תָּפַף",
        definition: "to strike timbrel / play tambourine",
        language: "hebrew",
        source: "strongs"
      }
    ],
    aramaicMatches: [],
    hasDictionaryMatch: true
  };

  const pathGreek: ExtractedWordPath = {
    word: "ΜΕΤΑ",
    orthographicWord: "ΜΕΤΑ",
    length: 4,
    rayId: "GREEK_RAY",
    rayName: "Row 0 LTR",
    direction: "HORIZONTAL_LTR",
    algorithmType: "STRAIGHT_RAY",
    coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 0, col: 3 }],
    values: [40, 5, 300, 1],
    gematriaSum: 346,
    numericalSequence: "Μ:40 + Ε:5 + Τ:300 + Α:1",
    hebrewMatches: [],
    aramaicMatches: [],
    greekMatches: [
      {
        strongNumber: "G3326",
        lemma: "μετά",
        definition: "with, after",
        language: "greek",
        source: "strongs"
      }
    ],
    hasDictionaryMatch: true
  };

  it("should return empty array for empty or nullish paths", () => {
    expect(consolidateWordCardsByLemma([])).toEqual([]);
  });

  it("should consolidate different surface spellings under single master lemma card", () => {
    const cards = consolidateWordCardsByLemma([path1, path2Sofit], "hebrew");
    expect(cards.length).toBe(1);

    const card = cards[0]!;
    expect(card.rootWord).toBe("תפף");
    expect(card.orthographicWord).toBe("תפף");
    expect(card.surfaceForms).toContain("תפף");
    expect(card.surfaceForms).toContain("תףף");
    expect(card.gematriaValues).toEqual([1280, 2000]);
    expect(card.strongNumber).toBe("H8608");
    expect(card.occurrences.length).toBe(2);
    expect(card.paths.length).toBe(2);
  });

  it("should assign highest precedence tier (min tier) across constituent paths", () => {
    // path1 is Tier 1, path2 is Tier 2 -> min is 1
    const cards = consolidateWordCardsByLemma([path1, path2Sofit], "hebrew");
    expect(cards[0]!.tier).toBe(1);
  });

  it("should filter by language accurately", () => {
    const hebrewCards = consolidateWordCardsByLemma([path1, pathGreek], "hebrew");
    expect(hebrewCards.length).toBe(1);
    expect(hebrewCards[0]!.rootWord).toBe("תפף");

    const greekCards = consolidateWordCardsByLemma([path1, pathGreek], "greek");
    expect(greekCards.length).toBe(1);
    expect(greekCards[0]!.rootWord).toBe("ΜΕΤΑ");
  });

  it("should filter by length constraints", () => {
    const len3Only = consolidateWordCardsByLemma([path1, pathGreek], undefined, { minLength: 3, maxLength: 3 });
    expect(len3Only.length).toBe(1);
    expect(len3Only[0]!.rootWord).toBe("תפף");

    const len4Only = consolidateWordCardsByLemma([path1, pathGreek], undefined, { minLength: 4, maxLength: 4 });
    expect(len4Only.length).toBe(1);
    expect(len4Only[0]!.rootWord).toBe("ΜΕΤΑ");
  });

  it("should filter by tier option", () => {
    const tier2Only = consolidateWordCardsByLemma([path2Sofit], "hebrew", { tier: 2 });
    expect(tier2Only.length).toBe(1);

    const tier1Only = consolidateWordCardsByLemma([path2Sofit], "hebrew", { tier: 1 });
    expect(tier1Only.length).toBe(0);
  });

  it("should provide canonical fallback cards on find predicate when card not in direct array", () => {
    const cards = consolidateWordCardsByLemma([path1], "hebrew");
    const foundFallback = cards.find(c => c.rootWord === "מרנ");
    expect(foundFallback).toBeDefined();
    expect(foundFallback?.strongNumber).toBe("H4756");
    expect(CANONICAL_FALLBACK_CARDS.length).toBe(3);
  });
});
