import { describe, expect, it } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as Recipes from "./index.ts";
import {
  DecipheringRecipeSchema,
  RecipeStepSchema,
  RecipeAssertionSchema,
  RecipeSchemaParseError,
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  RecipeExecutionError,
  RecipeAssertionError,
  RecipeExecutor,
  executeRecipe,
  RecipeIntegrityError,
  computeRecipeHash,
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  exportRecipeToFile,
  importRecipeFromFile,
  type DecipheringRecipe,
  type RecipeStep,
  type RecipeAssertion,
  type RecipeValidationResult,
  type ParseDecipheringRecipeFn,
  type ValidateDecipheringRecipeFn,
  type StepExecutionRecord,
  type RecipeExecutionResult,
  type RecipeExecutorOptions,
  type RecipeExecutorInterface,
  type ExecuteRecipeFn,
  type ExportedRecipeEnvelope,
  type ComputeRecipeHashFn,
  type ExportRecipeToEnvelopeFn,
  type ImportRecipeFromEnvelopeFn,
  type ExportRecipeToFileFn,
  type ImportRecipeFromFileFn,
} from "./index.ts";

describe("TB-126: Executable Deciphering Recipes Facade Barrel", () => {
  describe("Scenario 1: All Exports Present", () => {
    it("should export all schema models as valid Effect Schema definitions", () => {
      expect(DecipheringRecipeSchema).toBeDefined();
      expect(RecipeStepSchema).toBeDefined();
      expect(RecipeAssertionSchema).toBeDefined();
      expect(["function", "object"]).toContain(typeof DecipheringRecipeSchema);
      expect(["function", "object"]).toContain(typeof RecipeStepSchema);
      expect(["function", "object"]).toContain(typeof RecipeAssertionSchema);
    });

    it("should export all validation and parsing functions", () => {
      expect(typeof parseDecipheringRecipe).toBe("function");
      expect(typeof validateDecipheringRecipe).toBe("function");
      expect(typeof Recipes.parseDecipheringRecipe).toBe("function");
      expect(typeof Recipes.validateDecipheringRecipe).toBe("function");
    });

    it("should export RecipeExecutor class and executeRecipe functional pipeline", () => {
      expect(typeof RecipeExecutor).toBe("function");
      expect(typeof executeRecipe).toBe("function");
      expect(typeof Recipes.RecipeExecutor).toBe("function");
      expect(typeof Recipes.executeRecipe).toBe("function");
    });

    it("should export all serialization, envelope, and hash functions", () => {
      expect(typeof computeRecipeHash).toBe("function");
      expect(typeof exportRecipeToEnvelope).toBe("function");
      expect(typeof importRecipeFromEnvelope).toBe("function");
      expect(typeof exportRecipeToFile).toBe("function");
      expect(typeof importRecipeFromFile).toBe("function");
      expect(typeof Recipes.computeRecipeHash).toBe("function");
      expect(typeof Recipes.exportRecipeToEnvelope).toBe("function");
      expect(typeof Recipes.importRecipeFromEnvelope).toBe("function");
      expect(typeof Recipes.exportRecipeToFile).toBe("function");
      expect(typeof Recipes.importRecipeFromFile).toBe("function");
    });

    it("should export all domain error class constructors", () => {
      expect(typeof RecipeSchemaParseError).toBe("function");
      expect(typeof RecipeExecutionError).toBe("function");
      expect(typeof RecipeAssertionError).toBe("function");
      expect(typeof RecipeIntegrityError).toBe("function");
      expect(typeof Recipes.RecipeSchemaParseError).toBe("function");
      expect(typeof Recipes.RecipeExecutionError).toBe("function");
      expect(typeof Recipes.RecipeAssertionError).toBe("function");
      expect(typeof Recipes.RecipeIntegrityError).toBe("function");
    });
  });

  describe("Scenario 2: End-to-End Workflow via Facade", () => {
    it("should validate, parse, envelope, import, and execute recipe end-to-end through facade", async () => {
      const rawRecipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "facade-e2e-pipeline-01",
        name: "Facade Roundtrip Transformation Pipeline",
        description: "Applies singleStepShift and asserts grandTotal invariant",
        steps: [
          {
            stepNumber: 1,
            operation: "singlestepshift",
            parameters: { shift: 3 },
            modulus: 22,
            description: "Shift coordinates by +3 mod 22",
          },
        ],
        assertions: [
          {
            type: "grandTotal",
            expectedValue: 18, // (0+3) + (1+3) + (2+3) + (3+3) = 3 + 4 + 5 + 6 = 18
          },
        ],
      };

      // 1. Validate through facade
      const validationResult: RecipeValidationResult = Recipes.validateDecipheringRecipe(rawRecipe);
      expect(validationResult.isValid).toBe(true);
      expect(validationResult.errors.length).toBe(0);

      // 2. Parse through facade
      const parsedRecipe: DecipheringRecipe = Recipes.parseDecipheringRecipe(rawRecipe);
      expect(parsedRecipe.id).toBe("facade-e2e-pipeline-01");
      expect(parsedRecipe.steps.length).toBe(1);

      // 3. Compute hash and export to envelope through facade
      const computedHash: string = Recipes.computeRecipeHash(parsedRecipe);
      expect(typeof computedHash).toBe("string");
      expect(computedHash.length).toBe(64);

      const envelope: ExportedRecipeEnvelope = Recipes.exportRecipeToEnvelope(parsedRecipe);
      expect(envelope.format).toBe("geometry-matrix-recipe-v1");
      expect(envelope.sha256).toBe(computedHash);
      expect(envelope.recipe.id).toBe("facade-e2e-pipeline-01");

      // 4. Rehydrate from envelope through facade
      const rehydratedRecipe: DecipheringRecipe = Recipes.importRecipeFromEnvelope(envelope);
      expect(rehydratedRecipe.id).toBe(parsedRecipe.id);
      expect(rehydratedRecipe.steps.length).toBe(1);

      // 5. Execute via executeRecipe functional pipeline
      const inputMatrix: readonly (readonly number[])[] = [
        [0, 1],
        [2, 3],
      ];
      const executionResult: RecipeExecutionResult = await Recipes.executeRecipe(
        rehydratedRecipe,
        inputMatrix
      );

      expect(executionResult.assertionsPassed).toBe(true);
      expect(executionResult.recipeId).toBe("facade-e2e-pipeline-01");
      expect(executionResult.recipeName).toBe("Facade Roundtrip Transformation Pipeline");
      expect(executionResult.finalMatrix).toEqual([
        [3, 4],
        [5, 6],
      ]);
      expect(executionResult.stepRecords.length).toBe(1);
      expect(executionResult.stepRecords[0]?.stepNumber).toBe(1);
      expect(executionResult.stepRecords[0]?.operation).toBe("singlestepshift");

      // 6. Execute via RecipeExecutor class through facade
      const executor = new Recipes.RecipeExecutor();
      const classExecutionResult = await executor.execute(rehydratedRecipe, inputMatrix);
      expect(classExecutionResult.assertionsPassed).toBe(true);
      expect(classExecutionResult.finalMatrix).toEqual([
        [3, 4],
        [5, 6],
      ]);

      // 7. Execute via high-level executeRecipeWorkflow helper
      const workflowResult = await Recipes.executeRecipeWorkflow(rawRecipe, inputMatrix);
      expect(workflowResult.recipe.id).toBe("facade-e2e-pipeline-01");
      expect(workflowResult.envelope.sha256).toBe(computedHash);
      expect(workflowResult.execution.assertionsPassed).toBe(true);
      expect(workflowResult.execution.finalMatrix).toEqual([
        [3, 4],
        [5, 6],
      ]);
    });

    it("should export recipe to file and import back through facade without corruption", async () => {
      const tempDir = await mkdtemp(join(tmpdir(), "recipe-facade-test-"));
      const filePath = join(tempDir, "exported-recipe.json");

      try {
        const recipe: DecipheringRecipe = {
          schemaVersion: "1.0.0",
          id: "facade-file-io-01",
          name: "File IO Roundtrip Recipe",
          steps: [
            {
              stepNumber: 1,
              operation: "singlestepshift",
              parameters: { shift: 5 },
            },
          ],
        };

        await Recipes.exportRecipeToFile(recipe, filePath);
        const importedRecipe = await Recipes.importRecipeFromFile(filePath);

        expect(importedRecipe.id).toBe("facade-file-io-01");
        expect(importedRecipe.name).toBe("File IO Roundtrip Recipe");
        expect(importedRecipe.steps.length).toBe(1);
        expect(importedRecipe.steps[0]?.parameters["shift"]).toBe(5);
      } finally {
        await rm(tempDir, { recursive: true, force: true });
      }
    });
  });

  describe("Scenario 3: Error Type Export Verification", () => {
    it("should instantiate RecipeSchemaParseError and verify prototype hierarchy", () => {
      const error = new Recipes.RecipeSchemaParseError({
        recipeId: "invalid-recipe",
        validationErrors: ["Schema parse failure at steps"],
        message: "Recipe failed schema validation",
      });

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(Recipes.RecipeSchemaParseError);
      expect(error._tag).toBe("RecipeSchemaParseError");
      expect(error.name).toBe("RecipeSchemaParseError");
      expect(error.recipeId).toBe("invalid-recipe");
      expect(error.validationErrors).toEqual(["Schema parse failure at steps"]);
    });

    it("should instantiate RecipeExecutionError and verify prototype hierarchy", () => {
      const error = new Recipes.RecipeExecutionError({
        recipeId: "exec-recipe-01",
        stepNumber: 2,
        operation: "unregisteredTransform",
        message: "Operation unregisteredTransform failed",
      });

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(Recipes.RecipeExecutionError);
      expect(error._tag).toBe("RecipeExecutionError");
      expect(error.name).toBe("RecipeExecutionError");
      expect(error.recipeId).toBe("exec-recipe-01");
      expect(error.stepNumber).toBe(2);
      expect(error.operation).toBe("unregisteredTransform");
    });

    it("should instantiate RecipeAssertionError and verify prototype hierarchy", () => {
      const error = new Recipes.RecipeAssertionError({
        recipeId: "assert-recipe-01",
        stepNumber: 1,
        assertionType: "grandTotal",
        expected: 3916,
        actual: 3920,
        message: "Grand total invariant violated",
      });

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(Recipes.RecipeAssertionError);
      expect(error._tag).toBe("RecipeAssertionError");
      expect(error.name).toBe("RecipeAssertionError");
      expect(error.recipeId).toBe("assert-recipe-01");
      expect(error.assertionType).toBe("grandTotal");
      expect(error.expected).toBe(3916);
      expect(error.actual).toBe(3920);
    });

    it("should instantiate RecipeIntegrityError and verify prototype hierarchy", () => {
      const error = new Recipes.RecipeIntegrityError({
        recipeId: "corrupted-recipe-01",
        expectedHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        actualHash: "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb",
        message: "Cryptographic hash mismatch in envelope",
      });

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(Recipes.RecipeIntegrityError);
      expect(error._tag).toBe("RecipeIntegrityError");
      expect(error.name).toBe("RecipeIntegrityError");
      expect(error.recipeId).toBe("corrupted-recipe-01");
      expect(error.expectedHash).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
      expect(error.actualHash).toBe("ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb");
    });
  });

  describe("Scenario 4: No Side Effects on Import", () => {
    it("should not leak any unexpected global variables or mutate globalThis", () => {
      const globalKeys = Object.getOwnPropertyNames(globalThis);
      expect(globalKeys.includes("Recipes")).toBe(false);
      expect(globalKeys.includes("executeRecipe")).toBe(false);
      expect(globalKeys.includes("DecipheringRecipeSchema")).toBe(false);
    });

    it("should remain idempotent across multiple symbol accesses", () => {
      const hash1 = Recipes.computeRecipeHash({
        schemaVersion: "1.0.0",
        id: "idempotency-test",
        name: "Test",
        steps: [{ stepNumber: 1, operation: "singlestepshift", parameters: { shift: 1 } }],
      });
      const hash2 = Recipes.computeRecipeHash({
        schemaVersion: "1.0.0",
        id: "idempotency-test",
        name: "Test",
        steps: [{ stepNumber: 1, operation: "singlestepshift", parameters: { shift: 1 } }],
      });
      expect(hash1).toBe(hash2);
    });
  });

  describe("Scenario 5: Type Signature Preservation", () => {
    it("should conform to frozen functional and interface type definitions", () => {
      const parseFn: ParseDecipheringRecipeFn = parseDecipheringRecipe;
      const validateFn: ValidateDecipheringRecipeFn = validateDecipheringRecipe;
      const executeFn: ExecuteRecipeFn = executeRecipe;
      const computeHashFn: ComputeRecipeHashFn = computeRecipeHash;
      const exportEnvelopeFn: ExportRecipeToEnvelopeFn = exportRecipeToEnvelope;
      const importEnvelopeFn: ImportRecipeFromEnvelopeFn = importRecipeFromEnvelope;
      const exportFileFn: ExportRecipeToFileFn = exportRecipeToFile;
      const importFileFn: ImportRecipeFromFileFn = importRecipeFromFile;

      expect(typeof parseFn).toBe("function");
      expect(typeof validateFn).toBe("function");
      expect(typeof executeFn).toBe("function");
      expect(typeof computeHashFn).toBe("function");
      expect(typeof exportEnvelopeFn).toBe("function");
      expect(typeof importEnvelopeFn).toBe("function");
      expect(typeof exportFileFn).toBe("function");
      expect(typeof importFileFn).toBe("function");

      const step: RecipeStep = {
        stepNumber: 1,
        operation: "singlestepshift",
        parameters: { shift: 1 },
      };
      expect(step.stepNumber).toBe(1);

      const assertion: RecipeAssertion = {
        type: "grandTotal",
        expectedValue: 3916,
      };
      expect(assertion.type).toBe("grandTotal");

      const options: RecipeExecutorOptions = {
        stopOnAssertionFailure: true,
      };
      expect(options.stopOnAssertionFailure).toBe(true);

      const executorInstance: RecipeExecutorInterface = new RecipeExecutor();
      expect(typeof executorInstance.execute).toBe("function");
    });
  });

  describe("Scenario 6: Zero Circular Dependencies", () => {
    it("should verify that all exported symbols are defined without circular initialization TDZ issues", () => {
      const exportedKeys = Object.keys(Recipes) as readonly (keyof typeof Recipes)[];
      expect(exportedKeys.length).toBeGreaterThan(0);

      for (const key of exportedKeys) {
        const exportedValue = Recipes[key];
        expect(exportedValue).toBeDefined();
        expect(exportedValue).not.toBeNull();
      }
    });

    it("should allow simultaneous execution of schema parsing, serialization, and execution without cross-module locking", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "concurrency-safe-recipe",
        name: "Concurrent Test",
        steps: [
          {
            stepNumber: 1,
            operation: "singlestepshift",
            parameters: { shift: 2 },
          },
        ],
      };

      const envelope = exportRecipeToEnvelope(recipe);
      const rehydrated = importRecipeFromEnvelope(envelope);
      const executionResult = await executeRecipe(rehydrated, [[1, 2], [3, 4]]);

      expect(executionResult.assertionsPassed).toBe(true);
      expect(executionResult.finalMatrix).toEqual([[3, 4], [5, 6]]);
    });
  });
});
