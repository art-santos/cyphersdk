import { describe, it, expect } from "bun:test";
import { Effect } from "effect";
import { verifyMatrixAxiom } from "./index.ts";
import { MatrixDimensionError } from "../../errors/index.ts";

describe("verifyMatrixAxiom Component Quad", () => {
  it("Scenario 1: should reject non-array and empty array inputs with MatrixDimensionError", async () => {
    const invalidInputs = [null, undefined, {}, []];

    for (const input of invalidInputs) {
      const effect = verifyMatrixAxiom(input);
      const exit = await Effect.runPromiseExit(effect);
      expect(exit._tag).toBe("Failure");
    }
  });

  it("Scenario 2: should reject ragged matrices with mismatched column counts", async () => {
    const ragged = [
      [1, 2, 3],
      [4, 5],
    ];

    const effect = verifyMatrixAxiom(ragged);
    const exit = await Effect.runPromiseExit(effect);

    expect(exit._tag).toBe("Failure");
  });

  it("Scenario 3: should reject matrices containing NaN, Infinity, or non-numeric types", async () => {
    const badMatrices = [
      [[1, NaN], [3, 4]],
      [[1, Infinity], [3, 4]],
      [[1, -Infinity], [3, 4]],
      [[1, "string"], [3, 4]],
    ];

    for (const mat of badMatrices) {
      const effect = verifyMatrixAxiom(mat);
      const exit = await Effect.runPromiseExit(effect);
      expect(exit._tag).toBe("Failure");
    }
  });

  it("Scenario 4: should enforce squareness when square: true is specified", async () => {
    const rect = [
      [1, 2, 3],
      [4, 5, 6],
    ];

    const effectFail = verifyMatrixAxiom(rect, { square: true });
    const exitFail = await Effect.runPromiseExit(effectFail);
    expect(exitFail._tag).toBe("Failure");

    const squareMat = [
      [1, 2],
      [3, 4],
    ];
    const effectPass = verifyMatrixAxiom(squareMat, { square: true });
    const result = await Effect.runPromise(effectPass);
    expect(result.length).toBe(2);
    expect(result[0]!.length).toBe(2);
  });

  it("Scenario 5: should enforce minRows and minCols constraints", async () => {
    const smallMat = [
      [1, 2],
      [3, 4],
    ];

    const effect = verifyMatrixAxiom(smallMat, { minRows: 3, minCols: 3 });
    const exit = await Effect.runPromiseExit(effect);
    expect(exit._tag).toBe("Failure");
  });

  it("Scenario 6: should succeed and return deeply frozen Matrix2D for valid rectangular matrices", async () => {
    const valid = [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 10, 11, 12],
    ];

    const effect = verifyMatrixAxiom(valid);
    const result = await Effect.runPromise(effect);

    expect(result.length).toBe(3);
    expect(result[0]!.length).toBe(4);
    expect(result[0]![0]).toBe(1);
    expect(result[2]![3]).toBe(12);
  });

  it("Scenario 7: should guarantee immutability and defensive copying", async () => {
    const mutableRow1 = [1, 2];
    const mutableRow2 = [3, 4];
    const input = [mutableRow1, mutableRow2];

    const result = await Effect.runPromise(verifyMatrixAxiom(input));

    // Assert returned structure is frozen
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result[0]!)).toBe(true);

    // Assert mutating source array does NOT mutate result
    mutableRow1[0] = 999;
    expect(result[0]![0]).toBe(1);
  });
});
