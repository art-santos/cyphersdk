/**
 * @file BDD Outside-In Behavioral & Invariant Test Suite for TB-105: WordGroup.filterValid Effect Pipeline Integration
 * @module @geometry/matrix-sdk/core/word-group/filter-valid/test
 */

import { describe, expect, it } from "bun:test";
import { Effect, Layer } from "effect";
import { WordGroup } from "../word-group.ts";
import {
  HebrewDictionaryLive,
  makeHebrewDictionaryTestLayer,
} from "../../../linguistics/lexical-dictionary/index.ts";
import {
  AIEvaluatorLive,
  makeAIEvaluatorTestLayer,
  AIEvaluationError,
} from "../../../linguistics/ai-evaluator/index.ts";
import { filterValidWordGroup, safeModuloRing22 } from "./index.ts";

describe("TB-105: WordGroup.filterValid Effect Pipeline Integration Quad", () => {
  const defaultLiveLayer = Layer.merge(HebrewDictionaryLive, AIEvaluatorLive);

  describe("Scenario 1: Filtering Mixed Valid and Nonsense Rows", () => {
    it("admits only valid Hebrew words from mixed candidate rows", async () => {
      // Row 0: [2, 20, 1] -> ב (2), ר (20), א (1) = "ברא" (valid biblical root)
      // Row 1: [24, 4, 3, 11] -> 24 mod 22 = ב (2), ד (4), ג (3), כ (11) = "בדגכ" (nonsense)
      const rawGroup = new WordGroup([
        [2, 20, 1],
        [24, 4, 3, 11],
      ]);

      const program = filterValidWordGroup(rawGroup, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const cleanedGroup = await Effect.runPromise(program);

      expect(cleanedGroup.wordCount).toBe(1);
      expect(cleanedGroup.toMatrix()).toEqual([[2, 20, 1]]);
      expect(cleanedGroup.isEmpty).toBe(false);
    });

    it("filters mixed rows preserving the original CipherWord structure", async () => {
      // Row 0: [1, 6, 20] -> "אור" (Light - valid)
      // Row 1: [24, 4, 3, 11] -> "בדגכ" (nonsense)
      // Row 2: [2, 20, 1] -> "ברא" (Created - valid)
      const rawGroup = new WordGroup([
        [1, 6, 20],
        [24, 4, 3, 11],
        [2, 20, 1],
      ]);

      const program = filterValidWordGroup(rawGroup).pipe(
        Effect.provide(defaultLiveLayer)
      );

      const cleanedGroup = await Effect.runPromise(program);

      expect(cleanedGroup.wordCount).toBe(2);
      expect(cleanedGroup.toMatrix()).toEqual([
        [1, 6, 20],
        [2, 20, 1],
      ]);
    });
  });

  describe("Scenario 2: All Words Valid Scenario", () => {
    it("returns an identical word count when all rows contain valid words", async () => {
      // Row 0: [2, 20, 1] -> "ברא" (valid)
      // Row 1: [1, 6, 20] -> "אור" (valid)
      const rawGroup = new WordGroup([
        [2, 20, 1],
        [1, 6, 20],
      ]);

      const program = filterValidWordGroup(rawGroup, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const cleanedGroup = await Effect.runPromise(program);

      expect(cleanedGroup.wordCount).toBe(rawGroup.wordCount);
      expect(cleanedGroup.toMatrix()).toEqual(rawGroup.toMatrix());
      expect(cleanedGroup.isEmpty).toBe(false);
    });
  });

  describe("Scenario 3: No Words Valid Scenario", () => {
    it("returns an empty WordGroup when all rows are invalid gibberish", async () => {
      // Row 0: [24, 4, 3, 11] -> "בדגכ"
      // Row 1: [19, 19, 19, 19] -> "קקקק"
      const rawGroup = new WordGroup([
        [24, 4, 3, 11],
        [19, 19, 19, 19],
      ]);

      const program = filterValidWordGroup(rawGroup, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const cleanedGroup = await Effect.runPromise(program);

      expect(cleanedGroup.wordCount).toBe(0);
      expect(cleanedGroup.isEmpty).toBe(true);
      expect(cleanedGroup.toMatrix()).toEqual([]);
    });

    it("handles an initially empty WordGroup gracefully", async () => {
      const emptyGroup = new WordGroup([]);

      const program = filterValidWordGroup(emptyGroup).pipe(
        Effect.provide(defaultLiveLayer)
      );

      const cleanedGroup = await Effect.runPromise(program);

      expect(cleanedGroup.wordCount).toBe(0);
      expect(cleanedGroup.isEmpty).toBe(true);
      expect(cleanedGroup.toMatrix()).toEqual([]);
    });
  });

  describe("Scenario 4: Original WordGroup Immutability", () => {
    it("ensures the source WordGroup is not mutated and remains deeply immutable", async () => {
      const initialMatrix: readonly (readonly number[])[] = [
        [2, 20, 1],
        [24, 4, 3, 11],
      ];
      const rawGroup = new WordGroup(initialMatrix);

      const program = filterValidWordGroup(rawGroup).pipe(
        Effect.provide(defaultLiveLayer)
      );

      const cleanedGroup = await Effect.runPromise(program);

      // New instance returned
      expect(cleanedGroup).not.toBe(rawGroup);

      // Original group remains completely unperturbed
      expect(rawGroup.wordCount).toBe(2);
      expect(rawGroup.toMatrix()).toEqual([
        [2, 20, 1],
        [24, 4, 3, 11],
      ]);
      expect(Object.isFrozen(rawGroup.words)).toBe(true);
      for (const row of rawGroup.words) {
        expect(Object.isFrozen(row)).toBe(true);
      }
    });
  });

  describe("Scenario 5: Effect Layer Resolution", () => {
    it("resolves cleanly via Effect runtime pipeline with merged layers", async () => {
      const rawGroup = new WordGroup([[2, 20, 1]]);

      const program = filterValidWordGroup(rawGroup, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const result = await Effect.runPromise(program);

      expect(result).toBeDefined();
      expect(result.wordCount).toBe(1);
      expect(result.at(0)?.values).toEqual([2, 20, 1]);
    });

    it("works with isolated custom dictionary test layers", async () => {
      // Custom dictionary containing only "ברא"
      const customDictLayer = makeHebrewDictionaryTestLayer(["ברא"]);
      const customEnv = Layer.merge(customDictLayer, AIEvaluatorLive);

      const rawGroup = new WordGroup([
        [2, 20, 1], // "ברא" (in custom dict)
        [1, 6, 20], // "אור" (not in custom dict)
      ]);

      const program = filterValidWordGroup(rawGroup).pipe(
        Effect.provide(customEnv)
      );

      const result = await Effect.runPromise(program);
      expect(result.wordCount).toBe(1);
      expect(result.toMatrix()).toEqual([[2, 20, 1]]);
    });
  });

  describe("Scenario 6: Phonetic Soundex & AI Evaluation Options", () => {
    it("admits homophonic non-dictionary rows when allowPhonetic is enabled", async () => {
      // 'שלוו' -> [21, 12, 6, 6] -> matches soundex of 'שלום' (DLB0)
      // 'אגאג' -> [1, 3, 1, 3] -> soundex GPG0 (no match)
      const rawGroup = new WordGroup([
        [21, 12, 6, 6],
        [1, 3, 1, 3],
      ]);

      const programWithPhonetic = filterValidWordGroup(rawGroup, {
        allowPhonetic: true,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const survivorsWithPhonetic = await Effect.runPromise(programWithPhonetic);
      expect(survivorsWithPhonetic.wordCount).toBe(1);
      expect(survivorsWithPhonetic.toMatrix()).toEqual([[21, 12, 6, 6]]);

      const programWithoutPhonetic = filterValidWordGroup(rawGroup, {
        allowPhonetic: false,
        enableAIEvaluation: false,
      }).pipe(Effect.provide(defaultLiveLayer));

      const survivorsWithoutPhonetic = await Effect.runPromise(programWithoutPhonetic);
      expect(survivorsWithoutPhonetic.wordCount).toBe(0);
      expect(survivorsWithoutPhonetic.isEmpty).toBe(true);
    });

    it("admits candidate rows evaluated by AI evaluator above minAIScore threshold", async () => {
      // "היפותזה" -> ה(5), י(10), פ(17), ו(6), ת(22), ז(7), ה(5)
      const mockAILayer = makeAIEvaluatorTestLayer({
        scores: {
          היפותזה: 0.9,
          ננסנסנ: 0.1,
        },
      });
      const customEnv = Layer.merge(HebrewDictionaryLive, mockAILayer);

      const rawGroup = new WordGroup([
        [5, 10, 17, 6, 22, 7, 5], // "היפותזה" -> 0.9 >= 0.5
        [14, 14, 15, 14, 15, 14], // "ננסנסנ" -> 0.1 < 0.5
      ]);

      const program = filterValidWordGroup(rawGroup, {
        allowPhonetic: false,
        enableAIEvaluation: true,
        minAIScore: 0.5,
      }).pipe(Effect.provide(customEnv));

      const result = await Effect.runPromise(program);
      expect(result.wordCount).toBe(1);
      expect(result.toMatrix()).toEqual([[5, 10, 17, 6, 22, 7, 5]]);
    });

    it("fails with AIEvaluationError when minAIScore is out of bounds [0.0, 1.0]", async () => {
      const rawGroup = new WordGroup([[2, 20, 1]]);

      const program = filterValidWordGroup(rawGroup, {
        enableAIEvaluation: true,
        minAIScore: 1.5,
      }).pipe(Effect.provide(defaultLiveLayer));

      const exit = await Effect.runPromiseExit(program);
      expect(exit._tag).toBe("Failure");
    });
  });

  describe("Scenario 7: Safe Modulo Ring Z/22Z Arithmetic Invariants", () => {
    it("satisfies all modular equivalence properties across standard residues", () => {
      expect(safeModuloRing22(0)).toBe(0);
      expect(safeModuloRing22(1)).toBe(1);
      expect(safeModuloRing22(21)).toBe(21);
      expect(safeModuloRing22(22)).toBe(0);
      expect(safeModuloRing22(23)).toBe(1);
      expect(safeModuloRing22(44)).toBe(0);
    });

    it("correctly normalizes negative residues into non-negative residues in [0, 21]", () => {
      expect(safeModuloRing22(-1)).toBe(21);
      expect(safeModuloRing22(-2)).toBe(20);
      expect(safeModuloRing22(-22)).toBe(0);
      expect(safeModuloRing22(-23)).toBe(21);
      expect(safeModuloRing22(-44)).toBe(0);
    });
  });
});
