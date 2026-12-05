import { describe, it, expect } from "bun:test";
import {
  calculateKasiskiKeyLength,
  KasiskiExaminationResult,
  safeMod22,
  safeMod,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
} from "./calculate-kasiski-key-length.ts";
import type {
  NGramRepeat,
  PeriodCandidate,
  KasiskiOptions,
  KasiskiExaminationResultInterface,
} from "./calculate-kasiski-key-length.types.ts";

/**
 * Builds a deterministic synthetic ciphertext with an n-gram embedded at exact positions.
 * Ensures all padding positions use non-interfering characters.
 */
function createSyntheticTextWithPositions(
  ngram: string,
  targetPositions: readonly number[],
  totalLength: number
): string {
  const chars = new Array<string>(totalLength);
  const fillAlphabet = "abcdefghijklmnopqrstuvwxyz";

  // Fill default background with cycling characters to avoid accidental n-gram collisions
  for (let i = 0; i < totalLength; i++) {
    chars[i] = fillAlphabet[i % fillAlphabet.length]!;
  }

  // Stamp the target n-gram at target positions
  for (const pos of targetPositions) {
    for (let j = 0; j < ngram.length; j++) {
      if (pos + j < totalLength) {
        chars[pos + j] = ngram[j]!;
      }
    }
  }

  return chars.join("");
}

describe("TB-23: calculateKasiskiKeyLength & KasiskiExaminationResult", () => {
  // ─── SCENARIO 1: CONSTRUCTION OVERLOADS & INPUT INGESTION ───────────────────
  describe("Scenario 1: Construction Overloads & Input Ingestion", () => {
    it("should compute repeated n-grams from a natural Hebrew string", () => {
      // Repeated "בראשית" in Hebrew ciphertext
      const text = "בראשיתבראאלהיםבראשיתבראאלהיםבראשית";
      const result = calculateKasiskiKeyLength(text, {
        minGramLength: 3,
        maxGramLength: 6,
        maxKeyLength: 20,
      });

      expect(result.totalRepeats).toBeGreaterThan(0);
      expect(result.repeats.length).toBeGreaterThan(0);
      const topLengths = result.topKeyLengths(3);
      expect(topLengths.length).toBeGreaterThan(0);
    });

    it("should instantiate via KasiskiExaminationResult.fromString factory", () => {
      const text = "ABCDEFXYZABCDEF";
      const result = KasiskiExaminationResult.fromString(text, {
        minGramLength: 3,
        maxGramLength: 6,
      });

      expect(result).toBeInstanceOf(KasiskiExaminationResult);
      expect(result.repeats.some((r) => r.ngram === "ABC")).toBe(true);
    });

    it("should instantiate via KasiskiExaminationResult.fromVector factory", () => {
      // [1, 19, 0] is "ברא" in Hebrew Ring Z/22Z
      const vector: readonly number[] = [1, 19, 0, 4, 5, 6, 1, 19, 0, 4, 5, 6];
      const result = KasiskiExaminationResult.fromVector(vector, {
        minGramLength: 3,
        maxGramLength: 3,
      });

      expect(result).toBeInstanceOf(KasiskiExaminationResult);
      expect(result.repeats.length).toBeGreaterThan(0);
      expect(result.repeats.some((r) => r.ngram === "ברא")).toBe(true);
    });

    it("should instantiate via direct new constructor call", () => {
      const result = new KasiskiExaminationResult("XYZABCXYZABC", {
        minGramLength: 3,
      });
      expect(result).toBeInstanceOf(KasiskiExaminationResult);
      expect(result.repeats.length).toBeGreaterThan(0);
    });

    it("should return empty result gracefully when text length N < 6", () => {
      const shortText = "אבגד";
      const result = calculateKasiskiKeyLength(shortText, { minGramLength: 3 });

      expect(result.repeats.length).toBe(0);
      expect(result.candidatePeriods.length).toBe(0);
      expect(result.bestCandidate).toBeUndefined();
      expect(result.totalRepeats).toBe(0);
      expect(result.topKeyLengths()).toEqual([]);
      expect(result.hasPeriod(3)).toBe(false);
      expect(result.at(0)).toBeUndefined();
      expect(result.toString()).toBe("KasiskiResult(repeats=0, bestPeriod=none, confidence=0.00)");
    });

    it("should normalize whitespace and Hebrew sofit terminal letters when configured", () => {
      // Final nun ן -> base nun נ, Final mem ם -> base mem מ
      const textWithSofit = "שלום   עולם   שלום   עולם";
      const result = calculateKasiskiKeyLength(textWithSofit, {
        minGramLength: 3,
        maxGramLength: 4,
        ignoreWhitespace: true,
        normalizeSofit: true,
      });

      expect(result.repeats.length).toBeGreaterThan(0);
      // "שלומ" should be present instead of "שלום"
      expect(result.repeats.some((r) => r.ngram.includes("שלומ"))).toBe(true);
    });
  });

  // ─── SCENARIO 2: INTERVAL CALCULATION & FACTORIZATION ────────────────────────
  describe("Scenario 2: Interval Calculation & Factorization", () => {
    it("should calculate exact pairwise intervals [15, 30, 15] for positions [0, 15, 30]", () => {
      // 3 occurrences of 3-gram "XYZ" at positions 0, 15, and 30
      const text = createSyntheticTextWithPositions("XYZ", [0, 15, 30], 40);

      const result = calculateKasiskiKeyLength(text, {
        minGramLength: 3,
        maxGramLength: 3,
        maxKeyLength: 20,
      });

      const xyzRepeat = result.repeats.find((r) => r.ngram === "XYZ");
      expect(xyzRepeat).toBeDefined();
      expect(xyzRepeat?.positions).toEqual([0, 15, 30]);

      // Pairwise intervals:
      // (15 - 0) = 15, (30 - 0) = 30, (30 - 15) = 15
      expect(xyzRepeat?.intervals).toEqual([15, 30, 15]);

      // Both 3 and 5 divide 15, 30, 15 -> must be recognized as candidate periods
      expect(result.hasPeriod(3)).toBe(true);
      expect(result.hasPeriod(5)).toBe(true);
      expect(result.hasPeriod(15)).toBe(true);

      const period3 = result.candidatePeriods.find((c) => c.period === 3);
      const period5 = result.candidatePeriods.find((c) => c.period === 5);
      const period15 = result.candidatePeriods.find((c) => c.period === 15);

      expect(period3?.hitCount).toBe(3);
      expect(period5?.hitCount).toBe(3);
      expect(period15?.hitCount).toBe(3);
    });
  });

  // ─── SCENARIO 3: PERIOD CANDIDATE SCORING & RANKING ─────────────────────────
  describe("Scenario 3: Period Candidate Scoring & Ranking", () => {
    it("should score candidate periods by divisor hits and normalize confidences to 1.0", () => {
      const text = createSyntheticTextWithPositions("QWERTY", [0, 12, 24, 36], 60);

      const result = calculateKasiskiKeyLength(text, {
        minGramLength: 4,
        maxGramLength: 6,
        maxKeyLength: 20,
      });

      expect(result.candidatePeriods.length).toBeGreaterThan(0);

      // Verify candidates are sorted descending by hitCount
      for (let i = 0; i < result.candidatePeriods.length - 1; i++) {
        const current = result.candidatePeriods[i]!;
        const next = result.candidatePeriods[i + 1]!;
        expect(current.hitCount).toBeGreaterThanOrEqual(next.hitCount);
      }

      // Verify sum of confidence values equals 1.0 +- 1e-6
      const confidenceSum = result.candidatePeriods.reduce(
        (sum, candidate) => sum + candidate.confidence,
        0
      );
      expect(Math.abs(confidenceSum - 1.0)).toBeLessThan(1e-6);

      // Best candidate should match highest hit count
      expect(result.bestCandidate).toBeDefined();
      expect(result.bestCandidate?.period).toBe(result.candidatePeriods[0]?.period);
      expect(result.bestCandidate?.hitCount).toBe(result.candidatePeriods[0]?.hitCount);
    });

    it("should identify true period 5 in a polyalphabetic Vigenère ciphertext", () => {
      // 10-letter Hebrew phrase repeating at multiples of key length 5 (phase-aligned)
      const phrase = "שלוםעליכמה"; // 10 letters
      const plaintext = phrase + phrase + phrase + phrase; // 40 letters
      const key = [3, 7, 11, 2, 5]; // period 5
      const keyLen = key.length;

      // Encrypt over Ring Z/22Z
      const polyChars: string[] = [];
      for (let i = 0; i < plaintext.length; i++) {
        const ch = plaintext[i]!;
        const ptIdx = STANDARD_HEBREW_ALPHABET_22.indexOf(ch);
        const shift = key[i % keyLen]!;
        const ctIdx = safeMod22(ptIdx + shift);
        polyChars.push(STANDARD_HEBREW_ALPHABET_22[ctIdx]!);
      }
      const polyCiphertext = polyChars.join("");

      const result = calculateKasiskiKeyLength(polyCiphertext, {
        minGramLength: 3,
        maxGramLength: 5,
        maxKeyLength: 15,
      });

      expect(result.hasPeriod(5)).toBe(true);
      const top3 = result.topKeyLengths(3);
      expect(top3.includes(5)).toBe(true);
    });
  });

  // ─── SCENARIO 4: FLUENT API & PERIOD QUERIES ─────────────────────────────────
  describe("Scenario 4: Fluent API & Period Queries", () => {
    it("should return top key lengths with limit and default limit", () => {
      const text = createSyntheticTextWithPositions("TESTING", [0, 10, 20, 30], 50);
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3 });

      const top2 = result.topKeyLengths(2);
      expect(top2.length).toBeLessThanOrEqual(2);

      const defaultTop = result.topKeyLengths();
      expect(defaultTop.length).toBeLessThanOrEqual(10);
      expect(defaultTop.length).toBeGreaterThan(0);

      // Limit 0 or negative
      expect(result.topKeyLengths(0)).toEqual([]);
      expect(result.topKeyLengths(-5)).toEqual([]);
    });

    it("should correctly answer hasPeriod queries", () => {
      const text = createSyntheticTextWithPositions("PATTERN", [0, 8, 16], 30);
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3 });

      expect(result.hasPeriod(8)).toBe(true);
      expect(result.hasPeriod(4)).toBe(true);
      expect(result.hasPeriod(2)).toBe(true);
      expect(result.hasPeriod(99)).toBe(false);
    });

    it("should support positive and negative indexing via at()", () => {
      const text = "ABCXYZDEFABCXYZGHIABCXYZJKL";
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3 });

      expect(result.repeats.length).toBeGreaterThan(0);
      const first = result.at(0);
      expect(first).toBeDefined();
      expect(first).toEqual(result.repeats[0]);

      const last = result.at(-1);
      expect(last).toBeDefined();
      expect(last).toEqual(result.repeats[result.repeats.length - 1]);

      const outOfBounds = result.at(9999);
      expect(outOfBounds).toBeUndefined();
    });
  });

  // ─── SCENARIO 5: NATIVE ITERABLE ERGONOMICS ──────────────────────────────────
  describe("Scenario 5: Native Iterable Ergonomics", () => {
    it("should iterate over repeating n-grams via for...of", () => {
      const text = "HELLOWORLDHELLOWORLD";
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3 });

      const iterated: NGramRepeat[] = [];
      for (const repeat of result) {
        iterated.push(repeat);
      }

      expect(iterated.length).toBe(result.repeats.length);
      expect(iterated).toEqual([...result.repeats]);
    });

    it("should support array spread [...result] and destructuring", () => {
      const text = "HELLOWORLDHELLOWORLD";
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3 });

      const spreadArray = [...result];
      expect(spreadArray.length).toBe(result.repeats.length);

      const [firstRepeat, secondRepeat] = result;
      expect(firstRepeat).toBeDefined();
      if (spreadArray.length > 1) {
        expect(secondRepeat).toBeDefined();
      }
    });
  });

  // ─── SCENARIO 6: SAFE RING MODULO INVARIANT ──────────────────────────────────
  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should safely wrap negative numbers into Ring Z/22Z via safeMod22", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
    });

    it("should safely wrap general modulus via safeMod", () => {
      expect(safeMod(27, 26)).toBe(1);
      expect(safeMod(-1, 26)).toBe(25);
      expect(safeMod(0, 26)).toBe(0);
      expect(safeMod(15, 0)).toBe(0);
      expect(safeMod(15, -5)).toBe(0);
    });

    it("should ingest numerical vectors with negative values and wrap safely into Ring Z/22Z", () => {
      // [-21, -3, -22] wrapped into Ring Z/22Z is [1, 19, 0] -> "ברא"
      const vector: readonly number[] = [
        -21, -3, -22, 5, 6, 7,
        -21, -3, -22, 5, 6, 7,
      ];
      const result = KasiskiExaminationResult.fromVector(vector, {
        minGramLength: 3,
        maxGramLength: 3,
      });

      expect(result.repeats.length).toBeGreaterThan(0);
      const braRepeat = result.repeats.find((r) => r.ngram === "ברא");
      expect(braRepeat).toBeDefined();
      expect(braRepeat?.positions).toEqual([0, 6]);
      expect(braRepeat?.intervals).toEqual([6]);
    });
  });

  // ─── SCENARIO 7: BOUNDARY HANDLING & OVERLAPS ────────────────────────────────
  describe("Scenario 7: Boundary Handling & Overlaps", () => {
    it("should handle overlapping n-grams without duplicate counting or infinite loops", () => {
      // Overlapping "AAA" in "AAAAAA" (indices 0, 1, 2, 3)
      const text = "AAAAAA";
      const result = calculateKasiskiKeyLength(text, {
        minGramLength: 3,
        maxGramLength: 3,
      });

      expect(result.repeats.length).toBe(1);
      const repeat = result.repeats[0]!;
      expect(repeat.ngram).toBe("AAA");
      expect(repeat.positions).toEqual([0, 1, 2, 3]);
      // Pairwise intervals: 1, 2, 3, 1, 2, 1
      expect(repeat.intervals).toEqual([1, 2, 3, 1, 2, 1]);
    });

    it("should return empty result for empty string or vector", () => {
      const emptyStrResult = calculateKasiskiKeyLength("");
      expect(emptyStrResult.repeats.length).toBe(0);
      expect(emptyStrResult.candidatePeriods.length).toBe(0);

      const emptyVecResult = KasiskiExaminationResult.fromVector([]);
      expect(emptyVecResult.repeats.length).toBe(0);
      expect(emptyVecResult.candidatePeriods.length).toBe(0);
    });

    it("should return empty result when no repeating n-grams exist", () => {
      // String with all unique characters
      const uniqueText = "abcdefghijklmnop";
      const result = calculateKasiskiKeyLength(uniqueText, { minGramLength: 3 });

      expect(result.repeats.length).toBe(0);
      expect(result.candidatePeriods.length).toBe(0);
      expect(result.bestCandidate).toBeUndefined();
    });

    it("should handle invalid options gracefully (minGramLength > maxGramLength)", () => {
      const result = calculateKasiskiKeyLength("ABCDEFXYZABCDEF", {
        minGramLength: 6,
        maxGramLength: 3,
      });

      expect(result.repeats.length).toBe(0);
      expect(result.candidatePeriods.length).toBe(0);
    });
  });

  // ─── SCENARIO 8: DIAGNOSTIC INSPECTION ───────────────────────────────────────
  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should format concise single-line summary with toString()", () => {
      const text = createSyntheticTextWithPositions("ABC", [0, 10, 20], 35);
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3, maxGramLength: 3 });

      const str = result.toString();
      expect(str).toMatch(/^KasiskiResult\(repeats=\d+, bestPeriod=\d+, confidence=0\.\d{2}\)$/);
    });

    it("should format tabular ASCII table with toDebugTable()", () => {
      const text = createSyntheticTextWithPositions("GHI", [0, 8, 16], 30);
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3, maxGramLength: 3 });

      const table = result.toDebugTable();
      expect(table).toContain("Kasiski Examination Result");
      expect(table).toContain("N-Gram");
      expect(table).toContain("Candidate Periods");
      expect(table).toContain("Best Candidate");
    });

    it("should produce valid plain JSON representation with toJSON()", () => {
      const text = createSyntheticTextWithPositions("XYZ", [0, 12, 24], 40);
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3, maxGramLength: 3 });

      const json = result.toJSON();
      expect(json).toHaveProperty("repeats");
      expect(json).toHaveProperty("candidatePeriods");
      expect(json).toHaveProperty("bestCandidate");
      expect(json).toHaveProperty("totalRepeats");

      expect(Array.isArray(json["repeats"])).toBe(true);
      expect(Array.isArray(json["candidatePeriods"])).toBe(true);
    });

    it("should enforce deep immutability on returned structures", () => {
      const text = "ABCDEFXYZABCDEFXYZ";
      const result = calculateKasiskiKeyLength(text, { minGramLength: 3 });

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.repeats)).toBe(true);
      expect(Object.isFrozen(result.candidatePeriods)).toBe(true);
      if (result.repeats.length > 0) {
        expect(Object.isFrozen(result.repeats[0])).toBe(true);
        expect(Object.isFrozen(result.repeats[0]?.positions)).toBe(true);
        expect(Object.isFrozen(result.repeats[0]?.intervals)).toBe(true);
      }
      if (result.candidatePeriods.length > 0) {
        expect(Object.isFrozen(result.candidatePeriods[0])).toBe(true);
      }
    });
  });
});
