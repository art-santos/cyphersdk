import { describe, expect, it } from "bun:test";
import { Effect, Exit } from "effect";
import type { GridInterface } from "../../core/grid/grid.types.ts";
import { ConstraintUnsatisfiableError, MatrixDimensionError } from "../../domain/errors/index.ts";
import { SealBuilder } from "./seal-builder.ts";

describe("SealBuilder - BDD Outside-In Behavioral Specifications", () => {
  describe("Scenario 1: Fluent Chaining & Configuration", () => {
    it("should return the builder instance (this) on every chaining call", () => {
      const builder = new SealBuilder(3);

      const chain1 = builder.seal("אמת");
      expect(chain1).toBe(builder);

      const chain2 = builder.at([[0, 0], [1, 1], [2, 2]]);
      expect(chain2).toBe(builder);

      const chain3 = builder.withSum(36);
      expect(chain3).toBe(builder);

      const chain4 = builder.withDuplicates(false);
      expect(chain4).toBe(builder);

      expect(builder.size).toBe(3);
      expect(builder.targetSum).toBe(36);
      expect(builder.allowDuplicates).toBe(false);
      expect(builder.coordinates).toEqual([[0, 0], [1, 1], [2, 2]]);
    });

    it("supports fluent method chaining in a single expression", () => {
      const builder = new SealBuilder(4)
        .seal([1, 2, 3, 4])
        .at([[0, 0], [1, 1], [2, 2], [3, 3]])
        .withSum(34)
        .withDuplicates(true);

      expect(builder.size).toBe(4);
      expect(builder.targetSum).toBe(34);
      expect(builder.allowDuplicates).toBe(true);
      expect(builder.sealValues).toEqual([1, 2, 3, 4]);
      expect(builder.values).toEqual([1, 2, 3, 4]);
    });
  });

  describe("Scenario 2: Hebrew String Grapheme Parsing", () => {
    it("should correctly map Hebrew word 'אמת' (EMET) to positive ordinal values [1, 13, 22]", () => {
      const builder = new SealBuilder(3).seal("אמת");

      expect(builder.sealValues).toEqual([1, 13, 22]);
      expect(builder.values).toEqual([1, 13, 22]);
    });

    it("should correctly map terminal sofit letters to standard ordinals", () => {
      // ך=11, ם=13, ן=14, ף=17, ץ=18
      const builder = new SealBuilder(5).seal("ךםןףץ");

      expect(builder.sealValues).toEqual([11, 13, 14, 17, 18]);
    });

    it("should automatically strip Hebrew niqqud diacritics", () => {
      // אֱמֶת with niqqud
      const builder = new SealBuilder(3).seal("אֱמֶת");

      expect(builder.sealValues).toEqual([1, 13, 22]);
    });

    it("should accept literal positive integer array in seal()", () => {
      const builder = new SealBuilder(3).seal([8, 1, 6]);

      expect(builder.sealValues).toEqual([8, 1, 6]);
      expect(builder.values).toEqual([8, 1, 6]);
    });
  });

  describe("Scenario 3: Seal Length & Coordinate Mismatch Validation", () => {
    it("should fail with MatrixDimensionError when seal length (3) does not match coordinate count (2)", () => {
      const builder = new SealBuilder(3)
        .seal("אמת") // 3 values: [1, 13, 22]
        .at([[0, 0], [1, 1]]) // 2 coordinates
        .withSum(36);

      const exit = Effect.runSyncExit(builder.solve());
      expect(Exit.isFailure(exit)).toBe(true);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(MatrixDimensionError);
      if (error instanceof MatrixDimensionError) {
        expect(error._tag).toBe("MatrixDimensionError");
        expect(error.message).toContain("Seal length (3) does not match coordinate count (2)");
        expect(error.actualRows).toBe(3);
        expect(error.expectedRows).toBe(2);
      }
    });

    it("should fail with MatrixDimensionError when coordinates are provided but seal is empty", () => {
      const builder = new SealBuilder(3)
        .at([[0, 0]])
        .withSum(15);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(MatrixDimensionError);
    });

    it("should fail with MatrixDimensionError when seal is provided but coordinates are empty", () => {
      const builder = new SealBuilder(3)
        .seal("אמת")
        .withSum(15);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(MatrixDimensionError);
    });
  });

  describe("Scenario 4: Coordinate Out-of-Bounds Validation", () => {
    it("should fail with MatrixDimensionError when a coordinate exceeds builder size (e.g. [3, 3] on size 3)", () => {
      const builder = new SealBuilder(3)
        .seal([5])
        .at([[3, 3]])
        .withSum(15);

      const exit = Effect.runSyncExit(builder.solve());
      expect(Exit.isFailure(exit)).toBe(true);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(MatrixDimensionError);
      if (error instanceof MatrixDimensionError) {
        expect(error._tag).toBe("MatrixDimensionError");
        expect(error.message).toContain("out of bounds");
        expect(error.expectedRows).toBe(3);
      }
    });

    it("should fail with MatrixDimensionError for negative coordinates", () => {
      const builder = new SealBuilder(3)
        .seal([5])
        .at([[-1, 1]])
        .withSum(15);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(MatrixDimensionError);
    });

    it("should fail with MatrixDimensionError when builder size is less than 3", () => {
      const builder = new SealBuilder(2).withSum(10);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(MatrixDimensionError);
      if (error instanceof MatrixDimensionError) {
        expect(error.message).toContain("integer >= 3");
      }
    });
  });

  describe("Scenario 5: Successful Sealed Solve", () => {
    it("should solve a sealed 3x3 square with Hebrew word 'בטד' [2, 9, 4] and return a valid GridInterface", async () => {
      // Letters: ב=2, ט=9, ד=4 (sum = 15) locked at bottom row [[2, 0], [2, 1], [2, 2]]
      const builder = new SealBuilder(3)
        .seal("בטד")
        .at([[2, 0], [2, 1], [2, 2]])
        .withSum(15)
        .withDuplicates(false);

      const program = builder.solve();
      const grid: GridInterface = await Effect.runPromise(program);

      expect(grid.rows).toBe(3);
      expect(grid.cols).toBe(3);
      expect(grid.isSquare).toBe(true);
      expect(grid.cellCount).toBe(9);

      // Verify bottom row fixed values
      expect(grid.at(2, 0)).toBe(2);
      expect(grid.at(2, 1)).toBe(9);
      expect(grid.at(2, 2)).toBe(4);

      // Verify row sums
      for (let r = 0; r < 3; r++) {
        const rowSum = (grid.at(r, 0) ?? 0) + (grid.at(r, 1) ?? 0) + (grid.at(r, 2) ?? 0);
        expect(rowSum).toBe(15);
      }

      // Verify column sums
      for (let c = 0; c < 3; c++) {
        const colSum = (grid.at(0, c) ?? 0) + (grid.at(1, c) ?? 0) + (grid.at(2, c) ?? 0);
        expect(colSum).toBe(15);
      }

      // Verify main diagonal
      const diag1 = (grid.at(0, 0) ?? 0) + (grid.at(1, 1) ?? 0) + (grid.at(2, 2) ?? 0);
      expect(diag1).toBe(15);

      // Verify anti-diagonal
      const diag2 = (grid.at(0, 2) ?? 0) + (grid.at(1, 1) ?? 0) + (grid.at(2, 0) ?? 0);
      expect(diag2).toBe(15);

      // Verify all cells are strictly distinct positive integers
      const flat = [
        grid.at(0, 0)!, grid.at(0, 1)!, grid.at(0, 2)!,
        grid.at(1, 0)!, grid.at(1, 1)!, grid.at(1, 2)!,
        grid.at(2, 0)!, grid.at(2, 1)!, grid.at(2, 2)!,
      ];
      expect(new Set(flat).size).toBe(9);
      expect(flat.every((v) => v >= 1)).toBe(true);

      // Verify GridInterface methods work
      expect(grid.toDebugTable()).toContain("│");
      expect(grid.toString()).toContain("Grid(3x3");
    });

    it("should solve a sealed 3x3 square with numeric values and default magic constant when sum is omitted", async () => {
      // Center cell locked to 5 and top-left corner locked to 8
      const builder = new SealBuilder(3)
        .seal([8, 5])
        .at([[0, 0], [1, 1]])
        .withDuplicates(false);

      const grid = await Effect.runPromise(builder.solve());

      expect(grid.at(0, 0)).toBe(8);
      expect(grid.at(1, 1)).toBe(5);
      expect(grid.at(2, 2)).toBe(2); // In 3x3 Lo Shu, opposite 8 across center 5 is 2

      // Check sum is standard constant 15
      const row0Sum = (grid.at(0, 0) ?? 0) + (grid.at(0, 1) ?? 0) + (grid.at(0, 2) ?? 0);
      expect(row0Sum).toBe(15);
    });

    it("should support iterating rows via Symbol.iterator on solved Grid", async () => {
      const builder = new SealBuilder(3)
        .seal([5])
        .at([[1, 1]])
        .withSum(15);

      const grid = await Effect.runPromise(builder.solve());
      const rows = Array.from(grid);

      expect(rows.length).toBe(3);
      for (const row of rows) {
        expect(row.length).toBe(3);
        const sum = row.reduce((a, b) => a + b, 0);
        expect(sum).toBe(15);
      }
    });
  });

  describe("Scenario 6: Unsatisfiable Constraint Handling", () => {
    it("should fail with ConstraintUnsatisfiableError when impossible diagonal constraints are specified", () => {
      // 'אמת' (1, 13, 22) along main diagonal cannot sum to 36 in a 3x3 magic square
      // because center cell 13 requires sum = 39, but diagonal sums to 36
      const builder = new SealBuilder(3)
        .seal("אמת")
        .at([[0, 0], [1, 1], [2, 2]])
        .withSum(36)
        .withDuplicates(false);

      const exit = Effect.runSyncExit(builder.solve());
      expect(Exit.isFailure(exit)).toBe(true);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
      if (error instanceof ConstraintUnsatisfiableError) {
        expect(error._tag).toBe("ConstraintUnsatisfiableError");
      }
    });

    it("should fail with ConstraintUnsatisfiableError when duplicate values are passed with allowDuplicates=false", () => {
      const builder = new SealBuilder(3)
        .seal([5, 5])
        .at([[0, 0], [0, 1]])
        .withSum(15)
        .withDuplicates(false);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
    });

    it("should fail with ConstraintUnsatisfiableError for non-Hebrew or invalid character input", () => {
      const builder = new SealBuilder(3)
        .seal("xyz") // non-Hebrew characters
        .at([[0, 0], [0, 1], [0, 2]])
        .withSum(15);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
      if (error instanceof ConstraintUnsatisfiableError) {
        expect(error.message).toContain("Unrecognized Hebrew character");
      }
    });
  });
});
