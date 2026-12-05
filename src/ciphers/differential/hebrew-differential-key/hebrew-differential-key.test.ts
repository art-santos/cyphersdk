import { describe, it, expect } from "bun:test";
import {
  extractDifferentialKey,
  VectorDimensionMismatchError,
  type DifferentialKeyResult,
} from "./index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";

describe("TB-134 Hebrew Differential Cryptanalysis Quad", () => {
  describe("Scenario 1: Constant Key Caesar Shift Scenario", () => {
    it("extracts constant key vector [3, 3, 3, 3] from shifted ciphertext", () => {
      const ciphertext = [5, 6, 7, 8];
      const plaintext = [2, 3, 4, 5];

      const result: DifferentialKeyResult = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([3, 3, 3, 3]);
      expect(result.deltaVector).toEqual([0, 0, 0]);
      expect(result.isConstant).toBe(true);
      expect(result.constantShift).toBe(3);
      expect(result.isLinearProgression).toBe(true);
      expect(result.stepDelta).toBe(0);
    });
  });

  describe("Scenario 2: Negative Modulo Wrap in Ring Z/22Z Scenario", () => {
    it("wraps negative differences into safe positive residue 20 in Ring Z/22Z", () => {
      // 0 (Alef) - 2 (Gimel) = -2 = 20 mod 22
      const ciphertext = [0];
      const plaintext = [2];

      const result = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([20]);
      expect(result.keyVector[0]).toBe(20);
      expect(result.keyVector[0]).toBeGreaterThanOrEqual(0);
      expect(result.keyVector[0]).toBeLessThan(22);
    });

    it("wraps multiple negative residues correctly across full vectors", () => {
      // Cipher: [1, 2, 0], Plain: [5, 10, 15]
      // k_0 = (1 - 5) mod 22 = -4 mod 22 = 18
      // k_1 = (2 - 10) mod 22 = -8 mod 22 = 14
      // k_2 = (0 - 15) mod 22 = -15 mod 22 = 7
      const ciphertext = [1, 2, 0];
      const plaintext = [5, 10, 15];

      const result = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([18, 14, 7]);
      for (const k of result.keyVector) {
        expect(k).toBeGreaterThanOrEqual(0);
        expect(k).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 3: Linear Rotor Progression Scenario", () => {
    it("detects linear stepping delta delta = 2 from progression [1, 3, 5, 7, 9]", () => {
      const ciphertext = [2, 5, 8, 11, 14];
      const plaintext = [1, 2, 3, 4, 5];

      const result = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([1, 3, 5, 7, 9]);
      expect(result.deltaVector).toEqual([2, 2, 2, 2]);
      expect(result.isConstant).toBe(false);
      expect(result.constantShift).toBeUndefined();
      expect(result.isLinearProgression).toBe(true);
      expect(result.stepDelta).toBe(2);
    });

    it("detects modular wrapping linear stepping in Ring Z/22Z", () => {
      // Keys: [18, 20, 0, 2] -> deltas: (20-18)=2, (0-20 mod 22)=2, (2-0)=2
      const ciphertext = [18, 20, 0, 2];
      const plaintext = [0, 0, 0, 0];

      const result = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([18, 20, 0, 2]);
      expect(result.deltaVector).toEqual([2, 2, 2]);
      expect(result.isLinearProgression).toBe(true);
      expect(result.stepDelta).toBe(2);
      expect(result.isConstant).toBe(false);
    });
  });

  describe("Scenario 4: Non-Linear Irregular Key Scenario", () => {
    it("classifies irregular sequence [1, 5, 2, 8] as non-constant and non-linear", () => {
      const ciphertext = [1, 5, 2, 8];
      const plaintext = [0, 0, 0, 0];

      const result = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([1, 5, 2, 8]);
      // deltas: (5-1)=4, (2-5 mod 22)=19, (8-2)=6
      expect(result.deltaVector).toEqual([4, 19, 6]);
      expect(result.isConstant).toBe(false);
      expect(result.constantShift).toBeUndefined();
      expect(result.isLinearProgression).toBe(false);
      expect(result.stepDelta).toBeUndefined();
    });
  });

  describe("Scenario 5: Vector Dimension Mismatch Scenario", () => {
    it("throws VectorDimensionMismatchError when vectors have unequal lengths", () => {
      const ciphertext = [1, 2, 3];
      const plaintext = [1, 2, 3, 4];

      expect(() => extractDifferentialKey(ciphertext, plaintext)).toThrow(
        VectorDimensionMismatchError
      );

      try {
        extractDifferentialKey(ciphertext, plaintext);
        expect.unreachable("Should have thrown VectorDimensionMismatchError");
      } catch (err) {
        expect(err).toBeInstanceOf(VectorDimensionMismatchError);
        const typedError = err as VectorDimensionMismatchError;
        expect(typedError.expectedLength).toBe(3);
        expect(typedError.actualLength).toBe(4);
        expect(typedError.message).toContain("dimension mismatch");
      }
    });
  });

  describe("Scenario 6: CipherWord Object Input Support Scenario", () => {
    it("reads .values cleanly from CipherWord instances and yields identical results", () => {
      const ciphertext = new CipherWord([4, 5, 6, 7]);
      const plaintext = new CipherWord([1, 2, 3, 4]);

      const result = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([3, 3, 3, 3]);
      expect(result.isConstant).toBe(true);
      expect(result.constantShift).toBe(3);
      expect(result.isLinearProgression).toBe(true);
      expect(result.stepDelta).toBe(0);
    });

    it("supports mixed inputs of raw number arrays and CipherWord objects", () => {
      const ciphertext = new CipherWord([10, 12, 14]);
      const plaintext = [7, 9, 11];

      const result = extractDifferentialKey(ciphertext, plaintext);

      expect(result.keyVector).toEqual([3, 3, 3]);
      expect(result.isConstant).toBe(true);
      expect(result.constantShift).toBe(3);
    });

    it("supports fluent CipherWord.diskCypherTo method call", () => {
      const ciphertext = new CipherWord([4, 5, 6, 7]);
      const plaintext = new CipherWord([1, 2, 3, 4]);

      const diffKey = ciphertext.diskCypherTo(plaintext);

      expect(diffKey.keyVector).toEqual([3, 3, 3, 3]);
      expect(diffKey.isConstant).toBe(true);
      expect(diffKey.constantShift).toBe(3);
      expect(diffKey.toString()).toBe("DifferentialKeyResult(key: [3, 3, 3, 3], constant: 3)");
    });
  });

  describe("Scenario 7: DevEx Inspection Diagnostics Scenario", () => {
    it("formats informative toString() diagnostic representation for constant key", () => {
      const result = extractDifferentialKey([4, 5, 6, 7], [1, 2, 3, 4]);
      expect(result.toString()).toBe("DifferentialKeyResult(key: [3, 3, 3, 3], constant: 3)");
    });

    it("formats informative toString() diagnostic representation for linear progression", () => {
      const result = extractDifferentialKey([2, 5, 8, 11], [1, 2, 3, 4]);
      expect(result.toString()).toBe("DifferentialKeyResult(key: [1, 3, 5, 7], stepDelta: 2)");
    });

    it("formats informative toString() diagnostic representation for irregular key", () => {
      const result = extractDifferentialKey([1, 5, 2, 8], [0, 0, 0, 0]);
      expect(result.toString()).toBe("DifferentialKeyResult(key: [1, 5, 2, 8], irregular)");
    });

    it("serializes to plain frozen JSON object via toJSON()", () => {
      const result = extractDifferentialKey([4, 5, 6, 7], [1, 2, 3, 4]);
      const json = result.toJSON();

      expect(json).toEqual({
        keyVector: [3, 3, 3, 3],
        deltaVector: [0, 0, 0],
        isLinearProgression: true,
        isConstant: true,
        stepDelta: 0,
        constantShift: 3,
      });
      expect(Object.isFrozen(json)).toBe(true);
    });

    it("enforces deep immutability with Object.isFrozen on key and delta vectors", () => {
      const result = extractDifferentialKey([5, 10, 15], [2, 4, 6]);

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.keyVector)).toBe(true);
      expect(Object.isFrozen(result.deltaVector)).toBe(true);
    });
  });

  describe("Custom Modulus & Boundary Cases", () => {
    it("supports custom modulus arithmetic (e.g. Ring Z/26Z)", () => {
      const ciphertext = [5, 10, 15];
      const plaintext = [2, 4, 6];

      const result = extractDifferentialKey(ciphertext, plaintext, 26);

      expect(result.keyVector).toEqual([3, 6, 9]);
      expect(result.deltaVector).toEqual([3, 3]);
      expect(result.isLinearProgression).toBe(true);
      expect(result.stepDelta).toBe(3);
      expect(result.isConstant).toBe(false);
    });

    it("handles empty vector inputs cleanly", () => {
      const result = extractDifferentialKey([], []);

      expect(result.keyVector).toEqual([]);
      expect(result.deltaVector).toEqual([]);
      expect(result.isConstant).toBe(false);
      expect(result.constantShift).toBeUndefined();
      expect(result.isLinearProgression).toBe(false);
      expect(result.stepDelta).toBeUndefined();
    });

    it("handles single-element vector inputs", () => {
      const result = extractDifferentialKey([15], [5]);

      expect(result.keyVector).toEqual([10]);
      expect(result.deltaVector).toEqual([]);
      expect(result.isConstant).toBe(true);
      expect(result.constantShift).toBe(10);
      expect(result.isLinearProgression).toBe(true);
      expect(result.stepDelta).toBe(0);
    });
  });
});
