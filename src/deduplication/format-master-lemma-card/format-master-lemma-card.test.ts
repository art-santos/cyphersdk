import { describe, it, expect } from "bun:test";
import { formatMasterLemmaCard } from "./format-master-lemma-card.ts";
import type { MasterLemmaCard } from "./format-master-lemma-card.types.ts";

describe("formatMasterLemmaCard", () => {
  const sampleCard: MasterLemmaCard = {
    rootWord: "מרנ",
    orthographicWord: "מרנ",
    lemma: "מרנ",
    strongNumber: "H4756",
    definition: "Our Lord (Aramaic Maran, 1 Cor 16:22)",
    surfaceForms: ["מרנ", "מרן"],
    gematriaValues: [290],
    tier: 1,
    language: "hebrew",
    semanticCluster: "Divine Mystery, Prophecy & Revelation",
    matches: [
      {
        strongNumber: "H4756",
        lemma: "מָרֵא",
        definition: "Lord / master",
        language: "hebrew",
        source: "strongs"
      }
    ],
    paths: [
      {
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
      }
    ],
    occurrences: [
      {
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
      }
    ]
  };

  it("should format a master lemma card with border and headers", () => {
    const formatted = formatMasterLemmaCard(sampleCard);
    expect(formatted).toContain("MASTER LEMMA: מרנ (מרנ) [H4756]");
    expect(formatted).toContain("Classification:    Tier 1: Linear Rays");
    expect(formatted).toContain("Surface Spellings: מרנ, מרן");
    expect(formatted).toContain("Gematria Values:   290");
    expect(formatted).toContain("Semantic Cluster:  Divine Mystery, Prophecy & Revelation");
    expect(formatted).toContain("Definition:        Our Lord (Aramaic Maran, 1 Cor 16:22)");
    expect(formatted).toContain("Sub-trajectories:  1 distinct grid paths");
    expect(formatted).toContain("1. [מרנ] [ מ: 40 + ר: 200 + נ: 50 ] = 290 | Row 3 (Left-to-Right →) ((3,0)->(3,1)->(3,2))");
  });

  it("should render correct tier label for each tier 1-4", () => {
    const tier2 = formatMasterLemmaCard({ ...sampleCard, tier: 2 });
    expect(tier2).toContain("Tier 2: Serpent Ribbon");

    const tier3 = formatMasterLemmaCard({ ...sampleCard, tier: 3 });
    expect(tier3).toContain("Tier 3: Symmetrical Polygons");

    const tier4 = formatMasterLemmaCard({ ...sampleCard, tier: 4 });
    expect(tier4).toContain("Tier 4: ELS Skips");
  });
});
