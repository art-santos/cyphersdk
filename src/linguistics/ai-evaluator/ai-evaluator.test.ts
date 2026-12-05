import { describe, expect, it } from "bun:test";
import { Effect } from "effect";
import {
  AIEvaluator,
  AIEvaluatorLive,
  MockAIEvaluatorLive,
  makeAIEvaluatorTestLayer,
  createAIEvaluatorService,
  AIEvaluationError,
  safeModuloRing22,
  type AIEvaluatorService,
  type AIEvaluationOptions,
} from "./index.ts";

describe("TB-103: AI Evaluator Context.Tag Quad", () => {
  describe("Scenario 1: Score Word Range & Coherence Invariants", () => {
    it("should return plausibility scores strictly bounded in [0.0, 1.0] for any Hebrew word", async () => {
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        const scoreShalom = yield* ai.scoreWord("שלום");
        const scoreBereshit = yield* ai.scoreWord("בראשית");
        const scoreEmet = yield* ai.scoreWord("אמת");
        const scoreNoise1 = yield* ai.scoreWord("שדגכ");
        const scoreNoise2 = yield* ai.scoreWord("תתתת");
        const scoreNoise3 = yield* ai.scoreWord("קראטז");
        const scoreEmpty = yield* ai.scoreWord("");

        return {
          scoreShalom,
          scoreBereshit,
          scoreEmet,
          scoreNoise1,
          scoreNoise2,
          scoreNoise3,
          scoreEmpty,
        };
      }).pipe(Effect.provide(AIEvaluatorLive));

      const results = await Effect.runPromise(program);

      for (const [key, score] of Object.entries(results)) {
        expect(typeof score).toBe("number");
        expect(Number.isFinite(score)).toBe(true);
        expect(score).toBeGreaterThanOrEqual(0.0);
        expect(score).toBeLessThanOrEqual(1.0);
      }
      expect(results.scoreEmpty).toBe(0.0);
    });

    it("should assign strictly higher scores to coherent Hebrew words than to consonant noise", async () => {
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        const scoreShalom = yield* ai.scoreWord("שלום");
        const scoreNoise1 = yield* ai.scoreWord("שדגכ");

        const scoreBereshit = yield* ai.scoreWord("בראשית");
        const scoreNoise2 = yield* ai.scoreWord("תתתת");

        const scoreEmet = yield* ai.scoreWord("אמת");
        const scoreNoise3 = yield* ai.scoreWord("קראטז");

        return {
          scoreShalom,
          scoreNoise1,
          scoreBereshit,
          scoreNoise2,
          scoreEmet,
          scoreNoise3,
        };
      }).pipe(Effect.provide(AIEvaluatorLive));

      const r = await Effect.runPromise(program);

      expect(r.scoreShalom).toBeGreaterThan(r.scoreNoise1);
      expect(r.scoreBereshit).toBeGreaterThan(r.scoreNoise2);
      expect(r.scoreEmet).toBeGreaterThan(r.scoreNoise3);

      // Known vocabulary should meet high plausibility (> 0.8)
      expect(r.scoreShalom).toBeGreaterThanOrEqual(0.8);
      expect(r.scoreBereshit).toBeGreaterThanOrEqual(0.8);
      expect(r.scoreEmet).toBeGreaterThanOrEqual(0.8);

      // Keyboard noise / quadrupled consonants should fall below 0.5
      expect(r.scoreNoise1).toBeLessThan(0.5);
      expect(r.scoreNoise2).toBeLessThan(0.5);
      expect(r.scoreNoise3).toBeLessThan(0.5);
    });

    it("should handle pointed Hebrew words with niqqud via automatic diacritic stripping", async () => {
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        const unpointed = yield* ai.scoreWord("בראשית");
        const pointed = yield* ai.scoreWord("בְּרֵאשִׁ֖ית");
        return { unpointed, pointed };
      }).pipe(Effect.provide(AIEvaluatorLive));

      const { unpointed, pointed } = await Effect.runPromise(program);
      expect(pointed).toBeCloseTo(unpointed, 4);
      expect(pointed).toBeGreaterThanOrEqual(0.8);
    });
  });

  describe("Scenario 2: Filter Meaningful Thresholding", () => {
    it("should filter candidates retaining only those meeting minScore threshold", async () => {
      const candidates = ["אמת", "שדגכ", "שלום", "חלם"];
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        return yield* ai.filterMeaningful(candidates, { minScore: 0.6 });
      }).pipe(Effect.provide(AIEvaluatorLive));

      const meaningful = await Effect.runPromise(program);
      expect(meaningful).toContain("אמת");
      expect(meaningful).toContain("שלום");
      expect(meaningful).toContain("חלם");
      expect(meaningful).not.toContain("שדגכ");
    });

    it("should use default minScore of 0.5 when options are omitted", async () => {
      const candidates = ["בראשית", "שדגכ", "תתתת", "שלום"];
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        return yield* ai.filterMeaningful(candidates);
      }).pipe(Effect.provide(AIEvaluatorLive));

      const meaningful = await Effect.runPromise(program);
      expect(meaningful).toContain("בראשית");
      expect(meaningful).toContain("שלום");
      expect(meaningful).not.toContain("שדגכ");
      expect(meaningful).not.toContain("תתתת");
    });

    it("should fail with AIEvaluationError when minScore is out of bounds", async () => {
      const candidates = ["שלום"];
      const programNegative = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        return yield* ai.filterMeaningful(candidates, { minScore: -0.1 });
      }).pipe(Effect.provide(AIEvaluatorLive));

      const programExcessive = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        return yield* ai.filterMeaningful(candidates, { minScore: 1.5 });
      }).pipe(Effect.provide(AIEvaluatorLive));

      const negativeResult = await Effect.runPromiseExit(programNegative);
      expect(negativeResult._tag).toBe("Failure");

      const excessiveResult = await Effect.runPromiseExit(programExcessive);
      expect(excessiveResult._tag).toBe("Failure");
    });
  });

  describe("Scenario 3: Empty & Edge Case Input Handling", () => {
    it("should return an empty immutable array for empty candidate list", async () => {
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        return yield* ai.filterMeaningful([]);
      }).pipe(Effect.provide(AIEvaluatorLive));

      const result = await Effect.runPromise(program);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return deeply frozen arrays from filterMeaningful", async () => {
      const candidates = ["שלום", "ברא"];
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        return yield* ai.filterMeaningful(candidates);
      }).pipe(Effect.provide(AIEvaluatorLive));

      const result = await Effect.runPromise(program);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should handle whitespace-only or non-Hebrew candidates safely", async () => {
      const candidates = ["   ", "", "xyz", "1234"];
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        return yield* ai.filterMeaningful(candidates, { minScore: 0.1 });
      }).pipe(Effect.provide(AIEvaluatorLive));

      const result = await Effect.runPromise(program);
      expect(result).toEqual([]);
    });
  });

  describe("Scenario 4: Mock Test Layer Provision", () => {
    it("should execute deterministically with predictable scores via MockAIEvaluatorLive", async () => {
      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        const score = yield* ai.scoreWord("test-word");
        const filtered = yield* ai.filterMeaningful(["test-word", "noise"]);
        return { score, filtered };
      }).pipe(Effect.provide(MockAIEvaluatorLive));

      const result = await Effect.runPromise(program);
      expect(typeof result.score).toBe("number");
      expect(result.score).toBeGreaterThanOrEqual(0.0);
      expect(result.score).toBeLessThanOrEqual(1.0);
      expect(Array.isArray(result.filtered)).toBe(true);
    });

    it("should support custom scoring functions in makeAIEvaluatorTestLayer", async () => {
      const customLayer = makeAIEvaluatorTestLayer({
        scores: {
          alpha: 0.95,
          beta: 0.35,
        },
      });

      const program = Effect.gen(function* () {
        const ai = yield* AIEvaluator;
        const scoreAlpha = yield* ai.scoreWord("alpha");
        const scoreBeta = yield* ai.scoreWord("beta");
        const survivors = yield* ai.filterMeaningful(["alpha", "beta"], { minScore: 0.5 });
        return { scoreAlpha, scoreBeta, survivors };
      }).pipe(Effect.provide(customLayer));

      const result = await Effect.runPromise(program);
      expect(result.scoreAlpha).toBe(0.95);
      expect(result.scoreBeta).toBe(0.35);
      expect(result.survivors).toEqual(["alpha"]);
    });
  });

  describe("Scenario 5: Offline Zero-Network Safety & Invariants", () => {
    it("should execute 100% offline without invoking network fetch", async () => {
      const originalFetch = globalThis.fetch;
      let fetchCalled = false;
      const mockFetch = (..._args: Parameters<typeof fetch>): ReturnType<typeof fetch> => {
        fetchCalled = true;
        return Promise.reject(new Error("Network call blocked by zero-network invariant"));
      };
      Object.assign(mockFetch, originalFetch);
      globalThis.fetch = mockFetch as typeof fetch;

      try {
        const program = Effect.gen(function* () {
          const ai = yield* AIEvaluator;
          const score = yield* ai.scoreWord("בראשית");
          const filtered = yield* ai.filterMeaningful(["בראשית", "אמת", "שדגכ"]);
          return { score, filtered };
        }).pipe(Effect.provide(AIEvaluatorLive));

        const result = await Effect.runPromise(program);
        expect(fetchCalled).toBe(false);
        expect(result.score).toBeGreaterThan(0.8);
        expect(result.filtered).toContain("בראשית");
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it("should satisfy Modulo Ring Z/22Z safe arithmetic invariant", () => {
      expect(safeModuloRing22(0)).toBe(0);
      expect(safeModuloRing22(21)).toBe(21);
      expect(safeModuloRing22(22)).toBe(0);
      expect(safeModuloRing22(-1)).toBe(21);
      expect(safeModuloRing22(-2)).toBe(20);
      expect(safeModuloRing22(44)).toBe(0);
    });

    it("should allow standalone service creation via createAIEvaluatorService", async () => {
      const service = createAIEvaluatorService();
      const score = await Effect.runPromise(service.scoreWord("שלום"));
      expect(score).toBeGreaterThan(0.8);
    });
  });
});
