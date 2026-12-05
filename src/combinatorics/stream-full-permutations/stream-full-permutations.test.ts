import { describe, expect, it } from "bun:test";
import { Chunk, Effect, Stream } from "effect";
import { streamFullPermutations } from "./stream-full-permutations.ts";

describe("streamFullPermutations (TB-99)", () => {
  describe("Scenario 1: Base Case Streaming", () => {
    it("should emit a single empty array for an empty input array", async () => {
      const input: readonly number[] = [];
      const stream = streamFullPermutations(input);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(1);
      expect(results[0]).toEqual([]);
      expect(Object.isFrozen(results[0])).toBe(true);
    });

    it("should emit a single array [1] for a single-element number array", async () => {
      const input = [1] as const;
      const stream = streamFullPermutations(input);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(1);
      expect(results[0]).toEqual([1]);
      expect(Object.isFrozen(results[0])).toBe(true);
    });

    it("should emit a single array for a single Hebrew character", async () => {
      const input = ["א"] as const;
      const stream = streamFullPermutations(input);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(1);
      expect(results[0]).toEqual(["א"]);
      expect(Object.isFrozen(results[0])).toBe(true);
    });
  });

  describe("Scenario 2: Total Emitted Count & Full Factorial Emission", () => {
    it("should emit all 3! = 6 distinct permutations for [1, 2, 3]", async () => {
      const input = [1, 2, 3];
      const stream = streamFullPermutations(input);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(6);

      const serializedSet = new Set(results.map((p) => p.join(",")));
      expect(serializedSet.size).toBe(6);

      const expected = [
        [1, 2, 3],
        [1, 3, 2],
        [2, 1, 3],
        [2, 3, 1],
        [3, 1, 2],
        [3, 2, 1]
      ];

      for (const exp of expected) {
        expect(serializedSet.has(exp.join(","))).toBe(true);
      }
    });

    it("should emit all 4! = 24 distinct permutations for 4 unique characters", async () => {
      const input = ["a", "b", "c", "d"];
      const stream = streamFullPermutations(input);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(24);

      const serializedSet = new Set(results.map((p) => p.join("")));
      expect(serializedSet.size).toBe(24);
    });

    it("should emit all 2! = 2 permutations for [10, 20]", async () => {
      const input = [10, 20];
      const stream = streamFullPermutations(input);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(2);
      const serializedSet = new Set(results.map((p) => p.join(",")));
      expect(serializedSet.has("10,20")).toBe(true);
      expect(serializedSet.has("20,10")).toBe(true);
    });
  });

  describe("Scenario 3: Lazy Evaluation & Early Termination", () => {
    it("should terminate instantaneously when taking 5 items from 10 elements (10! = 3,628,800)", async () => {
      const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const startTime = performance.now();

      const pipeline = streamFullPermutations(input).pipe(
        Stream.take(5),
        Stream.runCollect
      );

      const chunk = await Effect.runPromise(pipeline);
      const elapsedMs = performance.now() - startTime;
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(5);
      expect(elapsedMs).toBeLessThan(500);

      // Verify all 5 are valid permutations of length 10
      for (const perm of results) {
        expect(perm).toHaveLength(10);
        expect(new Set(perm).size).toBe(10);
      }
    });

    it("should terminate instantaneously on astronomical search spaces (20 elements, 20! ~ 2.4e18)", async () => {
      const input = Array.from({ length: 20 }, (_, i) => i);
      const startTime = performance.now();

      const pipeline = streamFullPermutations(input).pipe(
        Stream.take(3),
        Stream.runCollect
      );

      const chunk = await Effect.runPromise(pipeline);
      const elapsedMs = performance.now() - startTime;
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(3);
      expect(elapsedMs).toBeLessThan(500);
      for (const perm of results) {
        expect(perm).toHaveLength(20);
      }
    });

    it("should emit 0 items when Stream.take(0) is applied", async () => {
      const input = [1, 2, 3];
      const pipeline = streamFullPermutations(input).pipe(
        Stream.take(0),
        Stream.runCollect
      );

      const chunk = await Effect.runPromise(pipeline);
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(0);
    });

    it("should support backpressure and on-the-fly filtering pipeline (Canonical DevEx)", async () => {
      const input = [1, 2, 3, 4, 5];
      const pipeline = streamFullPermutations(input).pipe(
        Stream.filter((perm) => perm[0] === 1),
        Stream.take(4),
        Stream.runCollect
      );

      const chunk = await Effect.runPromise(pipeline);
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(4);
      for (const perm of results) {
        expect(perm[0]).toBe(1);
        expect(perm).toHaveLength(5);
      }
    });
  });

  describe("Scenario 4: Emitted Items Immutability & Defensive Guarantees", () => {
    it("should deeply freeze every emitted permutation array", async () => {
      const input = [1, 2, 3];
      const stream = streamFullPermutations(input);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      for (const perm of results) {
        expect(Object.isFrozen(perm)).toBe(true);
        expect(() => {
          (perm as unknown as number[])[0] = 999;
        }).toThrow();
      }
    });

    it("should not mutate the input array", async () => {
      const original = Object.freeze([3, 1, 2]);
      const copy = [...original];
      const stream = streamFullPermutations(copy);
      await Effect.runPromise(Stream.runCollect(stream));

      expect(copy).toEqual([3, 1, 2]);
    });
  });

  describe("Scenario 5: Type Preservation across Generic Payloads", () => {
    it("should preserve string types for Hebrew alphabet characters", async () => {
      const hebrewLetters = ["א", "ב", "ג"] as const;
      const stream = streamFullPermutations(hebrewLetters);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(6);
      for (const perm of results) {
        const word = perm.join("");
        expect(typeof word).toBe("string");
        expect(perm).toHaveLength(3);
      }
    });

    it("should preserve object identity and reference integrity", async () => {
      interface CellNode {
        readonly row: number;
        readonly col: number;
        readonly value: number;
      }

      const cellA: CellNode = { row: 0, col: 0, value: 800 };
      const cellB: CellNode = { row: 0, col: 1, value: 7 };
      const cellC: CellNode = { row: 0, col: 2, value: 400 };

      const nodes = [cellA, cellB, cellC] as const;
      const stream = streamFullPermutations(nodes);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(6);
      for (const perm of results) {
        expect(perm).toHaveLength(3);
        expect(perm.includes(cellA)).toBe(true);
        expect(perm.includes(cellB)).toBe(true);
        expect(perm.includes(cellC)).toBe(true);
      }
    });
  });

  describe("Scenario 6: Stream Re-runnability & Invariant Correctness", () => {
    it("should allow running the stream multiple times producing identical results", async () => {
      const input = [1, 2];
      const stream = streamFullPermutations(input);

      const chunk1 = await Effect.runPromise(Stream.runCollect(stream));
      const chunk2 = await Effect.runPromise(Stream.runCollect(stream));

      const res1 = Chunk.toArray(chunk1);
      const res2 = Chunk.toArray(chunk2);

      expect(res1).toEqual(res2);
      expect(res1).toHaveLength(2);
    });

    it("should permute 4x4 matrix coordinate indices preserving Z/22Z residue sets", async () => {
      const coords = [0, 1, 2, 3] as const;
      const stream = streamFullPermutations(coords);
      const chunk = await Effect.runPromise(Stream.runCollect(stream));
      const results = Chunk.toArray(chunk);

      expect(results).toHaveLength(24);
      const uniqueKeys = new Set(results.map((p) => p.join("-")));
      expect(uniqueKeys.size).toBe(24);
    });
  });
});
