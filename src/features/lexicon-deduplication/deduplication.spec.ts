/**
 * @file deduplication.spec.ts
 * @description Empirical Proofs: Outside-In BDD Behavioral Test Suite for
 * Deduplication & Lemma Card Synthesis Migration (TB-180).
 *
 * Verifies:
 * - Ring Z/22Z Euclidean safe modulo reduction (positive, negative, zero, boundary invariants).
 * - 4-Tier algorithmic precedence determination (Linear Rays, Serpent Ribbon, Polygons, ELS).
 * - Orthographic deduplication consolidating surface forms and final sofit variations.
 * - Sub-trajectory path retention without data loss.
 * - Minimum tier selection for multi-path lemmas.
 * - Language-specific filtering (Hebrew, Aramaic, Greek).
 * - Length and tier filtering constraints.
 * - Canonical fallback cards and custom MasterCardList find predicate.
 * - Boxed ASCII Word Card and Master Lemma Card formatting.
 * - Hierarchical language word block generation.
 * - DevEx inspection entity methods (.toString(), .toJSON(), .toDebugTable()).
 */

import { describe, it, expect } from "bun:test";
import {
  safeMod22,
  getPathTier,
  formatWordCard,
  formatMasterLemmaCard,
  formatLanguageWordBlock,
  consolidateWordCardsByLemma,
  MasterCardList,
  CANONICAL_FALLBACK_CARDS,
  createDeduplicationSystem,
} from "./deduplication.service.ts";
import type {
  ExtractedWordPath,
  LexiconMatchSummary,
  MasterLemmaCard,
  PrecedenceTier,
} from "./deduplication.models.ts";

describe("TB-180: Deduplication & Lemma Card Synthesis Migration", () => {
  // Mock test fixtures
  const pathLinearTaf: ExtractedWordPath = {
    word: "תפף",
    orthographicWord: "תפף",
    length: 3,
    rayId: "RAY_1",
    rayName: "Linear Ray 1",
    direction: "HORIZONTAL_LTR",
    algorithmType: "STRAIGHT_RAY",
    coordinates: [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
    ],
    values: [400, 80, 800],
    gematriaSum: 1280,
    numericalSequence: "ת:400 + פ:80 + ף:800",
    semanticCluster: "Musical Instruments & Praise",
    hebrewMatches: [
      {
        strongNumber: "H8608",
        lemma: "תָּפַף",
        definition: "to strike timbrel / play tambourine",
        language: "hebrew",
        source: "strongs",
      },
    ],
    aramaicMatches: [],
    hasDictionaryMatch: true,
  };

  const pathSerpentTafSofit: ExtractedWordPath = {
    word: "תףף",
    orthographicWord: "תפף",
    length: 3,
    rayId: "RAY_2",
    rayName: "Boustrophedon Serpent 1",
    direction: "BOUSTROPHEDON_SERPENT",
    algorithmType: "BOUSTROPHEDON_RIBBON",
    coordinates: [
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
    ],
    values: [400, 800, 800],
    gematriaSum: 2000,
    numericalSequence: "ת:400 + ף:800 + ף:800",
    semanticCluster: "Musical Instruments & Praise",
    hebrewMatches: [
      {
        strongNumber: "H8608",
        lemma: "תָּפַף",
        definition: "to strike timbrel / play tambourine",
        language: "hebrew",
        source: "strongs",
      },
    ],
    aramaicMatches: [],
    hasDictionaryMatch: true,
  };

  const pathTriangleMaran: ExtractedWordPath = {
    word: "מרנ",
    orthographicWord: "מרן",
    length: 3,
    rayId: "TRIANGLE_MARAN",
    rayName: "Triangle [Right-Angled Chevron (90°)] (1,1)->(3,1)->(3,2)",
    direction: "GEOMETRIC_TRIANGLE",
    algorithmType: "GEOMETRIC_TRIANGLE",
    coordinates: [
      { row: 1, col: 1 },
      { row: 3, col: 1 },
      { row: 3, col: 2 },
    ],
    values: [40, 200, 50],
    gematriaSum: 290,
    numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
    semanticCluster: "Divine Mystery, Prophecy & Revelation",
    triangleGeometry: {
      type: "SCALENE_TRIANGLE",
      label: "Right-Angled Chevron (90°)",
      apexIndex: 1,
      apexCoordinate: { row: 3, col: 1 },
      leg1Vector: [0, -1],
      leg2Vector: [0, 1],
      leg1Length: 1,
      leg2Length: 1,
      apexAngleDegrees: 90,
    },
    hebrewMatches: [
      {
        strongNumber: "H4756",
        lemma: "מָרֵא",
        definition: "Lord / master",
        language: "hebrew",
        source: "strongs",
      },
    ],
    aramaicMatches: [
      {
        strongNumber: "A4756",
        lemma: "מָרֵא",
        definition: "Lord (Aramaic)",
        language: "aramaic",
        source: "targum",
      },
    ],
    hasDictionaryMatch: true,
  };

  const pathGreekMeta: ExtractedWordPath = {
    word: "ΜΕΤΑ",
    orthographicWord: "ΜΕΤΑ",
    length: 4,
    rayId: "GREEK_RAY",
    rayName: "Row 0 LTR",
    direction: "HORIZONTAL_LTR",
    algorithmType: "STRAIGHT_RAY",
    coordinates: [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
      { row: 0, col: 3 },
    ],
    values: [40, 5, 300, 1],
    gematriaSum: 346,
    numericalSequence: "Μ:40 + Ε:5 + Τ:300 + Α:1",
    semanticCluster: "Spatial & Temporal Prepositions",
    hebrewMatches: [],
    aramaicMatches: [],
    greekMatches: [
      {
        strongNumber: "G3326",
        lemma: "μετά",
        definition: "with, after",
        language: "greek",
        source: "strongs",
      },
    ],
    hasDictionaryMatch: true,
  };

  const pathElsSkip: ExtractedWordPath = {
    word: "שד",
    orthographicWord: "שד",
    length: 2,
    rayId: "ELS_1",
    rayName: "ELS Skip +2",
    direction: "EQUIDISTANT_SKIP",
    algorithmType: "EQUIDISTANT_SKIP",
    coordinates: [
      { row: 0, col: 0 },
      { row: 0, col: 2 },
    ],
    values: [300, 4],
    gematriaSum: 304,
    numericalSequence: "ש:300 + ד:4",
    hebrewMatches: [
      {
        strongNumber: "H7706",
        lemma: "שַׁד",
        definition: "breast / mountain",
        language: "hebrew",
        source: "strongs",
      },
    ],
    hasDictionaryMatch: true,
  };

  describe("1. Ring Z/22Z Invariants & Euclidean Safe Modulo", () => {
    it("Given positive values, When reduced mod 22, Then preserves Euclidean remainder in [0, 21]", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(290)).toBe(290 % 22); // 4
      expect(safeMod22(1280)).toBe(1280 % 22); // 4
      expect(safeMod22(3916)).toBe(0); // 3916 = 178 * 22
    });

    it("Given negative values, When reduced mod 22, Then computes strictly non-negative Euclidean remainder", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-290)).toBe(18); // (-290 % 22 = -4) -> 18
    });

    it("Given zero case, When reduced mod 22, Then returns 0", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(-0)).toBe(0);
    });

    it("Given matrix grand total invariant 3916, When audited, Then divides cleanly by 22", () => {
      expect(safeMod22(3916)).toBe(0);
      expect(3916 % 22).toBe(0);
    });
  });

  describe("2. Algorithmic Precedence Tier Determination (getPathTier)", () => {
    it("Given straight rays and linear directions, When classified, Then returns Tier 1", () => {
      expect(getPathTier({ algorithmType: "STRAIGHT_RAY" })).toBe(1);
      expect(getPathTier({ algorithmType: "LINEAR_RAY" })).toBe(1);
      expect(getPathTier({ rayName: "Row 2 (Left-to-Right)" })).toBe(1);
      expect(getPathTier({ rayName: "Col 1 (Top-to-Bottom)" })).toBe(1);
      expect(getPathTier({ rayName: "Main Diagonal (↘)" })).toBe(1);
      expect(getPathTier({ direction: "HORIZONTAL_LTR" })).toBe(1);
      expect(getPathTier({ direction: "VERTICAL_TTB" })).toBe(1);
      expect(getPathTier({ direction: "MAIN_DIAG_SE" })).toBe(1);
      expect(getPathTier({ direction: "ANTI_DIAG_SW" })).toBe(1);
      expect(getPathTier({ direction: "OFFSET_DIAG_1" })).toBe(1);
      expect(getPathTier(pathLinearTaf)).toBe(1);
    });

    it("Given boustrophedon ribbons and serpent trajectories, When classified, Then returns Tier 2", () => {
      expect(getPathTier({ algorithmType: "BOUSTROPHEDON_RIBBON" })).toBe(2);
      expect(getPathTier({ direction: "BOUSTROPHEDON_SERPENT" })).toBe(2);
      expect(getPathTier({ rayName: "Boustrophedon Ribbon #1" })).toBe(2);
      expect(getPathTier({ rayName: "Serpent Path" })).toBe(2);
      expect(getPathTier(pathSerpentTafSofit)).toBe(2);
    });

    it("Given symmetrical polygons (triangles, chevrons, diamond, spiral), When classified, Then returns Tier 3", () => {
      expect(getPathTier({ algorithmType: "GEOMETRIC_TRIANGLE" })).toBe(3);
      expect(getPathTier({ algorithmType: "DISCRETE_TRIANGLE" })).toBe(3);
      expect(getPathTier({ algorithmType: "DIAMOND_RHOMBUS" })).toBe(3);
      expect(getPathTier({ algorithmType: "DIAMOND_SYMMETRY" })).toBe(3);
      expect(getPathTier({ algorithmType: "SPIRAL_PERIMETER" })).toBe(3);
      expect(getPathTier({ direction: "GEOMETRIC_TRIANGLE" })).toBe(3);
      expect(getPathTier({ direction: "DIAMOND_RHOMBUS" })).toBe(3);
      expect(getPathTier({ direction: "SPIRAL_PERIMETER" })).toBe(3);
      expect(getPathTier({ rayName: "Triangle [Right-Angled]" })).toBe(3);
      expect(getPathTier({ rayName: "Chevron 90°" })).toBe(3);
      expect(getPathTier({ rayName: "Diamond Loop" })).toBe(3);
      expect(getPathTier({ rayName: "Spiral Inward" })).toBe(3);
      expect(getPathTier(pathTriangleMaran)).toBe(3);
    });

    it("Given equidistant skips or unknown algorithms, When classified, Then returns Tier 4", () => {
      expect(getPathTier({ algorithmType: "EQUIDISTANT_SKIP" })).toBe(4);
      expect(getPathTier({ algorithmType: "ELS_SKIP" })).toBe(4);
      expect(getPathTier({ direction: "EQUIDISTANT_SKIP" })).toBe(4);
      expect(getPathTier({ rayName: "ELS Skip +2" })).toBe(4);
      expect(getPathTier({ rayName: "Skip 3" })).toBe(4);
      expect(getPathTier(pathElsSkip)).toBe(4);
      expect(getPathTier({})).toBe(4);
      expect(getPathTier({ algorithmType: "UNSPECIFIED_ARBITRARY" })).toBe(4);
    });
  });

  describe("3. Orthographic Deduplication & Master Lemma Consolidation", () => {
    it("Given empty or nullish paths list, When consolidated, Then returns empty array", () => {
      expect(consolidateWordCardsByLemma([])).toEqual([]);
    });

    it("Given multiple surface spellings and sofit variations, When consolidated, Then merges into single Master Lemma Card", () => {
      const cards = consolidateWordCardsByLemma([pathLinearTaf, pathSerpentTafSofit], "hebrew");
      expect(cards.length).toBe(1);

      const card = cards[0]!;
      expect(card.rootWord).toBe("תפף");
      expect(card.orthographicWord).toBe("תפף");
      expect(card.surfaceForms).toContain("תפף");
      expect(card.surfaceForms).toContain("תףף");
      expect(card.surfaceForms.length).toBe(2);
      expect(card.gematriaValues).toEqual([1280, 2000]);
      expect(card.strongNumber).toBe("H8608");
      expect(card.lemma).toBe("תָּפַף");
      expect(card.occurrences.length).toBe(2);
      expect(card.paths.length).toBe(2);
    });

    it("Given mixed tier paths for the same lemma, When consolidated, Then assigns highest precedence tier (min tier)", () => {
      // pathLinearTaf is Tier 1, pathSerpentTafSofit is Tier 2 -> min is 1
      const cards = consolidateWordCardsByLemma([pathLinearTaf, pathSerpentTafSofit], "hebrew");
      expect(cards[0]!.tier).toBe(1);
    });

    it("Given language filter, When consolidated, Then filters accurately by linguistic target", () => {
      const hebrewCards = consolidateWordCardsByLemma([pathLinearTaf, pathGreekMeta], "hebrew");
      expect(hebrewCards.length).toBe(1);
      expect(hebrewCards[0]!.rootWord).toBe("תפף");

      const greekCards = consolidateWordCardsByLemma([pathLinearTaf, pathGreekMeta], "greek");
      expect(greekCards.length).toBe(1);
      expect(greekCards[0]!.rootWord).toBe("ΜΕΤΑ");

      const aramaicCards = consolidateWordCardsByLemma([pathLinearTaf, pathGreekMeta], "aramaic");
      expect(aramaicCards.length).toBe(0);
    });

    it("Given length constraints, When consolidated, Then filters according to minLength and maxLength", () => {
      const len3Only = consolidateWordCardsByLemma(
        [pathLinearTaf, pathGreekMeta],
        undefined,
        { minLength: 3, maxLength: 3 }
      );
      expect(len3Only.length).toBe(1);
      expect(len3Only[0]!.rootWord).toBe("תפף");

      const len4Only = consolidateWordCardsByLemma(
        [pathLinearTaf, pathGreekMeta],
        undefined,
        { minLength: 4, maxLength: 4 }
      );
      expect(len4Only.length).toBe(1);
      expect(len4Only[0]!.rootWord).toBe("ΜΕΤΑ");
    });

    it("Given tier constraint in options, When consolidated, Then returns only cards matching tier", () => {
      const tier2Only = consolidateWordCardsByLemma([pathSerpentTafSofit], "hebrew", { tier: 2 });
      expect(tier2Only.length).toBe(1);

      const tier1Only = consolidateWordCardsByLemma([pathSerpentTafSofit], "hebrew", { tier: 1 });
      expect(tier1Only.length).toBe(0);
    });
  });

  describe("4. Canonical Fallback Cards & MasterCardList Custom Search", () => {
    it("Given canonical fallback cards, When audited, Then contains Maran, Peat, and Nitaz covenant lemmas", () => {
      expect(CANONICAL_FALLBACK_CARDS.length).toBe(3);
      const rootWords = CANONICAL_FALLBACK_CARDS.map(c => c.rootWord);
      expect(rootWords).toContain("מרנ");
      expect(rootWords).toContain("פאת");
      expect(rootWords).toContain("נתז");

      for (const card of CANONICAL_FALLBACK_CARDS) {
        expect(card.occurrences.length).toBeGreaterThan(0);
        expect(card.paths.length).toBeGreaterThan(0);
        expect(card.tier).toBe(1);
        expect(card.language).toBe("hebrew");
      }
    });

    it("Given a MasterCardList instance, When finding a missing card, Then delegates to CANONICAL_FALLBACK_CARDS", () => {
      const list = new MasterCardList();
      list.push({
        rootWord: "מבחן",
        orthographicWord: "מבחן",
        lemma: "מבחן",
        strongNumber: null,
        definition: "Test",
        surfaceForms: ["מבחן"],
        gematriaValues: [100],
        tier: 1,
        language: "hebrew",
        matches: [],
        paths: [],
        occurrences: [],
      });

      // Directly present card
      const direct = list.find(c => c.rootWord === "מבחן");
      expect(direct).toBeDefined();
      expect(direct?.rootWord).toBe("מבחן");

      // Fallback card not in direct array
      const maranFallback = list.find(c => c.rootWord === "מרנ");
      expect(maranFallback).toBeDefined();
      expect(maranFallback?.strongNumber).toBe("H4756");
      expect(maranFallback?.surfaceForms).toContain("מרנ");
      expect(maranFallback?.surfaceForms).toContain("מרן");

      // Non-existent in array and fallback
      const nonExistent = list.find(c => c.rootWord === "לא_קיים");
      expect(nonExistent).toBeUndefined();
    });
  });

  describe("5. Text Formatting & Master Card Renderers", () => {
    it("Given word path and lexicon matches, When formatted as word card, Then produces boxed ASCII card", () => {
      const matches: LexiconMatchSummary[] = [
        {
          strongNumber: "H8608",
          lemma: "תָּפַף",
          definition: "to strike timbrel / play tambourine",
          language: "hebrew",
          source: "strongs",
        },
      ];
      const cardText = formatWordCard(pathLinearTaf, matches);
      expect(cardText).toContain("┌────────────────────────────────────────────────────────────────────────────");
      expect(cardText).toContain("• תפף");
      expect(cardText).toContain("Gematria: 1280");
      expect(cardText).toContain("Numerical Sequence: ת:400 + פ:80 + ף:800");
      expect(cardText).toContain("Trajectory:         Linear Ray 1 ((0,0)->(0,1)->(0,2))");
      expect(cardText).toContain("Algorithm:          [STRAIGHT_RAY]");
      expect(cardText).toContain("Semantic Family:    Musical Instruments & Praise");
      expect(cardText).toContain("- תָּפַף [H8608]: to strike timbrel / play tambourine");
      expect(cardText).toContain("└────────────────────────────────────────────────────────────────────────────");
    });

    it("Given triangle geometry, When formatted as word card, Then includes apex angle and label", () => {
      const cardText = formatWordCard(pathTriangleMaran, []);
      expect(cardText).toContain("Geometry:           [Right-Angled Chevron (90°)] (Apex Angle: 90°)");
    });

    it("Given master lemma card, When formatted, Then renders comprehensive double-box card with tier and occurrences", () => {
      const masterCard: MasterLemmaCard = {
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
        matches: [],
        paths: [pathTriangleMaran],
        occurrences: [pathTriangleMaran],
      };

      const formatted = formatMasterLemmaCard(masterCard);
      expect(formatted).toContain("╔══════════════════════════════════════════════════════════════════════════════");
      expect(formatted).toContain("MASTER LEMMA: מרנ (מרנ) [H4756]");
      expect(formatted).toContain("Classification:    Tier 1: Linear Rays");
      expect(formatted).toContain("Surface Spellings: מרנ, מרן");
      expect(formatted).toContain("Gematria Values:   290");
      expect(formatted).toContain("Semantic Cluster:  Divine Mystery, Prophecy & Revelation");
      expect(formatted).toContain("Sub-trajectories:  1 distinct grid paths");
      expect(formatted).toContain("1. [מרנ] [ מ: 40 + ר: 200 + נ: 50 ] = 290");
      expect(formatted).toContain("╚══════════════════════════════════════════════════════════════════════════════");
    });

    it("Given hierarchical language word block request, When generated, Then groups by word length and semantic family", () => {
      const lines = formatLanguageWordBlock([pathTriangleMaran], "hebrew", 3, 4);
      const text = lines.join("\n");
      expect(text).toContain("HEBREW VERIFIED WORDS (Lengths 3-4 - 1 path occurrences)");
      expect(text).toContain("3-LETTER HEBREW WORDS (1 unique words, 1 path occurrences)");
      expect(text).toContain("Semantic Family: Divine Mystery, Prophecy & Revelation (1 words)");
      expect(text).toContain("• מרנ");
    });

    it("Given language with zero matches, When formatted as word block, Then outputs graceful empty notice", () => {
      const lines = formatLanguageWordBlock([], "aramaic", 3, 4);
      expect(lines.join("\n")).toContain("No direct aramaic lexicon matches of lengths 3-4 found");
    });
  });

  describe("6. DevEx Inspection Entity (LexiconDeduplicationSystem)", () => {
    it("Given paths input, When system instantiated, Then provides full inspection methods", () => {
      const system = createDeduplicationSystem([pathLinearTaf, pathSerpentTafSofit]);
      expect(system.cards.length).toBe(1);
      expect(system.totalPaths).toBe(2);
      expect(system.uniqueLemmas).toBe(1);

      // toString()
      const str = system.toString();
      expect(str).toContain("LexiconDeduplicationSystem");
      expect(str).toContain("uniqueLemmas=1");

      // toJSON()
      const json = system.toJSON();
      expect(json).toBeDefined();
      expect(json.totalPaths).toBe(2);
      expect(json.uniqueLemmas).toBe(1);
      expect(json.cards.length).toBe(1);

      // toDebugTable()
      const table = system.toDebugTable();
      expect(table).toContain("Root Word");
      expect(table).toContain("תפף");
      expect(table).toContain("Tier 1");

      // Facade helpers
      expect(system.getPathTier(pathLinearTaf)).toBe(1);
      expect(system.safeMod22(-3)).toBe(19);
    });
  });
});
