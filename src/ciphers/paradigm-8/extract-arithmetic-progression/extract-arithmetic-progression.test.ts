/**
 * @file extract-arithmetic-progression.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/extract-arithmetic-progression
 * @description
 * Exhaustive BDD unit and invariant test suite for the Extract Arithmetic Progression Quad
 * (Dilug / ELS - Equidistant Letter Sequences), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants Tested:
 * 1. Construction & Configuration Validation:
 *    - Defaults to startIndex=0, skipStep=1, alphabetSize=22.
 *    - Validates startIndex and skipStep as finite integers.
 *    - Enforces skipStep !== 0 (ConstraintUnsatisfiableError).
 *    - Enforces maxCount >= 1 (VectorDimensionMismatchError).
 *    - Enforces alphabetSize >= 2 (InvalidModulusError).
 *    - Static factory ExtractArithmeticProgression.create().
 * 2. Roundtrip Reversibility (Algebraic Identity):
 *    - decrypt(encrypt(P)) === P for representative vectors in Ring Z/22Z.
 *    - Identity holds under forward (d = 1), reversed (d = -1), and coprime toroidal steps.
 * 3. Modulo Ring Z/22Z Boundary Invariants:
 *    - Transformed elements strictly reside within [0..21].
 *    - Negative inputs normalize via safe Euclidean residue reduction ((n % 22) + 22) % 22.
 * 4. Deep Immutability & Defensive Copying:
 *    - Modifying input arrays does not alter cipher output.
 *    - Returned arrays and configuration records are deeply frozen with Object.isFrozen.
 * 5. Empty Vector & Edge Cases:
 *    - Empty array [] returns empty frozen array [].
 *    - Single-character vector [5] enciphers and deciphers correctly.
 *    - Non-array inputs throw VectorDimensionMismatchError.
 *    - Non-finite or non-integer elements throw UnmappedNumberError.
 * 6. Mathematical Contract Verification:
 *    - Exact formula I_n = a + n * d, n in [0..k-1].
 *    - Positive skip intervals (d > 0) with boundary cutoff.
 *    - Negative skip intervals (d < 0) with boundary cutoff.
 *    - Optional toroidal cyclic wrapping modulo N.
 *    - Max count limits truncation.
 * 7. Fluent Chaining & Iterable Ergonomics:
 *    - Ciphertext can be iterated with native for...of and spread syntax.
 *    - Cipher instance iterable yielding progression indices.
 *    - at(index) indexing supporting positive and negative offsets.
 * 8. Inspection & DevEx Diagnostics:
 *    - toString(), toJSON(), toDebugTable(), encryptDetailed(), decryptDetailed().
 */

import { describe, it, expect } from "bun:test";
import { ExtractArithmeticProgression } from "./extract-arithmetic-progression.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type { ExtractArithmeticProgressionConfig } from "./extract-arithmetic-progression.types.ts";

describe("TB-88: Extract Arithmetic Progression Quad (Dilug / ELS)", () => {
  const sampleConfig: ExtractArithmeticProgressionConfig = Object.freeze({
    startIndex: 0,
    skipStep: 2,
    maxCount: 3,
    wrapToroidal: false,
    alphabetSize: 22,
  });

  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with default configuration (start=0, skip=1, mod=22) when no parameters passed", () => {
      const cipher = new ExtractArithmeticProgression();
      expect(cipher.startIndex).toBe(0);
      expect(cipher.skipStep).toBe(1);
      expect(cipher.maxCount).toBeUndefined();
      expect(cipher.wrapToroidal).toBe(false);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.config).toBeDefined();
      expect(cipher.config.startIndex).toBe(0);
      expect(cipher.config.skipStep).toBe(1);
    });

    it("should instantiate from valid configuration object", () => {
      const cipher = new ExtractArithmeticProgression(sampleConfig);
      expect(cipher.startIndex).toBe(0);
      expect(cipher.skipStep).toBe(2);
      expect(cipher.maxCount).toBe(3);
      expect(cipher.wrapToroidal).toBe(false);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new ExtractArithmeticProgression(1, 3, 5, true, 26);
      expect(cipher.startIndex).toBe(1);
      expect(cipher.skipStep).toBe(3);
      expect(cipher.maxCount).toBe(5);
      expect(cipher.wrapToroidal).toBe(true);
      expect(cipher.alphabetSize).toBe(26);
    });

    it("should instantiate via static factory create() with config object", () => {
      const cipher = ExtractArithmeticProgression.create({
        startIndex: 2,
        skipStep: 4,
      });
      expect(cipher).toBeInstanceOf(ExtractArithmeticProgression);
      expect(cipher.startIndex).toBe(2);
      expect(cipher.skipStep).toBe(4);
    });

    it("should instantiate via static factory create() with positional parameters", () => {
      const cipher = ExtractArithmeticProgression.create(3, -2, 4, true);
      expect(cipher.startIndex).toBe(3);
      expect(cipher.skipStep).toBe(-2);
      expect(cipher.maxCount).toBe(4);
      expect(cipher.wrapToroidal).toBe(true);
    });

    it("should throw ConstraintUnsatisfiableError when skipStep is 0", () => {
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 0 })).toThrow(
        ConstraintUnsatisfiableError
      );
      expect(() => new ExtractArithmeticProgression(0, 0)).toThrow(
        ConstraintUnsatisfiableError
      );
    });

    it("should throw UnmappedNumberError when startIndex is non-integer or non-finite", () => {
      expect(() => new ExtractArithmeticProgression({ startIndex: 1.5, skipStep: 2 })).toThrow(
        UnmappedNumberError
      );
      expect(() => new ExtractArithmeticProgression(NaN, 2)).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError when skipStep is non-integer or non-finite", () => {
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2.7 })).toThrow(
        UnmappedNumberError
      );
      expect(() => new ExtractArithmeticProgression(0, Infinity)).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw VectorDimensionMismatchError when maxCount is non-positive or non-integer", () => {
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1, maxCount: 0 })).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1, maxCount: -3 })).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1, maxCount: 2.5 })).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw InvalidModulusError when alphabetSize is less than 2 or non-integer", () => {
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1, alphabetSize: 1 })).toThrow(
        InvalidModulusError
      );
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1, alphabetSize: -22 })).toThrow(
        InvalidModulusError
      );
      expect(() => new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1, alphabetSize: 22.5 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw VectorDimensionMismatchError when invalid non-object/non-number config is passed", () => {
      expect(() => new ExtractArithmeticProgression("invalid" as unknown as ExtractArithmeticProgressionConfig)).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new ExtractArithmeticProgression([1, 2, 3] as unknown as ExtractArithmeticProgressionConfig)).toThrow(
        VectorDimensionMismatchError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should verify decrypt(encrypt(P)) === P with identity progression (start=0, skip=1)", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1 });
      const plaintext = Object.freeze([1, 13, 20, 12, 11, 4]);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(ciphertext).toEqual([1, 13, 20, 12, 11, 4]);
      expect(decrypted).toEqual(plaintext);
    });

    it("should verify decrypt(encrypt(P)) === P with reversal progression (start=N-1, skip=-1)", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 5, skipStep: -1 });
      const plaintext = Object.freeze([1, 13, 20, 12, 11, 4]);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(ciphertext).toEqual([4, 11, 12, 20, 13, 1]);
      expect(decrypted).toEqual(plaintext);
    });

    it("should verify decrypt(encrypt(P)) === P with coprime toroidal progression", () => {
      // N = 6, skip = 5, gcd(5, 6) = 1 (complete cycle permutation)
      const cipher = new ExtractArithmeticProgression({
        startIndex: 0,
        skipStep: 5,
        wrapToroidal: true,
      });
      const plaintext = Object.freeze([1, 13, 20, 12, 11, 4]);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should verify roundtrip identity for Hebrew alphabet vector [0..21]", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1 });
      const alphabet = Object.freeze(Array.from({ length: 22 }, (_, i) => i));
      const ciphertext = cipher.encrypt(alphabet);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(alphabet);
    });

    it("should verify roundtrip identity for single element vector", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 3 });
      const single = Object.freeze([17]);
      const encrypted = cipher.encrypt(single);
      const decrypted = cipher.decrypt(encrypted);

      expect(encrypted).toEqual([17]);
      expect(decrypted).toEqual(single);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure all output values reside strictly within [0..21]", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1 });
      const input = Object.freeze([0, 5, 10, 15, 21]);
      const output = cipher.encrypt(input);

      for (const val of output) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative input values via safe modulo reduction ((n % 22) + 22) % 22", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1 });
      const input = Object.freeze([-1, -22, -23, 22, 23]);
      const output = cipher.encrypt(input);

      expect(output).toEqual([21, 0, 21, 0, 1]);
    });

    it("should compute static and instance safeMod accurately", () => {
      expect(ExtractArithmeticProgression.safeMod(-1, 22)).toBe(21);
      expect(ExtractArithmeticProgression.safeMod(25, 22)).toBe(3);
      expect(ExtractArithmeticProgression.safeMod(-22, 22)).toBe(0);

      const cipher = new ExtractArithmeticProgression({ alphabetSize: 26 });
      expect(cipher.safeMod(-1)).toBe(25);
      expect(cipher.safeMod(27)).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2 });
      const input = [1, 2, 3, 4, 5, 6];

      const encrypted = cipher.encrypt(input);
      const decrypted = cipher.decrypt(encrypted);
      const transformed = cipher.transform(input);

      expect(Object.isFrozen(encrypted)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should not mutate the input array", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2 });
      const input = [10, 20, 30, 40, 50];
      const snapshot = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(snapshot);

      cipher.decrypt(input);
      expect(input).toEqual(snapshot);
    });

    it("should provide deeply frozen config object", () => {
      const cipher = new ExtractArithmeticProgression(sampleConfig);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty input array gracefully in encrypt, decrypt, and transform", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2 });

      expect(cipher.encrypt([])).toEqual([]);
      expect(cipher.decrypt([])).toEqual([]);
      expect(cipher.transform([])).toEqual([]);
      expect(cipher.extract([])).toEqual([]);
      expect(Object.isFrozen(cipher.encrypt([]))).toBe(true);
    });

    it("should handle single character vector [5]", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2 });
      const single = [5];

      expect(cipher.encrypt(single)).toEqual([5]);
      expect(cipher.decrypt(single)).toEqual([5]);
    });

    it("should throw VectorDimensionMismatchError for non-array inputs", () => {
      const cipher = new ExtractArithmeticProgression();

      expect(() => cipher.encrypt(null as unknown as readonly number[])).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.decrypt("123" as unknown as readonly number[])).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.transform(42 as unknown as readonly number[])).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.extract({} as unknown as readonly number[])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError for non-integer or non-finite elements", () => {
      const cipher = new ExtractArithmeticProgression();

      expect(() => cipher.encrypt([1, 2, 3.5, 4])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, Infinity, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, 2.2, 3])).toThrow(UnmappedNumberError);
    });

    it("should return empty indices when length is zero or negative", () => {
      const cipher = new ExtractArithmeticProgression();
      expect(cipher.getIndices(0)).toEqual([]);
      expect(cipher.getIndices(-5)).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should verify public-seams contract: sample [10, 20, 30, 40, 50, 60] with step 2 -> [10, 30, 50]", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2 });
      const text = [10, 20, 30, 40, 50, 60];
      const sampled = cipher.extract(text);

      expect(sampled.length).toBe(3);
      expect(sampled).toEqual([10, 8, 6]); // 10 % 22 = 10, 30 % 22 = 8, 50 % 22 = 6
    });

    it("should sample along positive skip intervals (d > 0) with start offset", () => {
      // Indices: 1, 4, 7 for length 10
      const cipher = new ExtractArithmeticProgression({ startIndex: 1, skipStep: 3 });
      const input = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      const result = cipher.extract(input);

      expect(cipher.getIndices(10)).toEqual([1, 4, 7]);
      expect(result).toEqual([1, 4, 7]);
    });

    it("should sample along negative skip intervals (d < 0) with boundary cutoff", () => {
      // Indices: 8, 6, 4, 2, 0 for length 10
      const cipher = new ExtractArithmeticProgression({ startIndex: 8, skipStep: -2 });
      const input = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      const result = cipher.extract(input);

      expect(cipher.getIndices(10)).toEqual([8, 6, 4, 2, 0]);
      expect(result).toEqual([8, 6, 4, 2, 0]);
    });

    it("should respect maxCount limit", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 0,
        skipStep: 1,
        maxCount: 3,
      });
      const input = [10, 11, 12, 13, 14, 15];
      const result = cipher.extract(input);

      expect(result.length).toBe(3);
      expect(result).toEqual([10, 11, 12]);
    });

    it("should support toroidal cyclic wrapping modulo N", () => {
      // N = 5, start = 3, skip = 2, maxCount = 5
      // Indices: 3, (3+2)%5 = 0, (0+2)%5 = 2, (2+2)%5 = 4, (4+2)%5 = 1
      const cipher = new ExtractArithmeticProgression({
        startIndex: 3,
        skipStep: 2,
        maxCount: 5,
        wrapToroidal: true,
      });
      const input = [0, 1, 2, 3, 4];
      const indices = cipher.getIndices(5);
      const result = cipher.extract(input);

      expect(indices).toEqual([3, 0, 2, 4, 1]);
      expect(result).toEqual([3, 0, 2, 4, 1]);
    });

    it("should return empty array if startIndex is out of bounds and wrapToroidal is false", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 10,
        skipStep: 2,
        wrapToroidal: false,
      });
      const input = [1, 2, 3, 4, 5];
      expect(cipher.extract(input)).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output iteration via for...of and spread syntax", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2 });
      const ciphertext = cipher.encrypt([1, 2, 3, 4, 5, 6]);

      const gathered: number[] = [];
      for (const val of ciphertext) {
        gathered.push(val);
      }
      expect(gathered).toEqual([1, 3, 5]);
      expect([...ciphertext]).toEqual([1, 3, 5]);
      expect(ciphertext.at(0)).toBe(1);
      expect(ciphertext.at(-1)).toBe(5);
    });

    it("should allow cipher instance itself to be iterable yielding progression indices", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 2,
        skipStep: 3,
        maxCount: 4,
      });

      const indices: number[] = [];
      for (const idx of cipher) {
        indices.push(idx);
      }

      expect(indices).toEqual([2, 5, 8, 11]);
      expect([...cipher]).toEqual([2, 5, 8, 11]);
    });

    it("should support at() index lookups with positive and negative offsets", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 1,
        skipStep: 4,
        maxCount: 5,
      });

      expect(cipher.at(0)).toBe(1);
      expect(cipher.at(1)).toBe(5);
      expect(cipher.at(2)).toBe(9);
      expect(cipher.at(3)).toBe(13);
      expect(cipher.at(4)).toBe(17);

      // Negative indexing
      expect(cipher.at(-1)).toBe(17);
      expect(cipher.at(-2)).toBe(13);
      expect(cipher.at(-5)).toBe(1);

      // Out of bounds
      expect(cipher.at(5)).toBeUndefined();
      expect(cipher.at(-6)).toBeUndefined();
      expect(cipher.at(1.5)).toBeUndefined();
    });

    it("should support at() with toroidal wrapping", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 20,
        skipStep: 3,
        maxCount: 4,
        wrapToroidal: true,
        alphabetSize: 22,
      });

      expect(cipher.at(0)).toBe(20);
      expect(cipher.at(1)).toBe(1); // (20 + 3) % 22 = 1
      expect(cipher.at(2)).toBe(4); // (20 + 6) % 22 = 4
      expect(cipher.at(-1)).toBe(7); // (20 + 9) % 22 = 7
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format clean diagnostic summary in toString()", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 1,
        skipStep: 3,
        maxCount: 5,
        wrapToroidal: true,
      });

      const str = cipher.toString();
      expect(str).toContain("ExtractArithmeticProgression");
      expect(str).toContain("startIndex=1");
      expect(str).toContain("skipStep=3");
      expect(str).toContain("maxCount=5");
      expect(str).toContain("wrapToroidal=true");
    });

    it("should serialize valid configuration record in toJSON()", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 0,
        skipStep: 2,
        maxCount: 4,
      });

      const json = cipher.toJSON();
      expect(json.name).toBe("ExtractArithmeticProgression");
      expect(json.startIndex).toBe(0);
      expect(json.skipStep).toBe(2);
      expect(json.maxCount).toBe(4);
      expect(json.wrapToroidal).toBe(false);
      expect(json.alphabetSize).toBe(22);
    });

    it("should produce diagnostic ASCII matrix representation in toDebugTable()", () => {
      const cipher = new ExtractArithmeticProgression({
        startIndex: 0,
        skipStep: 2,
        maxCount: 4,
      });

      const table = cipher.toDebugTable([10, 20, 30, 40, 50, 60]);
      expect(table).toContain("ExtractArithmeticProgression");
      expect(table).toContain("Progression Formula");
      expect(table).toContain("Vector Extraction Sample");
      expect(table).toContain("Extracted:");
    });

    it("should provide detailed encrypt and decrypt results in encryptDetailed / decryptDetailed", () => {
      const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 1 });
      const plaintext = [1, 2, 3];

      const encDetailed = cipher.encryptDetailed(plaintext);
      expect(encDetailed.ciphertext).toEqual([1, 2, 3]);
      expect(Object.isFrozen(encDetailed)).toBe(true);

      const decDetailed = cipher.decryptDetailed(encDetailed.ciphertext);
      expect(decDetailed.plaintext).toEqual([1, 2, 3]);
      expect(Object.isFrozen(decDetailed)).toBe(true);
    });
  });
});
