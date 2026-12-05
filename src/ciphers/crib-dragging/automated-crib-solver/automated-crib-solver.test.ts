import { describe, it, expect } from "bun:test";
import {
  AutomatedCribSolver,
  AutomatedCribSolverResult,
  solveAutomatedCribs,
  CANONICAL_HEBREW_CRIBS,
  safeMod,
  safeMod22,
} from "./automated-crib-solver.ts";
import type {
  CribHypothesis,
  AutomatedCribSolverOptions,
  AutomatedCribSolverConfig,
  AutomatedCribSolverResultInterface,
} from "./automated-crib-solver.types.ts";

describe("TB-28: Automated Dictionary Crib Solver Quad", () => {
  // Scenario 1: Canonical Dictionary Sweep
  describe("Scenario 1: Canonical Dictionary Sweep", () => {
    it("should sweep canonical Hebrew dictionary across ciphertext, locate embedded crib and recover implied key", () => {
      // "יהוה" = [9, 4, 5, 4]. Shift by +3 mod 22:
      // 9+3 = 12 ('מ'), 4+3 = 7 ('ח'), 5+3 = 8 ('ט'), 4+3 = 7 ('ח') => "מחטח"
      // Embedded at offset 3 inside "אבגמחטחשלם"
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      expect(result.hypotheses.length).toBeGreaterThan(0);
      const yhvhHypothesis = result.hypotheses.find(
        (h) => h.crib === "יהוה" && h.offset === 3
      );
      expect(yhvhHypothesis).toBeDefined();
      expect(yhvhHypothesis!.impliedKey).toEqual([3, 3, 3, 3]);
      expect(yhvhHypothesis!.classification).toBe("constant");
      expect(yhvhHypothesis!.regularityScore).toBe(1.0);
      // Length bonus for k=4: 1.0 * (1 - 1/(1+4)) = 0.80
      expect(yhvhHypothesis!.confidence).toBeCloseTo(0.8, 5);
    });

    it("should support sweeping numerical token ciphertexts against numerical crib dictionary", () => {
      // Ciphertext with constant shift +5: [0+5, 1+5, 2+5, 3+5] = [5, 6, 7, 8]
      const ciphertext = [10, 20, 5, 6, 7, 8, 15];
      const customDict = [
        [0, 1, 2, 3], // will match at offset 2 with key [5, 5, 5, 5]
        [1, 2, 3],
      ];
      const result = solveAutomatedCribs(ciphertext, customDict, { modulus: 22 });

      expect(result.hypotheses.length).toBeGreaterThan(0);
      const match = result.hypotheses.find((h) => h.offset === 2);
      expect(match).toBeDefined();
      expect(match!.impliedKey).toEqual([5, 5, 5, 5]);
      expect(match!.classification).toBe("constant");
    });

    it("should default to CANONICAL_HEBREW_CRIBS when dictionary is omitted in solveAutomatedCribs", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, { modulus: 22 });
      expect(result.totalEvaluated).toBeGreaterThan(0);
      const yhvhMatch = result.hypotheses.find((h) => h.crib === "יהוה");
      expect(yhvhMatch).toBeDefined();
    });
  });

  // Scenario 2: Confidence Ranking & Sorting
  describe("Scenario 2: Confidence Ranking & Sorting", () => {
    it("should sort hypotheses strictly descending by confidence", () => {
      // Ciphertext where both 'אמן' (k=3) and 'יהוה' (k=4) have constant key shifts
      // 'יהוה' -> [9, 4, 5, 4] + 2 -> [11, 6, 7, 6] = "לזחז"
      // 'אמן'  -> [0, 12, 13] + 2 -> [2, 14, 15] = "גסע"
      const ciphertext = "לזחזגסע";
      const dict = ["אמן", "יהוה"];
      const result = solveAutomatedCribs(ciphertext, dict, { modulus: 22 });

      expect(result.hypotheses.length).toBeGreaterThanOrEqual(2);
      for (let i = 0; i < result.hypotheses.length - 1; i++) {
        const current = result.hypotheses[i]!;
        const next = result.hypotheses[i + 1]!;
        expect(current.confidence).toBeGreaterThanOrEqual(next.confidence);
      }

      // 'יהוה' (k=4, conf = 1.0 * 0.80 = 0.80) should rank above 'אמן' (k=3, conf = 1.0 * 0.75 = 0.75)
      expect(result.hypotheses[0]!.crib).toBe("יהוה");
      expect(result.hypotheses[0]!.confidence).toBeCloseTo(0.8, 4);
      expect(result.hypotheses[1]!.crib).toBe("אמן");
      expect(result.hypotheses[1]!.confidence).toBeCloseTo(0.75, 4);
    });

    it("should prioritize higher regularity score when crib lengths are equal", () => {
      // Two cribs of length 4: one gives constant shift (score 1.0), one gives linear progression (score 0.95)
      const ciphertext = [5, 5, 5, 5, 2, 4, 6, 8];
      const dict = [
        [0, 0, 0, 0], // offset 0 -> key [5, 5, 5, 5] (constant, score 1.0, conf = 1.0 * 0.8 = 0.80)
        [0, 1, 2, 3], // offset 4 -> key [2, 3, 4, 5] (linear delta +1, score 0.95, conf = 0.95 * 0.8 = 0.76)
      ];
      const result = solveAutomatedCribs(ciphertext, dict, {
        modulus: 22,
        minConfidenceThreshold: 0.7,
      });

      expect(result.hypotheses.length).toBeGreaterThanOrEqual(2);
      expect(result.hypotheses[0]!.regularityScore).toBe(1.0);
      expect(result.hypotheses[0]!.confidence).toBeCloseTo(0.8, 4);
      expect(result.hypotheses[1]!.regularityScore).toBe(0.95);
      expect(result.hypotheses[1]!.confidence).toBeCloseTo(0.76, 4);
      expect(result.hypotheses[0]!.confidence).toBeGreaterThan(
        result.hypotheses[1]!.confidence
      );
    });
  });

  // Scenario 3: Contradiction Filtering
  describe("Scenario 3: Contradiction Filtering", () => {
    it("should exclude contradictory offsets when allowSelfEncryption === false", () => {
      // Ciphertext has 'א' at offset 0. Crib "אמן" starts with 'א'.
      // When allowSelfEncryption is false, offset 0 creates c_0 === p_0 Banburismus crash
      const ciphertext = "אבגדהוז";
      const dict = ["אמן"]; // 'א' is residue 0, matching ciphertext[0] = 'א'

      const resultWithPruning = solveAutomatedCribs(ciphertext, dict, {
        modulus: 22,
        allowSelfEncryption: false,
      });

      // Offset 0 must not be present in hypotheses
      const offset0Match = resultWithPruning.hypotheses.find((h) => h.offset === 0);
      expect(offset0Match).toBeUndefined();
    });

    it("should retain collision offsets when allowSelfEncryption === true", () => {
      const ciphertext = "אבגדהוז";
      const dict = ["אמן"];

      const resultWithoutPruning = solveAutomatedCribs(ciphertext, dict, {
        modulus: 22,
        allowSelfEncryption: true,
      });

      const offset0Match = resultWithoutPruning.hypotheses.find((h) => h.offset === 0);
      expect(offset0Match).toBeDefined();
    });
  });

  // Scenario 4: Threshold Pruning & Max Results
  describe("Scenario 4: Threshold Pruning & Max Results", () => {
    it("should discard hypotheses below minConfidenceThreshold", () => {
      // Ciphertext with a perfect match (conf = 0.80) and noise matches (conf < 0.3)
      const ciphertext = "לזחזגסע";
      const dict = ["יהוה", "קדוש", "שלום"];

      const result = solveAutomatedCribs(ciphertext, dict, {
        modulus: 22,
        minConfidenceThreshold: 0.7,
      });

      for (const hyp of result.hypotheses) {
        expect(hyp.confidence).toBeGreaterThanOrEqual(0.7);
      }
    });

    it("should cap returned hypotheses when maxResults is specified", () => {
      const ciphertext = "אבגדהוזחטיכלמנסעפצקרשת";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
        maxResults: 3,
      });

      expect(result.hypotheses.length).toBeLessThanOrEqual(3);
    });
  });

  // Scenario 5: Fluent API & Best Match Helpers
  describe("Scenario 5: Fluent API & Best Match Helpers", () => {
    it("should return the top hypothesis via bestHypothesis() and bestCandidate property", () => {
      const ciphertext = "אבגמחטחשלם";
      const solver = new AutomatedCribSolver({
        dictionary: CANONICAL_HEBREW_CRIBS,
        modulus: 22,
      });
      const result = solver.solve(ciphertext);

      const bestFromMethod = result.bestHypothesis();
      const bestFromProp = result.bestCandidate;

      expect(bestFromMethod).toBeDefined();
      expect(bestFromProp).toBeDefined();
      expect(bestFromMethod).toBe(bestFromProp);
      expect(bestFromMethod!.crib).toBe("יהוה");
      expect(bestFromMethod!.offset).toBe(3);
    });

    it("should support index-based lookup including negative indexing via at()", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      expect(result.hypotheses.length).toBeGreaterThan(1);
      const first = result.at(0);
      const last = result.at(-1);

      expect(first).toBe(result.hypotheses[0]);
      expect(last).toBe(result.hypotheses[result.hypotheses.length - 1]);
      expect(result.at(99999)).toBeUndefined();
    });

    it("should filter candidates fluent-style via filterByConfidence()", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      const highConf = result.filterByConfidence(0.75);
      expect(Array.isArray(highConf)).toBe(true);
      expect(Object.isFrozen(highConf)).toBe(true);
      for (const hyp of highConf) {
        expect(hyp.confidence).toBeGreaterThanOrEqual(0.75);
      }
    });

    it("should handle empty results gracefully with undefined bestHypothesis", () => {
      const ciphertext = "א"; // L=1, all canonical cribs have length >= 3
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS);

      expect(result.hypotheses.length).toBe(0);
      expect(result.bestHypothesis()).toBeUndefined();
      expect(result.bestCandidate).toBeUndefined();
      expect(result.at(0)).toBeUndefined();
      expect(result.filterByConfidence(0.5)).toEqual([]);
    });
  });

  // Scenario 6: Native Iterable Ergonomics
  describe("Scenario 6: Native Iterable Ergonomics", () => {
    it("should support iteration via for...of loop in descending confidence order", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      const collected: CribHypothesis[] = [];
      for (const hyp of result) {
        collected.push(hyp);
      }

      expect(collected.length).toBe(result.hypotheses.length);
      expect(collected).toEqual([...result.hypotheses]);
    });

    it("should support array spread [...result] unpacking into an array", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      const spreadArray = [...result];
      expect(spreadArray.length).toBe(result.hypotheses.length);
      expect(spreadArray).toEqual([...result.hypotheses]);
    });
  });

  // Scenario 7: Safe Ring Modulo Invariants
  describe("Scenario 7: Safe Ring Modulo Invariants", () => {
    it("should wrap negative values safely into Ring Z/22Z via safeMod22()", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
    });

    it("should wrap values safely into arbitrary Ring Z/mZ via safeMod()", () => {
      expect(safeMod(15, 10)).toBe(5);
      expect(safeMod(-1, 10)).toBe(9);
      expect(safeMod(-15, 10)).toBe(5);
      expect(safeMod(0, 10)).toBe(0);
      expect(safeMod(7, 0)).toBe(0);
      expect(safeMod(7, -5)).toBe(0);
    });
  });

  // Scenario 8: Diagnostic Inspection & Formatters
  describe("Scenario 8: Diagnostic Inspection & Formatters", () => {
    it("should format a single-line summary with toString()", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      const str = result.toString();
      expect(str).toContain("AutomatedCribSolverResult");
      expect(str).toContain("hypotheses=");
      expect(str).toContain("bestCrib=");
      expect(str).toContain("confidence=");
    });

    it("should format empty results cleanly with toString()", () => {
      const result = new AutomatedCribSolverResult([], 0);
      expect(result.toString()).toBe("AutomatedCribSolverResult(hypotheses=0)");
    });

    it("should format an aligned ASCII table via toDebugTable()", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      const table = result.toDebugTable();
      expect(table).toContain("Rank");
      expect(table).toContain("Crib");
      expect(table).toContain("Offset");
      expect(table).toContain("Implied Key");
      expect(table).toContain("Score");
      expect(table).toContain("Conf");
    });

    it("should return clean placeholder message from toDebugTable() when no hypotheses exist", () => {
      const result = new AutomatedCribSolverResult([], 15);
      const table = result.toDebugTable();
      expect(table).toContain("no candidate hypotheses found");
      expect(table).toContain("evaluated=15");
    });

    it("should serialize results into JSON representation via toJSON()", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      const json = result.toJSON();
      expect(typeof json.totalEvaluated).toBe("number");
      expect(typeof json.hypothesesCount).toBe("number");
      expect(Array.isArray(json.hypotheses)).toBe(true);
      expect(json.bestCandidate).toBeDefined();
    });
  });

  // Scenario 9: Immutability & Construction Overloads
  describe("Scenario 9: Immutability & Construction Overloads", () => {
    it("should freeze all returned hypotheses and arrays", () => {
      const ciphertext = "אבגמחטחשלם";
      const result = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });

      expect(Object.isFrozen(result.hypotheses)).toBe(true);
      for (const hyp of result.hypotheses) {
        expect(Object.isFrozen(hyp)).toBe(true);
        expect(Object.isFrozen(hyp.impliedKey)).toBe(true);
      }
    });

    it("should support constructor with dictionary and options args", () => {
      const solver = new AutomatedCribSolver(CANONICAL_HEBREW_CRIBS, {
        modulus: 22,
      });
      expect(solver.dictionary).toBe(CANONICAL_HEBREW_CRIBS);
      expect(solver.options.modulus).toBe(22);

      const res = solver.solve("אבגמחטחשלם");
      expect(res.hypotheses.length).toBeGreaterThan(0);
    });

    it("should support constructor with unified config object", () => {
      const solver = new AutomatedCribSolver({
        dictionary: CANONICAL_HEBREW_CRIBS,
        modulus: 22,
      });
      expect(solver.dictionary).toBe(CANONICAL_HEBREW_CRIBS);
      expect(solver.options.modulus).toBe(22);
    });

    it("should format solver instance via toString()", () => {
      const solver = new AutomatedCribSolver({ modulus: 22 });
      const str = solver.toString();
      expect(str).toContain("AutomatedCribSolver");
      expect(str).toContain("dictionarySize=");
      expect(str).toContain("modulus=22");
    });
  });
});
