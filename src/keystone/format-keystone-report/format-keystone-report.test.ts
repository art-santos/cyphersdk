import { describe, it, expect } from "bun:test";
import {
  formatKeystoneReport,
  CANONICAL_KEYSTONE_WORDS,
  type CanonicalKeystoneWord,
} from "./index.ts";
import { calculateKeystoneRadiance } from "../calculate-keystone-radiance/index.ts";

describe("formatKeystoneReport", () => {
  const canonicalRadiance = calculateKeystoneRadiance();

  describe("Complete Report Structure", () => {
    it("should format a complete Markdown report containing banner, coordinates, words, and vectors", () => {
      const report = formatKeystoneReport(canonicalRadiance);

      expect(typeof report).toBe("string");
      expect(report.length).toBeGreaterThan(500);

      // Banner & Header
      expect(report).toContain("# KEYSTONE TAV (ת) SUBSYSTEM & VECTOR RADIANCE REPORT");
      expect(report).toContain("======================================================================");
      expect(report).toContain("Keystone Coordinate: (0, 2)");
      expect(report).toContain("Keystone Character:  ת (Tav)");
      expect(report).toContain("Keystone Value:      400 (Mispar Gadol)");

      // Section 1: Canonical Words
      expect(report).toContain("## 1. The 7 Canonical Covenant Keystone Words");
      expect(report).toContain("Seven sacred covenant words intersect the Keystone cell (0, 2)ת:");

      // Verify all 7 words are listed with gematria and meaning
      expect(report).toContain("1. פתר (Patar - \"To decrypt / solve / interpret\")");
      expect(report).toContain("Gematria: 680 | Trajectory: Knight's Leap Triangle (2,2)פ -> (0,2)ת -> (3,1)ר");
      expect(report).toContain("Path: (2,2) -> (0,2) -> (3,1)");
      expect(report).toContain("Scripture: Genesis 40:8");

      expect(report).toContain("2. מפת (Mofet - \"Wonder / sign / miracle\")");
      expect(report).toContain("Gematria: 520");
      expect(report).toContain("Scripture: Exodus 7:9");

      expect(report).toContain("3. פאת (Pe'at - \"Border / corner / edge\")");
      expect(report).toContain("Gematria: 481");
      expect(report).toContain("Scripture: Leviticus 19:9");

      expect(report).toContain("4. נתז (Nitaz - \"Sprinkled blood / splattered\")");
      expect(report).toContain("Gematria: 457");
      expect(report).toContain("Scripture: Leviticus 6:20");

      expect(report).toContain("5. תרפא (Tirpa - \"Healing of the nations\")");
      expect(report).toContain("Gematria: 681");
      expect(report).toContain("Scripture: Revelation 22:2");

      expect(report).toContain("6. מתת (Mattat - \"Gift / reward of God\")");
      expect(report).toContain("Gematria: 840");
      expect(report).toContain("Scripture: Ecclesiastes 3:13");

      expect(report).toContain("7. תת (Tet - \"Double Seal / To give\")");
      expect(report).toContain("Gematria: 800");
      expect(report).toContain("Scripture: Ezekiel 9:4");

      // Total gematria
      expect(report).toContain("Total Gematria across all 7 Keystone Words: 4459 (Expected: 4459)");

      // Section 2: Radiance Field
      expect(report).toContain("## 2. 16-Cell Keystone Vector Radiance Field");
      expect(report).toContain("Origin: (0, 2) | Min Distance: 0.000 | Max Distance: 3.606 | Average Distance: 2.018");
      expect(report).toContain("Net Directional Vector: [ΔRow: 24, ΔCol: -8] (Magnitude: 25.298)");

      // Table Header and Columns
      expect(report).toContain("| Cell (r, c) | Char | Value | ΔRow | ΔCol | Distance | Math Angle | Screen Angle |");
      expect(report).toContain("| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |");

      // Check specific cells in table
      expect(report).toContain("| (0, 2) | ת | 400 | +0 | +0 | 0.000 | 0.0° | 0.0° |");
      expect(report).toContain("| (3, 0) | מ | 40 | +3 | -2 | 3.606 | 236.3° | 123.7° |");
      expect(report).toContain("| (0, 3) | נ | 50 | +0 | +1 | 1.000 | 0.0° | 0.0° |");

      // Footer
      expect(report).toContain("END OF KEYSTONE TAV REPORT");
    });
  });

  describe("Dual Signatures & Invocations", () => {
    it("should support positional invocation with default words", () => {
      const report = formatKeystoneReport(canonicalRadiance);
      expect(report).toContain("4459");
      expect(report).toContain("Total Gematria across all 7 Keystone Words: 4459");
    });

    it("should support positional invocation with explicit words", () => {
      const report = formatKeystoneReport(canonicalRadiance, CANONICAL_KEYSTONE_WORDS);
      expect(report).toContain("פתר");
      expect(report).toContain("4459");
    });

    it("should support parameter object invocation with words", () => {
      const report = formatKeystoneReport({
        radiance: canonicalRadiance,
        words: CANONICAL_KEYSTONE_WORDS,
      });
      expect(report).toContain("פתר");
      expect(report).toContain("4459");
    });

    it("should support parameter object invocation without words (defaults to canonical)", () => {
      const report = formatKeystoneReport({
        radiance: canonicalRadiance,
      });
      expect(report).toContain("פתר");
      expect(report).toContain("4459");
    });
  });

  describe("Custom Word Subsets", () => {
    it("should format report with custom word list and correctly compute subset gematria", () => {
      const customWords: readonly CanonicalKeystoneWord[] = [
        {
          word: "פתר",
          lemma: "פָּתַר",
          transliteration: "Patar",
          meaning: "To decrypt / solve",
          gematria: 680,
          gematriaSum: 680,
          coordinates: [
            { row: 2, col: 2 },
            { row: 0, col: 2 },
            { row: 3, col: 1 },
          ],
          trajectory: "Knight's Leap Triangle",
        },
      ];

      const report = formatKeystoneReport(canonicalRadiance, customWords);
      expect(report).toContain("1. פתר (Patar - \"To decrypt / solve\")");
      expect(report).toContain("Total Gematria across all 7 Keystone Words: 680 (Expected: 4459)");
      expect(report).not.toContain("2. מפת");
    });
  });

  describe("Purity & Determinism", () => {
    it("should produce deterministic string output across multiple invocations", () => {
      const report1 = formatKeystoneReport(canonicalRadiance);
      const report2 = formatKeystoneReport(canonicalRadiance);
      expect(report1).toBe(report2);
    });
  });
});
