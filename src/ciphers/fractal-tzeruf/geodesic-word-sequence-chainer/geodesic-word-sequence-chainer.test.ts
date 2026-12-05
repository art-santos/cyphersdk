/**
 * @file geodesic-word-sequence-chainer.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer
 * @description
 * Exhaustive BDD outside-in unit and invariant test suite for the Geodesic Word Sequence Chainer Quad
 * (Step 38k of the 50-step deciphering lifecycle).
 */

import { describe, it, expect } from "bun:test";
import {
  chainWordSequences,
  geodesicWordSequenceChainer,
  GeodesicChainerResultRecord,
} from "./geodesic-word-sequence-chainer.ts";
import { extractGeodesicRays } from "../geodesic-ray-extractor/geodesic-ray-extractor.ts";
import type {
  GeodesicRay,
  GeodesicRaySlot,
  GeodesicRayType,
  MatrixCoordinate,
} from "../geodesic-ray-extractor/geodesic-ray-extractor.types.ts";
import type {
  ChainedPhrase,
  GeodesicChainerResult,
} from "./geodesic-word-sequence-chainer.types.ts";

/**
 * Deterministic factory helper to scaffold mock GeodesicRay structures for unit testing.
 */
function createMockRay(options: {
  readonly id?: string;
  readonly type?: GeodesicRayType;
  readonly index?: number;
  readonly slots: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number]
  ];
  readonly intersectsPowerPoint?: boolean;
  readonly coordinates?: readonly MatrixCoordinate[];
}): GeodesicRay {
  const id = options.id ?? "horizontal-0";
  const type = options.type ?? "horizontal";
  const index = options.index ?? 0;
  const intersectsPowerPoint = options.intersectsPowerPoint ?? false;
  const vector: readonly number[] = Object.freeze([
    ...options.slots[0],
    ...options.slots[1],
    ...options.slots[2],
  ]);

  const defaultCoordinates: readonly MatrixCoordinate[] = Array.from(
    { length: 9 },
    (_, i) => Object.freeze({ row: index, col: i })
  );
  const coords = options.coordinates ?? defaultCoordinates;

  const slot0: GeodesicRaySlot = Object.freeze({
    slotIndex: 0,
    vector: options.slots[0],
    coordinates: Object.freeze(coords.slice(0, 3)),
  });

  const slot1: GeodesicRaySlot = Object.freeze({
    slotIndex: 1,
    vector: options.slots[1],
    coordinates: Object.freeze(coords.slice(3, 6)),
  });

  const slot2: GeodesicRaySlot = Object.freeze({
    slotIndex: 2,
    vector: options.slots[2],
    coordinates: Object.freeze(coords.slice(6, 9)),
  });

  const slots: readonly [GeodesicRaySlot, GeodesicRaySlot, GeodesicRaySlot] =
    Object.freeze([slot0, slot1, slot2]);

  return Object.freeze({
    id,
    type,
    index,
    vector,
    slots,
    coordinates: Object.freeze([...coords]),
    intersectsPowerPoint,
  });
}

describe("TB-148: Geodesic Word Sequence Chainer Quad (Step 38k)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Ray slot containing [0, 11, 16] (אלף) discovers valid words אלף and פלא
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Ray slot containing [0, 11, 16] (אלף) discovers valid words אלף and פלא", () => {
    it("should discover valid Hebrew words אלף and פלא from multiset permutations of [0, 11, 16]", () => {
      // Slot 0: [0, 11, 16] (אלף / פלא / אפל)
      // Slot 1: [7, 14, 3] (חסד - 1 match)
      // Slot 2: [8, 8, 8] (טטט - 0 matches)
      const ray = createMockRay({
        id: "horizontal-0",
        type: "horizontal",
        index: 0,
        slots: [
          [0, 11, 16],
          [7, 14, 3],
          [8, 8, 8],
        ],
      });

      const result: GeodesicChainerResult = chainWordSequences([ray]);

      expect(result.totalRaysScanned).toBe(1);
      expect(result.phrases.length).toBeGreaterThanOrEqual(2);

      const slot0MatchedWords = result.phrases.map((p) => p.slots[0]?.matchedWord);
      expect(slot0MatchedWords).toContain("אלף");
      expect(slot0MatchedWords).toContain("פלא");

      // Verify slot 0 matches contain genuine LexiconEntry objects
      const alefPhrase = result.phrases.find((p) => p.slots[0]?.matchedWord === "אלף");
      expect(alefPhrase).toBeDefined();
      expect(alefPhrase?.slots[0]?.matches.length).toBeGreaterThan(0);
      expect(alefPhrase?.slots[0]?.gematria).toBe(111); // 1 + 30 + 80

      const pelePhrase = result.phrases.find((p) => p.slots[0]?.matchedWord === "פלא");
      expect(pelePhrase).toBeDefined();
      expect(pelePhrase?.slots[0]?.matches.length).toBeGreaterThan(0);
      expect(pelePhrase?.slots[0]?.gematria).toBe(111); // 80 + 30 + 1
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Ray with valid matches in Slot 0 and Slot 1 forms a 2-word chained phrase
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Ray with valid matches in Slot 0 and Slot 1 forms a 2-word chained phrase", () => {
    it("should form a 2-word partial chain when only Slot 0 and Slot 1 have valid words", () => {
      // Slot 0: [7, 14, 3] (חסד -> matches only חסד, gematria 72)
      // Slot 1: [17, 3, 18] (צדק -> matches only צדק, gematria 194)
      // Slot 2: [8, 8, 8] (טטט -> 0 matches)
      const ray = createMockRay({
        id: "horizontal-1",
        type: "horizontal",
        index: 1,
        slots: [
          [7, 14, 3],
          [17, 3, 18],
          [8, 8, 8],
        ],
      });

      const result = chainWordSequences([ray]);

      expect(result.totalRaysScanned).toBe(1);
      expect(result.phrases.length).toBe(1);

      const phrase: ChainedPhrase = result.phrases[0]!;
      expect(phrase.rayId).toBe("horizontal-1");
      expect(phrase.rayType).toBe("horizontal");
      expect(phrase.rayIndex).toBe(1);
      expect(phrase.slots.length).toBe(2);
      expect(phrase.slots[0]?.matchedWord).toBe("חסד");
      expect(phrase.slots[1]?.matchedWord).toBe("צדק");
      expect(phrase.assembledText).toBe("חסד צדק");
      expect(phrase.isCompleteThreeWordPhrase).toBe(false);
      expect(phrase.isPartialChain).toBe(true);
      expect(phrase.totalGematria).toBe(72 + 194); // 266
    });

    it("should produce identical results using functional component alias geodesicWordSequenceChainer", () => {
      const ray = createMockRay({
        id: "horizontal-1",
        type: "horizontal",
        index: 1,
        slots: [
          [7, 14, 3],
          [17, 3, 18],
          [8, 8, 8],
        ],
      });

      const res1 = chainWordSequences([ray]);
      const res2 = geodesicWordSequenceChainer([ray]);

      expect(res1.phrases.length).toBe(res2.phrases.length);
      expect(res1.phrases[0]?.assembledText).toBe(res2.phrases[0]?.assembledText);
      expect(res1.phrases[0]?.totalGematria).toBe(res2.phrases[0]?.totalGematria);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Ray with valid matches across all 3 slots forms a complete 3-word phrase
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Ray with valid matches across all 3 slots forms a complete 3-word phrase", () => {
    it("should assemble complete 3-word phrase across Slot 0, Slot 1, and Slot 2", () => {
      // Slot 0: [7, 14, 3] (חסד - 1 match, 72)
      // Slot 1: [17, 3, 18] (צדק - 1 match, 194)
      // Slot 2: [0, 12, 21] (אמת / תאם / אתם - 441)
      const ray = createMockRay({
        id: "horizontal-2",
        type: "horizontal",
        index: 2,
        slots: [
          [7, 14, 3],
          [17, 3, 18],
          [0, 12, 21],
        ],
      });

      const result = chainWordSequences([ray]);

      expect(result.totalRaysScanned).toBe(1);
      expect(result.phrases.length).toBeGreaterThanOrEqual(1);

      // Verify the canonical "חסד צדק אמת" phrase
      const emetPhrase = result.phrases.find(
        (p) => p.slots[2]?.matchedWord === "אמת"
      );
      expect(emetPhrase).toBeDefined();
      expect(emetPhrase?.slots.length).toBe(3);
      expect(emetPhrase?.assembledText).toBe("חסד צדק אמת");
      expect(emetPhrase?.isCompleteThreeWordPhrase).toBe(true);
      expect(emetPhrase?.isPartialChain).toBe(false);
      expect(emetPhrase?.totalGematria).toBe(72 + 194 + 441); // 707

      // Verify completePhrases collection contains this 3-word phrase
      expect(result.completePhrases).toContain(emetPhrase!);
      expect(result.completePhrases.every((p) => p.isCompleteThreeWordPhrase)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Ray with no valid words emits empty phrase array without throwing
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Ray with no valid words emits empty phrase array without throwing", () => {
    it("should handle ray with zero valid lexical words gracefully", () => {
      // All slots containing non-matching consonants [8, 8, 8] (טטט)
      const ray = createMockRay({
        id: "vertical-0",
        type: "vertical",
        index: 0,
        slots: [
          [8, 8, 8],
          [8, 8, 8],
          [8, 8, 8],
        ],
      });

      const result = chainWordSequences([ray]);

      expect(result.totalRaysScanned).toBe(1);
      expect(result.totalPhrasesDiscovered).toBe(0);
      expect(result.phrases).toEqual([]);
      expect(result.completePhrases).toEqual([]);
      expect(result.keystonePhrases).toEqual([]);
    });

    it("should handle empty ray collection without throwing", () => {
      const result = chainWordSequences([]);

      expect(result.totalRaysScanned).toBe(0);
      expect(result.totalPhrasesDiscovered).toBe(0);
      expect(result.phrases).toEqual([]);
      expect(result.completePhrases).toEqual([]);
      expect(result.keystonePhrases).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Intersecting power points tags intersectsPowerPoint: true
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Intersecting power points tags intersectsPowerPoint: true", () => {
    it("should flag keystone phrases piercing Rule-of-Thirds power points", () => {
      // Ray marked as intersecting power point (e.g. horizontal-3 passes through (3, 3) and (3, 6))
      const powerRay = createMockRay({
        id: "horizontal-3",
        type: "horizontal",
        index: 3,
        slots: [
          [7, 14, 3],  // חסד
          [17, 3, 18], // צדק
          [8, 8, 8],   // טטט
        ],
        intersectsPowerPoint: true,
        coordinates: [
          { row: 3, col: 0 },
          { row: 3, col: 1 },
          { row: 3, col: 2 },
          { row: 3, col: 3 }, // power point!
          { row: 3, col: 4 },
          { row: 3, col: 5 },
          { row: 3, col: 6 }, // power point!
          { row: 3, col: 7 },
          { row: 3, col: 8 },
        ],
      });

      const normalRay = createMockRay({
        id: "horizontal-1",
        type: "horizontal",
        index: 1,
        slots: [
          [7, 14, 3],  // חסד
          [17, 3, 18], // צדק
          [8, 8, 8],   // טטט
        ],
        intersectsPowerPoint: false,
      });

      const result = chainWordSequences([powerRay, normalRay]);

      expect(result.totalRaysScanned).toBe(2);
      expect(result.phrases.length).toBe(2);

      const powerPhrase = result.phrases.find((p) => p.rayId === "horizontal-3");
      const normalPhrase = result.phrases.find((p) => p.rayId === "horizontal-1");

      expect(powerPhrase).toBeDefined();
      expect(powerPhrase?.intersectsPowerPoint).toBe(true);

      expect(normalPhrase).toBeDefined();
      expect(normalPhrase?.intersectsPowerPoint).toBe(false);

      // Verify keystonePhrases contains powerPhrase and excludes normalPhrase
      expect(result.keystonePhrases).toContain(powerPhrase!);
      expect(result.keystonePhrases).not.toContain(normalPhrase!);
      expect(result.keystonePhrases.length).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Multi-ray batch evaluation aggregates all discovered phrases
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Multi-ray batch evaluation aggregates all discovered phrases", () => {
    it("should aggregate phrases across a heterogeneous batch of rays", () => {
      const ray1 = createMockRay({
        id: "ray-1",
        type: "horizontal",
        index: 0,
        slots: [
          [7, 14, 3],  // חסד
          [17, 3, 18], // צדק
          [8, 8, 8],   // empty
        ],
        intersectsPowerPoint: false,
      });

      const ray2 = createMockRay({
        id: "ray-2",
        type: "vertical",
        index: 3,
        slots: [
          [7, 14, 3],  // חסד
          [17, 3, 18], // צדק
          [0, 12, 21], // אמת
        ],
        intersectsPowerPoint: true,
      });

      const ray3 = createMockRay({
        id: "ray-3",
        type: "anti-diagonal",
        index: 0,
        slots: [
          [8, 8, 8],
          [8, 8, 8],
          [8, 8, 8],
        ],
        intersectsPowerPoint: false,
      });

      const result = chainWordSequences([ray1, ray2, ray3]);

      expect(result.totalRaysScanned).toBe(3);
      expect(result.phrases.length).toBeGreaterThanOrEqual(2);
      expect(result.totalPhrasesDiscovered).toBe(result.phrases.length);

      // Complete phrases should come from ray2 only
      expect(result.completePhrases.length).toBeGreaterThanOrEqual(1);
      expect(result.completePhrases.every((p) => p.rayId === "ray-2")).toBe(true);

      // Keystone phrases should come from ray2 only
      expect(result.keystonePhrases.length).toBeGreaterThanOrEqual(1);
      expect(result.keystonePhrases.every((p) => p.rayId === "ray-2")).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Output arrays and phrase objects are deeply frozen via Object.isFrozen
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Output arrays and phrase objects are deeply frozen via Object.isFrozen", () => {
    it("should verify deep immutability across all result levels", () => {
      const ray = createMockRay({
        id: "horizontal-0",
        type: "horizontal",
        index: 0,
        slots: [
          [7, 14, 3],  // חסד
          [17, 3, 18], // צדק
          [0, 12, 21], // אמת
        ],
        intersectsPowerPoint: true,
      });

      const result = chainWordSequences([ray]);

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.phrases)).toBe(true);
      expect(Object.isFrozen(result.completePhrases)).toBe(true);
      expect(Object.isFrozen(result.keystonePhrases)).toBe(true);

      for (const phrase of result.phrases) {
        expect(Object.isFrozen(phrase)).toBe(true);
        expect(Object.isFrozen(phrase.slots)).toBe(true);

        for (const slot of phrase.slots) {
          expect(Object.isFrozen(slot)).toBe(true);
          expect(Object.isFrozen(slot.matches)).toBe(true);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection formatters toString() and toJSON()", () => {
    it("should format toString() matching canonical DevEx representation", () => {
      const ray = createMockRay({
        id: "horizontal-0",
        type: "horizontal",
        index: 0,
        slots: [
          [7, 14, 3],  // חסד
          [17, 3, 18], // צדק
          [8, 8, 8],   // empty
        ],
        intersectsPowerPoint: true,
      });

      const result = chainWordSequences([ray]);

      expect(result.toString()).toBe(
        `GeodesicChainerResult(totalRays=1, phrases=1, keystone=1)`
      );
    });

    it("should format toJSON() into serializable plain object", () => {
      const ray = createMockRay({
        id: "horizontal-0",
        type: "horizontal",
        index: 0,
        slots: [
          [7, 14, 3],  // חסד
          [17, 3, 18], // צדק
          [8, 8, 8],   // empty
        ],
        intersectsPowerPoint: false,
      });

      const result = chainWordSequences([ray]);
      const json = result.toJSON();

      expect(json.totalRaysScanned).toBe(1);
      expect(json.totalPhrasesDiscovered).toBe(1);
      expect(Array.isArray(json.phrases)).toBe(true);
      expect(Array.isArray(json.completePhrases)).toBe(true);
      expect(Array.isArray(json.keystonePhrases)).toBe(true);

      // Verify JSON serialization round-trip
      const serialized = JSON.stringify(result);
      expect(typeof serialized).toBe("string");
      expect(serialized).toContain("totalRaysScanned");
      expect(serialized).toContain("חסד צדק");
    });
  });

  // ---------------------------------------------------------------------------
  // Integration Test: Real 9x9 Geodesic Ray Extraction Pipeline
  // ---------------------------------------------------------------------------
  describe("Integration: Real 9x9 Geodesic Ray Extraction Pipeline", () => {
    it("should execute complete pipeline from 9x9 matrix to chained word sequences", () => {
      // Build a 9x9 matrix where row 0 contains [7, 14, 3] (חסד), [17, 3, 18] (צדק), [0, 12, 21] (אמת)
      const matrix9x9: number[][] = Array.from({ length: 9 }, () =>
        Array.from({ length: 9 }, () => 8) // fill with 8 (טטט)
      );

      // Populate Row 0 with valid triad sequences: חסד, צדק, אמת
      matrix9x9[0] = [7, 14, 3, 17, 3, 18, 0, 12, 21];

      const extraction = extractGeodesicRays(matrix9x9);
      expect(extraction.totalRays).toBe(20);

      const chainerResult = chainWordSequences(extraction.rays);
      expect(chainerResult.totalRaysScanned).toBe(20);
      expect(chainerResult.phrases.length).toBeGreaterThanOrEqual(1);

      const emetChain = chainerResult.phrases.find((p) =>
        p.assembledText.includes("חסד צדק אמת")
      );
      expect(emetChain).toBeDefined();
      expect(emetChain?.isCompleteThreeWordPhrase).toBe(true);
    });
  });
});
