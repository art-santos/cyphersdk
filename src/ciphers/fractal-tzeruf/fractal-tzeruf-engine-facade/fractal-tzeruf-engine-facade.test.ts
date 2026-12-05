/**
 * @file fractal-tzeruf-engine-facade.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade
 * @description
 * Exhaustive BDD outside-in unit and invariant test suite for the Hebrew Fractal Tzeruf
 * Engine Facade Quad (TB-150 / Step 38m of the 50-step deciphering lifecycle).
 */

import { describe, it, expect } from "bun:test";
import {
  FractalTzerufEngine,
  FractalTzerufBuilder,
  fractalTzerufEngineFacade,
} from "./fractal-tzeruf-engine-facade.ts";
import type {
  FractalTzerufEngineConfig,
  FractalTzerufReport,
} from "./fractal-tzeruf-engine-facade.types.ts";
import {
  expandLetterToTriad,
  canonicalMiluyTriadExpander,
  generateTetragrammatonAvatar,
  quadAvatarTetragrammaton,
  expandMiluyRecursive,
  recursiveMiluyIfs,
  generateDualWordMatrix,
  dualWordCrossTensor,
  permuteTriad,
  triadTzerufPermutation,
  applyCordoveroTemurah,
  cordoveroTemurahTransformers,
  classifyShemTriad,
  shemHaMephorashClassifier,
  weaveBoustrophedon,
  chiralBoustrophedonWeave,
  extractGeodesicRays,
  geodesicRayExtractor,
  extractNotarikon,
  notarikonKeystoneSlicer,
  chainWordSequences,
  geodesicWordSequenceChainer,
  applySierpinski72Sieve,
  powerPointSierpinskiSieve,
  getShemHaMephorashCatalog,
} from "./index.ts";

describe("TB-150: Hebrew Fractal Tzeruf Engine Facade Quad (Step 38m)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Default builder initialization creates engine with SAG avatar and depth 1
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Default builder initialization creates engine with SAG avatar and depth 1", () => {
    it("should instantiate default engine with SAG avatar, depth 1, and boustrophedon false", () => {
      const engine = FractalTzerufEngine.builder().build();

      expect(engine).toBeInstanceOf(FractalTzerufEngine);
      expect(engine.config.avatar).toBe("SAG");
      expect(engine.config.depth).toBe(1);
      expect(engine.config.useBoustrophedon).toBe(false);
      expect(engine.config.seedWord1).toBeDefined();
      expect(engine.config.seedWord1.length).toBeGreaterThan(0);
    });

    it("should allow building with a single explicit seed word", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWord("אמת")
        .build();

      expect(engine.config.seedWord1).toBe("אמת");
      expect(engine.config.seedWord2).toBeUndefined();
      expect(engine.config.avatar).toBe("SAG");
      expect(engine.config.depth).toBe(1);
      expect(engine.config.useBoustrophedon).toBe(false);
    });

    it("should provide static create factory matching constructor", () => {
      const config: FractalTzerufEngineConfig = {
        seedWord1: "שלום",
        avatar: "SAG",
        depth: 1,
        useBoustrophedon: false,
      };
      const engine = FractalTzerufEngine.create(config);
      expect(engine.config.seedWord1).toBe("שלום");
      expect(engine.config.avatar).toBe("SAG");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Fluent configuration: .withDualWords("אמת", "חסד"), .withDepth(2), .withBoustrophedon(true)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Fluent configuration with dual words, depth, boustrophedon, and avatar", () => {
    it("should fluently configure dual words, depth 2, and boustrophedon", () => {
      const engine = FractalTzerufEngine.builder()
        .withDualWords("אמת", "חסד")
        .withDepth(2)
        .withBoustrophedon(true)
        .build();

      expect(engine.config.seedWord1).toBe("אמת");
      expect(engine.config.seedWord2).toBe("חסד");
      expect(engine.config.depth).toBe(2);
      expect(engine.config.useBoustrophedon).toBe(true);
      expect(engine.config.avatar).toBe("SAG");
    });

    it("should fluently configure with withSeedWords and withAvatar", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withAvatar("AV")
        .withDepth(1)
        .withBoustrophedon(false)
        .build();

      expect(engine.config.seedWord1).toBe("אמת");
      expect(engine.config.seedWord2).toBe("חסד");
      expect(engine.config.avatar).toBe("AV");
      expect(engine.config.depth).toBe(1);
      expect(engine.config.useBoustrophedon).toBe(false);
    });

    it("should accept MAH and BAN avatars fluently", () => {
      const mahEngine = FractalTzerufEngine.builder()
        .withSeedWord("אור")
        .withAvatar("MAH")
        .build();
      expect(mahEngine.config.avatar).toBe("MAH");

      const banEngine = FractalTzerufEngine.builder()
        .withSeedWord("אור")
        .withAvatar("BAN")
        .build();
      expect(banEngine.config.avatar).toBe("BAN");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Execution .discoverPhrases() outputs structured FractalTzerufReport
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Execution .discoverPhrases() outputs structured FractalTzerufReport", () => {
    it("should execute phrase discovery pipeline and return a complete report", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(1)
        .withBoustrophedon(true)
        .build();

      const report: FractalTzerufReport = engine.discoverPhrases();

      expect(report.matrixSize).toBe(9);
      expect(report.matrix.length).toBe(9);
      for (const row of report.matrix) {
        expect(row.length).toBe(9);
        for (const cell of row) {
          expect(cell).toBeGreaterThanOrEqual(0);
          expect(cell).toBeLessThanOrEqual(21);
        }
      }
      expect(report.totalPhrasesDiscovered).toBeGreaterThan(0);
      expect(report.phrases.length).toBe(report.totalPhrasesDiscovered);
      expect(Array.isArray(report.keystonePhrases)).toBe(true);
      expect(report.config.seedWord1).toBe("אמת");
      expect(report.config.seedWord2).toBe("חסד");
    });

    it("should discover phrases with default avatar when second seed word is omitted", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWord("אמת")
        .withAvatar("SAG")
        .withDepth(1)
        .build();

      const report = engine.discoverPhrases();
      expect(report.matrixSize).toBe(9);
      expect(report.totalPhrasesDiscovered).toBeGreaterThan(0);
    });

    it("should operate via functional facade helper fractalTzerufEngineFacade", () => {
      const report = fractalTzerufEngineFacade({
        seedWord1: "אמת",
        seedWord2: "חסד",
        depth: 1,
      });

      expect(report.matrixSize).toBe(9);
      expect(report.totalPhrasesDiscovered).toBeGreaterThan(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Discovered phrases contain valid Hebrew dictionary entries with Strong's numbers
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Discovered phrases contain valid Hebrew dictionary entries with Strong's numbers", () => {
    it("should verify discovered phrases contain valid Strong's entries and gematria values", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(1)
        .withBoustrophedon(false)
        .build();

      const report = engine.discoverPhrases();
      expect(report.phrases.length).toBeGreaterThan(0);

      const firstPhrase = report.phrases[0];
      expect(firstPhrase).toBeDefined();
      if (!firstPhrase) return;

      expect(typeof firstPhrase.rayId).toBe("string");
      expect(typeof firstPhrase.rayType).toBe("string");
      expect(typeof firstPhrase.assembledText).toBe("string");
      expect(firstPhrase.assembledText.length).toBeGreaterThan(0);
      expect(firstPhrase.totalGematria).toBeGreaterThan(0);
      expect(firstPhrase.slots.length).toBeGreaterThanOrEqual(2);

      // Check slot lexicon matches
      const slotWithMatches = firstPhrase.slots.find((s) => s.matches.length > 0);
      expect(slotWithMatches).toBeDefined();
      if (!slotWithMatches) return;

      const firstMatch = slotWithMatches.matches[0];
      expect(firstMatch).toBeDefined();
      if (!firstMatch) return;

      expect(firstMatch.strong_number).not.toBeNull();
      if (typeof firstMatch.strong_number === "string") {
        expect(firstMatch.strong_number.startsWith("H")).toBe(true);
      }
      expect(typeof firstMatch.lemma_normalized).toBe("string");
      expect(typeof firstMatch.gematria_value).toBe("number");
      expect(firstMatch.gematria_value).toBeGreaterThan(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Report provides .toSvg() (Ticket 23 hook) and .toRecipe() (Ticket 22 hook)
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Vector SVG and Deciphering Recipe exports", () => {
    it("should export matrix and rays to valid SVG markup", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(1)
        .build();
      const report = engine.discoverPhrases();

      const svg = report.toSvg({ cellSize: 35, highlightColor: "#FFD700" });
      expect(typeof svg).toBe("string");
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(svg).toContain("#FFD700");
      expect(svg).toContain("<rect");
      expect(svg).toContain("<text");
    });

    it("should export report as a valid Ticket 22 DecipheringRecipe JSON record", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(1)
        .build();
      const report = engine.discoverPhrases();

      const recipe = report.toRecipe("Fractal Discovery Session");
      expect(typeof recipe).toBe("object");
      expect(recipe.name).toBe("Fractal Discovery Session");
      expect(recipe.version).toBe("1.0.0");
      expect(recipe.matrixSize).toBe(9);
      expect(Array.isArray(recipe.steps)).toBe(true);
      const steps = recipe.steps as readonly unknown[];
      expect(steps.length).toBeGreaterThanOrEqual(4);
      expect(typeof recipe.metadata).toBe("object");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Re-exports test: All 15 individual standalone functions are directly importable
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Standalone function re-exports directly importable from barrel", () => {
    it("should directly re-export all 15+ underlying standalone methods as executable functions", () => {
      const standaloneFns = [
        expandLetterToTriad,
        canonicalMiluyTriadExpander,
        generateTetragrammatonAvatar,
        quadAvatarTetragrammaton,
        expandMiluyRecursive,
        recursiveMiluyIfs,
        generateDualWordMatrix,
        dualWordCrossTensor,
        permuteTriad,
        triadTzerufPermutation,
        applyCordoveroTemurah,
        cordoveroTemurahTransformers,
        classifyShemTriad,
        shemHaMephorashClassifier,
        weaveBoustrophedon,
        chiralBoustrophedonWeave,
        extractGeodesicRays,
        geodesicRayExtractor,
        extractNotarikon,
        notarikonKeystoneSlicer,
        chainWordSequences,
        geodesicWordSequenceChainer,
        applySierpinski72Sieve,
        powerPointSierpinskiSieve,
        getShemHaMephorashCatalog,
      ];

      expect(standaloneFns.length).toBeGreaterThanOrEqual(15);
      for (const fn of standaloneFns) {
        expect(typeof fn).toBe("function");
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Returned engine and reports are deeply frozen via Object.isFrozen
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Deep immutability and Object.isFrozen enforcement", () => {
    it("should enforce deep freezing on engine and its configuration", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(1)
        .build();

      expect(Object.isFrozen(engine)).toBe(true);
      expect(Object.isFrozen(engine.config)).toBe(true);
    });

    it("should enforce deep freezing on report, matrix, and discovered collections", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(1)
        .build();
      const report = engine.discoverPhrases();

      expect(Object.isFrozen(report)).toBe(true);
      expect(Object.isFrozen(report.config)).toBe(true);
      expect(Object.isFrozen(report.matrix)).toBe(true);
      expect(Object.isFrozen(report.matrix[0])).toBe(true);
      expect(Object.isFrozen(report.phrases)).toBe(true);
      expect(Object.isFrozen(report.keystonePhrases)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection formatters toString() and toJSON()", () => {
    it("should format engine toString() and toJSON() with meaningful diagnostic metadata", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(2)
        .build();

      const str = engine.toString();
      expect(typeof str).toBe("string");
      expect(str.startsWith("FractalTzerufEngine(")).toBe(true);
      expect(str).toContain("seed=אמת/חסד");
      expect(str).toContain("depth=2");
      expect(str).toContain("phrases=");

      const json = engine.toJSON();
      expect(typeof json).toBe("object");
      expect(json.config).toBeDefined();
    });

    it("should format report toString() and toJSON() with phrase counts and matrix metadata", () => {
      const engine = FractalTzerufEngine.builder()
        .withSeedWords("אמת", "חסד")
        .withDepth(1)
        .build();
      const report = engine.discoverPhrases();

      const str = report.toString();
      expect(typeof str).toBe("string");
      expect(str.startsWith("FractalTzerufReport(")).toBe(true);
      expect(str).toContain("phrases=");
      expect(str).toContain("keystone=");

      const json = report.toJSON();
      expect(typeof json).toBe("object");
      expect(json.matrixSize).toBe(9);
      expect(json.totalPhrasesDiscovered).toBe(report.totalPhrasesDiscovered);
      expect(Array.isArray(json.phrases)).toBe(true);
    });
  });
});
