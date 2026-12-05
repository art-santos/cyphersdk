import { describe, expect, it } from "bun:test";
import { Effect, Layer } from "effect";
import {
  HebrewDictionaryLive,
  makeHebrewDictionaryTestLayer,
} from "../lexical-dictionary/index.ts";
import {
  AIEvaluatorLive,
  makeAIEvaluatorTestLayer,
} from "../ai-evaluator/index.ts";
import { filterValidWords, safeModuloRing22 } from "./index.ts";

describe("TB-104: Multi-Tier Valid Words Filtration Pipeline Quad", () => {
  const defaultLiveLayer = Layer.merge(HebrewDictionaryLive, AIEvaluatorLive);

  describe("Scenario 1: Tier 1 Exact Match Only", () => {
    it("admits only exact canonical biblical lemmas when Tier 2 and Tier 3 are disabled", async () => {
      const rawWords = ["ברא", "אלהים", "שדגכ", "תתתת", "שלום"];
      const program = filterValidWords(rawWords, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const validWords = await Effect.runPromise(program);
      expect(validWords).toEqual(["ברא", "אלהים", "שלום"]);
    });

    it("filters correctly with default options (Tier 2 and Tier 3 disabled by default)", async () => {
      const rawWords = ["אור", "חשךלאקיים", "יום", "לילה", "ממממ"];
      const program = filterValidWords(rawWords).pipe(
        Effect.provide(defaultLiveLayer)
      );

      const validWords = await Effect.runPromise(program);
      expect(validWords).toEqual(["אור", "יום", "לילה"]);
    });

    it("returns empty array when no candidates match exact dictionary", async () => {
      const rawWords = ["קקקק", "תתתת", "שדגכ"];
      const program = filterValidWords(rawWords, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const validWords = await Effect.runPromise(program);
      expect(validWords).toEqual([]);
    });
  });

  describe("Scenario 2: Tier 2 Phonetic Soundex Match", () => {
    it("admits homophonic non-dictionary words when allowPhonetic is true", async () => {
      // 'שלוו' has soundex 'DLB0', which matches canonical biblical lemma 'שלום' ('DLB0')
      // 'שלוו' is not an exact biblical lemma in CANONICAL_BIBLICAL_HEBREW_WORDS
      // 'אגאג' has soundex 'GPG0' which has zero phonetic matches in the biblical lexicon
      const candidateWords = ["שלוו", "אגאג"];

      const programWithPhonetic = filterValidWords(candidateWords, {
        allowPhonetic: true,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const survivorsWithPhonetic = await Effect.runPromise(programWithPhonetic);
      expect(survivorsWithPhonetic).toContain("שלוו");
      expect(survivorsWithPhonetic).not.toContain("אגאג");

      // When allowPhonetic is false, 'שלוו' must NOT survive
      const programWithoutPhonetic = filterValidWords(candidateWords, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const survivorsWithoutPhonetic = await Effect.runPromise(programWithoutPhonetic);
      expect(survivorsWithoutPhonetic).not.toContain("שלוו");
    });

    it("works with isolated custom dictionary test layer", async () => {
      // Custom dictionary containing 'שלום' (soundex DLB0)
      const customDictLayer = makeHebrewDictionaryTestLayer(["שלום"]);
      const customEnv = Layer.merge(customDictLayer, AIEvaluatorLive);

      const candidateWords = ["שלוו", "ברא"];
      const program = filterValidWords(candidateWords, {
        allowPhonetic: true,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(customEnv));

      const survivors = await Effect.runPromise(program);
      // 'שלוו' matches soundex of 'שלום', 'ברא' is not in custom dict nor matches DLB0
      expect(survivors).toEqual(["שלוו"]);
    });
  });

  describe("Scenario 3: Tier 3 AI Semantic Scoring", () => {
    it("admits non-dictionary candidates meeting or exceeding minAIScore threshold", async () => {
      const mockAILayer = makeAIEvaluatorTestLayer({
        scores: {
          היפותזה: 0.88,
          ננסנסנ: 0.2,
        },
      });
      const customEnv = Layer.merge(HebrewDictionaryLive, mockAILayer);

      const candidateWords = ["היפותזה", "ננסנסנ"];
      const program = filterValidWords(candidateWords, {
        allowPhonetic: false,
        enableAIEvaluation: true,
        minAIScore: 0.7,
      }).pipe(Effect.provide(customEnv));

      const survivors = await Effect.runPromise(program);
      expect(survivors).toEqual(["היפותזה"]);
    });

    it("evaluates candidates with default live AI heuristic evaluator", async () => {
      // 'שדגכ' has triple consecutive or non-biblical patterns that yield low score < 0.5
      const candidateWords = ["ברא", "תתתת"];
      const program = filterValidWords(candidateWords, {
        allowPhonetic: false,
        enableAIEvaluation: true,
        minAIScore: 0.5,
      }).pipe(Effect.provide(defaultLiveLayer));

      const survivors = await Effect.runPromise(program);
      expect(survivors).toContain("ברא");
      expect(survivors).not.toContain("תתתת");
    });
  });

  describe("Scenario 4: Short-Circuit Optimization", () => {
    it("bypasses AI evaluation when candidate matches Tier 1 exact dictionary", async () => {
      let aiCallCount = 0;
      const trackingAILayer = makeAIEvaluatorTestLayer({
        customScorer: () => {
          aiCallCount++;
          return 0.95;
        },
      });
      const customEnv = Layer.merge(HebrewDictionaryLive, trackingAILayer);

      // All words are exact biblical lemmas
      const exactWords = ["ברא", "אלהים", "שלום"];
      const program = filterValidWords(exactWords, {
        allowPhonetic: false,
        enableAIEvaluation: true,
        minAIScore: 0.5,
      }).pipe(Effect.provide(customEnv));

      const survivors = await Effect.runPromise(program);
      expect(survivors).toEqual(["ברא", "אלהים", "שלום"]);
      // AI evaluator must never be invoked for Tier 1 matches
      expect(aiCallCount).toBe(0);
    });

    it("bypasses Tier 3 AI evaluation when candidate matches Tier 2 phonetic soundex", async () => {
      let aiCallCount = 0;
      const trackingAILayer = makeAIEvaluatorTestLayer({
        customScorer: () => {
          aiCallCount++;
          return 0.95;
        },
      });
      const customEnv = Layer.merge(HebrewDictionaryLive, trackingAILayer);

      // 'שלוו' is phonetic match (Tier 2), 'אגאג' has zero phonetic matches (fails Tier 1 & 2)
      const mixedWords = ["שלוו", "אגאג"];
      const program = filterValidWords(mixedWords, {
        allowPhonetic: true,
        enableAIEvaluation: true,
        minAIScore: 0.5,
      }).pipe(Effect.provide(customEnv));

      await Effect.runPromise(program);
      // AI evaluator should only be called once for 'אגאג', never for 'שלוו'
      expect(aiCallCount).toBe(1);
    });
  });

  describe("Scenario 5: Deep Immutability", () => {
    it("guarantees the returned word array is frozen via Object.isFrozen", async () => {
      const words = ["ברא", "אלהים"];
      const program = filterValidWords(words).pipe(
        Effect.provide(defaultLiveLayer)
      );

      const result = await Effect.runPromise(program);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("returns frozen empty array for empty inputs", async () => {
      const program = filterValidWords([]).pipe(
        Effect.provide(defaultLiveLayer)
      );

      const result = await Effect.runPromise(program);
      expect(Object.isFrozen(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe("Scenario 6: Modulo Ring Z/22Z Invariants", () => {
    it("computes canonical non-negative residues for positive integers", () => {
      expect(safeModuloRing22(0)).toBe(0);
      expect(safeModuloRing22(1)).toBe(1);
      expect(safeModuloRing22(21)).toBe(21);
      expect(safeModuloRing22(22)).toBe(0);
      expect(safeModuloRing22(23)).toBe(1);
      expect(safeModuloRing22(44)).toBe(0);
    });

    it("computes canonical non-negative residues for negative integers", () => {
      expect(safeModuloRing22(-1)).toBe(21);
      expect(safeModuloRing22(-2)).toBe(20);
      expect(safeModuloRing22(-22)).toBe(0);
      expect(safeModuloRing22(-23)).toBe(21);
      expect(safeModuloRing22(-44)).toBe(0);
    });
  });

  describe("Scenario 7: Robustness & Error Handling", () => {
    it("fails with AIEvaluationError when minAIScore is out of bounds", async () => {
      const program = filterValidWords(["ברא"], {
        enableAIEvaluation: true,
        minAIScore: 1.5,
      }).pipe(Effect.provide(defaultLiveLayer));

      const exit = await Effect.runPromiseExit(program);
      expect(exit._tag).toBe("Failure");
    });

    it("fails with AIEvaluationError when words input is not an array", async () => {
      // Cast invalid input to satisfy TypeScript while asserting runtime guard
      const invalidWords = "not-an-array" as unknown as readonly string[];
      const program = filterValidWords(invalidWords).pipe(
        Effect.provide(defaultLiveLayer)
      );

      const exit = await Effect.runPromiseExit(program);
      expect(exit._tag).toBe("Failure");
    });
  });
});
