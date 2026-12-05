/**
 * Turing Banburismus Crib Dragging & Key Recovery
 * Step 29: Crib Dragging Facade & Barrel Export Tests
 *
 * Comprehensive outside-in BDD test suite asserting:
 * 1. Unified barrel re-exports
 * 2. End-to-end key recovery (Caesar, periodic, and numerical vectors)
 * 3. Probable plaintext reconstruction
 * 4. Fluent API & helpers
 * 5. Native iterable ergonomics
 * 6. Safe Ring Z/22Z modulo invariant
 * 7. Empty & degenerate input safety
 * 8. Diagnostic inspection formatters
 */

import { describe, it, expect } from "bun:test";
import {
  // Primitives re-exported from submodules
  CribDraggingEngine,
  dragCrib,
  scoreImpliedKeyRegularity,
  ImpliedKeyRegularityProfile,
  AutomatedCribSolver,
  AutomatedCribSolverResult,
  solveAutomatedCribs,
  CANONICAL_HEBREW_CRIBS,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
  safeMod,
  safeMod22,
  // Facade primitives
  CribAnalysisFacade,
  CribAnalysisReport,
  runCribAnalysis,
  // Types
  type CribAnalysisReportInterface,
  type CribAnalysisOptions,
  type CribAnalysisFacadeInterface,
  type CribHypothesis,
  type CipherModel,
  type RegularityClassification,
} from "./index.ts";

describe("TB-29: Crib Dragging Facade Barrel Export Quad", () => {
  // Scenario 1: Unified Barrel Re-exports
  describe("Scenario 1: Unified Barrel Re-exports", () => {
    it("should export all lower-level crib dragging primitives and constants", () => {
      expect(typeof CribDraggingEngine).toBe("function");
      expect(typeof dragCrib).toBe("function");
      expect(typeof scoreImpliedKeyRegularity).toBe("function");
      expect(typeof ImpliedKeyRegularityProfile).toBe("function");
      expect(typeof AutomatedCribSolver).toBe("function");
      expect(typeof AutomatedCribSolverResult).toBe("function");
      expect(typeof solveAutomatedCribs).toBe("function");
      expect(Array.isArray(CANONICAL_HEBREW_CRIBS)).toBe(true);
      expect(CANONICAL_HEBREW_CRIBS.length).toBeGreaterThan(0);
      expect(Array.isArray(STANDARD_HEBREW_ALPHABET_22)).toBe(true);
      expect(STANDARD_HEBREW_ALPHABET_22.length).toBe(22);
      expect(typeof SOFIT_TO_BASE_MAP).toBe("object");
      expect(typeof safeMod).toBe("function");
      expect(typeof safeMod22).toBe("function");
    });

    it("should export facade classes, factories, and types", () => {
      expect(typeof CribAnalysisFacade).toBe("function");
      expect(typeof CribAnalysisReport).toBe("function");
      expect(typeof runCribAnalysis).toBe("function");
    });

    it("should support strict compile-time type verification", () => {
      const options: CribAnalysisOptions = {
        modulus: 22,
        model: "additive",
        minConfidenceThreshold: 0.5,
        cribs: CANONICAL_HEBREW_CRIBS,
      };
      expect(options.modulus).toBe(22);

      const model: CipherModel = "additive";
      expect(model).toBe("additive");

      const classification: RegularityClassification = "constant";
      expect(classification).toBe("constant");
    });
  });

  // Scenario 2: End-to-End Key Recovery
  describe("Scenario 2: End-to-End Key Recovery", () => {
    it("should automatically recover key and return top hypothesis for Caesar shift", () => {
      // Plaintext embedding: "יהוה" = [9, 4, 5, 4]
      // Caesar shift +3 mod 22: [12, 7, 8, 7] = "מחטח"
      // Embedded at offset 3 inside "אבגמחטחשלם"
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, {
        modulus: 22,
        minConfidenceThreshold: 0.7,
      });

      expect(report.topHypothesis).toBeDefined();
      const top = report.topHypothesis!;
      expect(top.crib).toBe("יהוה");
      expect(top.offset).toBe(3);
      expect(top.impliedKey).toEqual([3, 3, 3, 3]);
      expect(top.classification).toBe("constant");
      expect(top.regularityScore).toBe(1.0);
      expect(top.confidence).toBeCloseTo(0.8, 4);
    });

    it("should recover periodic polyalphabetic keys using custom cribs via CribAnalysisFacade", () => {
      // Crib "שלום" = [20, 11, 5, 12].
      // Encrypted with periodic key [2, 5, 2, 5]:
      // (20+2)%22=0 ("א"), (11+5)%22=16 ("פ"), (5+2)%22=7 ("ח"), (12+5)%22=17 ("צ") => "אפחצ"
      const ciphertext = "אפחצ";
      const facade = new CribAnalysisFacade({ modulus: 22 });
      const report = facade.analyze(ciphertext, ["שלום"]);

      expect(report.topHypothesis).toBeDefined();
      const top = report.topHypothesis!;
      expect(top.crib).toBe("שלום");
      expect(top.offset).toBe(0);
      expect(top.impliedKey).toEqual([2, 5, 2, 5]);
      expect(top.classification).toBe("periodic");
      expect(top.confidence).toBeGreaterThan(0.6);
    });

    it("should recover numerical vector keys from numerical ciphertext", () => {
      // Ciphertext residues: [10, 20, 5, 6, 7, 8, 15]
      // Embedded crib [0, 1, 2, 3] at offset 2 with shift +5 => [5, 6, 7, 8]
      const ciphertext = [10, 20, 5, 6, 7, 8, 15];
      const customCribs = [[0, 1, 2, 3]];
      const report = runCribAnalysis(ciphertext, customCribs, { modulus: 22 });

      expect(report.topHypothesis).toBeDefined();
      const top = report.topHypothesis!;
      expect(top.offset).toBe(2);
      expect(top.impliedKey).toEqual([5, 5, 5, 5]);
      expect(top.classification).toBe("constant");
    });
  });

  // Scenario 3: Probable Plaintext Reconstruction
  describe("Scenario 3: Probable Plaintext Reconstruction", () => {
    it("should reconstruct probable plaintext preview for Caesar shifted ciphertext", () => {
      // Original plaintext: "אבג" = [0, 1, 2].
      // Caesar shift +3 mod 22: [3, 4, 5] = "דהו".
      const ciphertext = "דהו";
      const report = runCribAnalysis(ciphertext, ["אבג"], { modulus: 22 });

      expect(report.topHypothesis).toBeDefined();
      expect(report.topHypothesis!.impliedKey).toEqual([3, 3, 3]);
      expect(report.probablePlaintext).toBe("אבג");
    });

    it("should reconstruct probable plaintext across entire message containing known crib", () => {
      // Plaintext: "קדושיהוה"
      // "ק" = 18, "ד" = 3, "ו" = 5, "ש" = 20, "י" = 9, "ה" = 4, "ו" = 5, "ה" = 4
      // Caesar shift +2 mod 22:
      // 18+2=20 ("ש"), 3+2=5 ("ו"), 5+2=7 ("ח"), 20+2=0 ("א"),
      // 9+2=11 ("ל"), 4+2=6 ("ז"), 5+2=7 ("ח"), 4+2=6 ("ז") => "שוחאלזחז"
      const ciphertext = "שוחאלזחז";
      const report = runCribAnalysis(ciphertext, {
        modulus: 22,
        minConfidenceThreshold: 0.6,
      });

      expect(report.topHypothesis).toBeDefined();
      expect(["יהוה", "קדוש"]).toContain(report.topHypothesis!.crib as string);
      expect(report.topHypothesis!.impliedKey).toEqual([2, 2, 2, 2]);
      expect(report.probablePlaintext).toBeDefined();
      expect(report.probablePlaintext).toContain("יהוה");
      expect(report.probablePlaintext).toContain("קדוש");
    });

    it("should return undefined probablePlaintext when no hypotheses survive", () => {
      const report = runCribAnalysis("", { modulus: 22 });
      expect(report.probablePlaintext).toBeUndefined();
    });
  });

  // Scenario 4: Fluent API & Helpers
  describe("Scenario 4: Fluent API & Helpers", () => {
    it("should accurately report hasKeyWithConfidence boolean", () => {
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, { modulus: 22 });

      expect(report.hasKeyWithConfidence(0.5)).toBe(true);
      expect(report.hasKeyWithConfidence(0.75)).toBe(true);
      expect(report.hasKeyWithConfidence(0.99)).toBe(false);
    });

    it("should safely access hypotheses via .at() with positive and negative indices", () => {
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, { modulus: 22 });

      expect(report.hypotheses.length).toBeGreaterThan(0);
      const first = report.at(0);
      expect(first).toBeDefined();
      expect(first).toEqual(report.hypotheses[0]);

      const last = report.at(-1);
      expect(last).toBeDefined();
      expect(last).toEqual(report.hypotheses[report.hypotheses.length - 1]);

      const outOfBounds = report.at(999);
      expect(outOfBounds).toBeUndefined();
    });
  });

  // Scenario 5: Native Iterable Ergonomics
  describe("Scenario 5: Native Iterable Ergonomics", () => {
    it("should support native for...of iteration yielding hypotheses in order", () => {
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, { modulus: 22 });

      const collected: CribHypothesis[] = [];
      for (const hyp of report) {
        collected.push(hyp);
      }

      expect(collected.length).toBe(report.hypotheses.length);
      for (let i = 0; i < collected.length; i++) {
        expect(collected[i]).toEqual(report.hypotheses[i]);
      }
    });

    it("should support array spread and destructuring syntax", () => {
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, { modulus: 22 });

      const spreadArr = [...report];
      expect(spreadArr).toEqual([...report.hypotheses]);

      const [firstHyp] = report;
      expect(firstHyp).toEqual(report.topHypothesis);
    });
  });

  // Scenario 6: Safe Ring Modulo Invariant
  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should enforce safe Euclidean ring modulo reduction for negative numbers", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);

      expect(safeMod(-1, 22)).toBe(21);
      expect(safeMod(-5, 22)).toBe(17);
      expect(safeMod(27, 22)).toBe(5);
      expect(safeMod(15, 0)).toBe(0);
    });

    it("should recover non-negative residue keys in [0, m - 1] across ring boundaries", () => {
      // Plaintext: "א" (0). Encrypted with shift 21 mod 22 (equivalent to -1):
      // 0 + 21 = 21 ("ת").
      const ciphertext = "ת";
      const report = runCribAnalysis(ciphertext, ["א"], { modulus: 22 });

      expect(report.topHypothesis).toBeDefined();
      expect(report.topHypothesis!.impliedKey[0]).toBe(21);
      expect(report.topHypothesis!.impliedKey[0]).toBeGreaterThanOrEqual(0);
      expect(report.topHypothesis!.impliedKey[0]).toBeLessThan(22);
      expect(report.probablePlaintext).toBe("א");
    });
  });

  // Scenario 7: Empty & Degenerate Input Safety
  describe("Scenario 7: Empty & Degenerate Input Safety", () => {
    it("should handle empty string ciphertext safely without throwing", () => {
      const report = runCribAnalysis("");
      expect(report.hypotheses.length).toBe(0);
      expect(report.ciphertextLength).toBe(0);
      expect(report.topHypothesis).toBeUndefined();
      expect(report.probablePlaintext).toBeUndefined();
      expect(report.hasKeyWithConfidence(0.1)).toBe(false);
      expect(report.at(0)).toBeUndefined();
    });

    it("should handle empty array ciphertext safely", () => {
      const report = runCribAnalysis([]);
      expect(report.hypotheses.length).toBe(0);
      expect(report.ciphertextLength).toBe(0);
      expect(report.topHypothesis).toBeUndefined();
    });

    it("should handle ciphertext shorter than cribs safely", () => {
      // Ciphertext of length 1, all canonical cribs have length >= 3
      const report = runCribAnalysis("א");
      expect(report.hypotheses.length).toBe(0);
      expect(report.ciphertextLength).toBe(1);
      expect(report.topHypothesis).toBeUndefined();
    });

    it("should return empty report when minConfidenceThreshold is unattainable", () => {
      const report = runCribAnalysis("אבגמחטחשלם", {
        modulus: 22,
        minConfidenceThreshold: 1.5,
      });
      expect(report.hypotheses.length).toBe(0);
      expect(report.topHypothesis).toBeUndefined();
    });
  });

  // Scenario 8: Diagnostic Inspection
  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should format concise single-line representation via .toString()", () => {
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, {
        modulus: 22,
        minConfidenceThreshold: 0.7,
      });

      const str = report.toString();
      expect(str).toContain("CribAnalysisReport");
      expect(str).toContain("hypotheses=");
      expect(str).toContain("topCrib='יהוה'");
      expect(str).toContain("key=[3, 3, 3, 3]");
    });

    it("should format empty report via .toString()", () => {
      const report = runCribAnalysis("");
      expect(report.toString()).toBe("CribAnalysisReport(hypotheses=0)");
    });

    it("should generate aligned ASCII table via .toDebugTable()", () => {
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, {
        modulus: 22,
        minConfidenceThreshold: 0.7,
      });

      const table = report.toDebugTable();
      expect(table).toContain("Crib Analysis Report");
      expect(table).toContain("Rank | Crib");
      expect(table).toContain("יהוה");
      expect(table).toContain("[3,3,3,3]");
      expect(table).toContain("constant");
      expect(table).toContain("Probable Plaintext:");
    });

    it("should format empty debug table safely", () => {
      const report = runCribAnalysis("");
      const table = report.toDebugTable();
      expect(table).toContain("no candidate hypotheses found");
    });

    it("should serialize to plain JSON record via .toJSON()", () => {
      const ciphertext = "אבגמחטחשלם";
      const report = runCribAnalysis(ciphertext, {
        modulus: 22,
        minConfidenceThreshold: 0.7,
      });

      const json = report.toJSON();
      expect(json.ciphertextLength).toBe(10);
      expect(typeof json.hypothesesCount).toBe("number");
      expect((json.hypothesesCount as number)).toBeGreaterThan(0);
      expect(json.topHypothesis).toBeDefined();
      expect(Array.isArray(json.hypotheses)).toBe(true);

      const topJson = json.topHypothesis as Record<string, unknown>;
      expect(topJson.crib).toBe("יהוה");
      expect(topJson.offset).toBe(3);
      expect(topJson.impliedKey).toEqual([3, 3, 3, 3]);
    });

    it("should format CribAnalysisFacade via .toString()", () => {
      const facade = new CribAnalysisFacade({ modulus: 22 });
      const str = facade.toString();
      expect(str).toContain("CribAnalysisFacade");
      expect(str).toContain("cribsCount=10");
      expect(str).toContain("modulus=22");
    });
  });
});
