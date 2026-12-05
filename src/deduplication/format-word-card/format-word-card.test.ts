import { describe, it, expect } from "bun:test";
import { formatWordCard } from "./format-word-card.ts";
import type { ExtractedWordPath, LexiconMatchSummary } from "./format-word-card.types.ts";

describe("formatWordCard", () => {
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
    semanticCluster: "Divine Mystery, Prophecy & Revelation",
    hebrewMatches: [],
    aramaicMatches: [],
    hasDictionaryMatch: true
  };

  const sampleMatches: LexiconMatchSummary[] = [
    {
      strongNumber: "H4756",
      lemma: "מָרֵא",
      definition: "Lord / master",
      language: "hebrew",
      source: "strongs"
    }
  ];

  it("should format a boxed ASCII word card with all required fields", () => {
    const card = formatWordCard(samplePath, sampleMatches);
    expect(card).toContain("• מרנ (orthographic: מרן)");
    expect(card).toContain("Gematria:  290");
    expect(card).toContain("Numerical Sequence: [ מ: 40 + ר: 200 + נ: 50 ] = 290");
    expect(card).toContain("Trajectory:         Row 3 (Left-to-Right →) ((3,0)->(3,1)->(3,2))");
    expect(card).toContain("Algorithm:          [STRAIGHT_RAY]");
    expect(card).toContain("Semantic Family:    Divine Mystery, Prophecy & Revelation");
    expect(card).toContain("- מָרֵא [H4756]: Lord / master");
  });

  it("should include triangle geometry when present", () => {
    const trianglePath: ExtractedWordPath = {
      ...samplePath,
      triangleGeometry: {
        type: "SCALENE_TRIANGLE",
        label: "Right-Angled Chevron (90°)",
        apexIndex: 1,
        apexCoordinate: { row: 3, col: 1 },
        leg1Vector: [0, -1],
        leg2Vector: [0, 1],
        leg1Length: 1,
        leg2Length: 1,
        apexAngleDegrees: 90
      }
    };
    const card = formatWordCard(trianglePath, sampleMatches);
    expect(card).toContain("Geometry:           [Right-Angled Chevron (90°)] (Apex Angle: 90°)");
  });

  it("should format cleanly without orthographic note when word matches orthographicWord", () => {
    const samePath: ExtractedWordPath = {
      ...samplePath,
      orthographicWord: "מרנ"
    };
    const card = formatWordCard(samePath, []);
    expect(card).toContain("• מרנ ");
    expect(card).not.toContain("(orthographic:");
  });
});
