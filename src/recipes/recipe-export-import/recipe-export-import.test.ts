import { describe, it, expect, afterEach } from "bun:test";
import { rm } from "node:fs/promises";
import {
  computeRecipeHash,
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  exportRecipeToFile,
  importRecipeFromFile,
  canonicalJsonStringify,
} from "./recipe-export-import.ts";
import {
  RecipeIntegrityError,
  type ExportedRecipeEnvelope,
} from "./recipe-export-import.types.ts";
import {
  RecipeSchemaParseError,
  type DecipheringRecipe,
} from "../deciphering-recipe-schema/index.ts";

describe("TB-125: Deciphering Recipe Export and Rehydration Quad", () => {
  const testFilesToCleanup: string[] = [];

  afterEach(async () => {
    while (testFilesToCleanup.length > 0) {
      const filePath = testFilesToCleanup.pop();
      if (filePath) {
        try {
          await rm(filePath, { force: true });
        } catch {
          // ignore cleanup failures
        }
      }
    }
  });

  const sampleRecipe: DecipheringRecipe = {
    schemaVersion: "1.0.0",
    id: "recipe-shem-hamephorash-01",
    name: "Shem HaMephorash Grid Expansion",
    author: "Matrix Research Lab",
    description: "Multi-tier boustrophedon transformation over 22-letter Hebrew alphabet ring",
    targetCipherType: "hermetic-grid",
    steps: [
      {
        stepNumber: 1,
        operation: "boustrophedonMatrixTraversal",
        parameters: { direction: "alternate-rows", modulus: 22 },
        targetAlphabet: "hebrew",
        modulus: 22,
        description: "Traverse matrix in boustrophedon serpent ribbon",
      },
      {
        stepNumber: 2,
        operation: "atbashReciprocalSubstitution",
        parameters: { alphabet: "hebrew-22", preserveSofit: false },
        targetAlphabet: "hebrew",
        modulus: 22,
        description: "Apply canonical Atbash involution",
      },
    ],
    assertions: [
      {
        type: "grandTotal",
        expectedValue: 3916,
        tolerance: 0,
      },
    ],
    createdAt: "2026-09-18T00:00:00.000Z",
  };

  // Scenario 1: Canonical Envelope Creation Scenario
  describe("Scenario 1: Canonical Envelope Creation Scenario", () => {
    it("should export a valid DecipheringRecipe into a signed ExportedRecipeEnvelope", () => {
      const envelope = exportRecipeToEnvelope(sampleRecipe);

      expect(envelope.format).toBe("geometry-matrix-recipe-v1");
      expect(typeof envelope.sha256).toBe("string");
      expect(envelope.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(typeof envelope.exportedAt).toBe("string");
      expect(Number.isNaN(Date.parse(envelope.exportedAt))).toBe(false);

      expect(envelope.recipe.id).toBe(sampleRecipe.id);
      expect(envelope.recipe.name).toBe(sampleRecipe.name);
      expect(envelope.recipe.steps.length).toBe(2);
      expect(envelope.recipe.assertions?.length).toBe(1);

      // Verify immutability
      expect(Object.isFrozen(envelope)).toBe(true);
      expect(Object.isFrozen(envelope.recipe)).toBe(true);
    });
  });

  // Scenario 2: Hash Stability Across Object Key Permutations Scenario
  describe("Scenario 2: Hash Stability Across Object Key Permutations Scenario", () => {
    it("should generate bitwise identical SHA-256 hashes regardless of object key insertion order", () => {
      const recipeOrderA: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-perm-01",
        name: "Permutation Invariance Test",
        steps: [
          {
            stepNumber: 1,
            operation: "shift",
            parameters: { b: 2, a: 1, z: 26 },
          },
        ],
      };

      // Construct with completely inverted key order
      const recipeOrderB: DecipheringRecipe = {
        steps: [
          {
            parameters: { z: 26, a: 1, b: 2 },
            operation: "shift",
            stepNumber: 1,
          },
        ],
        name: "Permutation Invariance Test",
        id: "recipe-perm-01",
        schemaVersion: "1.0.0",
      };

      const hashA = computeRecipeHash(recipeOrderA);
      const hashB = computeRecipeHash(recipeOrderB);

      expect(hashA).toBe(hashB);
      expect(hashA).toMatch(/^[a-f0-9]{64}$/);

      // Verify canonical stringifier produces identical representation
      const canonicalA = canonicalJsonStringify(recipeOrderA);
      const canonicalB = canonicalJsonStringify(recipeOrderB);
      expect(canonicalA).toBe(canonicalB);
    });

    it("should handle nested arrays, objects, and empty parameter maps consistently", () => {
      const complexRecipeA: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-nested-01",
        name: "Nested Test",
        steps: [
          {
            stepNumber: 1,
            operation: "testOp",
            parameters: {
              nested: { delta: 4, beta: 2, alpha: 1 },
              list: [1, 2, 3],
              tags: [{ tagId: "b" }, { tagId: "a" }],
            },
          },
        ],
      };

      const complexRecipeB: DecipheringRecipe = {
        name: "Nested Test",
        schemaVersion: "1.0.0",
        steps: [
          {
            parameters: {
              tags: [{ tagId: "b" }, { tagId: "a" }],
              nested: { alpha: 1, beta: 2, delta: 4 },
              list: [1, 2, 3],
            },
            operation: "testOp",
            stepNumber: 1,
          },
        ],
        id: "recipe-nested-01",
      };

      expect(computeRecipeHash(complexRecipeA)).toBe(computeRecipeHash(complexRecipeB));
    });
  });

  // Scenario 3: Envelope Rehydration Happy Path Scenario
  describe("Scenario 3: Envelope Rehydration Happy Path Scenario", () => {
    it("should successfully rehydrate and verify a valid recipe from an envelope", () => {
      const envelope: ExportedRecipeEnvelope = exportRecipeToEnvelope(sampleRecipe);
      const rehydrated = importRecipeFromEnvelope(envelope);

      expect(rehydrated.id).toBe(sampleRecipe.id);
      expect(rehydrated.name).toBe(sampleRecipe.name);
      expect(rehydrated.schemaVersion).toBe("1.0.0");
      expect(rehydrated.steps.length).toBe(sampleRecipe.steps.length);
      expect(rehydrated.steps[0]?.operation).toBe("boustrophedonMatrixTraversal");
      expect(rehydrated.steps[1]?.operation).toBe("atbashReciprocalSubstitution");
      expect(rehydrated.assertions?.[0]?.expectedValue).toBe(3916);

      // Guarantees deep freezing
      expect(Object.isFrozen(rehydrated)).toBe(true);
      expect(Object.isFrozen(rehydrated.steps)).toBe(true);
      expect(Object.isFrozen(rehydrated.steps[0])).toBe(true);
    });
  });

  // Scenario 4: Tamper Detection Rejection Scenario
  describe("Scenario 4: Tamper Detection Rejection Scenario", () => {
    it("should throw RecipeIntegrityError when recipe step parameters are modified", () => {
      const validEnvelope = exportRecipeToEnvelope(sampleRecipe);

      // Create tampered envelope with altered parameter
      const tamperedEnvelope = {
        ...validEnvelope,
        recipe: {
          ...validEnvelope.recipe,
          steps: [
            {
              ...validEnvelope.recipe.steps[0],
              parameters: { direction: "spiral-inward", modulus: 22 },
            },
            validEnvelope.recipe.steps[1],
          ],
        },
      };

      expect(() => {
        importRecipeFromEnvelope(tamperedEnvelope);
      }).toThrow();

      try {
        importRecipeFromEnvelope(tamperedEnvelope);
        expect.unreachable("Should have thrown RecipeIntegrityError");
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeIntegrityError);
        const integrityErr = err as RecipeIntegrityError;
        expect(integrityErr.recipeId).toBe(sampleRecipe.id);
        expect(integrityErr.expectedHash).toBe(validEnvelope.sha256);
        expect(integrityErr.actualHash).not.toBe(validEnvelope.sha256);
        expect(integrityErr.actualHash).toMatch(/^[a-f0-9]{64}$/);
        expect(integrityErr.message).toContain("Recipe integrity verification failed");
      }
    });

    it("should throw RecipeIntegrityError when recipe name is altered", () => {
      const validEnvelope = exportRecipeToEnvelope(sampleRecipe);

      const tamperedEnvelope = {
        ...validEnvelope,
        recipe: {
          ...validEnvelope.recipe,
          name: "Forged Recipe Name",
        },
      };

      expect(() => {
        importRecipeFromEnvelope(tamperedEnvelope);
      }).toThrow();

      try {
        importRecipeFromEnvelope(tamperedEnvelope);
        expect.unreachable("Should have thrown RecipeIntegrityError");
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeIntegrityError);
        const integrityErr = err as RecipeIntegrityError;
        expect(integrityErr.expectedHash).toBe(validEnvelope.sha256);
        expect(integrityErr.actualHash).not.toBe(validEnvelope.sha256);
      }
    });
  });

  // Scenario 5: File Export and Import Roundtrip Scenario
  describe("Scenario 5: File Export and Import Roundtrip Scenario", () => {
    it("should export recipe to disk and rehydrate with complete fidelity", async () => {
      const tempPath = `/tmp/opencode/test-recipe-roundtrip-${Date.now()}.recipe.json`;
      testFilesToCleanup.push(tempPath);

      const exportedEnvelope = await exportRecipeToFile(sampleRecipe, tempPath);
      expect(exportedEnvelope.format).toBe("geometry-matrix-recipe-v1");
      expect(exportedEnvelope.sha256).toMatch(/^[a-f0-9]{64}$/);

      const rehydrated = await importRecipeFromFile(tempPath);
      expect(rehydrated.id).toBe(sampleRecipe.id);
      expect(rehydrated.name).toBe(sampleRecipe.name);
      expect(rehydrated.steps.length).toBe(sampleRecipe.steps.length);
      expect(rehydrated.steps[0]?.parameters).toEqual(sampleRecipe.steps[0]?.parameters);
      expect(rehydrated.steps[1]?.parameters).toEqual(sampleRecipe.steps[1]?.parameters);
      expect(Object.isFrozen(rehydrated)).toBe(true);
    });

    it("should automatically create parent directories when exporting to disk", async () => {
      const nestedPath = `/tmp/opencode/nested-dir-${Date.now()}/deep/recipe.json`;
      testFilesToCleanup.push(nestedPath);

      await exportRecipeToFile(sampleRecipe, nestedPath);
      const rehydrated = await importRecipeFromFile(nestedPath);
      expect(rehydrated.id).toBe(sampleRecipe.id);
    });
  });

  // Scenario 6: Non-Existent File Handling Scenario
  describe("Scenario 6: Non-Existent File Handling Scenario", () => {
    it("should reject with file not found error when target file does not exist", async () => {
      const nonExistentPath = `/tmp/opencode/does-not-exist-${Date.now()}-${Math.random()}.recipe.json`;

      await expect(importRecipeFromFile(nonExistentPath)).rejects.toThrow();
    });
  });

  // Scenario 7: Corrupt File Content Rejection Scenario
  describe("Scenario 7: Corrupt File Content Rejection Scenario", () => {
    it("should reject with descriptive parse error when file contains malformed JSON", async () => {
      const { writeFile } = await import("node:fs/promises");
      const malformedPath = `/tmp/opencode/malformed-${Date.now()}.json`;
      testFilesToCleanup.push(malformedPath);

      await writeFile(malformedPath, "{ invalid json content ", "utf8");

      await expect(importRecipeFromFile(malformedPath)).rejects.toThrow();
      try {
        await importRecipeFromFile(malformedPath);
        expect.unreachable("Should have rejected");
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeSchemaParseError);
        const parseErr = err as RecipeSchemaParseError;
        expect(parseErr.message).toContain("Invalid JSON syntax");
      }
    });

    it("should reject when file contains valid JSON but invalid envelope format identifier", async () => {
      const { writeFile } = await import("node:fs/promises");
      const badEnvelopePath = `/tmp/opencode/bad-envelope-${Date.now()}.json`;
      testFilesToCleanup.push(badEnvelopePath);

      const badEnvelope = {
        format: "unknown-legacy-format",
        sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        exportedAt: new Date().toISOString(),
        recipe: sampleRecipe,
      };

      await writeFile(badEnvelopePath, JSON.stringify(badEnvelope), "utf8");

      await expect(importRecipeFromFile(badEnvelopePath)).rejects.toThrow();
      try {
        await importRecipeFromFile(badEnvelopePath);
        expect.unreachable("Should have rejected");
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeSchemaParseError);
        const parseErr = err as RecipeSchemaParseError;
        expect(parseErr.message).toContain("geometry-matrix-recipe-v1");
      }
    });

    it("should reject when envelope is missing sha256 checksum", () => {
      const badEnvelope = {
        format: "geometry-matrix-recipe-v1",
        exportedAt: new Date().toISOString(),
        recipe: sampleRecipe,
      };

      expect(() => {
        importRecipeFromEnvelope(badEnvelope);
      }).toThrow(RecipeSchemaParseError);
    });

    it("should reject when input envelope is null or non-object primitive", () => {
      expect(() => importRecipeFromEnvelope(null)).toThrow(RecipeSchemaParseError);
      expect(() => importRecipeFromEnvelope(undefined)).toThrow(RecipeSchemaParseError);
      expect(() => importRecipeFromEnvelope("string-envelope")).toThrow(RecipeSchemaParseError);
      expect(() => importRecipeFromEnvelope(42)).toThrow(RecipeSchemaParseError);
    });

    it("should throw RecipeIntegrityError when file contains tampered recipe on disk", async () => {
      const tempPath = `/tmp/opencode/tampered-disk-${Date.now()}.recipe.json`;
      testFilesToCleanup.push(tempPath);

      const envelope = exportRecipeToEnvelope(sampleRecipe);

      // Tamper with recipe step in the serialized file
      const tamperedEnvelope = {
        ...envelope,
        recipe: {
          ...envelope.recipe,
          steps: [
            {
              ...envelope.recipe.steps[0],
              operation: "unauthorizedInjectedOperation",
            },
          ],
        },
      };

      const { writeFile } = await import("node:fs/promises");
      await writeFile(tempPath, JSON.stringify(tamperedEnvelope, null, 2), "utf8");

      await expect(importRecipeFromFile(tempPath)).rejects.toThrow();
      try {
        await importRecipeFromFile(tempPath);
        expect.unreachable("Should have thrown RecipeIntegrityError");
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeIntegrityError);
        const integrityErr = err as RecipeIntegrityError;
        expect(integrityErr.expectedHash).toBe(envelope.sha256);
        expect(integrityErr.actualHash).not.toBe(envelope.sha256);
      }
    });
  });
});
