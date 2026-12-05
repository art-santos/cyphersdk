import { describe, expect, it } from "bun:test";
import {
  calculateEntropyAndDivergence,
  EntropyDivergenceProfile,
  HEBREW_LETTER_FREQUENCIES_22,
  ENGLISH_LETTER_FREQUENCIES_26,
  safeMod22,
  safeMod,
} from "./calculate-entropy-divergence.ts";
import type {
  SymbolDivergenceEntry,
  EntropyOptions,
} from "./calculate-entropy-divergence.types.ts";

describe("TB-25: calculateEntropyAndDivergence & EntropyDivergenceProfile", () => {
  // ─── SCENARIO 1: CONSTRUCTION OVERLOADS & INPUT INGESTION ───────────────────
  describe("Scenario 1: Construction Overloads & Input Ingestion", () => {
    it("should compute exact Shannon entropy in bits and KL divergence from Hebrew text", () => {
      // Genesis 1:1: "בראשית ברא אלהים את השמים ואת הארץ"
      const text = "בראשית ברא אלהים את השמים ואת הארץ";
      const profile = calculateEntropyAndDivergence(text, {
        alphabetSize: 22,
        referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
        epsilon: 1e-6,
      });

      expect(profile.totalCharacters).toBe(28);
      expect(profile.shannonEntropy).toBeGreaterThan(3.0);
      expect(profile.shannonEntropy).toBeLessThanOrEqual(Math.log2(22));
      expect(profile.klDivergence).toBeGreaterThanOrEqual(0.0);
      expect(profile.maxEntropy).toBeCloseTo(Math.log2(22), 5);
      expect(profile.entropyRatio).toBeGreaterThan(0.6);
      expect(profile.entropyRatio).toBeLessThanOrEqual(1.0);
    });

    it("should compute exact entropy and KL divergence from numerical token vector in Ring Z/22Z", () => {
      const vector = [1, 19, 0, 21, 9, 21, 1, 19, 0];
      const profile = EntropyDivergenceProfile.fromVector(vector);

      expect(profile.totalCharacters).toBe(9);
      expect(profile.shannonEntropy).toBeGreaterThan(0.0);
      expect(profile.shannonEntropy).toBeLessThanOrEqual(Math.log2(22));
      expect(profile.klDivergence).toBeGreaterThanOrEqual(0.0);
      expect(profile.maxEntropy).toBeCloseTo(Math.log2(22), 5);
    });

    it("should support construction via static fromString method", () => {
      const profile = EntropyDivergenceProfile.fromString("בראשית ברא");

      expect(profile.totalCharacters).toBe(9);
      expect(profile.shannonEntropy).toBeGreaterThan(0.0);
      expect(profile.entries.length).toBeGreaterThan(0);
    });

    it("should support direct class instantiation with new keyword", () => {
      const profile = new EntropyDivergenceProfile("בראשית");

      expect(profile.totalCharacters).toBe(6);
      expect(profile.shannonEntropy).toBeGreaterThan(0.0);
    });

    it("should gracefully handle empty string input without NaN or -Infinity", () => {
      const profile = calculateEntropyAndDivergence("");

      expect(profile.totalCharacters).toBe(0);
      expect(profile.shannonEntropy).toBe(0.0);
      expect(profile.maxEntropy).toBeCloseTo(Math.log2(22), 5);
      expect(profile.entropyRatio).toBe(0.0);
      expect(profile.klDivergence).toBe(0.0);
      expect(profile.perplexity).toBe(1.0);
      expect(profile.entries).toEqual([]);
      expect(profile.at(0)).toBeUndefined();
      expect(profile.isNaturalLanguage()).toBe(false);
      expect(Number.isNaN(profile.shannonEntropy)).toBe(false);
      expect(Number.isNaN(profile.klDivergence)).toBe(false);
    });

    it("should gracefully handle empty vector input without NaN or -Infinity", () => {
      const profile = calculateEntropyAndDivergence([]);

      expect(profile.totalCharacters).toBe(0);
      expect(profile.shannonEntropy).toBe(0.0);
      expect(profile.klDivergence).toBe(0.0);
      expect(profile.perplexity).toBe(1.0);
      expect(profile.entries).toEqual([]);
      expect(profile.at(0)).toBeUndefined();
    });
  });

  // ─── SCENARIO 2: SHANNON ENTROPY BOUNDS & INVARIANTS ────────────────────────
  describe("Scenario 2: Shannon Entropy Bounds & Invariants", () => {
    it("should yield maximum entropy H(X) = log2(22) for uniform distribution over 22 Hebrew letters", () => {
      // 22 distinct Hebrew consonants exactly once
      const uniformText = "אבגדהוזחטיכלמנסעפצקרשת";
      const profile = calculateEntropyAndDivergence(uniformText, { alphabetSize: 22 });

      const expectedMaxEntropy = Math.log2(22); // ~4.4594316 bits
      expect(profile.totalCharacters).toBe(22);
      expect(profile.shannonEntropy).toBeCloseTo(expectedMaxEntropy, 6);
      expect(profile.maxEntropy).toBeCloseTo(expectedMaxEntropy, 6);
      expect(profile.entropyRatio).toBeCloseTo(1.0, 6);
      expect(profile.perplexity).toBeCloseTo(22.0, 4);
    });

    it("should yield H(X) = 0.0 bits for degenerate single-letter repeated text", () => {
      const degenerateText = "אאאאאאאאאא";
      const profile = calculateEntropyAndDivergence(degenerateText, { alphabetSize: 22 });

      expect(profile.totalCharacters).toBe(10);
      expect(profile.shannonEntropy).toBe(0.0);
      expect(profile.entropyRatio).toBe(0.0);
      expect(profile.perplexity).toBe(1.0);
    });

    it("should maintain entropy ratio strictly bounded in [0.0, 1.0]", () => {
      const texts = [
        "א",
        "אא",
        "אב",
        "אבג",
        "בראשית ברא אלהים את השמים ואת הארץ",
        "אבגדהוזחטיכלמנסעפצקרשת",
      ];

      for (const text of texts) {
        const p = calculateEntropyAndDivergence(text);
        expect(p.entropyRatio).toBeGreaterThanOrEqual(0.0);
        expect(p.entropyRatio).toBeLessThanOrEqual(1.0);
        expect(p.shannonEntropy).toBeGreaterThanOrEqual(0.0);
        expect(p.shannonEntropy).toBeLessThanOrEqual(p.maxEntropy + 1e-9);
      }
    });
  });

  // ─── SCENARIO 3: KULLBACK-LEIBLER DIVERGENCE NON-NEGATIVITY ──────────────────
  describe("Scenario 3: Kullback-Leibler Divergence Non-Negativity", () => {
    it("should guarantee D_KL(P || Q) >= 0.0 under Gibbs inequality for any input", () => {
      const testInputs: (string | readonly number[])[] = [
        "אבגדהוזחטי",
        "בראשית ברא אלהים",
        "ששששששששש",
        [0, 1, 2, 3, 4, 5],
        [1, 1, 1, 1],
        [21, 20, 19, 18, 17, 16],
      ];

      for (const input of testInputs) {
        const profile = calculateEntropyAndDivergence(input);
        expect(profile.klDivergence).toBeGreaterThanOrEqual(0.0);
      }
    });

    it("should yield D_KL(P || P) approx 0.0 when observed distribution matches reference exactly", () => {
      const customReference: Record<string, number> = {
        A: 0.5,
        B: 0.25,
        C: 0.25,
      };

      // Input with 2 'A's, 1 'B', 1 'C' => exactly matches reference probabilities
      const text = "AABC";
      const profile = calculateEntropyAndDivergence(text, {
        alphabetSize: 3,
        referenceDistribution: customReference,
        epsilon: 1e-6,
      });

      expect(profile.klDivergence).toBeCloseTo(0.0, 4);
    });

    it("should handle degenerate single-letter text without division by zero or NaN in KL divergence", () => {
      const profile = calculateEntropyAndDivergence("תתתתתת", {
        referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
        epsilon: 1e-6,
      });

      expect(Number.isFinite(profile.klDivergence)).toBe(true);
      expect(profile.klDivergence).toBeGreaterThan(0.0);
    });
  });

  // ─── SCENARIO 4: PERPLEXITY CALCULATION ──────────────────────────────────────
  describe("Scenario 4: Perplexity Calculation", () => {
    it("should compute perplexity exactly equal to 2^{H(X)}", () => {
      const profile = calculateEntropyAndDivergence("בראשית ברא אלהים");
      const expectedPerplexity = Math.pow(2, profile.shannonEntropy);

      expect(profile.perplexity).toBeCloseTo(expectedPerplexity, 6);
    });

    it("should yield perplexity 1.0 when H(X) = 0.0", () => {
      const profile = calculateEntropyAndDivergence("מממממ");
      expect(profile.shannonEntropy).toBe(0.0);
      expect(profile.perplexity).toBe(1.0);
    });

    it("should yield perplexity m when H(X) = log2(m)", () => {
      const uniformText = "אבגדהוזחטיכלמנסעפצקרשת";
      const profile = calculateEntropyAndDivergence(uniformText);
      expect(profile.perplexity).toBeCloseTo(22.0, 4);
    });
  });

  // ─── SCENARIO 5: FLUENT API & LINGUISTIC CLASSIFICATION ─────────────────────
  describe("Scenario 5: Fluent API & Linguistic Classification", () => {
    it("should classify authentic Biblical Hebrew as natural language and random cipher noise as false", () => {
      // Authentic Biblical Hebrew passage (Genesis 1:1-3)
      const authenticPassage =
        "בראשית ברא אלהים את השמים ואת הארץ והארץ היתה תהו ובהו וחשך על פני תהום ורוח אלהים מרחפת על פני המים ויאמר אלהים יהי אור ויהי אור";
      const authenticProfile = calculateEntropyAndDivergence(authenticPassage);

      // Unnatural text dominated by extremely rare letters (ז: 0.009, ט: 0.011, ס: 0.009, צ: 0.013)
      const abnormalCipher = "זטסצזטסצזטסצזטסצזטסצזטסצזטסצזטסצ";
      const abnormalProfile = calculateEntropyAndDivergence(abnormalCipher);

      expect(authenticProfile.klDivergence).toBeLessThan(abnormalProfile.klDivergence);
      expect(authenticProfile.isNaturalLanguage(0.4)).toBe(true);
      expect(abnormalProfile.isNaturalLanguage(0.4)).toBe(false);
    });

    it("should support default threshold in isNaturalLanguage", () => {
      const authenticPassage =
        "בראשית ברא אלהים את השמים ואת הארץ והארץ היתה תהו ובהו וחשך על פני תהום ורוח אלהים מרחפת על פני המים ויאמר אלהים יהי אור ויהי אור";
      const profile = calculateEntropyAndDivergence(authenticPassage);

      expect(profile.isNaturalLanguage()).toBe(true);
    });
  });

  // ─── SCENARIO 6: NATIVE ITERABLE ERGONOMICS ─────────────────────────────────
  describe("Scenario 6: Native Iterable Ergonomics", () => {
    it("should support for...of iteration yielding SymbolDivergenceEntry objects", () => {
      const profile = calculateEntropyAndDivergence("בראשית ברא");
      const collected: SymbolDivergenceEntry[] = [];

      for (const entry of profile) {
        collected.push(entry);
        expect(typeof entry.symbol === "string" || typeof entry.symbol === "number").toBe(true);
        expect(entry.count).toBeGreaterThanOrEqual(0);
        expect(entry.probability).toBeGreaterThanOrEqual(0.0);
        expect(entry.probability).toBeLessThanOrEqual(1.0);
        expect(entry.expectedProbability).toBeGreaterThanOrEqual(0.0);
        expect(Number.isFinite(entry.klContribution)).toBe(true);
      }

      expect(collected.length).toBe(profile.entries.length);
      expect(collected.length).toBe(22);
    });

    it("should support array spread operator [...profile]", () => {
      const profile = calculateEntropyAndDivergence("בראשית");
      const unpacked = [...profile];

      expect(Array.isArray(unpacked)).toBe(true);
      expect(unpacked.length).toBe(22);
      expect(unpacked[0]).toEqual(profile.entries[0]!);
    });

    it("should support at() indexing with positive and negative indices", () => {
      const profile = calculateEntropyAndDivergence("בראשית ברא");

      const first = profile.at(0);
      const last = profile.at(-1);
      const outOfBounds = profile.at(999);

      expect(first).toBeDefined();
      expect(last).toBeDefined();
      expect(outOfBounds).toBeUndefined();
      expect(first).toEqual(profile.entries[0]);
      expect(last).toEqual(profile.entries[profile.entries.length - 1]);
    });

    it("should verify that sum of per-symbol klContribution matches total klDivergence", () => {
      const profile = calculateEntropyAndDivergence("בראשית ברא אלהים");
      const summedContributions = profile.entries.reduce((sum, e) => sum + e.klContribution, 0);

      expect(summedContributions).toBeCloseTo(profile.klDivergence, 5);
    });
  });

  // ─── SCENARIO 7: SAFE RING MODULO INVARIANT ─────────────────────────────────
  describe("Scenario 7: Safe Ring Modulo Invariant", () => {
    it("should wrap negative and out-of-range integers into Ring Z/22Z via ((n % 22) + 22) % 22", () => {
      // -1 -> 21, 23 -> 1, -22 -> 0, 44 -> 0, -45 -> 21
      const vector = [-1, 23, -22, 44, -45];
      const profile = calculateEntropyAndDivergence(vector);

      expect(profile.totalCharacters).toBe(5);

      // Verify all symbols in entries are in [0, 21]
      for (const entry of profile.entries) {
        if (typeof entry.symbol === "number") {
          expect(entry.symbol).toBeGreaterThanOrEqual(0);
          expect(entry.symbol).toBeLessThan(22);
        }
      }

      // Symbol 21 occurred twice (-1 and -45)
      const entry21 = profile.entries.find(e => e.symbol === 21);
      expect(entry21?.count).toBe(2);

      // Symbol 0 occurred twice (-22 and 44)
      const entry0 = profile.entries.find(e => e.symbol === 0);
      expect(entry0?.count).toBe(2);

      // Symbol 1 occurred once (23)
      const entry1 = profile.entries.find(e => e.symbol === 1);
      expect(entry1?.count).toBe(1);
    });

    it("should verify safeMod22 and safeMod helper invariants", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-45)).toBe(21);

      expect(safeMod(-1, 26)).toBe(25);
      expect(safeMod(27, 26)).toBe(1);
      expect(safeMod(0, 0)).toBe(0);
    });
  });

  // ─── SCENARIO 8: DIAGNOSTIC INSPECTION & FORMATTING ─────────────────────────
  describe("Scenario 8: Diagnostic Inspection & Formatting", () => {
    it("should format a concise single-line summary via toString()", () => {
      const profile = calculateEntropyAndDivergence("בראשית ברא אלהים");
      const summary = profile.toString();

      expect(summary).toContain("EntropyDivergenceProfile(");
      expect(summary).toContain("bits");
      expect(summary).toContain("D_KL=");
      expect(summary).toContain("perplexity=");
    });

    it("should format an aligned ASCII table via toDebugTable()", () => {
      const profile = calculateEntropyAndDivergence("בראשית ברא");
      const table = profile.toDebugTable();

      expect(table).toContain("Entropy & KL Divergence Profile");
      expect(table).toContain("Symbol | Count | Observed P(x) | Expected Q(x) | KL Contribution (bits)");
      expect(table).toContain("Shannon Entropy:");
      expect(table).toContain("KL Divergence D_KL:");
    });

    it("should produce a clean JSON-serializable record via toJSON()", () => {
      const profile = calculateEntropyAndDivergence("בראשית");
      const json = profile.toJSON();

      expect(json).toHaveProperty("shannonEntropy");
      expect(json).toHaveProperty("maxEntropy");
      expect(json).toHaveProperty("entropyRatio");
      expect(json).toHaveProperty("klDivergence");
      expect(json).toHaveProperty("perplexity");
      expect(json).toHaveProperty("totalCharacters");
      expect(json).toHaveProperty("entries");
      expect(Array.isArray(json.entries)).toBe(true);

      const serialized = JSON.stringify(json);
      expect(typeof serialized).toBe("string");
      expect(serialized.length).toBeGreaterThan(50);
    });

    it("should enforce deep immutability on profile and entries", () => {
      const profile = calculateEntropyAndDivergence("בראשית");

      expect(Object.isFrozen(profile)).toBe(true);
      expect(Object.isFrozen(profile.entries)).toBe(true);
      if (profile.entries.length > 0) {
        expect(Object.isFrozen(profile.entries[0])).toBe(true);
      }
    });

    it("should support English 26-letter frequency distribution via options", () => {
      const englishText = "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG";
      const profile = calculateEntropyAndDivergence(englishText, {
        alphabetSize: 26,
        referenceDistribution: ENGLISH_LETTER_FREQUENCIES_26,
      });

      expect(profile.maxEntropy).toBeCloseTo(Math.log2(26), 5);
      expect(profile.shannonEntropy).toBeGreaterThan(3.5);
      expect(profile.klDivergence).toBeGreaterThanOrEqual(0.0);
    });
  });
});
