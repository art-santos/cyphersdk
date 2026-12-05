import { describe, it, expect } from "bun:test";
import { formatLanguageWordBlock } from "./format-language-word-block.ts";
import type { ExtractedWordPath } from "../../ray-tracing-2d/index.ts";

describe("formatLanguageWordBlock", () => {
  const samplePath: ExtractedWordPath = {
    word: "מרנ",
    orthographicWord: "מרן",
    length: 3,
    rayId: "ROW_3_LTR",
    rayName: "Row 3 (Left-to-Right →)",
    direction: "HORIZONTAL_LTR",
    algorithmType: "STRAIGHT_RAY",
    coordinates: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }],
    values: [40, 200, 50],
    gematriaSum: 290,
    numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
    semanticCluster: "Divine Mystery",
    hebrewMatches: [
      {
        strongNumber: "H4756",
        lemma: "מָרֵא",
        definition: "Lord / master",
        language: "hebrew",
        source: "strongs"
      }
    ],
    aramaicMatches: [],
    hasDictionaryMatch: true
  };

  it("should format empty notice when no paths match language", () => {
    const lines = formatLanguageWordBlock([], "hebrew", 3, 4);
    expect(lines.join("\n")).toContain("No direct hebrew lexicon matches of lengths 3-4 found");
  });

  it("should group words hierarchically by length and semantic cluster", () => {
    const lines = formatLanguageWordBlock([samplePath], "hebrew", 3, 4);
    const text = lines.join("\n");
    expect(text).toContain("HEBREW VERIFIED WORDS (Lengths 3-4 - 1 path occurrences)");
    expect(text).toContain("3-LETTER HEBREW WORDS (1 unique words, 1 path occurrences)");
    expect(text).toContain("Semantic Family: Divine Mystery (1 words)");
    expect(text).toContain("• מרנ");
  });

  it("should support greek language matching", () => {
    const greekPath: ExtractedWordPath = {
      ...samplePath,
      word: "ΜΕΤΑ",
      length: 4,
      hebrewMatches: [],
      greekMatches: [
        {
          strongNumber: "G3326",
          lemma: "μετά",
          definition: "with, after",
          language: "greek",
          source: "strongs"
        }
      ]
    };
    const lines = formatLanguageWordBlock([greekPath], "greek", 3, 4);
    const text = lines.join("\n");
    expect(text).toContain("GREEK VERIFIED WORDS");
    expect(text).toContain("4-LETTER GREEK WORDS");
  });
});
