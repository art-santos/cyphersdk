import { describe, expect, it } from "bun:test";
import { PeriodicKeyShift } from "./periodic-key-shift.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

describe("TB-45: Periodic Key Shift Quad (Vigenère)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22)", () => {
      const cipher = new PeriodicKeyShift({ key: [1, 2, 3] });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.period).toBe(3);
      expect(cipher.key).toEqual([1, 2, 3]);
      expect(cipher.config).toEqual({
        key: [1, 2, 3],
        alphabetSize: 22,
      });
    });

    it("should instantiate with custom alphabetSize", () => {
      const cipher = new PeriodicKeyShift({ key: [4, 5], alphabetSize: 26 });
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.period).toBe(2);
      expect(cipher.key).toEqual([4, 5]);
    });

    it("should instantiate via static factory PeriodicKeyShift.create()", () => {
      const cipher = PeriodicKeyShift.create({
        key: [3, 7, 11],
        alphabetSize: 22,
      });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.period).toBe(3);
      expect(cipher.key).toEqual([3, 7, 11]);
    });

    it("should accept direct array overload for key in constructor and factory", () => {
      const cipher1 = new PeriodicKeyShift([1, 5, 9]);
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.period).toBe(3);
      expect(cipher1.key).toEqual([1, 5, 9]);

      const cipher2 = PeriodicKeyShift.create([2, 4, 6], 26);
      expect(cipher2.alphabetSize).toBe(26);
      expect(cipher2.period).toBe(3);
      expect(cipher2.key).toEqual([2, 4, 6]);
    });

    it("should throw VectorDimensionMismatchError when key is empty array", () => {
      expect(() => new PeriodicKeyShift({ key: [] })).toThrow(VectorDimensionMismatchError);
      expect(() => new PeriodicKeyShift([])).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when key is missing or non-array", () => {
      expect(() => new PeriodicKeyShift({} as unknown as { key: readonly number[] })).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw InvalidModulusError when alphabetSize < 2", () => {
      expect(() => new PeriodicKeyShift({ key: [1, 2], alphabetSize: 1 })).toThrow(
        InvalidModulusError
      );
      expect(() => new PeriodicKeyShift({ key: [1, 2], alphabetSize: 0 })).toThrow(
        InvalidModulusError
      );
      expect(() => new PeriodicKeyShift({ key: [1, 2], alphabetSize: -5 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw InvalidModulusError when alphabetSize is not an integer or is non-finite", () => {
      expect(() => new PeriodicKeyShift({ key: [1, 2], alphabetSize: 22.5 })).toThrow(
        InvalidModulusError
      );
      expect(() => new PeriodicKeyShift({ key: [1, 2], alphabetSize: NaN })).toThrow(
        InvalidModulusError
      );
      expect(() => new PeriodicKeyShift({ key: [1, 2], alphabetSize: Infinity })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw UnmappedNumberError when key contains negative elements", () => {
      expect(() => new PeriodicKeyShift({ key: [-1, 2] })).toThrow(UnmappedNumberError);
      expect(() => new PeriodicKeyShift([-3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when key contains elements >= alphabetSize", () => {
      expect(() => new PeriodicKeyShift({ key: [22], alphabetSize: 22 })).toThrow(
        UnmappedNumberError
      );
      expect(() => new PeriodicKeyShift({ key: [0, 26], alphabetSize: 26 })).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError when key contains non-integer or non-finite elements", () => {
      expect(() => new PeriodicKeyShift({ key: [1.5, 2] })).toThrow(UnmappedNumberError);
      expect(() => new PeriodicKeyShift({ key: [NaN] })).toThrow(UnmappedNumberError);
      expect(() => new PeriodicKeyShift({ key: [Infinity] })).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives negative elements", () => {
      const cipher = new PeriodicKeyShift([1, 2]);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, -3, 4])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives elements >= alphabetSize", () => {
      const cipher = new PeriodicKeyShift({ key: [1, 2], alphabetSize: 22 });
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([0, 5, 23])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives non-integer elements", () => {
      const cipher = new PeriodicKeyShift([1, 2]);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives out-of-range elements", () => {
      const cipher = new PeriodicKeyShift([1, 2]);
      expect(() => cipher.decrypt([-2])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1.1])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new PeriodicKeyShift({ key: [3, 7, 12, 1] });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip algebraic identity across all alphabet residues [0..21]", () => {
      const cipher = new PeriodicKeyShift([2, 5, 8]);
      const fullAlphabet = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(fullAlphabet);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(fullAlphabet);
    });

    it("should satisfy roundtrip identity with single-element key (Caesar shift)", () => {
      const cipher = new PeriodicKeyShift([9]);
      const plaintext = [4, 8, 15, 16, 23 % 22, 10];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length is smaller than key period", () => {
      const cipher = new PeriodicKeyShift([1, 3, 5, 7, 9, 11]);
      const plaintext = [10, 20];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length equals key period", () => {
      const cipher = new PeriodicKeyShift([2, 4, 6, 8]);
      const plaintext = [0, 5, 10, 15];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length is a large non-multiple of period", () => {
      const cipher = new PeriodicKeyShift([1, 4, 9, 16 % 22, 3]);
      const plaintext = Array.from({ length: 57 }, (_, i) => (i * 7) % 22);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with arbitrary alphabet size (e.g. 26)", () => {
      const cipher = new PeriodicKeyShift({ key: [3, 15, 20], alphabetSize: 26 });
      const plaintext = [0, 25, 12, 7, 18, 9, 24];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should strictly guarantee all transformed elements belong to [0..21]", () => {
      const cipher = new PeriodicKeyShift([15, 18, 21]);
      const plaintext = [21, 20, 19, 18, 17, 16, 15, 14];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative shifts in decryption via ((n % 22) + 22) % 22", () => {
      const cipher = new PeriodicKeyShift([5]);
      // Decrypting ciphertext element 0 with key shift 5: (0 - 5) % 22 = -5 => normalized 17
      const decrypted = cipher.decrypt([0]);
      expect(decrypted[0]).toBe(17);

      // Verify that encrypting 17 with key 5 recovers 0: (17 + 5) % 22 = 0
      expect(cipher.encrypt([17])).toEqual([0]);
    });

    it("should handle subtraction wrap across multiple period positions", () => {
      const cipher = new PeriodicKeyShift([3, 7, 11]);
      // ciphertext = [1, 2, 3]
      // p0 = (1 - 3) = -2 => 20
      // p1 = (2 - 7) = -5 => 17
      // p2 = (3 - 11) = -8 => 14
      const decrypted = cipher.decrypt([1, 2, 3]);
      expect(decrypted).toEqual([20, 17, 14]);

      // Roundtrip check
      expect(cipher.encrypt(decrypted)).toEqual([1, 2, 3]);
    });

    it("should handle large indices exceeding key length while preserving ring boundaries", () => {
      const cipher = new PeriodicKeyShift([2, 5]);
      const longInput = Array.from({ length: 100 }, () => 10);
      const ciphertext = cipher.encrypt(longInput);

      expect(ciphertext.length).toBe(100);
      for (let i = 0; i < ciphertext.length; i++) {
        const expected = i % 2 === 0 ? (10 + 2) % 22 : (10 + 5) % 22;
        expect(ciphertext[i]).toBe(expected);
        expect(ciphertext[i]!).toBeGreaterThanOrEqual(0);
        expect(ciphertext[i]!).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of original key array passed to constructor", () => {
      const originalKey = [1, 2, 3];
      const cipher = new PeriodicKeyShift({ key: originalKey });

      originalKey[0] = 99;
      expect(cipher.key[0]).toBe(1);
      expect(cipher.getKeyShiftAt(0)).toBe(1);
    });

    it("should not mutate the input array passed to encrypt", () => {
      const cipher = new PeriodicKeyShift([3, 4]);
      const input = [1, 2, 3, 4];
      const copy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(copy);
    });

    it("should not mutate the input array passed to decrypt", () => {
      const cipher = new PeriodicKeyShift([3, 4]);
      const input = [1, 3, 5, 7];
      const copy = [...input];

      cipher.decrypt(input);
      expect(input).toEqual(copy);
    });

    it("should return frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new PeriodicKeyShift([2, 5]);
      const enc = cipher.encrypt([1, 2, 3]);
      const dec = cipher.decrypt(enc);
      const trans = cipher.transform([1, 2, 3]);

      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
      expect(Object.isFrozen(trans)).toBe(true);
    });

    it("should prevent mutation of returned ciphertext in strict mode", () => {
      const cipher = new PeriodicKeyShift([1, 2]);
      const enc = cipher.encrypt([1, 2, 3]);

      expect(() => {
        (enc as unknown as number[])[0] = 99;
      }).toThrow();
    });

    it("should freeze internal configuration and key state against external tampering", () => {
      const cipher = new PeriodicKeyShift({ key: [2, 4], alphabetSize: 22 });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.key)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty vector", () => {
      const cipher = new PeriodicKeyShift([1, 2, 3]);
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty vector", () => {
      const cipher = new PeriodicKeyShift([1, 2, 3]);
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty vector", () => {
      const cipher = new PeriodicKeyShift([1, 2, 3]);
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should encipher and decipher single-character vector correctly", () => {
      const cipher = new PeriodicKeyShift([4, 7]);
      const enc = cipher.encrypt([5]);
      expect(enc).toEqual([(5 + 4) % 22]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual([5]);
    });

    it("should act as identity transformation when key contains all zeros", () => {
      const cipher = new PeriodicKeyShift([0, 0, 0]);
      const input = [3, 7, 15, 21];
      expect(cipher.encrypt(input)).toEqual(input);
      expect(cipher.decrypt(input)).toEqual(input);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy exact formula c_i = (p_i + k_{i mod L}) mod 22", () => {
      const cipher = new PeriodicKeyShift([1, 2]);
      const plaintext = [0, 1, 2, 3];
      // i=0: (0 + 1) % 22 = 1
      // i=1: (1 + 2) % 22 = 3
      // i=2: (2 + 1) % 22 = 3
      // i=3: (3 + 2) % 22 = 5
      const enc = cipher.encrypt(plaintext);
      expect(enc).toEqual([1, 3, 3, 5]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(plaintext);
    });

    it("should verify periodic key repetition with known vector", () => {
      const cipher = new PeriodicKeyShift([3, 7]);
      const input = [10, 10, 10, 10];
      // k_0=3, k_1=7, k_2=3, k_3=7
      expect(cipher.encrypt(input)).toEqual([13, 17, 13, 17]);
      expect(cipher.decrypt([13, 17, 13, 17])).toEqual(input);
    });

    it("should verify modular wrap around at ring boundary (p_i + k_i >= 22)", () => {
      const cipher = new PeriodicKeyShift([3, 5]);
      // c_0 = (21 + 3) % 22 = 24 % 22 = 2
      // c_1 = (20 + 5) % 22 = 25 % 22 = 3
      const input = [21, 20];
      const enc = cipher.encrypt(input);
      expect(enc).toEqual([2, 3]);
      expect(cipher.decrypt(enc)).toEqual(input);
    });

    it("should return correct key shift via getKeyShiftAt(index) including periodic repetitions", () => {
      const cipher = new PeriodicKeyShift([2, 5, 8]);
      expect(cipher.getKeyShiftAt(0)).toBe(2);
      expect(cipher.getKeyShiftAt(1)).toBe(5);
      expect(cipher.getKeyShiftAt(2)).toBe(8);
      expect(cipher.getKeyShiftAt(3)).toBe(2);
      expect(cipher.getKeyShiftAt(4)).toBe(5);
      expect(cipher.getKeyShiftAt(5)).toBe(8);
      expect(cipher.getKeyShiftAt(6)).toBe(2);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow fluent method chaining on transform output", () => {
      const cipher = new PeriodicKeyShift([1, 2, 3]);
      const result = cipher
        .transform([1, 13, 20])
        .map(v => ((v % 22) + 22) % 22);

      expect(result).toEqual([2, 15, 1]);
    });

    it("should support native for...of iteration over ciphertext", () => {
      const cipher = new PeriodicKeyShift([1, 2]);
      const ciphertext = cipher.encrypt([2, 4, 6]);
      const collected: number[] = [];

      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([3, 6, 7]);
    });

    it("should support array spread syntax on ciphertext", () => {
      const cipher = new PeriodicKeyShift([2, 3]);
      const ciphertext = cipher.encrypt([5, 6, 7]);
      expect([...ciphertext]).toEqual([7, 9, 9]);
    });

    it("should support at() index lookups with positive and negative indices on ciphertext", () => {
      const cipher = new PeriodicKeyShift([1, 2, 3]);
      const ciphertext = cipher.encrypt([10, 12, 14]);

      expect(ciphertext.at(0)).toBe(11);
      expect(ciphertext.at(1)).toBe(14);
      expect(ciphertext.at(-1)).toBe(17);
      expect(ciphertext.at(-2)).toBe(14);
    });

    it("should allow iterating over cipher instance itself to yield key shifts", () => {
      const cipher = new PeriodicKeyShift([3, 6, 9]);
      const keyShifts = [...cipher];
      expect(keyShifts).toEqual([3, 6, 9]);
    });

    it("should allow cipher.at() lookups with positive and negative indices", () => {
      const cipher = new PeriodicKeyShift([4, 8, 12]);
      expect(cipher.at(0)).toBe(4);
      expect(cipher.at(1)).toBe(8);
      expect(cipher.at(2)).toBe(12);
      expect(cipher.at(-1)).toBe(12);
      expect(cipher.at(-2)).toBe(8);
      expect(cipher.at(-3)).toBe(4);
      expect(cipher.at(10)).toBeUndefined();
      expect(cipher.at(-10)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format toString() cleanly with configuration values", () => {
      const cipher = new PeriodicKeyShift({ key: [1, 2, 3], alphabetSize: 22 });
      const str = cipher.toString();

      expect(str).toContain("PeriodicKeyShift");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("period=3");
      expect(str).toContain("key=[1, 2, 3]");
    });

    it("should serialize toJSON() into valid plain configuration record", () => {
      const cipher = new PeriodicKeyShift({ key: [3, 7], alphabetSize: 22 });
      const json = cipher.toJSON();

      expect(json).toEqual({
        alphabetSize: 22,
        period: 2,
        key: [3, 7],
      });
    });

    it("should generate a multi-line ASCII diagnostic debug table via toDebugTable()", () => {
      const cipher = new PeriodicKeyShift([2, 5, 8]);
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("PeriodicKeyShift");
      expect(table).toContain("Index");
      expect(table).toContain("Key Shift");
      const lines = table.split("\n");
      expect(lines.length).toBeGreaterThan(3);
    });
  });
});
