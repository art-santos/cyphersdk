import { describe, it, expect } from "bun:test";
import {
  evaluateQeriKetiv,
  safeModuloRing22,
  CANONICAL_QERI_KETIV_DICT,
} from "./index.ts";

describe("evaluateQeriKetiv Component Quad", () => {
  it("Scenario 1: Canonical Scribal Pair Substitution", () => {
    // Given words ["את", "הנער"] where "נער" is a known Ketiv form for "נערה"
    const words = ["את", "הנער"];

    // When evaluateQeriKetiv is called
    const hypotheses = evaluateQeriKetiv(words);

    // Then it returns two hypotheses: one retaining "הנער" and one applying "הנערה"
    expect(hypotheses.length).toBe(2);

    // Hypothesis 0: Ketiv baseline
    expect(hypotheses[0]!.branchId).toBe("branch-ketiv");
    expect(hypotheses[0]!.words).toEqual(["את", "הנער"]);
    expect(hypotheses[0]!.substitutions.length).toBe(1);
    expect(hypotheses[0]!.substitutions[0]!).toEqual({
      wordIndex: 1,
      ketiv: "הנער",
      qeri: "הנערה",
      applied: "ketiv",
    });

    // Hypothesis 1: Qeri reading applied at wordIndex 1
    expect(hypotheses[1]!.branchId).toBe("branch-qeri-w1");
    expect(hypotheses[1]!.words).toEqual(["את", "הנערה"]);
    expect(hypotheses[1]!.substitutions.length).toBe(1);
    expect(hypotheses[1]!.substitutions[0]!).toEqual({
      wordIndex: 1,
      ketiv: "הנער",
      qeri: "הנערה",
      applied: "qeri",
    });
  });

  it("Scenario 2: Multiple Scribal Variants in Single Verse", () => {
    // Given words containing two Qeri-Ketiv candidates: "הוא" (index 0) and "נער" (index 1)
    const words = ["הוא", "נער"];

    // When evaluateQeriKetiv is called
    const hypotheses = evaluateQeriKetiv(words);

    // Then it generates 2^2 = 4 distinct branching hypotheses
    expect(hypotheses.length).toBe(4);

    const branchIds = hypotheses.map((h) => h.branchId);
    expect(new Set(branchIds).size).toBe(4);

    // Branch 0: [ketiv, ketiv] -> ["הוא", "נער"]
    expect(hypotheses[0]!.branchId).toBe("branch-ketiv");
    expect(hypotheses[0]!.words).toEqual(["הוא", "נער"]);
    expect(hypotheses[0]!.substitutions.map((s) => s.applied)).toEqual(["ketiv", "ketiv"]);

    // Branch 1: [qeri, ketiv] -> ["היא", "נער"]
    expect(hypotheses[1]!.branchId).toBe("branch-qeri-w0");
    expect(hypotheses[1]!.words).toEqual(["היא", "נער"]);
    expect(hypotheses[1]!.substitutions.map((s) => s.applied)).toEqual(["qeri", "ketiv"]);

    // Branch 2: [ketiv, qeri] -> ["הוא", "נערה"]
    expect(hypotheses[2]!.branchId).toBe("branch-qeri-w1");
    expect(hypotheses[2]!.words).toEqual(["הוא", "נערה"]);
    expect(hypotheses[2]!.substitutions.map((s) => s.applied)).toEqual(["ketiv", "qeri"]);

    // Branch 3: [qeri, qeri] -> ["היא", "נערה"]
    expect(hypotheses[3]!.branchId).toBe("branch-qeri-w0-w1");
    expect(hypotheses[3]!.words).toEqual(["היא", "נערה"]);
    expect(hypotheses[3]!.substitutions.map((s) => s.applied)).toEqual(["qeri", "qeri"]);
  });

  it("Scenario 3: Phrase With Zero Scribal Variants", () => {
    // Given a phrase with standard vocabulary with no scribal annotations
    const words = ["בראשית", "ברא", "אלהים"];

    // When evaluateQeriKetiv is called
    const hypotheses = evaluateQeriKetiv(words);

    // Then it returns exactly 1 hypothesis (the baseline Ketiv branch)
    expect(hypotheses.length).toBe(1);
    expect(hypotheses[0]!.branchId).toBe("branch-ketiv");
    expect(hypotheses[0]!.words).toEqual(["בראשית", "ברא", "אלהים"]);
    expect(hypotheses[0]!.substitutions).toEqual([]);
  });

  it("Scenario 4: Max Branches Truncation", () => {
    // Given words with 2 candidates (4 possible branches) and { maxBranches: 2 }
    const words = ["הוא", "נער"];

    // When evaluateQeriKetiv is called with maxBranches limit
    const hypotheses = evaluateQeriKetiv(words, { maxBranches: 2 });

    // Then output length does not exceed 2
    expect(hypotheses.length).toBe(2);
    expect(hypotheses[0]!.branchId).toBe("branch-ketiv");
    expect(hypotheses[1]!.branchId).toBe("branch-qeri-w0");
  });

  it("Scenario 5: Custom Dictionary Override", () => {
    // Given custom mapping Map([["סוד", "רז"]])
    const customDictionary = new Map([["סוד", "רז"]]);

    // When evaluateQeriKetiv is called with customDictionary
    const hypotheses = evaluateQeriKetiv(["סוד"], { customDictionary });

    // Then substitution applies: 2 branches (Ketiv "סוד", Qeri "רז")
    expect(hypotheses.length).toBe(2);
    expect(hypotheses[0]!.branchId).toBe("branch-ketiv");
    expect(hypotheses[0]!.words).toEqual(["סוד"]);
    expect(hypotheses[0]!.substitutions[0]!.applied).toBe("ketiv");

    expect(hypotheses[1]!.branchId).toBe("branch-qeri-w0");
    expect(hypotheses[1]!.words).toEqual(["רז"]);
    expect(hypotheses[1]!.substitutions[0]!.applied).toBe("qeri");
    expect(hypotheses[1]!.substitutions[0]!.ketiv).toBe("סוד");
    expect(hypotheses[1]!.substitutions[0]!.qeri).toBe("רז");

    // Also assert custom dictionary can override canonical entry
    const customOverride = new Map([["נער", "עלמה"]]);
    const overrideHypotheses = evaluateQeriKetiv(["נער"], { customDictionary: customOverride });
    expect(overrideHypotheses[1]!.words).toEqual(["עלמה"]);
  });

  it("Scenario 6: Safe Modulo Ring Z/22Z Verification", () => {
    // Assert character residues adhere to ((n % 22) + 22) % 22
    expect(safeModuloRing22(14)).toBe(14); // Samekh ordinal
    expect(safeModuloRing22(20)).toBe(20); // Resh ordinal
    expect(safeModuloRing22(-2)).toBe(20); // Negative residue wrap
    expect(safeModuloRing22(22)).toBe(0); // Tav boundary wrap
    expect(safeModuloRing22(0)).toBe(0);
    expect(safeModuloRing22(-22)).toBe(0);
    expect(safeModuloRing22(44)).toBe(0);
    expect(safeModuloRing22(23)).toBe(1);
  });

  describe("Edge Cases & Invariant Guarantees", () => {
    it("preserves deep immutability on returned structures", () => {
      const hypotheses = evaluateQeriKetiv(["הוא", "אל", "הנער"]);
      expect(Object.isFrozen(hypotheses)).toBe(true);

      for (const h of hypotheses) {
        expect(Object.isFrozen(h)).toBe(true);
        expect(Object.isFrozen(h.words)).toBe(true);
        expect(Object.isFrozen(h.substitutions)).toBe(true);
        for (const s of h.substitutions) {
          expect(Object.isFrozen(s)).toBe(true);
        }
      }
    });

    it("returns single baseline hypothesis for empty phrase", () => {
      const hypotheses = evaluateQeriKetiv([]);
      expect(hypotheses.length).toBe(1);
      expect(hypotheses[0]!.branchId).toBe("branch-ketiv");
      expect(hypotheses[0]!.words).toEqual([]);
      expect(hypotheses[0]!.substitutions).toEqual([]);
      expect(Object.isFrozen(hypotheses)).toBe(true);
    });

    it("returns empty frozen array when maxBranches is 0 or negative", () => {
      const zeroBranches = evaluateQeriKetiv(["הוא"], { maxBranches: 0 });
      expect(zeroBranches).toEqual([]);
      expect(Object.isFrozen(zeroBranches)).toBe(true);

      const negBranches = evaluateQeriKetiv(["הוא"], { maxBranches: -5 });
      expect(negBranches).toEqual([]);
      expect(Object.isFrozen(negBranches)).toBe(true);
    });

    it("matches canonical dictionary entries correctly", () => {
      expect(CANONICAL_QERI_KETIV_DICT.get("נער")).toBe("נערה");
      expect(CANONICAL_QERI_KETIV_DICT.get("הוא")).toBe("היא");
      expect(CANONICAL_QERI_KETIV_DICT.get("יששכר")).toBe("ישכר");
      expect(CANONICAL_QERI_KETIV_DICT.get("עפולים")).toBe("טחורים");
    });

    it("handles canonical example from context.md faithfully", () => {
      const words = ["וירא", "את", "הנער", "ההוא"];
      const hypotheses = evaluateQeriKetiv(words);

      expect(hypotheses.length).toBe(2);
      expect(hypotheses[0]!.branchId).toBe("branch-ketiv");
      expect(hypotheses[1]!.branchId).toBe("branch-qeri-w2");
      expect(hypotheses[1]!.words).toEqual(["וירא", "את", "הנערה", "ההוא"]);
    });
  });
});
