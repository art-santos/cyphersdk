import { describe, it, expect } from "bun:test";
import { executeRecipe, RecipeExecutor } from "./recipe-executor.ts";
import {
  RecipeAssertionError,
  RecipeExecutionError,
  type StepExecutionRecord,
} from "./recipe-executor.types.ts";
import type { DecipheringRecipe } from "../deciphering-recipe-schema/deciphering-recipe-schema.types.ts";

describe("TB-124: Dynamic Deciphering Recipe Pipeline Executor (RecipeExecutor)", () => {
  // Scenario 1: Single Step Execution Scenario
  describe("Scenario 1: Single Step Execution Scenario", () => {
    it("should execute a single Caesar shift step (+3) modulo 22 and record 1 step", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-caesar-shift-01",
        name: "Single Step Caesar Shift",
        steps: [
          {
            stepNumber: 1,
            operation: "caesarShift",
            parameters: { shift: 3 },
          },
        ],
      };

      const inputMatrix = [
        [0, 1, 2],
        [19, 20, 21],
      ];

      const result = await executeRecipe(recipe, inputMatrix);

      expect(result.recipeId).toBe("recipe-caesar-shift-01");
      expect(result.recipeName).toBe("Single Step Caesar Shift");
      expect(result.stepRecords.length).toBe(1);
      expect(result.finalMatrix).toEqual([
        [3, 4, 5],
        [0, 1, 2],
      ]);
      expect(result.assertionsPassed).toBe(true);

      const stepRecord = result.stepRecords[0] as StepExecutionRecord;
      expect(stepRecord.stepNumber).toBe(1);
      expect(stepRecord.operation).toBe("caesarShift");
      expect(stepRecord.inputMatrix).toEqual(inputMatrix);
      expect(stepRecord.outputMatrix).toEqual([
        [3, 4, 5],
        [0, 1, 2],
      ]);
    });
  });

  // Scenario 2: Multi-Step Pipeline Threading Scenario
  describe("Scenario 2: Multi-Step Pipeline Threading Scenario", () => {
    it("should thread intermediate matrices across shift -> transpose -> atbash involution", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-multi-step-02",
        name: "Shift Transpose Atbash Pipeline",
        steps: [
          {
            stepNumber: 1,
            operation: "shift",
            parameters: { shift: 3 },
          },
          {
            stepNumber: 2,
            operation: "transpose",
            parameters: {},
          },
          {
            stepNumber: 3,
            operation: "atbashSubstitution",
            parameters: { alphabet: "hebrew-22" },
          },
        ],
      };

      const inputMatrix = [
        [0, 1],
        [2, 3],
      ];

      const result = await executeRecipe(recipe, inputMatrix);

      expect(result.stepRecords.length).toBe(3);

      // Step 1: shift +3
      expect(result.stepRecords[0]?.inputMatrix).toEqual([
        [0, 1],
        [2, 3],
      ]);
      expect(result.stepRecords[0]?.outputMatrix).toEqual([
        [3, 4],
        [5, 6],
      ]);

      // Step 2: transpose
      expect(result.stepRecords[1]?.inputMatrix).toEqual([
        [3, 4],
        [5, 6],
      ]);
      expect(result.stepRecords[1]?.outputMatrix).toEqual([
        [3, 5],
        [4, 6],
      ]);

      // Step 3: atbash (21 - x mod 22)
      // 21 - 3 = 18, 21 - 5 = 16, 21 - 4 = 17, 21 - 6 = 15
      expect(result.stepRecords[2]?.inputMatrix).toEqual([
        [3, 5],
        [4, 6],
      ]);
      expect(result.stepRecords[2]?.outputMatrix).toEqual([
        [18, 16],
        [17, 15],
      ]);

      expect(result.finalMatrix).toEqual([
        [18, 16],
        [17, 15],
      ]);
    });
  });

  // Scenario 3: Grand Total Invariant Assertion Passing Scenario
  describe("Scenario 3: Grand Total Invariant Assertion Passing Scenario", () => {
    it("should pass when final matrix sums to expected 3916", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-grand-total-pass",
        name: "Grand Total Invariant Test",
        steps: [
          {
            stepNumber: 1,
            operation: "transpose",
            parameters: {},
          },
        ],
        assertions: [
          {
            type: "grandTotal",
            expectedValue: 3916,
          },
        ],
      };

      // Matrix summing to 3916: 1000 + 1000 + 1000 + 916 = 3916
      const inputMatrix = [
        [1000, 1000],
        [1000, 916],
      ];

      const result = await executeRecipe(recipe, inputMatrix);

      expect(result.assertionsPassed).toBe(true);
      expect(result.finalMatrix).toEqual([
        [1000, 1000],
        [1000, 916],
      ]);
    });
  });

  // Scenario 4: Grand Total Invariant Assertion Failing Scenario
  describe("Scenario 4: Grand Total Invariant Assertion Failing Scenario", () => {
    it("should throw RecipeAssertionError when final matrix sum does not match expected", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-grand-total-fail",
        name: "Grand Total Fail Test",
        steps: [
          {
            stepNumber: 1,
            operation: "transpose",
            parameters: {},
          },
        ],
        assertions: [
          {
            type: "grandTotal",
            expectedValue: 3916,
          },
        ],
      };

      const inputMatrix = [
        [10, 20],
        [30, 40],
      ]; // Sum = 100 !== 3916

      expect(executeRecipe(recipe, inputMatrix)).rejects.toThrow(RecipeAssertionError);

      try {
        await executeRecipe(recipe, inputMatrix);
        expect.unreachable();
      } catch (err) {
        expect(err).toBeInstanceOf(RecipeAssertionError);
        const assertionErr = err as RecipeAssertionError;
        expect(assertionErr.recipeId).toBe("recipe-grand-total-fail");
        expect(assertionErr.assertionType).toBe("grandTotal");
        expect(assertionErr.expected).toBe(3916);
        expect(assertionErr.actual).toBe(100);
      }
    });

    it("should not throw when stopOnAssertionFailure is false, marking assertionsPassed as false", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-non-throwing-fail",
        name: "Non-throwing Assertion Test",
        steps: [
          {
            stepNumber: 1,
            operation: "transpose",
            parameters: {},
          },
        ],
        assertions: [
          {
            type: "grandTotal",
            expectedValue: 3916,
          },
        ],
      };

      const inputMatrix = [
        [1, 2],
        [3, 4],
      ];

      const result = await executeRecipe(recipe, inputMatrix, {
        stopOnAssertionFailure: false,
      });

      expect(result.assertionsPassed).toBe(false);
      expect(result.finalMatrix).toEqual([
        [1, 3],
        [2, 4],
      ]);
    });
  });

  // Scenario 5: Unknown Operation Error Scenario
  describe("Scenario 5: Unknown Operation Error Scenario", () => {
    it("should throw RecipeExecutionError identifying unknown operation and step number", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-unknown-op",
        name: "Unknown Operation Test",
        steps: [
          {
            stepNumber: 1,
            operation: "unknownTransform",
            parameters: {},
          },
        ],
      };

      const inputMatrix = [
        [1, 2],
        [3, 4],
      ];

      expect(executeRecipe(recipe, inputMatrix)).rejects.toThrow(RecipeExecutionError);

      try {
        await executeRecipe(recipe, inputMatrix);
        expect.unreachable();
      } catch (err) {
        expect(err).toBeInstanceOf(RecipeExecutionError);
        const execErr = err as RecipeExecutionError;
        expect(execErr.recipeId).toBe("recipe-unknown-op");
        expect(execErr.stepNumber).toBe(1);
        expect(execErr.operation).toBe("unknownTransform");
        expect(execErr.message).toContain("unknownTransform");
      }
    });
  });

  // Scenario 6: Immutability & Defensive Freezing Scenario
  describe("Scenario 6: Immutability & Defensive Freezing Scenario", () => {
    it("should leave input matrix untouched and deeply freeze finalMatrix and stepRecords", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-immutability",
        name: "Immutability Test",
        steps: [
          {
            stepNumber: 1,
            operation: "shift",
            parameters: { shift: 5 },
          },
        ],
      };

      const inputMatrix = [
        [1, 2],
        [3, 4],
      ];

      const result = await executeRecipe(recipe, inputMatrix);

      // Input matrix unchanged
      expect(inputMatrix).toEqual([
        [1, 2],
        [3, 4],
      ]);

      // Result matrix is frozen
      expect(Object.isFrozen(result.finalMatrix)).toBe(true);
      expect(Object.isFrozen(result.finalMatrix[0])).toBe(true);
      expect(Object.isFrozen(result.finalMatrix[1])).toBe(true);

      // Step records are frozen
      expect(Object.isFrozen(result.stepRecords)).toBe(true);
      expect(Object.isFrozen(result.stepRecords[0]?.outputMatrix)).toBe(true);

      // Attempting to mutate final matrix should throw or fail in strict mode
      expect(() => {
        const target = result.finalMatrix[0] as unknown as number[];
        target[0] = 999;
      }).toThrow();
    });
  });

  // Scenario 7: Step Timing Metrics Scenario
  describe("Scenario 7: Step Timing Metrics Scenario", () => {
    it("should record non-negative wall-clock execution durations per step and total", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-timing",
        name: "Timing Metrics Test",
        steps: [
          {
            stepNumber: 1,
            operation: "caesarShift",
            parameters: { shift: 1 },
          },
          {
            stepNumber: 2,
            operation: "turningGrilleMaskRotation",
            parameters: { angle: 90 },
          },
        ],
      };

      const inputMatrix = [
        [0, 1],
        [2, 3],
      ];

      const result = await executeRecipe(recipe, inputMatrix);

      expect(typeof result.totalDurationMs).toBe("number");
      expect(result.totalDurationMs).toBeGreaterThanOrEqual(0);

      for (const step of result.stepRecords) {
        expect(typeof step.durationMs).toBe("number");
        expect(step.durationMs).toBeGreaterThanOrEqual(0);
      }
    });
  });

  // Scenario 8: DevEx Inspection Methods Scenario
  describe("Scenario 8: DevEx Inspection Methods Scenario", () => {
    it("should format toString() and toJSON() accurately", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-affine-turning",
        name: "Affine Involution and Turning Grille",
        steps: [
          {
            stepNumber: 1,
            operation: "atbashSubstitution",
            parameters: { alphabet: "hebrew-22" },
          },
          {
            stepNumber: 2,
            operation: "turningGrilleMaskRotation",
            parameters: { angle: 90 },
          },
        ],
      };

      const inputMatrix = [
        [0, 1],
        [2, 3],
      ];

      const executor = new RecipeExecutor();
      const result = await executor.execute(recipe, inputMatrix);

      // DevEx toString
      const str = result.toString();
      expect(str).toBe("RecipeExecutionResult(id: recipe-affine-turning, steps: 2, passed: true)");

      // DevEx toJSON
      const json = result.toJSON();
      expect(json["recipeId"]).toBe("recipe-affine-turning");
      expect(json["recipeName"]).toBe("Affine Involution and Turning Grille");
      expect(Array.isArray(json["stepRecords"])).toBe(true);
      expect(json["assertionsPassed"]).toBe(true);
      expect(typeof json["totalDurationMs"]).toBe("number");
    });

    it("supports custom operation registration on RecipeExecutor instance", async () => {
      const executor = new RecipeExecutor();
      executor.registerOperation("addConstant", (matrix, params) => {
        const c = Number(params["constant"] ?? 1);
        return matrix.map((row) => row.map((val) => val + c));
      });

      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-custom-op",
        name: "Custom Op Test",
        steps: [
          {
            stepNumber: 1,
            operation: "addConstant",
            parameters: { constant: 10 },
          },
        ],
      };

      const inputMatrix = [
        [1, 2],
        [3, 4],
      ];

      const result = await executor.execute(recipe, inputMatrix);
      expect(result.finalMatrix).toEqual([
        [11, 12],
        [13, 14],
      ]);
    });

    it("evaluates determinant and trace assertions correctly", async () => {
      const recipe: DecipheringRecipe = {
        schemaVersion: "1.0.0",
        id: "recipe-math-assertions",
        name: "Determinant and Trace Test",
        steps: [
          {
            stepNumber: 1,
            operation: "shift",
            parameters: { shift: 0 },
          },
        ],
        assertions: [
          {
            type: "determinant",
            expectedValue: -2, // 1*4 - 2*3 = 4 - 6 = -2
          },
          {
            type: "trace",
            expectedValue: 5, // 1 + 4 = 5
          },
        ],
      };

      const inputMatrix = [
        [1, 2],
        [3, 4],
      ];

      const result = await executeRecipe(recipe, inputMatrix);
      expect(result.assertionsPassed).toBe(true);
    });
  });
});
