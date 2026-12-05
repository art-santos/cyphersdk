import { describe, expect, it } from "bun:test";
import {
  generateSpellingVariants,
  padWordToTargetLength,
  evaluateQeriKetiv,
  safeModuloRing22,
  CANONICAL_QERI_KETIV_DICT,
  type SpellingVariantOptions,
  type GenerateSpellingVariantsFn,
  type TargetPadderOptions,
  type PadWordToTargetLengthFn,
  type QeriKetivSubstitution,
  type BranchingHypothesis,
  type QeriKetivOptions,
  type EvaluateQeriKetivFn,
} from "./index.ts";

describe("TB-15: Linguistic Morphology Facade Barrel Export", () => {
  describe("Scenario 1: Named Function and Constant Exports", () => {
    it("should export generateSpellingVariants as a function", () => {
      expect(typeof generateSpellingVariants).toBe("function");
    });

    it("should export padWordToTargetLength as a function", () => {
      expect(typeof padWordToTargetLength).toBe("function");
    });

    it("should export evaluateQeriKetiv as a function", () => {
      expect(typeof evaluateQeriKetiv).toBe("function");
    });

    it("should export safeModuloRing22 as a function", () => {
      expect(typeof safeModuloRing22).toBe("function");
    });

    it("should export CANONICAL_QERI_KETIV_DICT as a ReadonlyMap", () => {
      expect(CANONICAL_QERI_KETIV_DICT).toBeDefined();
      expect(CANONICAL_QERI_KETIV_DICT instanceof Map).toBe(true);
      expect(CANONICAL_QERI_KETIV_DICT.get("נער")).toBe("נערה");
      expect(CANONICAL_QERI_KETIV_DICT.get("הוא")).toBe("היא");
    });
  });

  describe("Scenario 2: End-to-End Pipeline Interoperability", () => {
    it("should expand spelling variants and pipe to target length seal padder", () => {
      const word = "דוד";
      const variants = generateSpellingVariants(word);
      expect(variants).toContain("דוד");
      expect(variants).toContain("דויד");
      expect(Object.isFrozen(variants)).toBe(true);

      const padded4 = padWordToTargetLength(word, 4);
      expect(padded4).toEqual(["דויד"]);
      expect(Object.isFrozen(padded4)).toBe(true);

      const padded3 = padWordToTargetLength("קדוש", 3);
      expect(padded3).toEqual(["קדש"]);
      expect(Object.isFrozen(padded3)).toBe(true);
    });

    it("should evaluate Masoretic Qeri-Ketiv scribal branching accurately", () => {
      const verse: readonly string[] = ["הנער"];
      const branches: readonly BranchingHypothesis[] = evaluateQeriKetiv(verse);

      expect(branches.length).toBe(2);
      expect(branches[0]?.branchId).toBe("branch-ketiv");
      expect(branches[0]?.words).toEqual(["הנער"]);
      expect(branches[0]?.substitutions).toEqual([
        {
          wordIndex: 0,
          ketiv: "הנער",
          qeri: "הנערה",
          applied: "ketiv",
        },
      ]);

      expect(branches[1]?.branchId).toBe("branch-qeri-w0");
      expect(branches[1]?.words).toEqual(["הנערה"]);
      expect(branches[1]?.substitutions).toEqual([
        {
          wordIndex: 0,
          ketiv: "הנער",
          qeri: "הנערה",
          applied: "qeri",
        },
      ]);
      expect(Object.isFrozen(branches)).toBe(true);
    });

    it("should compute safe modulo arithmetic on Ring Z/22Z", () => {
      // Direct formula verification: ((n % 22) + 22) % 22
      expect(safeModuloRing22(0)).toBe(0);
      expect(safeModuloRing22(4)).toBe(4); // Dalet
      expect(safeModuloRing22(21)).toBe(21); // Tav
      expect(safeModuloRing22(22)).toBe(0);
      expect(safeModuloRing22(-1)).toBe(21);
      expect(safeModuloRing22(-2)).toBe(20); // Resh
      expect(safeModuloRing22(-22)).toBe(0);
      expect(safeModuloRing22(-23)).toBe(21);
    });
  });

  describe("Scenario 3: Typecheck Surface Verification & Functional Contracts", () => {
    it("should conform to pure functional contract type definitions", () => {
      const fnGenerate: GenerateSpellingVariantsFn = generateSpellingVariants;
      const fnPad: PadWordToTargetLengthFn = padWordToTargetLength;
      const fnQeriKetiv: EvaluateQeriKetivFn = evaluateQeriKetiv;

      const genOpts: SpellingVariantOptions = {
        expandMale: true,
        reduceKaser: true,
        maxVariants: 10,
      };
      const padOpts: TargetPadderOptions = {
        ...genOpts,
        allowFallback: false,
      };
      const qeriOpts: QeriKetivOptions = {
        maxBranches: 16,
      };

      const genRes = fnGenerate("שלם", genOpts);
      expect(Array.isArray(genRes)).toBe(true);

      const padRes = fnPad("שלם", 4, padOpts);
      expect(Array.isArray(padRes)).toBe(true);

      const qeriRes = fnQeriKetiv(["שלם"], qeriOpts);
      expect(Array.isArray(qeriRes)).toBe(true);
      expect(qeriRes[0]?.branchId).toBe("branch-ketiv");
    });

    it("should correctly handle defensive edge cases without mutation", () => {
      expect(generateSpellingVariants("")).toEqual([]);
      expect(padWordToTargetLength("", 4)).toEqual([]);
      expect(padWordToTargetLength("דוד", 0)).toEqual([]);
      expect(padWordToTargetLength("דוד", -1)).toEqual([]);
      expect(evaluateQeriKetiv([])).toEqual([
        {
          branchId: "branch-ketiv",
          words: [],
          substitutions: [],
        },
      ]);
    });
  });
});
