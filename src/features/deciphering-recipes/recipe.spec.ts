/**
 * @file recipe.spec.ts
 * @description Outside-In BDD Behavioral Specification for Deciphering Recipes Feature.
 *
 * Asserts schema validation, deterministic pipeline execution, Ring $\mathbb{Z}/22\mathbb{Z}$
 * preservation, and cryptographic envelope verification under Bun test.
 */

import { describe, expect, it } from "bun:test";
import {
  executeRecipe,
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  computeRecipeHash,
  mod22,
} from "./recipe.service.ts";
import type { DecipheringRecipe } from "./recipe.models.ts";

describe("Feature: Deciphering Recipes TyDD Specification", () => {
  const validRecipePayload = {
    schemaVersion: "1.0.0",
    id: "recipe-atbash-shift-01",
    name: "Atbash Inversion & Shift Pipeline",
    description: "Transforms a 2x2 matrix using single step shifts and reciprocal inversions",
    steps: [
      {
        stepNumber: 1,
        operation: "singlestepshift",
        parameters: { shift: 3 },
        description: "Apply +3 shift in Z/22Z",
      },
    ],
    assertions: [
      {
        type: "grandTotal",
        expectedValue: 18,
      },
    ],
  };

  describe("Scenario: Ring Z/22Z Residue Preservation", () => {
    it("should compute Euclidean non-negative residues for positive and negative values", () => {
      // Given arbitrary integers
      // When reduced modulo 22
      // Then residues are strictly bounded in [0, 21]
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
      expect(mod22(-45)).toBe(21);
    });
  });

  describe("Scenario: Recipe Schema Validation & Parsing", () => {
    it("should parse a valid recipe and return deeply frozen domain model", () => {
      // Given valid recipe payload
      // When parsed
      const recipe = parseDecipheringRecipe(validRecipePayload);

      // Then model conforms to specifications and is deeply frozen
      expect(recipe.schemaVersion).toBe("1.0.0");
      expect(recipe.id).toBe("recipe-atbash-shift-01");
      expect(recipe.steps.length).toBe(1);
      expect(recipe.steps[0]!.operation).toBe("singlestepshift");
      expect(Object.isFrozen(recipe)).toBe(true);
      expect(Object.isFrozen(recipe.steps)).toBe(true);
    });

    it("should fail validation and throw RecipeSchemaParseError on invalid payload", () => {
      // Given invalid payload with wrong schema version and missing steps
      const invalid = {
        schemaVersion: "2.0.0",
        id: "bad-recipe",
        name: "Missing steps",
      };

      // When/Then
      expect(() => parseDecipheringRecipe(invalid)).toThrow();
    });

    it("should provide non-throwing audit via validateDecipheringRecipe", () => {
      // Given both valid and invalid payloads
      const validRes = validateDecipheringRecipe(validRecipePayload);
      const invalidRes = validateDecipheringRecipe({ schemaVersion: "bad" });

      // Then results reflect validity without throwing
      expect(validRes.isValid).toBe(true);
      expect(validRes.errors.length).toBe(0);

      expect(invalidRes.isValid).toBe(false);
      expect(invalidRes.errors.length).toBeGreaterThan(0);
    });
  });

  describe("Scenario: Recipe Pipeline Execution", () => {
    it("should execute single step shift and verify invariant assertions", async () => {
      // Given a 2x2 initial matrix [[0, 1], [2, 3]]
      const initialMatrix = [
        [0, 1],
        [2, 3],
      ];
      const recipe = parseDecipheringRecipe(validRecipePayload);

      // When executed
      const result = await executeRecipe(recipe, initialMatrix);

      // Then final matrix is shifted by +3 mod 22: [[3, 4], [5, 6]]
      expect(result.assertionsPassed).toBe(true);
      expect(result.finalMatrix).toEqual([
        [3, 4],
        [5, 6],
      ]);
      // Grand total = 3 + 4 + 5 + 6 = 18
      expect(result.stepRecords.length).toBe(1);
      expect(result.stepRecords[0]!.outputMatrix).toEqual([
        [3, 4],
        [5, 6],
      ]);
    });

    it("should maintain immutability and record step history", async () => {
      const initialMatrix = [
        [10, 11],
        [12, 13],
      ];
      const recipe: DecipheringRecipe = parseDecipheringRecipe({
        schemaVersion: "1.0.0",
        id: "multi-step",
        name: "Two Step Shift",
        steps: [
          { stepNumber: 1, operation: "singlestepshift", parameters: { shift: 2 } },
          { stepNumber: 2, operation: "singlestepshift", parameters: { shift: 5 } },
        ],
      });

      const result = await executeRecipe(recipe, initialMatrix);

      expect(result.stepRecords.length).toBe(2);
      expect(result.finalMatrix).toEqual([
        [17, 18],
        [19, 20],
      ]);
      expect(Object.isFrozen(result)).toBe(true);
    });
  });

  describe("Scenario: Cryptographic Envelope Export & Import", () => {
    it("should export recipe to envelope with valid SHA-256 digest", () => {
      // Given a parsed recipe
      const recipe = parseDecipheringRecipe(validRecipePayload);

      // When exported to envelope
      const envelope = exportRecipeToEnvelope(recipe);

      // Then envelope contains version, timestamp, hash, and recipe
      expect(envelope.format).toBe("geometry-matrix-recipe-v1");
      expect(envelope.sha256).toMatch(/^[0-9a-f]{64}$/i);
      expect(envelope.recipe.id).toBe(recipe.id);
      expect(Object.isFrozen(envelope)).toBe(true);
    });

    it("should round-trip import and verify authentic envelope", () => {
      // Given an exported envelope
      const recipe = parseDecipheringRecipe(validRecipePayload);
      const envelope = exportRecipeToEnvelope(recipe);

      // When imported
      const imported = importRecipeFromEnvelope(envelope);

      // Then imported recipe matches original
      expect(imported.id).toBe(recipe.id);
      expect(computeRecipeHash(imported)).toBe(envelope.sha256);
    });

    it("should reject tampered envelope with RecipeIntegrityError", () => {
      // Given an envelope whose inner recipe payload has been tampered
      const recipe = parseDecipheringRecipe(validRecipePayload);
      const envelope = exportRecipeToEnvelope(recipe);

      const tamperedEnvelope = {
        ...envelope,
        recipe: {
          ...envelope.recipe,
          name: "Tampered Malicious Recipe Name",
        },
      };

      // When imported
      // Then integrity verification fails
      expect(() => importRecipeFromEnvelope(tamperedEnvelope)).toThrow();
    });
  });
});
