import { describe, it, expect } from "bun:test";
import {
  calculateIndexOfCoincidence,
  IndexOfCoincidenceProfile,
  HEBREW_MONO_IOC,
  ENGLISH_MONO_IOC,
  HEBREW_RANDOM_IOC,
  ENGLISH_RANDOM_IOC,
  safeMod22,
  safeMod,
} from "./calculate-index-of-coincidence.ts";
import type {
  CipherClassification,
  CoincidenceEntry,
  IoCOptions,
  IndexOfCoincidenceProfileInterface,
} from "./calculate-index-of-coincidence.types.ts";

/**
 * Standard Biblical Hebrew consonant distribution mapping for synthetic test corpus generation.
 * Normalized such that sum p_i = 1.0 and sum p_i^2 = 0.077 (canonical Hebrew monoalphabetic coincidence).
 */
const HEBREW_CANONICAL_PROBS_0077: readonly number[] = Object.freeze([
  0.0855, // א (0)
  0.0481, // ב (1)
  0.0086, // ג (2)
  0.0214, // ד (3)
  0.1016, // ה (4)
  0.1176, // ו (5)
  0.0043, // ז (6)
  0.0161, // ח (7)
  0.0064, // ט (8)
  0.1283, // י (9)
  0.0321, // כ (10)
  0.0749, // ל (11)
  0.0909, // מ (12)
  0.0428, // נ (13)
  0.0032, // ס (14)
  0.0353, // ע (15)
  0.0139, // פ (16)
  0.0075, // צ (17)
  0.0139, // ק (18)
  0.0535, // ר (19)
  0.0374, // ש (20)
  0.0567, // ת (21)
]);

/**
 * Helper to generate a deterministic synthetic Hebrew consonantal slice adhering to natural language distribution.
 */
function makeHebrewSlice(size: number, seedOffset = 0): number[] {
  const arr: number[] = [];
  for (let i = 0; i < 22; i++) {
    const prob = HEBREW_CANONICAL_PROBS_0077[i] ?? (1 / 22);
    const cnt = Math.round(size * prob);
    for (let c = 0; c < cnt; c++) {
      arr.push(i);
    }
  }
  let s = 100 + seedOffset;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = Math.floor((s / 4294967296) * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Helper to generate a polyalphabetic Vigenère ciphertext with period L over Ring Z/22Z.
 */
function createVigenereStream(key: readonly number[], sliceSize: number): number[] {
  const L = key.length;
  const slices = Array.from({ length: L }, (_, i) => makeHebrewSlice(sliceSize, i * 37 + 11));
  const minLen = Math.min(...slices.map((s) => s.length));
  const ciphertext: number[] = [];

  for (let idx = 0; idx < minLen; idx++) {
    for (let l = 0; l < L; l++) {
      const p = slices[l]![idx]!;
      const k = key[l]!;
      ciphertext.push(safeMod22(p + k));
    }
  }
  return ciphertext;
}

describe("TB-22: calculateIndexOfCoincidence & IndexOfCoincidenceProfile", () => {
  // ─── SCENARIO 1: CONSTRUCTION OVERLOADS & INPUT INGESTION ───────────────────
  describe("Scenario 1: Construction Overloads & Input Ingestion", () => {
    it("should compute exact unigraph IoC from a Hebrew text", () => {
      // "בראשית ברא":
      // Letters: ב: 2, ר: 2, א: 2, ש: 1, י: 1, ת: 1 (total N = 9)
      // Numerator: 2*1 + 2*1 + 2*1 + 1*0 + 1*0 + 1*0 = 6
      // Denominator: 9 * 8 = 72
      // IoC: 6 / 72 = 1 / 12 = 0.083333...
      const text = "בראשית ברא";
      const profile = calculateIndexOfCoincidence(text);

      expect(profile.totalCharacters).toBe(9);
      expect(profile.ioc).toBeCloseTo(1 / 12, 6);
      expect(profile.entries.length).toBe(6);
    });

    it("should compute exact unigraph IoC from a numerical token vector in Ring Z/22Z", () => {
      // Vector: [1, 19, 0, 21, 9, 21, 1, 19, 0]
      // Counts: 0: 2, 1: 2, 9: 1, 19: 2, 21: 2 (total N = 9)
      // Numerator: 2*1 + 2*1 + 0 + 2*1 + 2*1 = 8
      // Denominator: 9 * 8 = 72
      // IoC = 8 / 72 = 1 / 9 ~ 0.111111...
      const vector = [1, 19, 0, 21, 9, 21, 1, 19, 0];
      const profile = calculateIndexOfCoincidence(vector);

      expect(profile.totalCharacters).toBe(9);
      expect(profile.ioc).toBeCloseTo(8 / 72, 6);
    });

    it("should gracefully handle empty string input without errors or division by zero", () => {
      const profile = calculateIndexOfCoincidence("");

      expect(profile.totalCharacters).toBe(0);
      expect(profile.ioc).toBe(0);
      expect(profile.normalizedIoc).toBe(0);
      expect(profile.classification).toBe("random");
      expect(profile.estimatedKeyLength).toBeUndefined();
      expect(profile.entries).toEqual([]);
      expect(profile.at(0)).toBeUndefined();
    });

    it("should gracefully handle single character input (N=1) without division by zero", () => {
      const profile = calculateIndexOfCoincidence("א");

      expect(profile.totalCharacters).toBe(1);
      expect(profile.ioc).toBe(0);
      expect(profile.normalizedIoc).toBe(0);
      expect(profile.classification).toBe("random");
      expect(profile.estimatedKeyLength).toBeUndefined();
      expect(profile.entries.length).toBe(1);
      expect(profile.entries[0]?.count).toBe(1);
      expect(profile.entries[0]?.coincidenceContribution).toBe(0);
    });

    it("should gracefully handle empty numerical array", () => {
      const profile = calculateIndexOfCoincidence([]);

      expect(profile.totalCharacters).toBe(0);
      expect(profile.ioc).toBe(0);
      expect(profile.entries).toEqual([]);
    });

    it("should instantiate via IndexOfCoincidenceProfile.fromString static factory", () => {
      const profile = IndexOfCoincidenceProfile.fromString("שלום", { alphabetSize: 22 });
      expect(profile.totalCharacters).toBe(4);
      expect(profile.ioc).toBe(0); // 4 distinct letters
    });

    it("should instantiate via IndexOfCoincidenceProfile.fromVector with alphabetSize number overload", () => {
      const vector = [0, 1, 2, 3, 0]; // 0: 2, 1: 1, 2: 1, 3: 1 (N = 5)
      // Numerator: 2*1 = 2, Denominator: 5*4 = 20 => IoC = 0.1
      const profile = IndexOfCoincidenceProfile.fromVector(vector, 22);

      expect(profile.totalCharacters).toBe(5);
      expect(profile.ioc).toBeCloseTo(2 / 20, 6);
      expect(profile.normalizedIoc).toBeCloseTo(22 * 0.1, 6);
    });
  });

  // ─── SCENARIO 2: MONOALPHABETIC VS POLYALPHABETIC CLASSIFICATION ────────────
  describe("Scenario 2: Monoalphabetic vs Polyalphabetic Classification", () => {
    it("should classify natural Hebrew text as monoalphabetic with IoC ~ 0.077 ± 0.01", () => {
      const hebrewVector = makeHebrewSlice(1000);
      const profile = calculateIndexOfCoincidence(hebrewVector, { alphabetSize: 22 });

      expect(profile.ioc).toBeGreaterThanOrEqual(0.065);
      expect(profile.ioc).toBeCloseTo(HEBREW_MONO_IOC, 1);
      expect(profile.classification).toBe("monoalphabetic");
      expect(profile.isMonoalphabetic()).toBe(true);
      expect(profile.isPolyalphabetic()).toBe(false);
      expect(profile.isRandom()).toBe(false);
    });

    it("should classify Vigenère polyalphabetic ciphertext with period 7 as polyalphabetic with IoC < 0.052", () => {
      const period7Key = [0, 1, 4, 7, 10, 14, 18];
      const ciphertext = createVigenereStream(period7Key, 200);

      const profile = calculateIndexOfCoincidence(ciphertext, { alphabetSize: 22 });

      expect(profile.ioc).toBeLessThan(0.052);
      expect(profile.ioc).toBeGreaterThan(0.048);
      expect(profile.classification).toBe("polyalphabetic");
      expect(profile.isPolyalphabetic()).toBe(true);
      expect(profile.isMonoalphabetic()).toBe(false);
      expect(profile.isRandom()).toBe(false);
    });

    it("should classify uniform random distribution as random with IoC ~ 1/22 (~0.0455)", () => {
      // 50 occurrences of each of the 22 symbols in Ring Z/22Z
      const uniformVector: number[] = [];
      for (let sym = 0; sym < 22; sym++) {
        for (let i = 0; i < 50; i++) {
          uniformVector.push(sym);
        }
      }
      const profile = calculateIndexOfCoincidence(uniformVector, { alphabetSize: 22 });

      expect(profile.totalCharacters).toBe(1100);
      expect(profile.ioc).toBeCloseTo(HEBREW_RANDOM_IOC, 2);
      expect(profile.classification).toBe("random");
      expect(profile.isRandom()).toBe(true);
      expect(profile.isMonoalphabetic()).toBe(false);
      expect(profile.isPolyalphabetic()).toBe(false);
    });

    it("should classify English monoalphabetic text correctly when alphabetSize = 26", () => {
      // English unigram baseline: sum p_i^2 ~ 0.068
      const sample = "THEQUICKBROWNFOXJUMPSOVERTHELAZYDOG".repeat(20);
      const profile = calculateIndexOfCoincidence(sample, { alphabetSize: 26 });

      expect(profile.normalizedIoc).toBeGreaterThan(1.0);
    });
  });

  // ─── SCENARIO 3: FRIEDMAN KEY LENGTH ESTIMATION ────────────────────────────
  describe("Scenario 3: Friedman Key Length Estimation", () => {
    it("should accurately estimate key period L=5 for polyalphabetic ciphertext", () => {
      const period5Key = [0, 3, 7, 10, 14];
      const ciphertext = createVigenereStream(period5Key, 300);

      const profile = calculateIndexOfCoincidence(ciphertext, { alphabetSize: 22 });
      const estimated = profile.estimateKeyLength();

      // Estimated key length should be approx 5 +/- 1
      expect(Math.abs(estimated - 5)).toBeLessThanOrEqual(1.0);
      expect(profile.estimatedKeyLength).toBeDefined();
      expect(Math.abs(profile.estimatedKeyLength! - 5)).toBeLessThanOrEqual(1.0);
    });

    it("should clamp estimated key length to interval [1, N]", () => {
      // Extreme monoalphabetic: all same symbol "א" -> IoC = 1.0
      const monoProfile = calculateIndexOfCoincidence("א".repeat(50), { alphabetSize: 22 });
      expect(monoProfile.estimateKeyLength()).toBe(1);

      // Boundary: N <= 1 returns 1
      const emptyProfile = calculateIndexOfCoincidence("", { alphabetSize: 22 });
      expect(emptyProfile.estimateKeyLength()).toBe(1);

      const singleProfile = calculateIndexOfCoincidence("א", { alphabetSize: 22 });
      expect(singleProfile.estimateKeyLength()).toBe(1);
    });

    it("should allow alphabetSize override in estimateKeyLength()", () => {
      const profile = calculateIndexOfCoincidence("AABBCCDDEEFFGG", { alphabetSize: 26 });
      const k26 = profile.estimateKeyLength(26);
      const k22 = profile.estimateKeyLength(22);

      expect(typeof k26).toBe("number");
      expect(typeof k22).toBe("number");
      expect(k26).toBeGreaterThanOrEqual(1);
      expect(k22).toBeGreaterThanOrEqual(1);
    });
  });

  // ─── SCENARIO 4: NORMALIZED IOC INVARIANT ──────────────────────────────────
  describe("Scenario 4: Normalized IoC Invariant", () => {
    it("should satisfy IoC_norm = c * IoC exactly for Hebrew (c=22)", () => {
      const text = "בראשית ברא אלהים את השמים ואת הארץ";
      const profile = calculateIndexOfCoincidence(text, { alphabetSize: 22 });

      expect(profile.normalizedIoc).toBeCloseTo(22 * profile.ioc, 10);
    });

    it("should satisfy IoC_norm = c * IoC exactly for English (c=26)", () => {
      const text = "HELLOWORLDTHISISACRYPTANALYSISDEMONSTRATION";
      const profile = calculateIndexOfCoincidence(text, { alphabetSize: 26 });

      expect(profile.normalizedIoc).toBeCloseTo(26 * profile.ioc, 10);
    });

    it("should exhibit normalized IoC ~ 1.0 for uniform random distribution", () => {
      const uniform = Array.from({ length: 440 }, (_, i) => i % 22);
      const profile = calculateIndexOfCoincidence(uniform, 22);

      expect(profile.normalizedIoc).toBeCloseTo(1.0, 1);
    });
  });

  // ─── SCENARIO 5: FLUENT API & CLASSIFICATION METHODS ───────────────────────
  describe("Scenario 5: Fluent API & Classification Methods", () => {
    it("should return consistent boolean flags across all classification predicates", () => {
      const monoProfile = calculateIndexOfCoincidence(makeHebrewSlice(500), 22);
      expect(monoProfile.isMonoalphabetic()).toBe(true);
      expect(monoProfile.isPolyalphabetic()).toBe(false);
      expect(monoProfile.isRandom()).toBe(false);

      const uniformVector = Array.from({ length: 440 }, (_, i) => i % 22);
      const randProfile = calculateIndexOfCoincidence(uniformVector, 22);
      expect(randProfile.isRandom()).toBe(true);
      expect(randProfile.isMonoalphabetic()).toBe(false);
      expect(randProfile.isPolyalphabetic()).toBe(false);
    });
  });

  // ─── SCENARIO 6: NATIVE ITERABLE ERGONOMICS ────────────────────────────────
  describe("Scenario 6: Native Iterable Ergonomics", () => {
    it("should support for...of iteration in descending contribution order", () => {
      // "AAABBC" (A: 3, B: 2, C: 1)
      const profile = calculateIndexOfCoincidence("AAABBC");

      const entries: CoincidenceEntry[] = [];
      for (const entry of profile) {
        entries.push(entry);
      }

      expect(entries.length).toBe(3);
      expect(entries[0]?.symbol).toBe("A");
      expect(entries[0]?.count).toBe(3);
      expect(entries[1]?.symbol).toBe("B");
      expect(entries[1]?.count).toBe(2);
      expect(entries[2]?.symbol).toBe("C");
      expect(entries[2]?.count).toBe(1);
    });

    it("should support array spread [...profile]", () => {
      const profile = calculateIndexOfCoincidence([5, 5, 8, 8, 8]);
      const entries = [...profile];

      expect(entries.length).toBe(2);
      expect(entries[0]?.symbol).toBe(8);
      expect(entries[0]?.count).toBe(3);
      expect(entries[1]?.symbol).toBe(5);
      expect(entries[1]?.count).toBe(2);
    });

    it("should guarantee sum of coincidence contributions strictly equals profile.ioc", () => {
      const text = "בראשית ברא אלהים את השמים ואת הארץ";
      const profile = calculateIndexOfCoincidence(text);

      const sumContributions = profile.entries.reduce(
        (sum, entry) => sum + entry.coincidenceContribution,
        0
      );

      expect(sumContributions).toBeCloseTo(profile.ioc, 10);
    });

    it("should support .at() indexing with positive and negative integers", () => {
      const profile = calculateIndexOfCoincidence("XXYYZ");

      expect(profile.at(0)?.symbol).toBe("X");
      expect(profile.at(-1)?.symbol).toBe("Z");
      expect(profile.at(99)).toBeUndefined();
    });
  });

  // ─── SCENARIO 7: SAFE RING MODULO INVARIANT ────────────────────────────────
  describe("Scenario 7: Safe Ring Modulo Invariant", () => {
    it("should safely project negative integers into Ring Z/22Z via safeMod22", () => {
      // -1 -> 21, -22 -> 0, -23 -> 21
      const vector = [-1, -22, -23];
      const profile = calculateIndexOfCoincidence(vector, 22);

      expect(profile.totalCharacters).toBe(3);
      expect(profile.entries.length).toBe(2); // 21 (count 2), 0 (count 1)
      const entry21 = profile.entries.find((e) => e.symbol === 21);
      expect(entry21?.count).toBe(2);
    });

    it("should safely project positive integers exceeding ring modulus", () => {
      // 22 -> 0, 45 -> 1, 43 -> 21
      const vector = [22, 45, 43];
      const profile = calculateIndexOfCoincidence(vector, 22);

      expect(profile.totalCharacters).toBe(3);
      const symbols = profile.entries.map((e) => e.symbol);
      expect(symbols).toContain(0);
      expect(symbols).toContain(1);
      expect(symbols).toContain(21);
    });

    it("should respect custom alphabet size in safeMod", () => {
      expect(safeMod(-1, 26)).toBe(25);
      expect(safeMod(27, 26)).toBe(1);
      expect(safeMod(0, 26)).toBe(0);
      expect(safeMod(-5, 0)).toBe(0);
    });
  });

  // ─── SCENARIO 8: DIAGNOSTIC INSPECTION & IMMUTABILITY ──────────────────────
  describe("Scenario 8: Diagnostic Inspection & Immutability", () => {
    it("should generate aligned toString() summary string", () => {
      const profile = calculateIndexOfCoincidence("אבגדהוזחטיכלמנסעפצקרשת", 22);
      const str = profile.toString();

      expect(str).toContain("IndexOfCoincidenceProfile");
      expect(str).toContain("IoC=");
      expect(str).toContain("norm=");
      expect(str).toContain("class=");
    });

    it("should generate structured ASCII debug table via toDebugTable()", () => {
      const profile = calculateIndexOfCoincidence("בראשית ברא");
      const table = profile.toDebugTable();

      expect(table).toContain("Index of Coincidence Profile");
      expect(table).toContain("Symbol");
      expect(table).toContain("Contribution");
      expect(table).toContain("Delta (%)");
      expect(table).toContain("Estimated Key Length");
    });

    it("should serialize to plain JSON record via toJSON()", () => {
      const profile = calculateIndexOfCoincidence("שלום שלום", 22);
      const json = profile.toJSON();

      expect(typeof json.ioc).toBe("number");
      expect(typeof json.normalizedIoc).toBe("number");
      expect(json.totalCharacters).toBe(8);
      expect(Array.isArray(json.entries)).toBe(true);
      expect(json.classification).toBe("monoalphabetic");
    });

    it("should enforce deep immutability on profile and entries", () => {
      const profile = calculateIndexOfCoincidence("אבגדה");

      expect(Object.isFrozen(profile)).toBe(true);
      expect(Object.isFrozen(profile.entries)).toBe(true);
      for (const entry of profile) {
        expect(Object.isFrozen(entry)).toBe(true);
      }
    });
  });
});
