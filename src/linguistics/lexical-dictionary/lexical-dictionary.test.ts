import { describe, expect, it } from "bun:test";
import { Effect } from "effect";
import {
  CANONICAL_BIBLICAL_HEBREW_WORDS,
  HebrewDictionary,
  HebrewDictionaryLive,
  createHebrewDictionaryService,
  makeHebrewDictionaryTestLayer,
  safeModuloRing22,
  type HebrewDictionaryService,
} from "./index.ts";

describe("TB-102: Hebrew Lexical Dictionary Quad", () => {
  describe("Scenario 1: Exact Word Lookup (O(1))", () => {
    it("should return true for canonical biblical words ('ברא', 'אלהים', 'שמים', 'שלום')", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const bara = yield* dict.hasExact("ברא");
        const elohim = yield* dict.hasExact("אלהים");
        const shamayim = yield* dict.hasExact("שמים");
        const shalom = yield* dict.hasExact("שלום");
        return { bara, elohim, shamayim, shalom };
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const result = await Effect.runPromise(program);
      expect(result.bara).toBe(true);
      expect(result.elohim).toBe(true);
      expect(result.shamayim).toBe(true);
      expect(result.shalom).toBe(true);
    });

    it("should return true for pointed Hebrew words with niqqud via automatic diacritic stripping", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const pointedBereshit = yield* dict.hasExact("בְּרֵאשִׁ֖ית");
        const pointedShalom = yield* dict.hasExact("שָׁלוֹם");
        return { pointedBereshit, pointedShalom };
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const result = await Effect.runPromise(program);
      expect(result.pointedBereshit).toBe(true);
      expect(result.pointedShalom).toBe(true);
    });

    it("should return false for random non-words ('שדגכ', 'תתתת', 'קראטז')", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const nonWord1 = yield* dict.hasExact("שדגכ");
        const nonWord2 = yield* dict.hasExact("תתתת");
        const nonWord3 = yield* dict.hasExact("קראטז");
        return { nonWord1, nonWord2, nonWord3 };
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const result = await Effect.runPromise(program);
      expect(result.nonWord1).toBe(false);
      expect(result.nonWord2).toBe(false);
      expect(result.nonWord3).toBe(false);
    });
  });

  describe("Scenario 2: Phonetic Cluster Retrieval", () => {
    it("should retrieve all dictionary words sharing the target phonetic soundex code 'DLB0'", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        // Direct query by 4-character phonetic soundex code
        const clusterByCode = yield* dict.findPhonetic("DLB0");
        // Query by word sharing that soundex code ("שלום" -> "DLB0")
        const clusterByWord = yield* dict.findPhonetic("שלום");
        return { clusterByCode, clusterByWord };
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const { clusterByCode, clusterByWord } = await Effect.runPromise(program);

      // Both queries should yield the identical phonetic cluster
      expect(clusterByCode).toEqual(clusterByWord);
      expect(clusterByCode).toContain("שלום");
      expect(clusterByCode).toContain("שלם");
      expect(clusterByCode.length).toBeGreaterThanOrEqual(2);
    });

    it("should retrieve matching phonetic cluster for 'ברא' ('BDG0')", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        return yield* dict.findPhonetic("ברא");
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const matches = await Effect.runPromise(program);
      expect(matches).toContain("ברא");
    });

    it("should return an empty immutable array for non-matching phonetic codes or empty inputs", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const emptyResult = yield* dict.findPhonetic("");
        const whitespaceResult = yield* dict.findPhonetic("   ");
        const nonExistentResult = yield* dict.findPhonetic("0000");
        return { emptyResult, whitespaceResult, nonExistentResult };
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const { emptyResult, whitespaceResult, nonExistentResult } =
        await Effect.runPromise(program);
      expect(emptyResult).toEqual([]);
      expect(whitespaceResult).toEqual([]);
      expect(nonExistentResult).toEqual([]);
    });

    it("should return deeply frozen arrays from findPhonetic", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        return yield* dict.findPhonetic("שלום");
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const matches = await Effect.runPromise(program);
      expect(Object.isFrozen(matches)).toBe(true);
    });
  });

  describe("Scenario 3: Custom Test Layer Provision", () => {
    it("should strictly isolate search space to custom vocabulary when provided via test layer", async () => {
      const customWords: readonly string[] = ["אור", "חשך", "יום"];
      const customLayer = makeHebrewDictionaryTestLayer(customWords);

      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const hasOr = yield* dict.hasExact("אור");
        const hasChoshech = yield* dict.hasExact("חשך");
        const hasYom = yield* dict.hasExact("יום");
        // Canonical biblical words NOT in this isolated vocabulary must return false
        const hasBara = yield* dict.hasExact("ברא");
        const hasElohim = yield* dict.hasExact("אלהים");
        const size = yield* dict.size;
        return { hasOr, hasChoshech, hasYom, hasBara, hasElohim, size };
      }).pipe(Effect.provide(customLayer));

      const result = await Effect.runPromise(program);
      expect(result.hasOr).toBe(true);
      expect(result.hasChoshech).toBe(true);
      expect(result.hasYom).toBe(true);
      expect(result.hasBara).toBe(false);
      expect(result.hasElohim).toBe(false);
      expect(result.size).toBe(3);
    });

    it("should handle custom phonetic lookup strictly within isolated vocabulary", async () => {
      // "שלום" and "שלם" share soundex "DLB0"
      const customWords = ["שלום", "שלם", "אור"];
      const customLayer = makeHebrewDictionaryTestLayer(customWords);

      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const cluster = yield* dict.findPhonetic("שלום");
        return cluster;
      }).pipe(Effect.provide(customLayer));

      const cluster = await Effect.runPromise(program);
      expect(cluster).toEqual(["שלום", "שלם"]);
    });
  });

  describe("Scenario 4: Dictionary Size & Empty Query", () => {
    it("should return the exact active count of lemmas for an initialized dictionary", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        return yield* dict.size;
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const size = await Effect.runPromise(program);
      expect(typeof size).toBe("number");
      expect(size).toBeGreaterThan(0);
      expect(Number.isInteger(size)).toBe(true);
    });

    it("should return false when querying empty string or whitespace-only inputs", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const empty = yield* dict.hasExact("");
        const spaces = yield* dict.hasExact("    ");
        return { empty, spaces };
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const result = await Effect.runPromise(program);
      expect(result.empty).toBe(false);
      expect(result.spaces).toBe(false);
    });
  });

  describe("Scenario 5: Effect Layer Composition & DevEx", () => {
    it("should resolve cleanly in standard Effect pipeline without defects", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const isBaraValid = yield* dict.hasExact("ברא");
        const isNonsenseValid = yield* dict.hasExact("שדגכ");
        const phoneticMatches = yield* dict.findPhonetic("שלום");
        const count = yield* dict.size;

        return {
          isBaraValid,
          isNonsenseValid,
          phoneticMatches,
          count,
        };
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const result = await Effect.runPromise(program);
      expect(result.isBaraValid).toBe(true);
      expect(result.isNonsenseValid).toBe(false);
      expect(result.phoneticMatches).toContain("שלום");
      expect(result.count).toBeGreaterThan(0);
    });

    it("should support standalone instantiation via createHebrewDictionaryService", () => {
      const standaloneService: HebrewDictionaryService =
        createHebrewDictionaryService(["שלום", "ברא"]);

      const hasBara = Effect.runSync(standaloneService.hasExact("ברא"));
      const hasFalse = Effect.runSync(standaloneService.hasExact("שדגכ"));
      const size = Effect.runSync(standaloneService.size);

      expect(hasBara).toBe(true);
      expect(hasFalse).toBe(false);
      expect(size).toBe(2);
    });

    it("should guarantee deterministic repeat queries without state drift", async () => {
      const program = Effect.gen(function* () {
        const dict = yield* HebrewDictionary;
        const results: boolean[] = [];
        for (let i = 0; i < 50; i++) {
          results.push(yield* dict.hasExact("ברא"));
        }
        return results;
      }).pipe(Effect.provide(HebrewDictionaryLive));

      const results = await Effect.runPromise(program);
      expect(results.length).toBe(50);
      expect(results.every((r) => r === true)).toBe(true);
    });
  });

  describe("Scenario 6: Mathematical Modulo Ring Invariants", () => {
    it("should compute canonical non-negative residues in ring Z/22Z", () => {
      expect(safeModuloRing22(0)).toBe(0);
      expect(safeModuloRing22(21)).toBe(21);
      expect(safeModuloRing22(22)).toBe(0);
      expect(safeModuloRing22(23)).toBe(1);
      expect(safeModuloRing22(-1)).toBe(21);
      expect(safeModuloRing22(-22)).toBe(0);
      expect(safeModuloRing22(-23)).toBe(21);
    });

    it("should provide CANONICAL_BIBLICAL_HEBREW_WORDS as a frozen immutable array", () => {
      expect(Array.isArray(CANONICAL_BIBLICAL_HEBREW_WORDS)).toBe(true);
      expect(Object.isFrozen(CANONICAL_BIBLICAL_HEBREW_WORDS)).toBe(true);
      expect(CANONICAL_BIBLICAL_HEBREW_WORDS.length).toBeGreaterThan(0);
    });
  });
});
