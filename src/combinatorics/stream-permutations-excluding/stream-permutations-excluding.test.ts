import { describe, expect, it } from "bun:test";
import { Cause, Chunk, Effect, Exit, Option, Stream } from "effect";
import { streamPermutationsExcluding } from "./stream-permutations-excluding.ts";
import { MatrixDimensionError } from "../../domain/errors/index.ts";
import type { ConstrainedStreamConfig } from "./stream-permutations-excluding.types.ts";

describe("streamPermutationsExcluding (TB-100)", () => {
  describe("Scenario 1: Dimension Validation", () => {
    it("should die with MatrixDimensionError when fixed.size + pool.length !== totalLength (underflow)", async () => {
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 5,
        fixed: new Map([[0, "A"]]),
        pool: ["B", "C"], // 1 + 2 = 3 !== 5
      };

      const stream = streamPermutationsExcluding(config);
      const exit = await Effect.runPromiseExit(Stream.runCollect(stream));

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const defect = Cause.dieOption(exit.cause);
        expect(Option.isSome(defect)).toBe(true);
        if (Option.isSome(defect)) {
          expect(defect.value).toBeInstanceOf(MatrixDimensionError);
        }
      }
    });

    it("should die with MatrixDimensionError when fixed.size + pool.length !== totalLength (overflow)", async () => {
      const config: ConstrainedStreamConfig<number> = {
        totalLength: 3,
        fixed: new Map([[0, 10], [1, 20]]),
        pool: [30, 40], // 2 + 2 = 4 !== 3
      };

      const stream = streamPermutationsExcluding(config);
      const exit = await Effect.runPromiseExit(Stream.runCollect(stream));

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const defect = Cause.dieOption(exit.cause);
        expect(Option.isSome(defect)).toBe(true);
        if (Option.isSome(defect)) {
          expect(defect.value).toBeInstanceOf(MatrixDimensionError);
        }
      }
    });

    it("should die with MatrixDimensionError when fixed index is negative or out of bounds", async () => {
      const configOutOfBounds: ConstrainedStreamConfig<string> = {
        totalLength: 3,
        fixed: new Map([[5, "X"]]), // index 5 >= 3
        pool: ["Y", "Z"],
      };

      const exitOut = await Effect.runPromiseExit(
        Stream.runCollect(streamPermutationsExcluding(configOutOfBounds))
      );
      expect(Exit.isFailure(exitOut)).toBe(true);
      if (Exit.isFailure(exitOut)) {
        const defect = Cause.dieOption(exitOut.cause);
        expect(Option.isSome(defect)).toBe(true);
        if (Option.isSome(defect)) {
          expect(defect.value).toBeInstanceOf(MatrixDimensionError);
        }
      }

      const configNegative: ConstrainedStreamConfig<string> = {
        totalLength: 3,
        fixed: new Map([[-1, "X"]]), // index -1 < 0
        pool: ["Y", "Z"],
      };

      const exitNeg = await Effect.runPromiseExit(
        Stream.runCollect(streamPermutationsExcluding(configNegative))
      );
      expect(Exit.isFailure(exitNeg)).toBe(true);
    });

    it("should die with MatrixDimensionError when totalLength is negative", async () => {
      const config: ConstrainedStreamConfig<number> = {
        totalLength: -1,
        fixed: new Map(),
        pool: [],
      };

      const exit = await Effect.runPromiseExit(
        Stream.runCollect(streamPermutationsExcluding(config))
      );
      expect(Exit.isFailure(exit)).toBe(true);
    });
  });

  describe("Scenario 2: Fixed Coordinate Invariance Assertion", () => {
    it("should strictly conserve fixed elements at their designated coordinates across all permutations", async () => {
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 4,
        fixed: new Map([
          [0, "A"],
          [2, "C"],
        ]),
        pool: ["B", "D"], // free indices: 1, 3
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(2); // 2! = 2

      for (const candidate of results) {
        expect(candidate[0]).toBe("A");
        expect(candidate[2]).toBe("C");
        expect(candidate).toHaveLength(4);
      }

      const candidateStrings = results.map((r) => r.join(""));
      expect(candidateStrings).toContain("ABCD");
      expect(candidateStrings).toContain("ADCB");
    });

    it("should strictly conserve Hebrew seal letters at terminal indices (Canonical DevEx)", async () => {
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 5,
        fixed: new Map([
          [0, "א"], // Aleph locked at index 0
          [4, "ת"], // Tav locked at index 4
        ]),
        pool: ["ב", "ג", "ד"], // Bet, Gimel, Dalet across free indices 1, 2, 3
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(6); // 3! = 6

      for (const candidate of results) {
        expect(candidate[0]).toBe("א");
        expect(candidate[4]).toBe("ת");
        expect(candidate).toHaveLength(5);
      }

      const uniqueResults = new Set(results.map((r) => r.join("")));
      expect(uniqueResults.size).toBe(6);
      expect(uniqueResults.has("אבגדת")).toBe(true);
      expect(uniqueResults.has("אדגבת")).toBe(true);
    });
  });

  describe("Scenario 3: Combinatorial Completeness over Free Pool", () => {
    it("should emit exactly |pool|! permutations when free items vary", async () => {
      const config: ConstrainedStreamConfig<number> = {
        totalLength: 4,
        fixed: new Map([[1, 99]]),
        pool: [1, 2, 3], // 3! = 6
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(6);

      const serializedSet = new Set(results.map((r) => r.join(",")));
      expect(serializedSet.size).toBe(6);

      // Verify every permutation retains 99 at index 1 and contains 1, 2, 3
      for (const perm of results) {
        expect(perm[1]).toBe(99);
        const freeElements = [perm[0], perm[2], perm[3]].sort((a, b) => (a ?? 0) - (b ?? 0));
        expect(freeElements).toEqual([1, 2, 3]);
      }
    });

    it("should handle the edge case where fixed map is empty (all pool items are free)", async () => {
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 3,
        fixed: new Map(),
        pool: ["x", "y", "z"],
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(6);
      const uniqueStrings = new Set(results.map((r) => r.join("")));
      expect(uniqueStrings.size).toBe(6);
    });

    it("should handle the edge case where pool is empty (all elements are fixed)", async () => {
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 3,
        fixed: new Map([
          [0, "a"],
          [1, "b"],
          [2, "c"],
        ]),
        pool: [],
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(1);
      expect(results[0]).toEqual(["a", "b", "c"]);
    });

    it("should handle empty sequence base case (totalLength: 0, fixed: empty, pool: empty)", async () => {
      const config: ConstrainedStreamConfig<number> = {
        totalLength: 0,
        fixed: new Map(),
        pool: [],
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(1);
      expect(results[0]).toEqual([]);
      expect(Object.isFrozen(results[0])).toBe(true);
    });
  });

  describe("Scenario 4: Lazy Streaming, Early Termination & Backpressure", () => {
    it("should terminate instantaneously when taking 4 items from 10 free pool elements (10! = 3,628,800)", async () => {
      const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const config: ConstrainedStreamConfig<number> = {
        totalLength: 11,
        fixed: new Map([[0, 999]]),
        pool,
      };

      const startTime = performance.now();
      const pipeline = streamPermutationsExcluding(config).pipe(
        Stream.take(4),
        Stream.runCollect
      );

      const chunk = await Effect.runPromise(pipeline);
      const elapsedMs = performance.now() - startTime;
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(4);
      expect(elapsedMs).toBeLessThan(500);

      for (const perm of results) {
        expect(perm).toHaveLength(11);
        expect(perm[0]).toBe(999);
      }
    });

    it("should emit 0 items when Stream.take(0) is applied", async () => {
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 3,
        fixed: new Map([[1, "M"]]),
        pool: ["L", "R"],
      };

      const pipeline = streamPermutationsExcluding(config).pipe(
        Stream.take(0),
        Stream.runCollect
      );

      const chunk = await Effect.runPromise(pipeline);
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(0);
    });

    it("should integrate with Stream.filter and Stream.take pipelines without memory leak", async () => {
      const config: ConstrainedStreamConfig<number> = {
        totalLength: 5,
        fixed: new Map([[0, 100]]),
        pool: [1, 2, 3, 4], // 24 permutations
      };

      const pipeline = streamPermutationsExcluding(config).pipe(
        Stream.filter((perm) => (perm[1] ?? 0) > 2),
        Stream.take(3),
        Stream.runCollect
      );

      const chunk = await Effect.runPromise(pipeline);
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(3);
      for (const perm of results) {
        expect(perm[0]).toBe(100);
        expect((perm[1] ?? 0) > 2).toBe(true);
        expect(perm).toHaveLength(5);
      }
    });
  });

  describe("Scenario 5: Deep Immutability & Defensive Guarantees", () => {
    it("should deeply freeze every emitted permutation array", async () => {
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 3,
        fixed: new Map([[0, "X"]]),
        pool: ["Y", "Z"],
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(2);
      for (const perm of results) {
        expect(Object.isFrozen(perm)).toBe(true);
        expect(() => {
          (perm as unknown as string[])[0] = "MUTATED";
        }).toThrow();
      }
    });

    it("should not mutate the input pool array or fixed map", async () => {
      const pool = Object.freeze(["beta", "gamma"]);
      const fixed = new Map([[0, "alpha"]]);
      const config: ConstrainedStreamConfig<string> = {
        totalLength: 3,
        fixed,
        pool,
      };

      const stream = streamPermutationsExcluding(config);
      await Effect.runPromise(Stream.runCollect(stream));

      expect([...pool]).toEqual(["beta", "gamma"]);
      expect(fixed.get(0)).toBe("alpha");
      expect(fixed.size).toBe(1);
    });
  });

  describe("Scenario 6: Generic Payloads & Cryptographic Reserving", () => {
    it("should preserve reference identities for arbitrary object payloads", async () => {
      interface MatrixCell {
        readonly row: number;
        readonly col: number;
        readonly glyph: string;
      }

      const fixedCell: MatrixCell = { row: 0, col: 0, glyph: "א" };
      const freeCell1: MatrixCell = { row: 1, col: 1, glyph: "מ" };
      const freeCell2: MatrixCell = { row: 2, col: 2, glyph: "ת" };

      const config: ConstrainedStreamConfig<MatrixCell> = {
        totalLength: 3,
        fixed: new Map([[0, fixedCell]]),
        pool: [freeCell1, freeCell2],
      };

      const stream = streamPermutationsExcluding(config);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(2);
      for (const perm of results) {
        expect(perm[0]).toBe(fixedCell);
        expect(perm.includes(freeCell1)).toBe(true);
        expect(perm.includes(freeCell2)).toBe(true);
      }
    });

    it("should support repeatable stream evaluation yielding identical sequences", async () => {
      const config: ConstrainedStreamConfig<number> = {
        totalLength: 3,
        fixed: new Map([[1, 42]]),
        pool: [7, 9],
      };

      const stream = streamPermutationsExcluding(config);

      const chunk1 = await Effect.runPromise(Stream.runCollect(stream));
      const chunk2 = await Effect.runPromise(Stream.runCollect(stream));

      const res1 = Chunk.toArray(chunk1);
      const res2 = Chunk.toArray(chunk2);

      expect(res1).toEqual(res2);
      expect(res1).toHaveLength(2);
    });
  });
});
