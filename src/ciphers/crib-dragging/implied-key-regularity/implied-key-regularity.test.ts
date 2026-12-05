import { describe, it, expect } from "bun:test";
import {
  ImpliedKeyRegularityProfile,
  scoreImpliedKeyRegularity,
} from "./implied-key-regularity.ts";
import type {
  RegularityClassification,
  RegularityOptions,
  ImpliedKeyRegularityProfileInterface,
} from "./implied-key-regularity.types.ts";

describe("TB-27: Implied Key Regularity Scorer Quad", () => {
  // Scenario 1: Constant Key Classification (Caesar / Avgad Shifts)
  describe("Scenario 1: Constant Key Classification", () => {
    it("should classify identical key vector [4, 4, 4, 4] as constant with score 1.0", () => {
      const keyVector = [4, 4, 4, 4];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

      expect(profile.classification).toBe("constant");
      expect(profile.score).toBe(1.0);
      expect(profile.constantValue).toBe(4);
      expect(profile.stepDelta).toBe(0);
      expect(profile.keyLength).toBe(4);
      expect(profile.differences).toEqual([0, 0, 0]);
      expect(profile.isConstant()).toBe(true);
      expect(profile.isLinearProgression()).toBe(false);
      expect(profile.isPeriodic()).toBe(false);
      expect(profile.isNoise()).toBe(false);
    });

    it("should classify arbitrary uniform vectors as constant", () => {
      const zeroes = scoreImpliedKeyRegularity([0, 0, 0]);
      expect(zeroes.classification).toBe("constant");
      expect(zeroes.constantValue).toBe(0);
      expect(zeroes.score).toBe(1.0);

      const highVal = scoreImpliedKeyRegularity([19, 19, 19, 19, 19], { modulus: 22 });
      expect(highVal.classification).toBe("constant");
      expect(highVal.constantValue).toBe(19);
      expect(highVal.score).toBe(1.0);
    });

    it("should support constant keys created from Hebrew string input", () => {
      // Hebrew letter ה has residue 4
      const profile = scoreImpliedKeyRegularity("הההה", { modulus: 22 });
      expect(profile.classification).toBe("constant");
      expect(profile.constantValue).toBe(4);
      expect(profile.score).toBe(1.0);
    });
  });

  // Scenario 2: Linear Stepping Progression (Stepping Rotor / Trithemius)
  describe("Scenario 2: Linear Stepping Progression", () => {
    it("should classify monotonic stepping vector [2, 3, 4, 5] as linear-progression with score 0.95 and stepDelta = 1", () => {
      const keyVector = [2, 3, 4, 5];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

      expect(profile.classification).toBe("linear-progression");
      expect(profile.score).toBe(0.95);
      expect(profile.stepDelta).toBe(1);
      expect(profile.constantValue).toBeUndefined();
      expect(profile.keyLength).toBe(4);
      expect(profile.differences).toEqual([1, 1, 1]);
      expect(profile.isLinearProgression()).toBe(true);
      expect(profile.isConstant()).toBe(false);
      expect(profile.isPeriodic()).toBe(false);
      expect(profile.isNoise()).toBe(false);
    });

    it("should detect larger stepping increments such as delta = 3", () => {
      const keyVector = [1, 4, 7, 10, 13];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

      expect(profile.classification).toBe("linear-progression");
      expect(profile.score).toBe(0.95);
      expect(profile.stepDelta).toBe(3);
      expect(profile.differences).toEqual([3, 3, 3, 3]);
    });

    it("should detect negative stepping rate modulo ring cardinality", () => {
      // Step: -2 mod 22 = 20
      const keyVector = [10, 8, 6, 4];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

      expect(profile.classification).toBe("linear-progression");
      expect(profile.score).toBe(0.95);
      expect(profile.stepDelta).toBe(20);
      expect(profile.differences).toEqual([20, 20, 20]);
    });
  });

  // Scenario 3: Modular Wrap-Around Stepping (Ring Z/22Z and Z/mZ)
  describe("Scenario 3: Modular Wrap-Around Stepping", () => {
    it("should identify linear progression wrapping across ring boundary in Z/22Z: [20, 21, 0, 1]", () => {
      const keyVector = [20, 21, 0, 1];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

      expect(profile.classification).toBe("linear-progression");
      expect(profile.score).toBe(0.95);
      expect(profile.stepDelta).toBe(1);
      // Modular diffs: (21-20)=1, (0-21)=-21=1, (1-0)=1
      expect(profile.differences).toEqual([1, 1, 1]);
      expect(profile.isLinearProgression()).toBe(true);
    });

    it("should handle wrap-around stepping with custom modulus Z/26Z: [24, 25, 0, 1]", () => {
      const keyVector = [24, 25, 0, 1];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 26 });

      expect(profile.classification).toBe("linear-progression");
      expect(profile.score).toBe(0.95);
      expect(profile.stepDelta).toBe(1);
      expect(profile.differences).toEqual([1, 1, 1]);
    });

    it("should instantiate via static ImpliedKeyRegularityProfile.fromVector", () => {
      const rotorKey = [20, 21, 0, 1];
      const profile = ImpliedKeyRegularityProfile.fromVector(rotorKey, 22);

      expect(profile.classification).toBe("linear-progression");
      expect(profile.score).toBe(0.95);
      expect(profile.stepDelta).toBe(1);
      expect(profile.isLinearProgression()).toBe(true);
    });
  });

  // Scenario 4: Noise Detection
  describe("Scenario 4: Noise Detection", () => {
    it("should classify pseudo-random vector [3, 17, 2, 19, 8] as noise with score < 0.3", () => {
      const keyVector = [3, 17, 2, 19, 8];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

      expect(profile.classification).toBe("noise");
      expect(profile.score).toBeLessThan(0.3);
      expect(profile.score).toBeGreaterThanOrEqual(0.0);
      expect(profile.stepDelta).toBeUndefined();
      expect(profile.constantValue).toBeUndefined();
      expect(profile.isNoise()).toBe(true);
      expect(profile.isConstant()).toBe(false);
      expect(profile.isLinearProgression()).toBe(false);
      expect(profile.isPeriodic()).toBe(false);
    });

    it("should reject unstructured high-entropy vectors", () => {
      const randomKey = [1, 9, 3, 18, 5, 20, 2, 11];
      const profile = scoreImpliedKeyRegularity(randomKey, { modulus: 22 });

      expect(profile.classification).toBe("noise");
      expect(profile.score).toBeLessThan(0.3);
      expect(profile.isNoise()).toBe(true);
    });
  });

  // Scenario 5: Short Vector Handling & Edge Safety
  describe("Scenario 5: Short Vector Handling", () => {
    it("should return neutral score 0.0 and noise for empty vector without throwing", () => {
      const profile = scoreImpliedKeyRegularity([]);

      expect(profile.classification).toBe("noise");
      expect(profile.score).toBe(0.0);
      expect(profile.keyLength).toBe(0);
      expect(profile.differences).toEqual([]);
      expect(profile.stepDelta).toBeUndefined();
      expect(profile.constantValue).toBeUndefined();
      expect(profile.isNoise()).toBe(true);
    });

    it("should return neutral score 0.0 and noise for single-element vector without throwing", () => {
      const profile = scoreImpliedKeyRegularity([7]);

      expect(profile.classification).toBe("noise");
      expect(profile.score).toBe(0.0);
      expect(profile.keyLength).toBe(1);
      expect(profile.differences).toEqual([]);
      expect(profile.stepDelta).toBeUndefined();
      expect(profile.constantValue).toBeUndefined();
      expect(profile.isNoise()).toBe(true);
    });

    it("should handle empty string and single character string gracefully", () => {
      const emptyStr = scoreImpliedKeyRegularity("");
      expect(emptyStr.classification).toBe("noise");
      expect(emptyStr.score).toBe(0.0);

      const singleStr = scoreImpliedKeyRegularity("א");
      expect(singleStr.classification).toBe("noise");
      expect(singleStr.score).toBe(0.0);
    });

    it("should handle invalid non-positive modulus safely by falling back to default 22", () => {
      const profile = scoreImpliedKeyRegularity([3, 3, 3], { modulus: 0 });
      expect(profile.classification).toBe("constant");
      expect(profile.score).toBe(1.0);
    });
  });

  // Scenario 6: Fluent API & Query Helpers
  describe("Scenario 6: Fluent API & Query Helpers", () => {
    it("should return correct boolean indicators across all classifications", () => {
      const constantProf = scoreImpliedKeyRegularity([5, 5, 5]);
      expect(constantProf.isConstant()).toBe(true);
      expect(constantProf.isLinearProgression()).toBe(false);
      expect(constantProf.isPeriodic()).toBe(false);
      expect(constantProf.isNoise()).toBe(false);

      const linearProf = scoreImpliedKeyRegularity([1, 2, 3]);
      expect(linearProf.isConstant()).toBe(false);
      expect(linearProf.isLinearProgression()).toBe(true);
      expect(linearProf.isPeriodic()).toBe(false);
      expect(linearProf.isNoise()).toBe(false);

      const noiseProf = scoreImpliedKeyRegularity([1, 10, 2, 19]);
      expect(noiseProf.isConstant()).toBe(false);
      expect(noiseProf.isLinearProgression()).toBe(false);
      expect(noiseProf.isPeriodic()).toBe(false);
      expect(noiseProf.isNoise()).toBe(true);
    });

    it("should retrieve differences by index via at() including negative offsets", () => {
      // Key: [2, 5, 9], deltas: [(5-2)=3, (9-5)=4]
      const profile = scoreImpliedKeyRegularity([2, 5, 9], { modulus: 22 });

      expect(profile.at(0)).toBe(3);
      expect(profile.at(1)).toBe(4);
      expect(profile.at(-1)).toBe(4);
      expect(profile.at(-2)).toBe(3);
      expect(profile.at(2)).toBeUndefined();
      expect(profile.at(-3)).toBeUndefined();
    });

    it("should implement ImpliedKeyRegularityProfileInterface contract", () => {
      const profile: ImpliedKeyRegularityProfileInterface = scoreImpliedKeyRegularity([4, 4, 4]);
      expect(profile.score).toBe(1.0);
      expect(profile.classification).toBe("constant");
      expect(profile.keyLength).toBe(3);
    });
  });

  // Scenario 7: Native Iterable Ergonomics
  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should iterate over modular first-order differences via for...of loop", () => {
      const keyVector = [10, 12, 14, 16];
      const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

      const collected: number[] = [];
      for (const delta of profile) {
        collected.push(delta);
      }

      expect(collected).toEqual([2, 2, 2]);
    });

    it("should unpack differences using spread operator [...profile]", () => {
      const profile = scoreImpliedKeyRegularity([0, 3, 6, 9], { modulus: 22 });
      const deltas = [...profile];

      expect(deltas).toEqual([3, 3, 3]);
    });

    it("should support Array.from(profile)", () => {
      const profile = scoreImpliedKeyRegularity([5, 10, 15], { modulus: 22 });
      const deltas = Array.from(profile);

      expect(deltas).toEqual([5, 5]);
    });
  });

  // Scenario 8: Diagnostic Inspection & Immutability
  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should format concise summary string via toString()", () => {
      const constantProf = scoreImpliedKeyRegularity([3, 3, 3, 3]);
      expect(constantProf.toString()).toBe(
        "KeyRegularityProfile(class=constant, score=1.00, constantValue=3)"
      );

      const linearProf = scoreImpliedKeyRegularity([20, 21, 0, 1], { modulus: 22 });
      expect(linearProf.toString()).toBe(
        "KeyRegularityProfile(class=linear-progression, score=0.95, stepDelta=1)"
      );

      const noiseProf = scoreImpliedKeyRegularity([]);
      expect(noiseProf.toString()).toBe(
        "KeyRegularityProfile(class=noise, score=0.00)"
      );
    });

    it("should generate formatted ASCII breakdown table via toDebugTable()", () => {
      const profile = scoreImpliedKeyRegularity([20, 21, 0, 1], { modulus: 22 });
      const table = profile.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("Index");
      expect(table).toContain("Key Value");
      expect(table).toContain("Delta");
      expect(table).toContain("20");
      expect(table).toContain("21");
    });

    it("should produce serializable JSON representation via toJSON()", () => {
      const profile = scoreImpliedKeyRegularity([4, 4, 4], { modulus: 22 });
      const json = profile.toJSON();

      expect(json).toEqual({
        score: 1.0,
        classification: "constant",
        stepDelta: 0,
        constantValue: 4,
        differences: [0, 0],
        keyLength: 3,
        modulus: 22,
      });
    });

    it("should enforce deep immutability with Object.isFrozen", () => {
      const profile = scoreImpliedKeyRegularity([1, 2, 3], { modulus: 22 });

      expect(Object.isFrozen(profile)).toBe(true);
      expect(Object.isFrozen(profile.differences)).toBe(true);
    });
  });

  // Scenario 9: Periodic Patterns & Partial Linear Progression
  describe("Scenario 9: Periodic Patterns & Partial Progressions", () => {
    it("should detect repeating periodic key sequences (e.g. Vigenere keyword)", () => {
      // Key repeats period 2: [3, 7, 3, 7, 3, 7]
      const periodicKey = [3, 7, 3, 7, 3, 7];
      const profile = scoreImpliedKeyRegularity(periodicKey, { modulus: 22 });

      expect(profile.classification).toBe("periodic");
      expect(profile.isPeriodic()).toBe(true);
      expect(profile.score).toBeGreaterThanOrEqual(0.85);
      expect(profile.isConstant()).toBe(false);
      expect(profile.isLinearProgression()).toBe(false);
    });

    it("should detect repeating period 3 sequences", () => {
      // Key repeats period 3: [1, 5, 9, 1, 5, 9]
      const periodicKey = [1, 5, 9, 1, 5, 9];
      const profile = scoreImpliedKeyRegularity(periodicKey, { modulus: 22 });

      expect(profile.classification).toBe("periodic");
      expect(profile.isPeriodic()).toBe(true);
      expect(profile.score).toBeGreaterThanOrEqual(0.85);
    });

    it("should detect partial linear progressions with >= 75% match ratio", () => {
      // n = 5, diffs: [2, 2, 2, 5] (3 out of 4 match delta = 2 => 75%)
      // Key: 0, 2, 4, 6, 11 => diffs: 2, 2, 2, 5
      const partialKey = [0, 2, 4, 6, 11];
      const profile = scoreImpliedKeyRegularity(partialKey, { modulus: 22 });

      expect(profile.classification).toBe("linear-progression");
      expect(profile.stepDelta).toBe(2);
      expect(profile.score).toBe(0.6); // 0.80 * 0.75 = 0.60
      expect(profile.isLinearProgression()).toBe(true);
    });
  });
});
