import { describe, expect, it } from "bun:test";
import { DynamicDualWheelPermutation } from "./dynamic-dual-wheel-permutation.ts";
import type { DynamicDualWheelsConfig } from "./dynamic-dual-wheel-permutation.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";

/**
 * Generates an identity permutation of length m: [0, 1, 2, ..., m - 1].
 */
function makeIdentityPermutation(m: number): number[] {
  return Array.from({ length: m }, (_, i) => i);
}

/**
 * Generates a reversed permutation of length m: [m - 1, m - 2, ..., 0].
 */
function makeReversedPermutation(m: number): number[] {
  return Array.from({ length: m }, (_, i) => m - 1 - i);
}

/**
 * Generates an interleaved odd/even permutation of length m.
 */
function makeInterleavedPermutation(m: number): number[] {
  const evens = Array.from({ length: Math.ceil(m / 2) }, (_, i) => i * 2);
  const odds = Array.from({ length: Math.floor(m / 2) }, (_, i) => i * 2 + 1);
  return [...evens, ...odds];
}

// Canonical Hebrew alphabet space: m = 22
const hebrewLeft = Object.freeze(makeIdentityPermutation(22));
const hebrewRight = Object.freeze(makeReversedPermutation(22));
const validHebrewConfig: DynamicDualWheelsConfig = Object.freeze({
  leftAlphabet: hebrewLeft,
  rightAlphabet: hebrewRight,
  alphabetSize: 22,
});

// Canonical Latin alphabet space: m = 26
const latinLeft = Object.freeze(makeInterleavedPermutation(26));
const latinRight = Object.freeze(makeReversedPermutation(26));
const validLatinConfig: DynamicDualWheelsConfig = Object.freeze({
  leftAlphabet: latinLeft,
  rightAlphabet: latinRight,
  alphabetSize: 26,
});

describe("TB-59: Dynamic Dual Wheel Permutation Quad (Chaocipher)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with complete valid configuration record (default alphabetSize = 22)", () => {
      const cipher = new DynamicDualWheelPermutation({
        leftAlphabet: hebrewLeft,
        rightAlphabet: hebrewRight,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.leftAlphabet).toEqual(hebrewLeft);
      expect(cipher.rightAlphabet).toEqual(hebrewRight);
      expect(cipher.config.alphabetSize).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new DynamicDualWheelPermutation(
        latinLeft,
        latinRight,
        26
      );

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.leftAlphabet).toEqual(latinLeft);
      expect(cipher.rightAlphabet).toEqual(latinRight);
    });

    it("should instantiate via static create factory method with config object", () => {
      const cipher = DynamicDualWheelPermutation.create(validHebrewConfig);

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.leftAlphabet).toEqual(hebrewLeft);
      expect(cipher.rightAlphabet).toEqual(hebrewRight);
    });

    it("should instantiate via static create factory method with positional parameters", () => {
      const cipher = DynamicDualWheelPermutation.create(
        latinLeft,
        latinRight,
        26
      );

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.leftAlphabet).toEqual(latinLeft);
      expect(cipher.rightAlphabet).toEqual(latinRight);
    });

    it("should throw InvalidModulusError when alphabetSize < 4", () => {
      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: [0, 1, 2],
          rightAlphabet: [2, 1, 0],
          alphabetSize: 3,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is non-integer, negative, or NaN", () => {
      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: hebrewLeft,
          rightAlphabet: hebrewRight,
          alphabetSize: 22.5,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: hebrewLeft,
          rightAlphabet: hebrewRight,
          alphabetSize: -22,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: hebrewLeft,
          rightAlphabet: hebrewRight,
          alphabetSize: NaN,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when wheel array is missing or not an array", () => {
      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: "invalid" as unknown as readonly number[],
          rightAlphabet: hebrewRight,
        });
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: hebrewLeft,
          rightAlphabet: null as unknown as readonly number[],
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when wheel length does not match alphabetSize", () => {
      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: [0, 1, 2, 3, 4],
          rightAlphabet: hebrewRight,
          alphabetSize: 22,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when wheel elements are non-integer or out of range", () => {
      const invalidLeft = [...hebrewLeft];
      invalidLeft[0] = 99; // Out of bounds for m=22

      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: invalidLeft,
          rightAlphabet: hebrewRight,
          alphabetSize: 22,
        });
      }).toThrow(UnmappedNumberError);

      const nanLeft = [...hebrewLeft];
      nanLeft[0] = NaN;

      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: nanLeft,
          rightAlphabet: hebrewRight,
          alphabetSize: 22,
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw ConstraintUnsatisfiableError when wheel contains duplicate values (not a bijection)", () => {
      const duplicateLeft = [...hebrewLeft];
      duplicateLeft[1] = duplicateLeft[0]!; // Duplicate element

      expect(() => {
        new DynamicDualWheelPermutation({
          leftAlphabet: duplicateLeft,
          rightAlphabet: hebrewRight,
          alphabetSize: 22,
        });
      }).toThrow(ConstraintUnsatisfiableError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy roundtrip algebraic identity: decrypt(encrypt(P)) === P on Hebrew alphabet (m=22)", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const plaintext = [1, 13, 20, 12, 11, 4];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip reversibility on Latin alphabet (m=26)", () => {
      const cipher = new DynamicDualWheelPermutation(validLatinConfig);
      const plaintext = [0, 4, 19, 7, 4, 17, 14, 20, 18]; // "O, E, T, H..."

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip reversibility over a long message sequence (N = 100)", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const plaintext = Array.from({ length: 100 }, (_, i) => (i * 7 + 3) % 22);

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip reversibility with detailed result methods", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const plaintext = [2, 5, 8, 11, 14, 17, 20];

      const enc = cipher.encryptDetailed(plaintext);
      const dec = cipher.decryptDetailed(enc.ciphertext);

      expect(dec.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure all enciphered elements lie strictly in residue range [0, 21]", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

      const ciphertext = cipher.encrypt(plaintext);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should normalize negative input values via safe residue reduction ((n % 22) + 22) % 22", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const negativeInput = [-1, -22, -43]; // -1 === 21, -22 === 0, -43 === 1 (mod 22)
      const expectedNormalized = [21, 0, 1];

      const ciphertextFromNeg = cipher.encrypt(negativeInput);
      const ciphertextFromNorm = cipher.encrypt(expectedNormalized);

      expect(ciphertextFromNeg).toEqual(ciphertextFromNorm);
      for (const val of ciphertextFromNeg) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize out-of-range positive input values via modulo reduction", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const largeInput = [22, 23, 44]; // 22 === 0, 23 === 1, 44 === 0 (mod 22)
      const expectedNormalized = [0, 1, 0];

      expect(cipher.encrypt(largeInput)).toEqual(cipher.encrypt(expectedNormalized));
    });

    it("should throw UnmappedNumberError when input vector contains non-finite or non-integer numbers", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);

      expect(() => {
        cipher.encrypt([1, 2, 3.14]);
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.encrypt([1, 2, NaN]);
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.decrypt([1, 2, Infinity]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when input is not an array", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);

      expect(() => {
        cipher.encrypt("not-an-array" as unknown as readonly number[]);
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        cipher.decrypt(null as unknown as readonly number[]);
      }).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutations to configuration arrays after construction", () => {
      const mutableLeft = [...hebrewLeft];
      const mutableRight = [...hebrewRight];
      const cipher = new DynamicDualWheelPermutation({
        leftAlphabet: mutableLeft,
        rightAlphabet: mutableRight,
        alphabetSize: 22,
      });

      const baselineCiphertext = cipher.encrypt([1, 2, 3]);

      // Mutate original external arrays
      mutableLeft[0] = 999;
      mutableRight[0] = 888;

      const subsequentCiphertext = cipher.encrypt([1, 2, 3]);
      expect(subsequentCiphertext).toEqual(baselineCiphertext);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const ciphertext = cipher.encrypt([1, 13, 20]);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform([1, 13, 20]);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should remain stateless across repeated calls (cipher instance is pure and reusable)", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const plaintext = [5, 12, 19];

      const run1 = cipher.encrypt(plaintext);
      const run2 = cipher.encrypt(plaintext);
      const run3 = cipher.encrypt(plaintext);

      expect(run1).toEqual(run2);
      expect(run2).toEqual(run3);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const input = [1, 5, 10];
      const copy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(copy);

      cipher.decrypt(input);
      expect(input).toEqual(copy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array when given empty input array []", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);

      const enc = cipher.encrypt([]);
      const dec = cipher.decrypt([]);
      const trans = cipher.transform([]);

      expect(enc).toEqual([]);
      expect(dec).toEqual([]);
      expect(trans).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
    });

    it("should handle single-character vector correctly [5]", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);

      const enc = cipher.encrypt([5]);
      expect(enc.length).toBe(1);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual([5]);
    });

    it("should exhibit polyalphabetic dynamic permutation across alternating characters", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const alternating = [7, 8, 7, 8];

      const ciphertext = cipher.encrypt(alternating);

      // In Chaocipher, dynamic rotor reorganization prevents monoalphabetic mapping:
      // identical alternating plaintext characters produce different ciphertext characters
      expect(ciphertext[0]).not.toBe(ciphertext[2]);

      // Decryption must still restore the alternating sequence
      expect(cipher.decrypt(ciphertext)).toEqual(alternating);
    });

    it("should preserve zenith alignment and roundtrip reversibility for identical consecutive characters", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const repeated = [7, 7, 7, 7];

      const ciphertext = cipher.encrypt(repeated);
      expect(cipher.decrypt(ciphertext)).toEqual(repeated);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match hand-calculated Chaocipher step-by-step state transformations", () => {
      // Trace with m = 6 (zenith = 0, nadir = floor(6/2) = 3)
      // Left:  [0, 1, 2, 3, 4, 5]
      // Right: [5, 4, 3, 2, 1, 0]
      const left6 = [0, 1, 2, 3, 4, 5];
      const right6 = [5, 4, 3, 2, 1, 0];
      const cipher6 = new DynamicDualWheelPermutation(left6, right6, 6);

      // Step 0: Encrypt p_0 = 1
      // In Right: 1 is at index 4 (right6[4] === 1).
      // Ciphertext c_0 = left6[4] = 4.
      //
      // Right permutation with p_0 = 1:
      // Rotated to zenith (index 4 to 0): [1, 0, 5, 4, 3, 2]
      // Nadir at index 3: element 4.
      // Extract 4: leaves [1, 0, 5, 3, 2]
      // Insert 4 at zenith + 1 (index 1): [1, 4, 0, 5, 3, 2]
      //
      // Left permutation with c_0 = 4:
      // Rotated to zenith (index 4 to 0): [4, 5, 0, 1, 2, 3]
      // Nadir at index 3: element 1.
      // Extract 1: leaves [4, 5, 0, 2, 3]
      // Insert 1 at zenith + 2 (index 2): [4, 5, 1, 0, 2, 3]
      //
      // Step 1: Encrypt p_1 = 3
      // In new Right [1, 4, 0, 5, 3, 2]: 3 is at index 4.
      // Ciphertext c_1 = new Left[4] = 2.

      const ciphertext = cipher6.encrypt([1, 3]);
      expect(ciphertext[0]).toBe(4);
      expect(ciphertext[1]).toBe(2);

      // Verify decryption recovers [1, 3]
      expect(cipher6.decrypt(ciphertext)).toEqual([1, 3]);
    });

    it("should verify step 0 mathematical output on canonical Hebrew wheels", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      // hebrewLeft: [0..21], hebrewRight: [21..0]
      // Plaintext p_0 = 1
      // In hebrewRight, 1 is at index 20 (21 - 1 = 20)
      // hebrewLeft[20] = 20
      // Therefore, c_0 must be 20!
      const ciphertext = cipher.encrypt([1]);
      expect(ciphertext[0]).toBe(20);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted[0]).toBe(1);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of iteration and spread syntax over ciphertext", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const ciphertext = cipher.encrypt([1, 13, 20]);

      const spread = [...ciphertext];
      expect(spread).toEqual([ciphertext[0]!, ciphertext[1]!, ciphertext[2]!]);

      const iterated: number[] = [];
      for (const val of ciphertext) {
        iterated.push(val);
      }
      expect(iterated).toEqual(spread);
    });

    it("should support at(index) indexing with positive and negative indices on ciphertext", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const ciphertext = cipher.encrypt([1, 13, 20]);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
    });

    it("should support fluent chaining via transform().map()", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const plaintext = [1, 13, 20, 12, 11, 4];

      const transformed = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([...cipher.encrypt(plaintext)]);
    });

    it("should support native iteration and at(index) on the cipher instance itself", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);

      const wheelFromIteration = [...cipher];
      expect(wheelFromIteration).toEqual([...hebrewLeft]);

      expect(cipher.at(0)).toBe(hebrewLeft[0]);
      expect(cipher.at(-1)).toBe(hebrewLeft[hebrewLeft.length - 1]);
      expect(cipher.at(999)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format a concise diagnostic string via toString()", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      expect(cipher.toString()).toBe("DynamicDualWheelPermutation(alphabetSize=22)");
    });

    it("should serialize configuration state into a JSON-compatible record via toJSON()", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const json = cipher.toJSON();

      expect(json.alphabetSize).toBe(22);
      expect(json.leftAlphabet).toEqual([...hebrewLeft]);
      expect(json.rightAlphabet).toEqual([...hebrewRight]);
    });

    it("should generate a multi-line diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new DynamicDualWheelPermutation(validHebrewConfig);
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("DynamicDualWheelPermutation (alphabetSize=22)");
      expect(table).toContain("Zenith");
      expect(table).toContain("Nadir");
      expect(table).toContain("Left Wheel");
      expect(table).toContain("Right Wheel");
    });
  });
});
