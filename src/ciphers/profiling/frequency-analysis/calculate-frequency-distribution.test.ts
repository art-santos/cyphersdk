import { describe, it, expect } from "bun:test";
import {
  calculateFrequencyDistribution,
  FrequencyDistributionProfile,
  HEBREW_LETTER_FREQUENCIES_22,
  ENGLISH_LETTER_FREQUENCIES_26,
} from "./calculate-frequency-distribution.ts";
import type {
  FrequencyEntry,
  FrequencyAnalysisOptions,
} from "./calculate-frequency-distribution.types.ts";

describe("TB-21: calculateFrequencyDistribution & FrequencyDistributionProfile", () => {
  // ─── SCENARIO 1: CONSTRUCTION OVERLOADS & INPUT INGESTION ───────────────────
  describe("Scenario 1: Construction Overloads & Input Ingestion", () => {
    it("should compute exact frequencies from a Hebrew consonantal text", () => {
      // "בראשית ברא" has letters: ב, ר, א, ש, י, ת, ב, ר, א (9 letters)
      // ב: 2, ר: 2, א: 2, ש: 1, י: 1, ת: 1
      const text = "בראשית ברא";
      const profile = calculateFrequencyDistribution(text);

      expect(profile.totalCount).toBe(9);
      expect(profile.distinctSymbols).toBe(6);

      expect(profile.getFrequency("ב")).toBeCloseTo(2 / 9, 5);
      expect(profile.getFrequency("ר")).toBeCloseTo(2 / 9, 5);
      expect(profile.getFrequency("א")).toBeCloseTo(2 / 9, 5);
      expect(profile.getFrequency("ש")).toBeCloseTo(1 / 9, 5);
      expect(profile.getFrequency("י")).toBeCloseTo(1 / 9, 5);
      expect(profile.getFrequency("ת")).toBeCloseTo(1 / 9, 5);
    });

    it("should compute exact frequencies from a numerical token vector in Ring Z/22Z", () => {
      const vector = [1, 19, 0, 21, 9, 21, 1, 19, 0];
      // 0: 2, 1: 2, 9: 1, 19: 2, 21: 2 => total 9 tokens
      const profile = calculateFrequencyDistribution(vector);

      expect(profile.totalCount).toBe(9);
      expect(profile.distinctSymbols).toBe(5);
      expect(profile.getFrequency(0)).toBeCloseTo(2 / 9, 5);
      expect(profile.getFrequency(1)).toBeCloseTo(2 / 9, 5);
      expect(profile.getFrequency(19)).toBeCloseTo(2 / 9, 5);
      expect(profile.getFrequency(21)).toBeCloseTo(2 / 9, 5);
      expect(profile.getFrequency(9)).toBeCloseTo(1 / 9, 5);
    });

    it("should gracefully handle empty string input without errors or division by zero", () => {
      const profile = calculateFrequencyDistribution("");

      expect(profile.totalCount).toBe(0);
      expect(profile.distinctSymbols).toBe(0);
      expect(profile.frequencies).toEqual([]);
      expect(profile.getFrequency("א")).toBe(0);
      expect(profile.topN(5)).toEqual([]);
    });

    it("should gracefully handle empty vector input without errors or division by zero", () => {
      const profile = calculateFrequencyDistribution([]);

      expect(profile.totalCount).toBe(0);
      expect(profile.distinctSymbols).toBe(0);
      expect(profile.frequencies).toEqual([]);
      expect(profile.getFrequency(0)).toBe(0);
    });

    it("should instantiate via FrequencyDistributionProfile.fromString static factory", () => {
      const profile = FrequencyDistributionProfile.fromString("שלום");
      expect(profile.totalCount).toBe(4);
      expect(profile.distinctSymbols).toBe(4);
      expect(profile.getFrequency("ש")).toBe(0.25);
    });

    it("should instantiate via FrequencyDistributionProfile.fromVector static factory", () => {
      const profile = FrequencyDistributionProfile.fromVector([0, 1, 2, 0]);
      expect(profile.totalCount).toBe(4);
      expect(profile.distinctSymbols).toBe(3);
      expect(profile.getFrequency(0)).toBe(0.5);
    });
  });

  // ─── SCENARIO 2: RELATIVE FREQUENCY INVARIANT ──────────────────────────────
  describe("Scenario 2: Relative Frequency Invariant", () => {
    it("should satisfy relative frequencies summing to 1.0 ± 1e-6 for arbitrary text", () => {
      const text = "בראשית ברא אלהים את השמים ואת הארץ";
      const profile = calculateFrequencyDistribution(text);

      const sumRelative = profile.frequencies.reduce(
        (acc, entry) => acc + entry.relativeFrequency,
        0
      );
      expect(sumRelative).toBeCloseTo(1.0, 6);

      const sumPercentage = profile.frequencies.reduce(
        (acc, entry) => acc + entry.percentage,
        0
      );
      expect(sumPercentage).toBeCloseTo(100.0, 4);
    });

    it("should satisfy relative frequencies summing to 1.0 ± 1e-6 for numerical vectors", () => {
      const vector = [3, 7, 7, 11, 14, 14, 14, 18, 20, 21];
      const profile = calculateFrequencyDistribution(vector);

      const sumRelative = profile.frequencies.reduce(
        (acc, entry) => acc + entry.relativeFrequency,
        0
      );
      expect(sumRelative).toBeCloseTo(1.0, 6);
    });

    it("should guarantee percentage equals relativeFrequency * 100 for all entries", () => {
      const profile = calculateFrequencyDistribution("אבגדהוזחטיכלמנסעפצקרשת");
      for (const entry of profile) {
        expect(entry.percentage).toBeCloseTo(entry.relativeFrequency * 100, 6);
        expect(entry.count).toBe(1);
        expect(entry.relativeFrequency).toBeCloseTo(1 / 22, 6);
      }
    });
  });

  // ─── SCENARIO 3: PEARSON CHI-SQUARED GOODNESS-OF-FIT ────────────────────────
  describe("Scenario 3: Pearson Chi-Squared Goodness-of-Fit", () => {
    it("should compute chi-squared statistic and degrees of freedom against HEBREW_LETTER_FREQUENCIES_22", () => {
      // Build a synthetic Hebrew corpus that closely follows HEBREW_LETTER_FREQUENCIES_22
      const N = 1000;
      const letters: string[] = [];
      for (const [letter, freq] of Object.entries(HEBREW_LETTER_FREQUENCIES_22)) {
        const count = Math.round(N * freq);
        for (let i = 0; i < count; i++) {
          letters.push(letter);
        }
      }

      const profile = calculateFrequencyDistribution(letters.join(""), {
        referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
        alpha: 0.05,
      });

      expect(profile.degreesOfFreedom).toBe(21);
      expect(profile.criticalValue).toBeCloseTo(32.67, 1);
      expect(profile.chiSquared).toBeDefined();
      expect(profile.chiSquared!).toBeLessThanOrEqual(profile.criticalValue!);
      expect(profile.isMatch).toBe(true);
    });

    it("should reject goodness-of-fit for a uniform or mismatched distribution", () => {
      // Uniform distribution across 22 letters does NOT match Hebrew natural distribution
      const uniformText = "אבגדהוזחטיכלמנסעפצקרשת".repeat(20);
      const profile = calculateFrequencyDistribution(uniformText, {
        referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
        alpha: 0.05,
      });

      expect(profile.degreesOfFreedom).toBe(21);
      expect(profile.chiSquared).toBeDefined();
      expect(profile.chiSquared!).toBeGreaterThan(32.67);
      expect(profile.isMatch).toBe(false);
    });

    it("should support ad-hoc chiSquaredAgainst and isConsistentWith queries", () => {
      const text = "EEEEEEEEEEETTTTTTTTAAAAAAA";
      const profile = calculateFrequencyDistribution(text);

      const chi2 = profile.chiSquaredAgainst(ENGLISH_LETTER_FREQUENCIES_26);
      expect(typeof chi2).toBe("number");
      expect(chi2).toBeGreaterThan(0);

      const isConsistent = profile.isConsistentWith(ENGLISH_LETTER_FREQUENCIES_26, 0.05);
      expect(typeof isConsistent).toBe("boolean");
    });

    it("should compute expected counts when referenceDistribution is provided", () => {
      const options: FrequencyAnalysisOptions = {
        referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
      };
      const profile = calculateFrequencyDistribution("א".repeat(100), options);
      const alephEntry = profile.frequencies.find((f) => f.symbol === "א");

      expect(alephEntry).toBeDefined();
      expect(alephEntry!.expectedCount).toBeCloseTo(100 * 0.082, 4);
    });

    it("should handle df=25 and alpha=0.05 critical value for English 26-letter alphabet", () => {
      const sample = "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG";
      const profile = calculateFrequencyDistribution(sample, {
        referenceDistribution: ENGLISH_LETTER_FREQUENCIES_26,
        alpha: 0.05,
      });

      expect(profile.degreesOfFreedom).toBe(25);
      // Chi-squared critical value for df=25 at alpha=0.05 is approx 37.65
      expect(profile.criticalValue).toBeCloseTo(37.65, 1);
    });
  });

  // ─── SCENARIO 4: FLUENT API & QUERY METHODS ────────────────────────────────
  describe("Scenario 4: Fluent API & Query Methods", () => {
    it("should return topN entries sorted descending by frequency", () => {
      // A: 4, B: 3, C: 2, D: 1
      const text = "AAAABBBCCD";
      const profile = calculateFrequencyDistribution(text);

      const top2 = profile.topN(2);
      expect(top2.length).toBe(2);
      expect(top2[0]!.symbol).toBe("A");
      expect(top2[0]!.count).toBe(4);
      expect(top2[1]!.symbol).toBe("B");
      expect(top2[1]!.count).toBe(3);

      const topAll = profile.topN(10);
      expect(topAll.length).toBe(4);

      const topZero = profile.topN(0);
      expect(topZero.length).toBe(0);
    });

    it("should return exact relative frequency via getFrequency or 0 for absent symbols", () => {
      const profile = calculateFrequencyDistribution("AAB");
      expect(profile.getFrequency("A")).toBeCloseTo(2 / 3, 5);
      expect(profile.getFrequency("B")).toBeCloseTo(1 / 3, 5);
      expect(profile.getFrequency("Z")).toBe(0);
      expect(profile.getFrequency(99)).toBe(0);
    });
  });

  // ─── SCENARIO 5: NATIVE ITERABLE ERGONOMICS ────────────────────────────────
  describe("Scenario 5: Native Iterable Ergonomics", () => {
    it("should support for...of iteration in descending frequency order", () => {
      const text = "XXXXYYZ";
      const profile = calculateFrequencyDistribution(text);

      const entries: FrequencyEntry[] = [];
      for (const entry of profile) {
        entries.push(entry);
      }

      expect(entries.length).toBe(3);
      expect(entries[0]!.symbol).toBe("X");
      expect(entries[1]!.symbol).toBe("Y");
      expect(entries[2]!.symbol).toBe("Z");
    });

    it("should support array spread [...profile]", () => {
      const profile = calculateFrequencyDistribution([1, 1, 2]);
      const entries = [...profile];

      expect(entries.length).toBe(2);
      expect(entries[0]!.symbol).toBe(1);
      expect(entries[0]!.count).toBe(2);
      expect(entries[1]!.symbol).toBe(2);
      expect(entries[1]!.count).toBe(1);
    });

    it("should support index lookup via .at() with positive and negative indices", () => {
      const profile = calculateFrequencyDistribution("AAABBC");
      expect(profile.at(0)?.symbol).toBe("A");
      expect(profile.at(1)?.symbol).toBe("B");
      expect(profile.at(-1)?.symbol).toBe("C");
      expect(profile.at(10)).toBeUndefined();
    });
  });

  // ─── SCENARIO 6: SAFE RING MODULO INVARIANT ────────────────────────────────
  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should safely wrap negative integers into Ring Z/22Z via safeMod22", () => {
      // -1 mod 22 = 21, -22 mod 22 = 0, -23 mod 22 = 21
      const vector = [-1, -22, -23];
      const profile = calculateFrequencyDistribution(vector);

      expect(profile.totalCount).toBe(3);
      expect(profile.distinctSymbols).toBe(2); // 21 (count 2), 0 (count 1)
      expect(profile.getFrequency(21)).toBeCloseTo(2 / 3, 5);
      expect(profile.getFrequency(0)).toBeCloseTo(1 / 3, 5);
    });

    it("should safely wrap out-of-range positive integers into Ring Z/22Z", () => {
      // 22 mod 22 = 0, 45 mod 22 = 1, 43 mod 22 = 21
      const vector = [22, 45, 43];
      const profile = calculateFrequencyDistribution(vector);

      expect(profile.getFrequency(0)).toBeCloseTo(1 / 3, 5);
      expect(profile.getFrequency(1)).toBeCloseTo(1 / 3, 5);
      expect(profile.getFrequency(21)).toBeCloseTo(1 / 3, 5);
    });

    it("should respect custom alphabetSize modulo when configured", () => {
      // modulo 26: -1 mod 26 = 25, 27 mod 26 = 1
      const vector = [-1, 27];
      const profile = calculateFrequencyDistribution(vector, { alphabetSize: 26 });

      expect(profile.getFrequency(25)).toBe(0.5);
      expect(profile.getFrequency(1)).toBe(0.5);
    });
  });

  // ─── SCENARIO 7: DEEP IMMUTABILITY ─────────────────────────────────────────
  describe("Scenario 7: Deep Immutability", () => {
    it("should deeply freeze frequencies array and all individual entries", () => {
      const profile = calculateFrequencyDistribution("ABC");

      expect(Object.isFrozen(profile.frequencies)).toBe(true);
      expect(Object.isFrozen(profile.frequencies[0])).toBe(true);

      // Attempting mutation in strict mode throws TypeError
      expect(() => {
        const mutableFrequencies = profile.frequencies as unknown as FrequencyEntry[];
        mutableFrequencies.push({ symbol: "D", count: 1, percentage: 25, relativeFrequency: 0.25 });
      }).toThrow();
    });

    it("should preserve immutability when returned via topN()", () => {
      const profile = calculateFrequencyDistribution("ABC");
      const top = profile.topN(2);
      expect(Object.isFrozen(top)).toBe(true);
    });
  });

  // ─── SCENARIO 8: DIAGNOSTIC INSPECTION ─────────────────────────────────────
  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should generate clean toString() summary with chi2 metrics if available", () => {
      const profile = calculateFrequencyDistribution("אבג", {
        referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
      });
      const str = profile.toString();

      expect(str).toContain("FrequencyDistributionProfile");
      expect(str).toContain("N=3");
      expect(str).toContain("symbols=3");
      expect(str).toContain("chi2=");
      expect(str).toContain("match=");
    });

    it("should generate concise toString() summary when reference distribution is omitted", () => {
      const profile = calculateFrequencyDistribution("אבג");
      const str = profile.toString();

      expect(str).toBe("FrequencyDistributionProfile(N=3, symbols=3)");
    });

    it("should format ASCII debug table via toDebugTable()", () => {
      const profile = calculateFrequencyDistribution("אבג", {
        referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
      });
      const table = profile.toDebugTable();

      expect(table).toContain("Symbol");
      expect(table).toContain("Count");
      expect(table).toContain("Rel Freq");
      expect(table).toContain("א");
      expect(table).toContain("ב");
      expect(table).toContain("ג");
    });

    it("should serialize to clean plain JSON via toJSON()", () => {
      const profile = calculateFrequencyDistribution("AB", {
        referenceDistribution: ENGLISH_LETTER_FREQUENCIES_26,
      });
      const json = profile.toJSON();

      expect(json.totalCount).toBe(2);
      expect(json.distinctSymbols).toBe(2);
      expect(Array.isArray(json.frequencies)).toBe(true);
      expect(json.chiSquared).toBeDefined();
      expect(json.degreesOfFreedom).toBe(25);
    });
  });
});
