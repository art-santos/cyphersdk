import { describe, expect, it } from "bun:test";
import { decomposeTempleStructure } from "../decompose-temple-structure/index.ts";
import { formatTempleReport } from "./format-temple-report.ts";
import type {
  FormatTempleReportParams,
  FormatTempleReportResult,
} from "./format-temple-report.types.ts";

describe("formatTempleReport", () => {
  // ============================================================================
  // 1. DUAL SIGNATURES & INVOCATION
  // ============================================================================
  describe("Dual Signatures & Invocation", () => {
    it("supports direct positional signature: formatTempleReport(partition)", () => {
      const partition = decomposeTempleStructure();
      const report: FormatTempleReportResult = formatTempleReport(partition);

      expect(typeof report).toBe("string");
      expect(report.length).toBeGreaterThan(150);
    });

    it("supports parameter object signature: formatTempleReport({ partition })", () => {
      const partition = decomposeTempleStructure();
      const params: FormatTempleReportParams = { partition };
      const report: FormatTempleReportResult = formatTempleReport(params);

      expect(typeof report).toBe("string");
      expect(report.length).toBeGreaterThan(150);
    });

    it("produces identical outputs across both invocation styles", () => {
      const partition = decomposeTempleStructure();
      const report1 = formatTempleReport(partition);
      const report2 = formatTempleReport({ partition });

      expect(report1).toBe(report2);
    });
  });

  // ============================================================================
  // 2. MATHEMATICAL INVARIANT REPORTING
  // ============================================================================
  describe("Mathematical Invariant Reporting", () => {
    it("reports all raw and consecrated sums with Invariant 3916 verification", () => {
      const partition = decomposeTempleStructure();
      const report = formatTempleReport(partition);

      // Raw sums
      expect(report).toContain("Raw Outer Wall Sum:         3794");
      expect(report).toContain("Raw Inner Sanctuary Sum:    122");
      expect(report).toContain("Raw Grand Total:            3916 (Invariant 3916: VERIFIED)");

      // Consecrated sums & Keter transfer
      expect(report).toContain("Keter Transfer (כתר):       620");
      expect(report).toContain("Consecrated Outer Wall Sum: 3174 (3794 - 620)");
      expect(report).toContain("Consecrated Sanctuary Sum:  742 (122 + 620)");
      expect(report).toContain("Consecrated Grand Total:    3916 (Invariant 3916: VERIFIED)");
    });

    it("displays FAILED when invariant does not match 3916", () => {
      const customGrid = [
        [1, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
      ];
      const customMatrix = [
        ["a", "b", "c", "d"],
        ["e", "f", "g", "h"],
        ["i", "j", "k", "l"],
        ["m", "n", "o", "p"],
      ];
      const partition = decomposeTempleStructure(customMatrix, customGrid);
      const report = formatTempleReport(partition);

      expect(report).toContain("Raw Grand Total:            16 (Invariant 3916: FAILED)");
      expect(report).toContain("Consecrated Grand Total:    16 (Invariant 3916: FAILED)");
    });
  });

  // ============================================================================
  // 3. INNER SANCTUARY LITURGICAL SECTION
  // ============================================================================
  describe("Inner Sanctuary Liturgical Section", () => {
    it("formats Inner Sanctuary phrase, translation, scripture, and words breakdown", () => {
      const partition = decomposeTempleStructure();
      const report = formatTempleReport(partition);

      expect(report).toContain("## 2. Inner Sanctuary (Holy of Holies / 4-Cell Core)");
      expect(report).toContain('Phrase: "אַפָּא אֱמֶת וְאָמֵן" (His Countenance is Truth and Amen)');
      expect(report).toContain("Scriptural Anchor: Revelation 22:4");
      expect(report).toContain("Phrase Gematria:   620 (Matching Keter = 620)");
      expect(report).toContain("אַפָּא (Appa - \"The Face / Countenance\"): א:1 + פ:80 + א:1 = 82");
      expect(report).toContain("אֱמֶת (Emet - \"Truth\"): א:1 + מ:40 + ת:400 = 441");
      expect(report).toContain("וְאָמֵן (ve-Amen - \"and Amen\"): ו:6 + א:1 + מ:40 + נ:50 = 97");
      expect(report).toContain("Keter (כתר - Crown)");
    });

    it("lists all 4 Sanctuary core cells", () => {
      const partition = decomposeTempleStructure();
      const report = formatTempleReport(partition);

      expect(report).toContain("Sanctuary Core Cells:");
      expect(report).toContain("Cell (1, 1): Char 'מ' | Mispar Gadol Value: 40");
      expect(report).toContain("Cell (1, 2): Char 'א' | Mispar Gadol Value: 1");
      expect(report).toContain("Cell (2, 1): Char 'א' | Mispar Gadol Value: 1");
      expect(report).toContain("Cell (2, 2): Char 'פ' | Mispar Gadol Value: 80");
    });
  });

  // ============================================================================
  // 4. OUTER WALL LITURGICAL SECTION & 12 GATES TABLE
  // ============================================================================
  describe("Outer Wall Liturgical Section & 12 Gates Table", () => {
    it("formats Outer Wall phrase, translation, scripture, and words breakdown", () => {
      const partition = decomposeTempleStructure();
      const report = formatTempleReport(partition);

      expect(report).toContain("## 3. Outer Wall (The 12 Perimeter Gates of New Jerusalem)");
      expect(report).toContain('Phrase: "מָרָן נָתַז נֶזֶם" (Our Lord sprinkled the golden diadem)');
      expect(report).toContain("Scriptural Anchor: 1 Cor 16:22 / Lev 6:20 / Gen 24:22");
      expect(report).toContain("Phrase Gematria:   1404");
      expect(report).toContain("מָרָן (Maran - \"Our Lord\"): מ:40 + ר:200 + נ:50 = 290");
      expect(report).toContain("נָתַז (Nitaz - \"Sprinkled\"): נ:50 + ת:400 + ז:7 = 457");
      expect(report).toContain("נֶזֶם (Nezem - \"Golden Diadem / Nose-ring\"): נ:50 + ז:7 + ם:600 = 657");
    });

    it("generates markdown table for the 12 Perimeter Gates with roles", () => {
      const partition = decomposeTempleStructure();
      const report = formatTempleReport(partition);

      expect(report).toContain("| Gate Index | Coord (r, c) | Char | Value | Gate Role |");
      expect(report).toContain("| :---: | :---: | :---: | :---: | :--- |");

      // Gate 0: (0, 0)
      expect(report).toContain("| Gate 0 | (0, 0) | ף | 800 | Horizontal Rampart Gate |");

      // Gate 2: (0, 2) Keystone Tav Gate
      expect(report).toContain("| Gate 2 | (0, 2) | ת | 400 | Keystone Tav Gate (Apex) |");

      // Gate 4: (1, 3) Vertical Flank Gate
      expect(report).toContain("| Gate 4 | (1, 3) | ז | 7 | Vertical Flank Gate |");

      // Gate 5: (2, 3) Vertical Flank Gate
      expect(report).toContain("| Gate 5 | (2, 3) | ם | 600 | Vertical Flank Gate |");

      // Gate 6: (3, 3)
      expect(report).toContain("| Gate 6 | (3, 3) | ף | 800 | Horizontal Rampart Gate |");

      // Gate 11: (1, 0)
      expect(report).toContain("| Gate 11 | (1, 0) | ף | 800 | Vertical Flank Gate |");
    });
  });

  // ============================================================================
  // 5. STRUCTURE & DELIMITERS
  // ============================================================================
  describe("Structure & Delimiters", () => {
    it("includes proper document title, sections, and end delimiters", () => {
      const partition = decomposeTempleStructure();
      const report = formatTempleReport(partition);

      expect(report.startsWith("# TEMPLE ARCHITECTURE DECOMPOSITION REPORT")).toBe(true);
      expect(report.endsWith("END OF TEMPLE ARCHITECTURE REPORT")).toBe(true);
      expect(report).toContain("======================================================================");
      expect(report).toContain("----------------------------------------------------------------------");
    });
  });
});
