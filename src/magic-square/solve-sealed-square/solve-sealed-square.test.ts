import { describe, expect, it } from "bun:test";
import { Effect, Exit } from "effect";
import { MatrixDimensionError, ConstraintUnsatisfiableError } from "../../domain/errors/index.ts";
import { solveSealedSquare } from "./solve-sealed-square.ts";
import type { SealedSquareProblem } from "./solve-sealed-square.types.ts";

describe("solveSealedSquare - BDD Outside-In Behavioral Specifications", () => {
  describe("Scenario 1: Dimension Validation", () => {
    it("should fail with MatrixDimensionError when square size is less than 3", () => {
      const sizes = [2, 1, 0, -1, -5];
      for (const size of sizes) {
        const problem: SealedSquareProblem = {
          size,
          targetSum: 15,
          fixedCells: [],
        };
        const exit = Effect.runSyncExit(solveSealedSquare(problem));
        expect(Exit.isFailure(exit)).toBe(true);

        const error = Effect.runSync(
          Effect.match(solveSealedSquare(problem), {
            onFailure: (err) => err,
            onSuccess: () => null,
          })
        );
        expect(error).toBeInstanceOf(MatrixDimensionError);
        if (error instanceof MatrixDimensionError) {
          expect(error._tag).toBe("MatrixDimensionError");
          expect(error.message).toContain("Magic square dimension must be an integer >= 3");
          expect(error.expectedRows).toBe(3);
        }
      }
    });

    it("should fail with MatrixDimensionError when size is not an integer", () => {
      const problem: SealedSquareProblem = {
        size: 3.5,
        targetSum: 15,
        fixedCells: [],
      };
      const error = Effect.runSync(
        Effect.match(solveSealedSquare(problem), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );
      expect(error).toBeInstanceOf(MatrixDimensionError);
      if (error instanceof MatrixDimensionError) {
        expect(error._tag).toBe("MatrixDimensionError");
        expect(error.message).toContain("integer >= 3");
      }
    });

    it("should fail with MatrixDimensionError when fixed cell coordinate is out of bounds", () => {
      const invalidCoords: readonly [number, number][] = [
        [5, 5],
        [3, 0],
        [0, 3],
        [-1, 1],
        [1, -1],
      ];

      for (const coord of invalidCoords) {
        const problem: SealedSquareProblem = {
          size: 3,
          targetSum: 15,
          fixedCells: [{ coord, value: 5 }],
        };
        const error = Effect.runSync(
          Effect.match(solveSealedSquare(problem), {
            onFailure: (err) => err,
            onSuccess: () => null,
          })
        );
        expect(error).toBeInstanceOf(MatrixDimensionError);
        if (error instanceof MatrixDimensionError) {
          expect(error._tag).toBe("MatrixDimensionError");
          expect(error.message).toContain("out of bounds");
        }
      }
    });
  });

  describe("Scenario 2: Solving Standard 3x3 Configuration", () => {
    it("should solve valid 3x3 configuration with center fixed to 5 and corner fixed to 8", async () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [
          { coord: [1, 1], value: 5 },
          { coord: [0, 0], value: 8 },
        ],
        allowDuplicates: false,
      };

      const result = await Effect.runPromise(solveSealedSquare(problem));

      expect(result.length).toBe(3);
      expect(result[0]!.length).toBe(3);
      expect(result[1]![1]).toBe(5);
      expect(result[0]![0]).toBe(8);

      // Verify row sums
      for (let r = 0; r < 3; r++) {
        const rowSum = result[r]!.reduce((sum, val) => sum + val, 0);
        expect(rowSum).toBe(15);
      }

      // Verify column sums
      for (let c = 0; c < 3; c++) {
        const colSum = result[0]![c]! + result[1]![c]! + result[2]![c]!;
        expect(colSum).toBe(15);
      }

      // Verify diagonals
      const mainDiag = result[0]![0]! + result[1]![1]! + result[2]![2]!;
      const antiDiag = result[0]![2]! + result[1]![1]! + result[2]![0]!;
      expect(mainDiag).toBe(15);
      expect(antiDiag).toBe(15);

      // Verify all numbers 1..9 appear exactly once
      const flat = result.flat();
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    it("should solve valid 3x3 Lo Shu magic square with only center cell [1, 1] locked to 5", async () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [{ coord: [1, 1], value: 5 }],
        allowDuplicates: false,
      };

      const result = await Effect.runPromise(solveSealedSquare(problem));

      expect(result.length).toBe(3);
      expect(result[1]![1]).toBe(5);

      // Verify row sums
      for (let r = 0; r < 3; r++) {
        const sum = result[r]!.reduce((acc, v) => acc + v, 0);
        expect(sum).toBe(15);
      }

      // Verify col sums
      for (let c = 0; c < 3; c++) {
        const sum = result[0]![c]! + result[1]![c]! + result[2]![c]!;
        expect(sum).toBe(15);
      }

      // Verify diagonal sums
      expect(result[0]![0]! + result[1]![1]! + result[2]![2]!).toBe(15);
      expect(result[0]![2]! + result[1]![1]! + result[2]![0]!).toBe(15);

      // Verify all numbers 1..9 present
      const flat = result.flat();
      const sorted = [...flat].sort((a, b) => a - b);
      expect(sorted).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });
  });

  describe("Scenario 3: Strictly Positive Integer Invariant", () => {
    it("should guarantee that every cell in a solved square is an integer >= 1", async () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [{ coord: [1, 1], value: 5 }],
      };

      const result = await Effect.runPromise(solveSealedSquare(problem));
      for (const row of result) {
        for (const val of row) {
          expect(Number.isInteger(val)).toBe(true);
          expect(val).toBeGreaterThanOrEqual(1);
        }
      }
    });

    it("should immediately fail with ConstraintUnsatisfiableError when fixed cell has value <= 0", () => {
      const nonPositiveValues = [0, -1, -10];
      for (const value of nonPositiveValues) {
        const problem: SealedSquareProblem = {
          size: 3,
          targetSum: 15,
          fixedCells: [{ coord: [1, 1], value }],
        };

        const error = Effect.runSync(
          Effect.match(solveSealedSquare(problem), {
            onFailure: (err) => err,
            onSuccess: () => null,
          })
        );
        expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
        if (error instanceof ConstraintUnsatisfiableError) {
          expect(error._tag).toBe("ConstraintUnsatisfiableError");
          expect(error.message).toContain("non-positive");
        }
      }
    });
  });

  describe("Scenario 4: Unsatisfiable Constraints Handling", () => {
    it("should fail with ConstraintUnsatisfiableError on conflicting fixed cells in same row", () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [
          { coord: [0, 0], value: 9 },
          { coord: [0, 1], value: 9 },
        ],
        allowDuplicates: false,
      };

      const error = Effect.runSync(
        Effect.match(solveSealedSquare(problem), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );
      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
      if (error instanceof ConstraintUnsatisfiableError) {
        expect(error._tag).toBe("ConstraintUnsatisfiableError");
      }
    });

    it("should fail with ConstraintUnsatisfiableError when duplicate conflicting values are assigned to the exact same cell", () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [
          { coord: [0, 0], value: 1 },
          { coord: [0, 0], value: 2 },
        ],
      };

      const error = Effect.runSync(
        Effect.match(solveSealedSquare(problem), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );
      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
      if (error instanceof ConstraintUnsatisfiableError) {
        expect(error._tag).toBe("ConstraintUnsatisfiableError");
        expect(error.message).toContain("Conflicting fixed values");
      }
    });

    it("should fail with ConstraintUnsatisfiableError for an impossible target sum (e.g. targetSum 10 for size 3)", () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 10,
        fixedCells: [],
        allowDuplicates: false,
      };

      const error = Effect.runSync(
        Effect.match(solveSealedSquare(problem), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );
      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
      if (error instanceof ConstraintUnsatisfiableError) {
        expect(error._tag).toBe("ConstraintUnsatisfiableError");
      }
    });

    it("should fail with ConstraintUnsatisfiableError when fixed cell alone exceeds target sum", () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [{ coord: [0, 0], value: 20 }],
      };

      const error = Effect.runSync(
        Effect.match(solveSealedSquare(problem), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );
      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
      if (error instanceof ConstraintUnsatisfiableError) {
        expect(error._tag).toBe("ConstraintUnsatisfiableError");
      }
    });
  });

  describe("Scenario 5: Duplicate Policy", () => {
    it("should enforce strictly distinct positive values when allowDuplicates is false or omitted", async () => {
      const problemDefault: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [{ coord: [1, 1], value: 5 }],
      };
      const resultDefault = await Effect.runPromise(solveSealedSquare(problemDefault));
      const flatDefault = resultDefault.flat();
      const set = new Set(flatDefault);
      expect(set.size).toBe(9);

      const problemExplicit: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [{ coord: [1, 1], value: 5 }],
        allowDuplicates: false,
      };
      const resultExplicit = await Effect.runPromise(solveSealedSquare(problemExplicit));
      const flatExplicit = resultExplicit.flat();
      const setExplicit = new Set(flatExplicit);
      expect(setExplicit.size).toBe(9);
    });

    it("should permit duplicate values across cells when allowDuplicates is true", async () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 9,
        fixedCells: [{ coord: [1, 1], value: 3 }],
        allowDuplicates: true,
      };

      const result = await Effect.runPromise(solveSealedSquare(problem));

      expect(result.length).toBe(3);
      for (let r = 0; r < 3; r++) {
        expect(result[r]!.reduce((acc, v) => acc + v, 0)).toBe(9);
      }
      for (let c = 0; c < 3; c++) {
        expect(result[0]![c]! + result[1]![c]! + result[2]![c]!).toBe(9);
      }
      expect(result[0]![0]! + result[1]![1]! + result[2]![2]!).toBe(9);
      expect(result[0]![2]! + result[1]![1]! + result[2]![0]!).toBe(9);

      // Duplicate values exist in the solved grid
      const flat = result.flat();
      const uniqueCount = new Set(flat).size;
      expect(uniqueCount).toBeLessThan(9);
    });
  });

  describe("Scenario 6: Immutability of Result", () => {
    it("should return deeply frozen GridData where container and all rows are frozen", async () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [{ coord: [1, 1], value: 5 }],
      };

      const result = await Effect.runPromise(solveSealedSquare(problem));

      expect(Object.isFrozen(result)).toBe(true);
      for (const row of result) {
        expect(Object.isFrozen(row)).toBe(true);
      }

      // Assert mutation throws on frozen rows
      const targetRow = result[0]!;
      expect(() => {
        Object.defineProperty(targetRow, "0", { value: 999 });
      }).toThrow();
    });
  });
});
