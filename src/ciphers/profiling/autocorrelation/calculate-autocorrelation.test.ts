import { describe, it, expect } from "bun:test";
import {
  calculateAutocorrelation,
  AutocorrelationProfile,
  safeMod22,
  safeMod,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
} from "./calculate-autocorrelation.ts";
import type {
  AutocorrelationLagResult,
  AutocorrelationOptions,
  AutocorrelationProfileInterface,
} from "./calculate-autocorrelation.types.ts";

/**
 * Builds a deterministic periodic sequence repeated multiple times.
 */
function createPeriodicVector(periodPattern: readonly number[], repetitions: number): number[] {
  const result: number[] = [];
  for (let r = 0; r < repetitions; r++) {
    result.push(...periodPattern);
  }
  return result;
}

/**
 * Builds a deterministic periodic string repeated multiple times.
 */
function createPeriodicString(pattern: string, repetitions: number): string {
  return pattern.repeat(repetitions);
}

describe("TB-24: calculateAutocorrelation & AutocorrelationProfile", () => {
  // ─── SCENARIO 1: CONSTRUCTION OVERLOADS & INPUT INGESTION ───────────────────
  describe("Scenario 1: Construction Overloads & Input Ingestion", () => {
    it("should compute autocorrelation from a periodic ciphertext string", () => {
      // 4-letter pattern repeated 8 times (length 32)
      const text = createPeriodicString("אבגד", 8);
      const profile = calculateAutocorrelation(text, { maxLag: 16, peakZThreshold: 1.5 });

      expect(profile.totalCharacters).toBe(32);
      expect(profile.lags.length).toBe(16);
      expect(profile.dominantPeriod).toBe(4);
      expect(profile.hasPeakAtLag(4)).toBe(true);
      expect(profile.hasPeakAtLag(8)).toBe(true);
    });

    it("should instantiate via AutocorrelationProfile.fromString factory", () => {
      const text = createPeriodicString("ABCDE", 6);
      const profile = AutocorrelationProfile.fromString(text, { maxLag: 15 });

      expect(profile).toBeInstanceOf(AutocorrelationProfile);
      expect(profile.totalCharacters).toBe(30);
      expect(profile.dominantPeriod).toBe(5);
    });

    it("should instantiate via AutocorrelationProfile.fromVector factory", () => {
      // Period 5 numerical vector: [1, 2, 3, 4, 5] repeated 6 times (length 30)
      const vector = createPeriodicVector([1, 2, 3, 4, 5], 6);
      const profile = AutocorrelationProfile.fromVector(vector, { maxLag: 15 });

      expect(profile).toBeInstanceOf(AutocorrelationProfile);
      expect(profile.totalCharacters).toBe(30);
      expect(profile.dominantPeriod).toBe(5);
      expect(profile.hasPeakAtLag(5)).toBe(true);
      expect(profile.hasPeakAtLag(10)).toBe(true);
    });

    it("should instantiate via direct new constructor call", () => {
      const vector = createPeriodicVector([1, 2, 3, 4, 5], 6);
      const profile = new AutocorrelationProfile(vector, { maxLag: 15 });

      expect(profile).toBeInstanceOf(AutocorrelationProfile);
      expect(profile.dominantPeriod).toBe(5);
    });

    it("should gracefully return empty lags when input length N < 4", () => {
      const shortInputs = ["", "א", "אב", "אבג", [] as number[], [1], [1, 2], [1, 2, 3]];

      for (const input of shortInputs) {
        const profile = calculateAutocorrelation(input);
        expect(profile.lags.length).toBe(0);
        expect(profile.detectedPeriods.length).toBe(0);
        expect(profile.dominantPeriod).toBeUndefined();
        expect(profile.peakLags()).toEqual([]);
        expect(profile.hasPeakAtLag(1)).toBe(false);
        expect(profile.at(0)).toBeUndefined();
        expect(profile.toString()).toMatch(/^AutocorrelationProfile\(lags=0, dominantPeriod=none, peaks=\[\]\)$/);
      }
    });

    it("should normalize whitespace and Hebrew sofit terminal letters when configured", () => {
      // "שלום " repeated: final mem ם should normalize to base mem מ
      const rawText = "שלום   שלום   שלום   שלום   ";
      const profile = calculateAutocorrelation(rawText, {
        ignoreWhitespace: true,
        normalizeSofit: true,
        maxLag: 10,
        peakZThreshold: 1.5,
      });

      // "שלומ" has length 4, repeated 4 times -> 16 chars
      expect(profile.totalCharacters).toBe(16);
      expect(profile.dominantPeriod).toBe(4);
      expect(profile.hasPeakAtLag(4)).toBe(true);
    });
  });

  // ─── SCENARIO 2: COINCIDENCE RATE & PEAK INVARIANTS ─────────────────────────
  describe("Scenario 2: Coincidence Rate & Peak Invariants", () => {
    it("should enforce R(tau) in [0.0, 1.0] and totalComparisons == N - tau for all lags", () => {
      const text = createPeriodicString("ABCDE", 7); // length 35
      const profile = calculateAutocorrelation(text, { maxLag: 20 });

      expect(profile.lags.length).toBe(20);

      for (const lagResult of profile.lags) {
        expect(lagResult.lag).toBeGreaterThanOrEqual(1);
        expect(lagResult.totalComparisons).toBe(35 - lagResult.lag);
        expect(lagResult.matches).toBeGreaterThanOrEqual(0);
        expect(lagResult.matches).toBeLessThanOrEqual(lagResult.totalComparisons);
        expect(lagResult.rate).toBeGreaterThanOrEqual(0.0);
        expect(lagResult.rate).toBeLessThanOrEqual(1.0);
        expect(lagResult.rate).toBe(lagResult.matches / lagResult.totalComparisons);
      }
    });

    it("should produce rate = 1.0 at multiples of period for pure repeating sequences", () => {
      // Period 3 repeating: at lag 3, 6, 9 all characters match
      const text = createPeriodicString("XYZ", 8); // length 24
      const profile = calculateAutocorrelation(text, { maxLag: 12 });

      const lag3 = profile.lags.find((l) => l.lag === 3);
      const lag6 = profile.lags.find((l) => l.lag === 6);
      const lag9 = profile.lags.find((l) => l.lag === 9);

      expect(lag3?.rate).toBe(1.0);
      expect(lag6?.rate).toBe(1.0);
      expect(lag9?.rate).toBe(1.0);

      // Non-multiples have rate 0.0 because X, Y, Z are distinct
      const lag1 = profile.lags.find((l) => l.lag === 1);
      const lag2 = profile.lags.find((l) => l.lag === 2);
      expect(lag1?.rate).toBe(0.0);
      expect(lag2?.rate).toBe(0.0);
    });
  });

  // ─── SCENARIO 3: PEAK DETECTION & DOMINANT PERIOD ───────────────────────────
  describe("Scenario 3: Peak Detection & Dominant Period", () => {
    it("should detect harmonic peaks at lags 5, 10, 15 and identify 5 as dominant period", () => {
      // 5 distinct symbols repeated 8 times (length 40)
      const vector = createPeriodicVector([10, 20, 30, 40, 50], 8);
      const profile = calculateAutocorrelation(vector, {
        maxLag: 20,
        peakZThreshold: 2.0,
      });

      expect(profile.dominantPeriod).toBe(5);
      expect(profile.detectedPeriods).toContain(5);
      expect(profile.detectedPeriods).toContain(10);
      expect(profile.detectedPeriods).toContain(15);
      expect(profile.detectedPeriods).toContain(20);

      // Non-harmonic lags should not be peaks
      expect(profile.detectedPeriods).not.toContain(1);
      expect(profile.detectedPeriods).not.toContain(2);
      expect(profile.detectedPeriods).not.toContain(3);
      expect(profile.detectedPeriods).not.toContain(4);
      expect(profile.detectedPeriods).not.toContain(6);
    });

    it("should identify key period in a polyalphabetic Vigenère ciphertext with short length", () => {
      // A repeating Hebrew phrase encrypted with period-4 keyword over Ring Z/22Z
      const key = [3, 8, 14, 1]; // period 4
      const phrase = "בראש"; // 4 letters
      const plaintext = phrase.repeat(7); // length 28
      const ciphertextResidues: number[] = [];
      for (let i = 0; i < plaintext.length; i++) {
        const ptIdx = STANDARD_HEBREW_ALPHABET_22.indexOf(plaintext[i]!);
        const shift = key[i % key.length]!;
        ciphertextResidues.push(safeMod22(ptIdx + shift));
      }

      // Convert back to Hebrew ciphertext
      const ciphertext = ciphertextResidues.map((r) => STANDARD_HEBREW_ALPHABET_22[r]!).join("");

      // Test with custom maxLag and threshold
      const profile = calculateAutocorrelation(ciphertext, {
        maxLag: 12,
        peakZThreshold: 1.5,
      });

      expect(profile.hasPeakAtLag(4)).toBe(true);
      expect(profile.dominantPeriod).toBe(4);
    });
  });

  // ─── SCENARIO 4: FLUENT API & PERIOD QUERIES ─────────────────────────────────
  describe("Scenario 4: Fluent API & Period Queries", () => {
    it("should filter peak lags with default and custom Z thresholds via peakLags()", () => {
      const vector = createPeriodicVector([1, 2, 3, 4], 8);
      const profile = calculateAutocorrelation(vector, { maxLag: 12 });

      const defaultPeaks = profile.peakLags();
      expect(defaultPeaks).toEqual(profile.detectedPeriods);

      // Custom strict threshold
      const strictPeaks = profile.peakLags(1.0);
      expect(strictPeaks.length).toBeGreaterThanOrEqual(defaultPeaks.length);

      // Extremely high threshold that yields no peaks
      const impossiblePeaks = profile.peakLags(99.0);
      expect(impossiblePeaks).toEqual([]);
    });

    it("should query specific lag peak status accurately via hasPeakAtLag()", () => {
      const vector = createPeriodicVector([1, 2, 3, 4, 5], 6);
      const profile = calculateAutocorrelation(vector, { maxLag: 15 });

      expect(profile.hasPeakAtLag(5)).toBe(true);
      expect(profile.hasPeakAtLag(10)).toBe(true);
      expect(profile.hasPeakAtLag(15)).toBe(true);
      expect(profile.hasPeakAtLag(1)).toBe(false);
      expect(profile.hasPeakAtLag(2)).toBe(false);
      expect(profile.hasPeakAtLag(999)).toBe(false);
    });

    it("should support positive and negative indexing via at()", () => {
      const vector = createPeriodicVector([1, 2, 3, 4], 6);
      const profile = calculateAutocorrelation(vector, { maxLag: 10 });

      const first = profile.at(0);
      expect(first).toBeDefined();
      expect(first?.lag).toBe(1);

      const last = profile.at(-1);
      expect(last).toBeDefined();
      expect(last?.lag).toBe(10);

      const secondLast = profile.at(-2);
      expect(secondLast).toBeDefined();
      expect(secondLast?.lag).toBe(9);

      const outOfBounds = profile.at(999);
      expect(outOfBounds).toBeUndefined();

      const negOutOfBounds = profile.at(-999);
      expect(negOutOfBounds).toBeUndefined();
    });
  });

  // ─── SCENARIO 5: NATIVE ITERABLE ERGONOMICS ──────────────────────────────────
  describe("Scenario 5: Native Iterable Ergonomics", () => {
    it("should iterate over lag results via for...of loop", () => {
      const text = createPeriodicString("ABCDEF", 5);
      const profile = calculateAutocorrelation(text, { maxLag: 10 });

      const collected: AutocorrelationLagResult[] = [];
      for (const entry of profile) {
        collected.push(entry);
      }

      expect(collected.length).toBe(profile.lags.length);
      expect(collected).toEqual([...profile.lags]);
    });

    it("should unpack and destructure via spread [...profile]", () => {
      const text = createPeriodicString("WXYZ", 6);
      const profile = calculateAutocorrelation(text, { maxLag: 8 });

      const spreadList = [...profile];
      expect(spreadList.length).toBe(8);

      const [firstLag, secondLag] = profile;
      expect(firstLag?.lag).toBe(1);
      expect(secondLag?.lag).toBe(2);
    });
  });

  // ─── SCENARIO 6: SAFE RING MODULO INVARIANT ──────────────────────────────────
  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should safely compute residues in Ring Z/22Z via safeMod22", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
    });

    it("should safely compute residues in Ring Z/mZ via safeMod", () => {
      expect(safeMod(27, 26)).toBe(1);
      expect(safeMod(-1, 26)).toBe(25);
      expect(safeMod(0, 26)).toBe(0);
      expect(safeMod(15, 0)).toBe(0);
      expect(safeMod(15, -10)).toBe(0);
    });

    it("should safely ingest numerical vectors with negative integers and wrap to Ring Z/22Z", () => {
      // [-21, -3, -22] wrapped into Ring Z/22Z is [1, 19, 0] -> "ברא"
      // Repeat [1, 19, 0] 6 times (length 18)
      const rawVector = [
        -21, -3, -22,
        1, 19, 0,
        23, 41, 22,
        -21, -3, -22,
        1, 19, 0,
        -43, -25, 0,
      ];
      const profile = AutocorrelationProfile.fromVector(rawVector, {
        maxLag: 9,
        alphabetSize: 22,
        peakZThreshold: 1.2,
      });

      expect(profile.totalCharacters).toBe(18);
      // Period 3 repeating
      expect(profile.dominantPeriod).toBe(3);
      expect(profile.hasPeakAtLag(3)).toBe(true);
      expect(profile.hasPeakAtLag(6)).toBe(true);
      expect(profile.hasPeakAtLag(9)).toBe(true);
    });
  });

  // ─── SCENARIO 7: BOUNDARY HANDLING & DEEP IMMUTABILITY ──────────────────────
  describe("Scenario 7: Boundary Handling & Deep Immutability", () => {
    it("should deeply freeze all returned profile objects and arrays", () => {
      const text = createPeriodicString("ABCDEF", 5);
      const profile = calculateAutocorrelation(text, { maxLag: 10 });

      expect(Object.isFrozen(profile)).toBe(true);
      expect(Object.isFrozen(profile.lags)).toBe(true);
      expect(Object.isFrozen(profile.detectedPeriods)).toBe(true);

      for (const lagResult of profile.lags) {
        expect(Object.isFrozen(lagResult)).toBe(true);
      }
    });

    it("should clamp maxLag defensively to N - 2", () => {
      // Length 10 -> maxLag should be at most 8
      const text = createPeriodicString("AB", 5); // length 10
      const profile = calculateAutocorrelation(text, { maxLag: 50 });

      expect(profile.lags.length).toBe(8);
      expect(profile.lags[profile.lags.length - 1]?.lag).toBe(8);
    });

    it("should return empty lags when maxLag <= 0", () => {
      const text = createPeriodicString("ABCD", 5);
      const profile = calculateAutocorrelation(text, { maxLag: 0 });

      expect(profile.lags.length).toBe(0);
      expect(profile.detectedPeriods.length).toBe(0);
      expect(profile.dominantPeriod).toBeUndefined();
    });

    it("should handle uniform repeating character text (zero rate variance)", () => {
      // All 'A's -> matches at all lags is comparisons -> rate is 1.0 for all lags
      const text = "AAAAAAAAAAAA"; // length 12
      const profile = calculateAutocorrelation(text, { maxLag: 5 });

      expect(profile.lags.length).toBe(5);
      for (const l of profile.lags) {
        expect(l.rate).toBe(1.0);
        // When all rates are identical, stdDev is 0 -> zScore must be 0
        expect(l.zScore).toBe(0.0);
        expect(l.isPeak).toBe(false);
      }
      expect(profile.dominantPeriod).toBeUndefined();
    });
  });

  // ─── SCENARIO 8: DIAGNOSTIC INSPECTION & ASCII VISUALIZATION ─────────────────
  describe("Scenario 8: Diagnostic Inspection & ASCII Visualization", () => {
    it("should format a concise diagnostic summary via toString()", () => {
      const text = createPeriodicString("ABCDE", 6);
      const profile = calculateAutocorrelation(text, { maxLag: 15 });

      const summary = profile.toString();
      expect(summary).toMatch(/^AutocorrelationProfile\(lags=\d+, dominantPeriod=\d+, peaks=\[.*\]\)$/);
      expect(summary).toContain("dominantPeriod=5");
    });

    it("should format a readable ASCII bar chart via toChart()", () => {
      const text = createPeriodicString("WORLD", 7);
      const profile = calculateAutocorrelation(text, { maxLag: 15 });

      const chart = profile.toChart();
      expect(chart).toContain("Autocorrelation Shift-Coincidence Profile");
      expect(chart).toContain("Lag | Matches / Total | Rate   | Z-Score | Peak | Chart");
      expect(chart).toContain("Dominant Period: 5");
      expect(chart).toContain("[*]"); // peak indicator
    });

    it("should produce a clean JSON-serializable record via toJSON()", () => {
      const text = createPeriodicString("ABCDEFG", 5);
      const profile = calculateAutocorrelation(text, { maxLag: 14 });

      const json = profile.toJSON();
      expect(json).toHaveProperty("totalCharacters");
      expect(json).toHaveProperty("lags");
      expect(json).toHaveProperty("detectedPeriods");
      expect(json).toHaveProperty("dominantPeriod");

      expect(typeof json["totalCharacters"]).toBe("number");
      expect(Array.isArray(json["lags"])).toBe(true);
      expect(Array.isArray(json["detectedPeriods"])).toBe(true);
      expect(json["dominantPeriod"]).toBe(7);
    });
  });
});
