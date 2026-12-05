import { describe, expect, it } from "bun:test";
import { ModularOneTimePad } from "./modular-one-time-pad.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

describe("TB-51: Modular One Time Pad Quad (Vernam / OTP)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22)", () => {
      const cipher = new ModularOneTimePad({ key: [1, 2, 3, 4, 5] });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.length).toBe(5);
      expect(cipher.key).toEqual([1, 2, 3, 4, 5]);
      expect(cipher.config).toEqual({
        key: [1, 2, 3, 4, 5],
        alphabetSize: 22,
      });
    });

    it("should instantiate with custom alphabetSize", () => {
      const cipher = new ModularOneTimePad({ key: [4, 5, 25], alphabetSize: 26 });
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.length).toBe(3);
      expect(cipher.key).toEqual([4, 5, 25]);
    });

    it("should instantiate via static factory ModularOneTimePad.create()", () => {
      const cipher = ModularOneTimePad.create({
        key: [3, 7, 9],
        alphabetSize: 22,
      });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.length).toBe(3);
      expect(cipher.key).toEqual([3, 7, 9]);
    });

    it("should accept direct array overload for key in constructor and factory", () => {
      const cipher1 = new ModularOneTimePad([1, 5, 9, 13]);
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.length).toBe(4);
      expect(cipher1.key).toEqual([1, 5, 9, 13]);

      const cipher2 = ModularOneTimePad.create([2, 4, 6], 26);
      expect(cipher2.alphabetSize).toBe(26);
      expect(cipher2.length).toBe(3);
      expect(cipher2.key).toEqual([2, 4, 6]);
    });

    it("should throw VectorDimensionMismatchError when key is empty array", () => {
      expect(() => new ModularOneTimePad({ key: [] })).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new ModularOneTimePad([])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when key is missing or non-array", () => {
      expect(
        () => new ModularOneTimePad({} as unknown as { key: readonly number[] })
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () =>
          new ModularOneTimePad(
            null as unknown as { key: readonly number[] }
          )
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2", () => {
      expect(() => new ModularOneTimePad({ key: [1, 2], alphabetSize: 1 })).toThrow(
        InvalidModulusError
      );
      expect(() => new ModularOneTimePad({ key: [1, 2], alphabetSize: 0 })).toThrow(
        InvalidModulusError
      );
      expect(() => new ModularOneTimePad({ key: [1, 2], alphabetSize: -5 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw InvalidModulusError when alphabetSize is not an integer or is non-finite", () => {
      expect(
        () => new ModularOneTimePad({ key: [1, 2], alphabetSize: 22.5 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new ModularOneTimePad({ key: [1, 2], alphabetSize: NaN })
      ).toThrow(InvalidModulusError);
      expect(
        () => new ModularOneTimePad({ key: [1, 2], alphabetSize: Infinity })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when key contains negative elements", () => {
      expect(() => new ModularOneTimePad({ key: [-1, 2] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new ModularOneTimePad([-3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when key contains elements >= alphabetSize", () => {
      expect(() => new ModularOneTimePad({ key: [22], alphabetSize: 22 })).toThrow(
        UnmappedNumberError
      );
      expect(
        () => new ModularOneTimePad({ key: [0, 26], alphabetSize: 26 })
      ).toThrow(UnmappedNumberError);
      expect(() => new ModularOneTimePad([30])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when key contains non-integer or non-finite elements", () => {
      expect(() => new ModularOneTimePad({ key: [1.5, 2] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new ModularOneTimePad({ key: [NaN] })).toThrow(UnmappedNumberError);
      expect(() => new ModularOneTimePad({ key: [Infinity] })).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError when encrypt receives negative elements", () => {
      const cipher = new ModularOneTimePad([1, 2, 3]);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, -3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives elements >= alphabetSize", () => {
      const cipher = new ModularOneTimePad({ key: [1, 2, 3], alphabetSize: 22 });
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([0, 5, 23])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives non-integer elements", () => {
      const cipher = new ModularOneTimePad([1, 2]);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives out-of-range elements", () => {
      const cipher = new ModularOneTimePad([1, 2]);
      expect(() => cipher.decrypt([-2])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1.1])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const key = [5, 12, 19, 3, 8, 14, 21, 0, 7, 16];
      const cipher = new ModularOneTimePad({ key });
      const plaintext = [1, 13, 20, 12, 11, 4];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy encrypt(decrypt(C)) === C for ciphertext vectors", () => {
      const key = [10, 4, 17, 2, 9];
      const cipher = new ModularOneTimePad(key);
      const ciphertext = [3, 15, 0, 21, 8];

      const decrypted = cipher.decrypt(ciphertext);
      const reEncrypted = cipher.encrypt(decrypted);

      expect(reEncrypted).toEqual(ciphertext);
    });

    it("should preserve roundtrip identity across custom alphabet size (e.g. mod 26)", () => {
      const key = [3, 25, 14, 9, 0, 18];
      const cipher = new ModularOneTimePad({ key, alphabetSize: 26 });
      const plaintext = [0, 25, 12, 7, 20, 1];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should preserve roundtrip across various input lengths up to key length", () => {
      const key = [2, 7, 11, 15, 19, 4, 8, 12];
      const cipher = new ModularOneTimePad(key);

      for (let len = 1; len <= key.length; len++) {
        const p = Array.from({ length: len }, (_, idx) => (idx * 3) % 22);
        expect(cipher.decrypt(cipher.encrypt(p))).toEqual(p);
      }
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure all ciphertext elements lie strictly within [0, 21]", () => {
      const key = [21, 20, 19, 18, 17];
      const cipher = new ModularOneTimePad(key);
      const plaintext = [21, 21, 21, 21, 21];

      const ciphertext = cipher.encrypt(plaintext);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should wrap additions across the modulus boundary (21 + 1 = 0 mod 22)", () => {
      const cipher = new ModularOneTimePad([1, 2, 3]);
      const ciphertext = cipher.encrypt([21, 20, 19]);
      expect(ciphertext).toEqual([0, 0, 0]);
    });

    it("should wrap subtractions across zero without negative outputs (0 - 1 = 21 mod 22)", () => {
      const cipher = new ModularOneTimePad([1, 5, 10]);
      const plaintext = cipher.decrypt([0, 2, 4]);
      expect(plaintext).toEqual([21, 19, 16]);
      for (const val of plaintext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should handle exact 0 shifts without modifying characters", () => {
      const cipher = new ModularOneTimePad([0, 0, 0]);
      const plaintext = [5, 12, 21];
      expect(cipher.encrypt(plaintext)).toEqual([5, 12, 21]);
      expect(cipher.decrypt(plaintext)).toEqual([5, 12, 21]);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of original key array after instantiation", () => {
      const key = [1, 2, 3];
      const cipher = new ModularOneTimePad(key);

      (key as number[])[0] = 99;
      expect(cipher.key[0]).toBe(1);
      expect(cipher.encrypt([0, 0, 0])).toEqual([1, 2, 3]);
    });

    it("should freeze internal key and config records", () => {
      const cipher = new ModularOneTimePad([4, 5, 6]);
      expect(Object.isFrozen(cipher.key)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.config.key)).toBe(true);
    });

    it("should return deeply frozen result vectors from encrypt and decrypt", () => {
      const cipher = new ModularOneTimePad([3, 7, 11]);
      const ciphertext = cipher.encrypt([1, 2, 3]);
      const plaintext = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new ModularOneTimePad([5, 6, 7]);
      const originalPlaintext = [1, 2, 3];
      const copyPlaintext = [...originalPlaintext];

      cipher.encrypt(originalPlaintext);
      expect(originalPlaintext).toEqual(copyPlaintext);

      const originalCiphertext = [6, 8, 10];
      const copyCiphertext = [...originalCiphertext];
      cipher.decrypt(originalCiphertext);
      expect(originalCiphertext).toEqual(copyCiphertext);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array when given empty input array []", () => {
      const cipher = new ModularOneTimePad([1, 2, 3]);

      const enc = cipher.encrypt([]);
      expect(enc).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);

      const dec = cipher.decrypt([]);
      expect(dec).toEqual([]);
      expect(Object.isFrozen(dec)).toBe(true);

      const tr = cipher.transform([]);
      expect(tr).toEqual([]);
      expect(Object.isFrozen(tr)).toBe(true);
    });

    it("should correctly handle single-character vector with single-character key", () => {
      const cipher = new ModularOneTimePad([7]);
      expect(cipher.encrypt([5])).toEqual([12]);
      expect(cipher.decrypt([12])).toEqual([5]);
    });

    it("should correctly handle single-character vector with multi-character key", () => {
      const cipher = new ModularOneTimePad([7, 14, 21]);
      expect(cipher.encrypt([5])).toEqual([12]);
      expect(cipher.decrypt([12])).toEqual([5]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification & Non-Reuse Invariant", () => {
    it("should execute exact Vernam addition and subtraction: c_i = (p_i + k_i) mod 22", () => {
      const key = [5, 10, 15, 20, 3, 18];
      const cipher = new ModularOneTimePad(key);
      const plaintext = [1, 13, 20, 12, 11, 4];

      // Hand-calculated expected values mod 22:
      // (1 + 5) mod 22 = 6
      // (13 + 10) mod 22 = 23 mod 22 = 1
      // (20 + 15) mod 22 = 35 mod 22 = 13
      // (12 + 20) mod 22 = 32 mod 22 = 10
      // (11 + 3) mod 22 = 14
      // (4 + 18) mod 22 = 22 mod 22 = 0
      const expectedCiphertext = [6, 1, 13, 10, 14, 0];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext).toEqual(expectedCiphertext);
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);
    });

    it("should enforce non-reuse: throw VectorDimensionMismatchError when key is shorter than input in encrypt", () => {
      const cipher = new ModularOneTimePad([1, 2]); // length 2
      const plaintext = [1, 2, 3]; // length 3

      expect(() => cipher.encrypt(plaintext)).toThrow(VectorDimensionMismatchError);
    });

    it("should enforce non-reuse: throw VectorDimensionMismatchError when key is shorter than input in decrypt", () => {
      const cipher = new ModularOneTimePad([1, 2]); // length 2
      const ciphertext = [1, 2, 3]; // length 3

      expect(() => cipher.decrypt(ciphertext)).toThrow(VectorDimensionMismatchError);
    });

    it("should enforce non-reuse: throw VectorDimensionMismatchError when key is shorter than input in transform", () => {
      const cipher = new ModularOneTimePad([1, 2]);
      expect(() => cipher.transform([1, 2, 3])).toThrow(VectorDimensionMismatchError);
    });

    it("should succeed when key is longer than input without wrapping or cycling", () => {
      const key = [2, 4, 6, 8, 10, 12, 14, 16];
      const cipher = new ModularOneTimePad(key);
      const plaintext = [1, 2, 3];

      // Only first 3 keys (2, 4, 6) should be used
      const expected = [3, 6, 9];
      expect(cipher.encrypt(plaintext)).toEqual(expected);
      expect(cipher.decrypt(expected)).toEqual(plaintext);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow functional chaining on transform result", () => {
      const cipher = new ModularOneTimePad([1, 2, 3, 4]);
      const result = cipher
        .transform([0, 1, 2, 3])
        .map((x) => x * 2);

      expect(result).toEqual([2, 6, 10, 14]);
    });

    it("should support native for...of iteration over key pad elements", () => {
      const key = [3, 8, 15, 20];
      const cipher = new ModularOneTimePad(key);
      const collected: number[] = [];

      for (const k of cipher) {
        collected.push(k);
      }

      expect(collected).toEqual(key);
    });

    it("should support array spread [...cipher] returning all key elements", () => {
      const key = [1, 5, 9, 13, 17];
      const cipher = new ModularOneTimePad(key);
      expect([...cipher]).toEqual(key);
    });

    it("should support .at(index) with positive and negative indices", () => {
      const key = [10, 20, 30];
      const cipher = new ModularOneTimePad(key, 35);

      expect(cipher.at(0)).toBe(10);
      expect(cipher.at(1)).toBe(20);
      expect(cipher.at(2)).toBe(30);
      expect(cipher.at(-1)).toBe(30);
      expect(cipher.at(-2)).toBe(20);
      expect(cipher.at(-3)).toBe(10);
    });

    it("should return undefined for out-of-range index in .at()", () => {
      const cipher = new ModularOneTimePad([1, 2, 3]);
      expect(cipher.at(3)).toBeUndefined();
      expect(cipher.at(-4)).toBeUndefined();
      expect(cipher.at(100)).toBeUndefined();
    });

    it("should support getKeyAt(index) and throw VectorDimensionMismatchError when out of bounds", () => {
      const cipher = new ModularOneTimePad([5, 10, 15]);
      expect(cipher.getKeyAt(0)).toBe(5);
      expect(cipher.getKeyAt(1)).toBe(10);
      expect(cipher.getKeyAt(2)).toBe(15);

      expect(() => cipher.getKeyAt(-1)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.getKeyAt(3)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.getKeyAt(NaN)).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should produce a clean string representation via toString()", () => {
      const cipher = new ModularOneTimePad({ key: [1, 2, 3], alphabetSize: 22 });
      expect(cipher.toString()).toBe(
        "ModularOneTimePad(alphabetSize=22, length=3, key=[1, 2, 3])"
      );
    });

    it("should serialize to JSON-compatible record via toJSON()", () => {
      const cipher = new ModularOneTimePad({ key: [4, 7, 10], alphabetSize: 22 });
      expect(cipher.toJSON()).toEqual({
        alphabetSize: 22,
        length: 3,
        key: [4, 7, 10],
      });
    });

    it("should generate a multi-line ASCII debug table via toDebugTable()", () => {
      const cipher = new ModularOneTimePad([2, 5, 8]);
      const table = cipher.toDebugTable();

      expect(table).toContain("ModularOneTimePad");
      expect(table).toContain("Index | Key Element | Sample Shift (0 -> c)");
      expect(table).toContain("------+-------------+----------------------");
      expect(table.split("\n").length).toBe(6);
    });
  });
});
