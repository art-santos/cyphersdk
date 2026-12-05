/**
 * @file generate-fractal-until.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/generate-fractal-until
 * @description
 * Exhaustive BDD outside-in unit and invariant test suite for the Target Sequence
 * Convergence Generator Quad (TB-151 / Step 38n of the 50-step deciphering lifecycle).
 */

import { describe, it, expect } from "bun:test";
import {
  generateFractalUntil,
  evaluateVoidParityCantorSieve,
  isVoidParitySterile,
  computeCantorAddress,
} from "./generate-fractal-until.ts";
import type {
  GenerateUntilOptions,
  GenerateUntilResult,
} from "./generate-fractal-until.types.ts";
import { VectorDimensionMismatchError } from "../../../domain/errors/index.ts";

describe("TB-151: Target Sequence Convergence Generator Quad (Step 38n)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Find single key halts immediately upon discovery
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Find single key halts immediately upon discovery", () => {
    it("should find single key 'ידו' and halt immediately on first step", () => {
      const result: GenerateUntilResult = generateFractalUntil(["ידו"], {
        maxDepth: 1,
        candidateSeeds: ["אמת"],
        avatars: ["SAG"],
        stopOnFirstMatch: true,
      });

      expect(result.found).toBe(true);
      expect(result.iterations).toBe(1);
      expect(result.depth).toBe(1);
      expect(result.winningSeed).toBe("אמת");
      expect(result.avatar).toBe("SAG");
      expect(result.matchedRay).toBeDefined();
      expect(result.matchedRay?.id).toBe("horizontal-0");
      expect(result.matchedRay?.coordinates.length).toBe(9);
      expect(result.discoveredPhrase).toBeDefined();
      expect(result.discoveredPhrase?.assembledText).toContain("ידו");
      expect(result.matrixSnapshot).toBeDefined();
      expect(result.matrixSnapshot?.length).toBe(9);
    });

    it("should discover single target key from default candidate seeds", () => {
      const result = generateFractalUntil(["ידו"], {
        maxDepth: 1,
        stopOnFirstMatch: true,
      });

      expect(result.found).toBe(true);
      expect(result.iterations).toBeGreaterThan(0);
      expect(result.matchedRay).toBeDefined();
      expect(result.discoveredPhrase?.assembledText).toContain("ידו");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Find 2-key sequence matches across adjacent slots
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Find 2-key sequence matches across adjacent slots", () => {
    it("should find 2-key sequence ['ידו', 'הוי'] across adjacent slots", () => {
      const result: GenerateUntilResult = generateFractalUntil(["ידו", "הוי"], {
        maxDepth: 1,
        candidateSeeds: ["אמת"],
        avatars: ["SAG"],
        stopOnFirstMatch: true,
      });

      expect(result.found).toBe(true);
      expect(result.iterations).toBe(1);
      expect(result.matchedRay).toBeDefined();
      expect(result.matchedRay?.id).toBe("horizontal-0");

      const phrase = result.discoveredPhrase;
      expect(phrase).toBeDefined();
      expect(phrase?.slots.length).toBeGreaterThanOrEqual(2);

      const matchedWords = phrase?.slots.map((s) => s.matchedWord) ?? [];
      expect(matchedWords[0]).toBe("ידו");
      expect(matchedWords[1]).toBe("הוי");
    });

    it("should discover 2-key phrase ['כסת', 'זכה'] when dual seed is used", () => {
      const result = generateFractalUntil(["כסת", "זכה"], {
        maxDepth: 1,
        candidateSeeds: ["ברא"],
        seedWords: ["ברא", "שית"],
        stopOnFirstMatch: true,
      });

      expect(result.found).toBe(true);
      expect(result.matchedRay).toBeDefined();
      expect(result.discoveredPhrase?.assembledText).toContain("כסת");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: stopOnFirstMatch: true ensures iteration count does not exceed winning step
  // ---------------------------------------------------------------------------
  describe("Scenario 3: stopOnFirstMatch: true halts iteration count immediately", () => {
    it("should stop immediately when stopOnFirstMatch is true", () => {
      const result = generateFractalUntil(["ידו"], {
        maxDepth: 2,
        maxIterations: 100,
        candidateSeeds: ["אמת", "חסד", "שלום"],
        avatars: ["SAG", "AV", "MAH", "BAN"],
        stopOnFirstMatch: true,
      });

      expect(result.found).toBe(true);
      expect(result.iterations).toBe(1);
    });

    it("should continue scanning past first match when stopOnFirstMatch is false", () => {
      const result = generateFractalUntil(["ידו"], {
        maxDepth: 1,
        maxIterations: 6,
        candidateSeeds: ["אמת", "חסד"],
        avatars: ["SAG", "AV", "MAH", "BAN"],
        stopOnFirstMatch: false,
      });

      expect(result.found).toBe(true);
      expect(result.iterations).toBeGreaterThan(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Search fails gracefully when target is impossible, returning found: false
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Search fails gracefully when target is impossible", () => {
    it("should return found: false and undefined rays for impossible target keys", () => {
      const result = generateFractalUntil(["לא_קיים_לעולם"], {
        maxDepth: 1,
        maxIterations: 4,
        candidateSeeds: ["אמת"],
        avatars: ["SAG"],
        stopOnFirstMatch: true,
      });

      expect(result.found).toBe(false);
      expect(result.matchedRay).toBeUndefined();
      expect(result.discoveredPhrase).toBeUndefined();
      expect(result.matrixSnapshot).toBeUndefined();
      expect(result.intersectsPowerPoints).toBe(false);
      expect(result.powerPointCoordinates).toEqual([]);
      expect(result.iterations).toBeGreaterThan(0);
      expect(result.toString()).toContain("found=false");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: maxIterations limit protects against infinite loops
  // ---------------------------------------------------------------------------
  describe("Scenario 5: maxIterations limit protects against infinite loops", () => {
    it("should halt strictly at maxIterations when search space is large", () => {
      const maxIterations = 3;
      const result = generateFractalUntil(["בלתי_אפשרי"], {
        maxDepth: 3,
        maxIterations,
        candidateSeeds: ["אמת", "חסד", "שלום", "אור"],
        avatars: ["SAG", "AV", "MAH", "BAN"],
        stopOnFirstMatch: false,
      });

      expect(result.found).toBe(false);
      expect(result.iterations).toBe(maxIterations);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Empty target keys array throws DomainError
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Empty target keys array throws DomainError", () => {
    it("should throw VectorDimensionMismatchError when targetKeys is empty array", () => {
      expect(() => generateFractalUntil([])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when targetKeys contains only blank strings", () => {
      expect(() => generateFractalUntil(["", "   "])).toThrow(
        VectorDimensionMismatchError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fast O(1) void parity and Cantor ternary address sieve
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fast O(1) void parity and Cantor ternary address sieve", () => {
    it("should compute deterministic Cantor ternary address coordinates", () => {
      const addr1 = computeCantorAddress(1, 0, 0);
      const addr2 = computeCantorAddress(2, 1, 2);

      expect(typeof addr1).toBe("string");
      expect(addr1).toBe("1.0.0");
      expect(addr2).toBe("2.1.2");
    });

    it("should classify non-Hebrew or sterile seeds as sterile in O(1) time", () => {
      const evaluation = evaluateVoidParityCantorSieve("ABC", ["ברא"], 1, "SAG");
      expect(evaluation.isSterile).toBe(true);
      expect(evaluation.cantorAddress).toBeDefined();
      expect(isVoidParitySterile("ABC", ["ברא"], 1, "SAG")).toBe(true);
    });

    it("should accept valid Hebrew seeds with matching parity profile", () => {
      const evaluation = evaluateVoidParityCantorSieve("אמת", ["ידו"], 1, "SAG");
      expect(evaluation.isSterile).toBe(false);
      expect(evaluation.cantorAddress).toBe("1.SAG.0");
      expect(isVoidParitySterile("אמת", ["ידו"], 1, "SAG")).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Winning result provides .toSvg(), .toRecipe(), and DevEx formatters
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Winning result provides .toSvg(), .toRecipe(), and DevEx formatters", () => {
    it("should render standalone SVG markup with cell and ray highlights", () => {
      const result = generateFractalUntil(["ידו", "הוי"], {
        maxDepth: 1,
        candidateSeeds: ["אמת"],
        avatars: ["SAG"],
      });

      expect(result.found).toBe(true);
      const svg = result.toSvg({ cellSize: 30, highlightColor: "#00FFCC" });

      expect(typeof svg).toBe("string");
      expect(svg).toContain("<svg");
      expect(svg).toContain("</svg>");
      expect(svg).toContain("viewBox");
      expect(svg).toContain("#00FFCC");
      expect(svg).toContain("matched-ray");
    });

    it("should export DecipheringRecipe JSON structure compliant with Ticket 22", () => {
      const result = generateFractalUntil(["ידו"], {
        maxDepth: 1,
        candidateSeeds: ["אמת"],
        avatars: ["SAG"],
      });

      const recipe = result.toRecipe("Test Genesis Convergence");
      expect(recipe.id).toBeDefined();
      expect(recipe.name).toBe("Test Genesis Convergence");
      expect(recipe.version).toBe("1.0.0");
      expect(recipe.depth).toBe(1);
      expect(recipe.avatar).toBe("SAG");
      expect(recipe.winningSeed).toBe("אמת");
      expect(Array.isArray(recipe.steps)).toBe(true);
      expect((recipe.steps as readonly unknown[]).length).toBeGreaterThanOrEqual(5);
    });

    it("should format inspection representations via toString() and toJSON()", () => {
      const result = generateFractalUntil(["ידו"], {
        maxDepth: 1,
        candidateSeeds: ["אמת"],
        avatars: ["SAG"],
      });

      const str = result.toString();
      expect(str).toContain("GenerateUntilResult(found=true");
      expect(str).toContain("ray=horizontal-0");

      const json = result.toJSON();
      expect(json.found).toBe(true);
      expect(json.depth).toBe(1);
      expect(json.avatar).toBe("SAG");
      expect(json.winningSeed).toBe("אמת");
      expect(json.matchedRay).toBeDefined();
      expect(json.discoveredPhrase).toBeDefined();
    });

    it("should handle toSvg and toRecipe gracefully on not-found results", () => {
      const result = generateFractalUntil(["לא_קיים"], {
        maxIterations: 1,
        candidateSeeds: ["אמת"],
      });

      expect(result.found).toBe(false);
      const svg = result.toSvg();
      expect(svg).toContain("<svg");

      const recipe = result.toRecipe("Failed Run");
      expect(recipe.id).toContain("failed");
      expect(recipe.matrix).toBeUndefined();
    });
  });
});
