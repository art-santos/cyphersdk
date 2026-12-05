import { describe, expect, it } from "bun:test";
import { Schema, Either } from "effect";
import {
  DecipheringRecipeSchema,
  RecipeAssertionSchema,
  RecipeSchemaParseError,
  RecipeStepSchema,
  mod22,
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  type DecipheringRecipe,
} from "./index.ts";

describe("TB-123 DecipheringRecipeSchema Quad (Step 48 Effect Schema & Validation)", () => {
  // Canonical sample recipe
  const validCompleteRaw = {
    schemaVersion: "1.0.0",
    id: "recipe-isaiah-atbash-shift",
    name: "Isaiah Scroll Atbash & Caesar Decryption",
    author: "Rabbi Moshe",
    description: "Applies Albam involution followed by 90-degree mask rotation",
    targetCipherType: "turning-grille",
    steps: [
      {
        stepNumber: 1,
        operation: "albamReciprocalSubstitution",
        parameters: { alphabet: "hebrew-22", rotationGroup: "cyclic" },
        targetAlphabet: "hebrew",
        modulus: 22,
        description: "Involutory Albam substitution across Ring Z/22Z",
      },
      {
        stepNumber: 2,
        operation: "turningGrilleMaskRotation",
        parameters: { angle: 90, quadrant: 1 },
        description: "Quarter-turn clockwise mask rotation",
      },
    ],
    assertions: [
      {
        type: "grandTotal",
        expectedValue: 3916,
        tolerance: 1e-6,
      },
    ],
    createdAt: "2026-09-18T20:00:00.000Z",
  };

  // Scenario 1: Valid Complete Recipe Parsing Scenario
  describe("Scenario 1: Valid Complete Recipe Parsing", () => {
    it("parses valid JSON recipe into fully typed, frozen DecipheringRecipe domain model", () => {
      const recipe: DecipheringRecipe = parseDecipheringRecipe(validCompleteRaw);

      expect(recipe.schemaVersion).toBe("1.0.0");
      expect(recipe.id).toBe("recipe-isaiah-atbash-shift");
      expect(recipe.name).toBe("Isaiah Scroll Atbash & Caesar Decryption");
      expect(recipe.author).toBe("Rabbi Moshe");
      expect(recipe.description).toBe("Applies Albam involution followed by 90-degree mask rotation");
      expect(recipe.targetCipherType).toBe("turning-grille");
      expect(recipe.createdAt).toBe("2026-09-18T20:00:00.000Z");

      expect(recipe.steps.length).toBe(2);
      const step1 = recipe.steps[0];
      expect(step1).toBeDefined();
      if (step1) {
        expect(step1.stepNumber).toBe(1);
        expect(step1.operation).toBe("albamReciprocalSubstitution");
        expect(step1.parameters["alphabet"]).toBe("hebrew-22");
        expect(step1.targetAlphabet).toBe("hebrew");
        expect(step1.modulus).toBe(22);
        expect(step1.description).toBe("Involutory Albam substitution across Ring Z/22Z");
      }

      const step2 = recipe.steps[1];
      expect(step2).toBeDefined();
      if (step2) {
        expect(step2.stepNumber).toBe(2);
        expect(step2.operation).toBe("turningGrilleMaskRotation");
        expect(step2.parameters["angle"]).toBe(90);
      }

      expect(recipe.assertions).toBeDefined();
      expect(recipe.assertions?.length).toBe(1);
      const assertion = recipe.assertions?.[0];
      expect(assertion).toBeDefined();
      if (assertion) {
        expect(assertion.type).toBe("grandTotal");
        expect(assertion.expectedValue).toBe(3916);
        expect(assertion.tolerance).toBe(1e-6);
      }
    });
  });

  // Scenario 2: Minimal Recipe Validation Scenario
  describe("Scenario 2: Minimal Recipe Validation", () => {
    it("validates and parses minimal recipe containing only required fields", () => {
      const minimalRaw = {
        schemaVersion: "1.0.0",
        id: "recipe-minimal-01",
        name: "Minimal Caesar Shift",
        steps: [
          {
            stepNumber: 1,
            operation: "singleStepShift",
            parameters: { shift: 3 },
          },
        ],
      };

      const validation = validateDecipheringRecipe(minimalRaw);
      expect(validation.isValid).toBe(true);
      expect(validation.errors.length).toBe(0);

      const recipe = parseDecipheringRecipe(minimalRaw);
      expect(recipe.schemaVersion).toBe("1.0.0");
      expect(recipe.id).toBe("recipe-minimal-01");
      expect(recipe.name).toBe("Minimal Caesar Shift");
      expect(recipe.steps.length).toBe(1);
      expect(recipe.author).toBeUndefined();
      expect(recipe.description).toBeUndefined();
      expect(recipe.targetCipherType).toBeUndefined();
      expect(recipe.assertions).toBeUndefined();
      expect(recipe.createdAt).toBeUndefined();
    });
  });

  // Scenario 3: Rejection of Empty Steps Scenario
  describe("Scenario 3: Rejection of Empty Steps", () => {
    it("rejects recipe with empty steps array via validation and throwing parser", () => {
      const emptyStepsRaw = {
        schemaVersion: "1.0.0",
        id: "recipe-empty-steps",
        name: "Empty Steps Pipeline",
        steps: [],
      };

      const validation = validateDecipheringRecipe(emptyStepsRaw);
      expect(validation.isValid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
      expect(validation.errors.some((err) => err.includes("steps"))).toBe(true);

      expect(() => {
        parseDecipheringRecipe(emptyStepsRaw);
      }).toThrow();

      try {
        parseDecipheringRecipe(emptyStepsRaw);
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeSchemaParseError);
        const parseErr = err as RecipeSchemaParseError;
        expect(parseErr.recipeId).toBe("recipe-empty-steps");
        expect(parseErr.validationErrors.length).toBeGreaterThan(0);
        expect(parseErr.message).toContain("DecipheringRecipe validation failed");
      }
    });
  });

  // Scenario 4: Invalid Schema Version Scenario
  describe("Scenario 4: Invalid Schema Version", () => {
    it("rejects recipe with unsupported schemaVersion", () => {
      const invalidVersionRaw = {
        schemaVersion: "2.0.0",
        id: "recipe-future-v2",
        name: "Unsupported Version Recipe",
        steps: [
          {
            stepNumber: 1,
            operation: "singleStepShift",
            parameters: {},
          },
        ],
      };

      const validation = validateDecipheringRecipe(invalidVersionRaw);
      expect(validation.isValid).toBe(false);
      expect(validation.errors.some((err) => err.includes("schemaVersion"))).toBe(true);

      expect(() => {
        parseDecipheringRecipe(invalidVersionRaw);
      }).toThrow();

      try {
        parseDecipheringRecipe(invalidVersionRaw);
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeSchemaParseError);
        const parseErr = err as RecipeSchemaParseError;
        expect(parseErr.recipeId).toBe("recipe-future-v2");
        expect(parseErr.validationErrors.some((e) => e.includes("schemaVersion"))).toBe(true);
      }
    });
  });

  // Scenario 5: Missing Operation Field Scenario
  describe("Scenario 5: Missing Operation Field", () => {
    it("rejects recipe step lacking mandatory operation property", () => {
      const missingOpRaw = {
        schemaVersion: "1.0.0",
        id: "recipe-missing-op",
        name: "Malformed Step Recipe",
        steps: [
          {
            stepNumber: 1,
            parameters: { shift: 5 },
          },
        ],
      };

      const validation = validateDecipheringRecipe(missingOpRaw);
      expect(validation.isValid).toBe(false);
      expect(validation.errors.some((err) => err.includes("operation"))).toBe(true);

      expect(() => {
        parseDecipheringRecipe(missingOpRaw);
      }).toThrow();

      try {
        parseDecipheringRecipe(missingOpRaw);
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeSchemaParseError);
        const parseErr = err as RecipeSchemaParseError;
        expect(parseErr.recipeId).toBe("recipe-missing-op");
        expect(parseErr.validationErrors.some((e) => e.includes("operation"))).toBe(true);
      }
    });
  });

  // Scenario 6: Assertion Schema Validation Scenario
  describe("Scenario 6: Assertion Schema Validation", () => {
    it("accepts all canonical assertion types: grandTotal, determinant, frobeniusVelocityMax, exactSubstring, trace", () => {
      const assertions = [
        { type: "grandTotal", expectedValue: 3916 },
        { type: "determinant", expectedValue: 1, tolerance: 1e-6 },
        { type: "frobeniusVelocityMax", expectedValue: 0.85, tolerance: 1e-4 },
        { type: "exactSubstring", expectedValue: "METATONAGIONAMHN" },
        { type: "trace", expectedValue: 120 },
      ];

      for (const assertion of assertions) {
        const decoded = Schema.decodeUnknownEither(RecipeAssertionSchema)(assertion);
        expect(Either.isRight(decoded)).toBe(true);
      }
    });

    it("rejects invalid assertion type and non-number non-string expectedValue", () => {
      const invalidTypeAssertion = {
        type: "nonExistentInvariant",
        expectedValue: 42,
      };
      const decodedInvalidType = Schema.decodeUnknownEither(RecipeAssertionSchema)(invalidTypeAssertion);
      expect(Either.isLeft(decodedInvalidType)).toBe(true);

      const invalidValueAssertion = {
        type: "grandTotal",
        expectedValue: { invalid: true },
      };
      const decodedInvalidValue = Schema.decodeUnknownEither(RecipeAssertionSchema)(invalidValueAssertion);
      expect(Either.isLeft(decodedInvalidValue)).toBe(true);
    });
  });

  // Scenario 7: Deep Immutability Scenario
  describe("Scenario 7: Deep Immutability", () => {
    it("guarantees deep Object.isFrozen immutability across parsed recipe tree", () => {
      const recipe = parseDecipheringRecipe(validCompleteRaw);

      expect(Object.isFrozen(recipe)).toBe(true);
      expect(Object.isFrozen(recipe.steps)).toBe(true);

      const firstStep = recipe.steps[0];
      expect(firstStep).toBeDefined();
      if (firstStep) {
        expect(Object.isFrozen(firstStep)).toBe(true);
        expect(Object.isFrozen(firstStep.parameters)).toBe(true);
      }

      const assertions = recipe.assertions;
      expect(assertions).toBeDefined();
      if (assertions) {
        expect(Object.isFrozen(assertions)).toBe(true);
        const firstAssertion = assertions[0];
        expect(firstAssertion).toBeDefined();
        if (firstAssertion) {
          expect(Object.isFrozen(firstAssertion)).toBe(true);
        }
      }

      // Assert modifying top-level property throws TypeError
      expect(() => {
        (recipe as { name: string }).name = "Attempted Mutation";
      }).toThrow();

      // Assert mutating steps array throws TypeError
      expect(() => {
        (recipe.steps as unknown as unknown[]).push({
          stepNumber: 3,
          operation: "illegalPush",
          parameters: {},
        });
      }).toThrow();
    });
  });

  // Additional Mathematical Ring & DevEx Tests
  describe("Mathematical Ring & Edge Case Handling", () => {
    it("verifies mod22 ring arithmetic preservation across boundaries", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(25)).toBe(3);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-25)).toBe(19);
    });

    it("handles non-object inputs gracefully in validateDecipheringRecipe", () => {
      expect(validateDecipheringRecipe(null).isValid).toBe(false);
      expect(validateDecipheringRecipe(undefined).isValid).toBe(false);
      expect(validateDecipheringRecipe(42).isValid).toBe(false);
      expect(validateDecipheringRecipe("string").isValid).toBe(false);
      expect(validateDecipheringRecipe([]).isValid).toBe(false);
    });

    it("verifies StepSchema validation with targetAlphabet literals", () => {
      const stepHebrew = {
        stepNumber: 1,
        operation: "atbash",
        parameters: {},
        targetAlphabet: "hebrew",
        modulus: 22,
      };
      expect(Either.isRight(Schema.decodeUnknownEither(RecipeStepSchema)(stepHebrew))).toBe(true);

      const stepGreek = {
        stepNumber: 2,
        operation: "caesar",
        parameters: {},
        targetAlphabet: "greek",
        modulus: 24,
      };
      expect(Either.isRight(Schema.decodeUnknownEither(RecipeStepSchema)(stepGreek))).toBe(true);

      const stepInvalidAlphabet = {
        stepNumber: 3,
        operation: "transposition",
        parameters: {},
        targetAlphabet: "cuneiform",
      };
      expect(Either.isLeft(Schema.decodeUnknownEither(RecipeStepSchema)(stepInvalidAlphabet))).toBe(true);
    });

    it("extracts undefined recipeId when id property is missing or non-string", () => {
      try {
        parseDecipheringRecipe({
          schemaVersion: "1.0.0",
          name: "Nameless Recipe",
          steps: [],
        });
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecipeSchemaParseError);
        const parseErr = err as RecipeSchemaParseError;
        expect(parseErr.recipeId).toBeUndefined();
      }
    });
  });
});
