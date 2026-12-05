import { describe, expect, it } from "bun:test";
import { TwoLetterTableInvolution } from "./two-letter-table-involution.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

describe("TB-47: Two Letter Table Involution Quad (Porta)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22, halfAlphabetSize=11)", () => {
      const cipher = new TwoLetterTableInvolution({ key: [0, 2, 4] });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.halfAlphabetSize).toBe(11);
      expect(cipher.period).toBe(3);
      expect(cipher.key).toEqual([0, 2, 4]);
      expect(cipher.config).toEqual({
        key: [0, 2, 4],
        alphabetSize: 22,
      });
    });

    it("should instantiate with custom even alphabetSize", () => {
      const cipher = new TwoLetterTableInvolution({ key: [4, 5], alphabetSize: 26 });
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.halfAlphabetSize).toBe(13);
      expect(cipher.period).toBe(2);
      expect(cipher.key).toEqual([4, 5]);
    });

    it("should instantiate via static factory TwoLetterTableInvolution.create()", () => {
      const cipher = TwoLetterTableInvolution.create({
        key: [1, 3, 5],
        alphabetSize: 22,
      });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.halfAlphabetSize).toBe(11);
      expect(cipher.period).toBe(3);
      expect(cipher.key).toEqual([1, 3, 5]);
    });

    it("should accept direct array overload for key in constructor and factory", () => {
      const cipher1 = new TwoLetterTableInvolution([0, 6, 12]);
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.halfAlphabetSize).toBe(11);
      expect(cipher1.period).toBe(3);
      expect(cipher1.key).toEqual([0, 6, 12]);

      const cipher2 = TwoLetterTableInvolution.create([2, 4, 6], 26);
      expect(cipher2.alphabetSize).toBe(26);
      expect(cipher2.halfAlphabetSize).toBe(13);
      expect(cipher2.period).toBe(3);
      expect(cipher2.key).toEqual([2, 4, 6]);
    });

    it("should throw VectorDimensionMismatchError when key is empty array", () => {
      expect(() => new TwoLetterTableInvolution({ key: [] })).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new TwoLetterTableInvolution([])).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw VectorDimensionMismatchError when key is missing or non-array", () => {
      expect(
        () => new TwoLetterTableInvolution({} as unknown as { key: readonly number[] })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2", () => {
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: 0 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: -4 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is odd", () => {
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: 23 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: 25 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: 3 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is not an integer or is non-finite", () => {
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: 22.4 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: NaN })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: Infinity })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when key contains negative elements", () => {
      expect(() => new TwoLetterTableInvolution({ key: [-1, 2] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new TwoLetterTableInvolution([-3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when key contains elements >= alphabetSize", () => {
      expect(
        () => new TwoLetterTableInvolution({ key: [22], alphabetSize: 22 })
      ).toThrow(UnmappedNumberError);
      expect(
        () => new TwoLetterTableInvolution({ key: [0, 26], alphabetSize: 26 })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when key contains non-integer or non-finite elements", () => {
      expect(() => new TwoLetterTableInvolution({ key: [1.5, 2] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new TwoLetterTableInvolution({ key: [NaN] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new TwoLetterTableInvolution({ key: [Infinity] })).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError when encrypt receives negative elements", () => {
      const cipher = new TwoLetterTableInvolution([0, 1]);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, -3, 4])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives elements >= alphabetSize", () => {
      const cipher = new TwoLetterTableInvolution({ key: [0, 1], alphabetSize: 22 });
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([0, 5, 23])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives non-integer elements", () => {
      const cipher = new TwoLetterTableInvolution([0, 1]);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives out-of-range elements", () => {
      const cipher = new TwoLetterTableInvolution([0, 1]);
      expect(() => cipher.decrypt([-2])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1.1])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new TwoLetterTableInvolution({ key: [0, 3, 8, 15] });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy encrypt(decrypt(C)) === C due to self-reciprocity", () => {
      const cipher = new TwoLetterTableInvolution([4, 11, 18]);
      const ciphertext = [10, 21, 3, 14, 0, 7];
      const decrypted = cipher.decrypt(ciphertext);
      const reEncrypted = cipher.encrypt(decrypted);

      expect(reEncrypted).toEqual(ciphertext);
    });

    it("should satisfy roundtrip algebraic identity across all alphabet residues [0..21]", () => {
      const cipher = new TwoLetterTableInvolution([2, 5, 8]);
      const fullAlphabet = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(fullAlphabet);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(fullAlphabet);
    });

    it("should satisfy roundtrip identity with single-element key", () => {
      const cipher = new TwoLetterTableInvolution([9]);
      const plaintext = [4, 8, 15, 16, 1, 10];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length is smaller than key period", () => {
      const cipher = new TwoLetterTableInvolution([0, 2, 4, 6, 8, 10]);
      const plaintext = [10, 20];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length equals key period", () => {
      const cipher = new TwoLetterTableInvolution([1, 5, 9, 13]);
      const plaintext = [0, 5, 10, 15];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length is a large non-multiple of period", () => {
      const cipher = new TwoLetterTableInvolution([1, 4, 9, 16, 21]);
      const plaintext = Array.from({ length: 57 }, (_, i) => (i * 7) % 22);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with arbitrary even alphabet size (e.g. 26)", () => {
      const cipher = new TwoLetterTableInvolution({ key: [3, 15, 20], alphabetSize: 26 });
      const plaintext = [0, 25, 12, 7, 18, 9, 24];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should strictly guarantee all transformed elements belong to [0..21]", () => {
      const cipher = new TwoLetterTableInvolution([2, 5, 12]);
      const plaintext = [21, 20, 19, 18, 17, 16, 15, 14, 1, 0];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should map lower half [0..10] strictly to upper half [11..21]", () => {
      const cipher = new TwoLetterTableInvolution([0, 3, 7, 11]);
      const lowerHalf = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const ciphertext = cipher.encrypt(lowerHalf);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(11);
        expect(val).toBeLessThan(22);
      }
    });

    it("should map upper half [11..21] strictly to lower half [0..10]", () => {
      const cipher = new TwoLetterTableInvolution([0, 3, 7, 11]);
      const upperHalf = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
      const ciphertext = cipher.encrypt(upperHalf);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(11);
      }
    });

    it("should normalize negative modular reduction without producing negative numbers", () => {
      const cipher = new TwoLetterTableInvolution([2]); // key 2 => s = 1
      // For p = 0 (< 11): c = 11 + ((0 - 1) mod 11 + 11) mod 11 = 11 + 10 = 21
      const ciphertext = cipher.encrypt([0]);
      expect(ciphertext[0]).toBe(21);
      expect(ciphertext[0]!).toBeGreaterThanOrEqual(0);
      expect(ciphertext[0]!).toBeLessThan(22);
    });

    it("should handle large inputs exceeding key length while preserving ring boundaries", () => {
      const cipher = new TwoLetterTableInvolution([2, 15]);
      const longInput = Array.from({ length: 100 }, () => 7);
      const ciphertext = cipher.encrypt(longInput);

      expect(ciphertext.length).toBe(100);
      for (let i = 0; i < ciphertext.length; i++) {
        expect(ciphertext[i]!).toBeGreaterThanOrEqual(0);
        expect(ciphertext[i]!).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of original key array passed to constructor", () => {
      const originalKey = [0, 2, 4];
      const cipher = new TwoLetterTableInvolution({ key: originalKey });

      originalKey[0] = 20;
      expect(cipher.key[0]).toBe(0);
      expect(cipher.getKeyShiftAt(0)).toBe(0);
    });

    it("should not mutate the input array passed to encrypt", () => {
      const cipher = new TwoLetterTableInvolution([0, 2]);
      const input = [1, 2, 3, 4];
      const copy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(copy);
    });

    it("should not mutate the input array passed to decrypt", () => {
      const cipher = new TwoLetterTableInvolution([0, 2]);
      const input = [12, 13, 14, 15];
      const copy = [...input];

      cipher.decrypt(input);
      expect(input).toEqual(copy);
    });

    it("should return frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new TwoLetterTableInvolution([2, 5]);
      const enc = cipher.encrypt([1, 2, 3]);
      const dec = cipher.decrypt(enc);
      const trans = cipher.transform([1, 2, 3]);

      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
      expect(Object.isFrozen(trans)).toBe(true);
    });

    it("should prevent mutation of returned ciphertext in strict mode", () => {
      const cipher = new TwoLetterTableInvolution([0, 2]);
      const enc = cipher.encrypt([1, 2, 3]);

      expect(() => {
        (enc as unknown as number[])[0] = 99;
      }).toThrow();
    });

    it("should freeze internal configuration and key state against external tampering", () => {
      const cipher = new TwoLetterTableInvolution({ key: [2, 4], alphabetSize: 22 });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.key)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty vector", () => {
      const cipher = new TwoLetterTableInvolution([0, 1, 2]);
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty vector", () => {
      const cipher = new TwoLetterTableInvolution([0, 1, 2]);
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty vector", () => {
      const cipher = new TwoLetterTableInvolution([0, 1, 2]);
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should encipher and decipher single-character vector correctly", () => {
      const cipher = new TwoLetterTableInvolution([2]); // s = 1
      const enc = cipher.encrypt([5]);
      // p = 5 (< 11): c = 11 + ((5 - 1) % 11) = 15
      expect(enc).toEqual([15]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual([5]);
    });

    it("should handle boundary values 0, 10, 11, 21 correctly", () => {
      const cipher = new TwoLetterTableInvolution([0]); // s = 0
      // p=0 -> 11
      // p=10 -> 21
      // p=11 -> 0
      // p=21 -> 10
      const boundaries = [0, 10, 11, 21];
      const enc = cipher.encrypt(boundaries);
      expect(enc).toEqual([11, 21, 0, 10]);
      expect(cipher.decrypt(enc)).toEqual(boundaries);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy exact formula c_i = 11 + ((p_i - s) mod 11) for p_i < 11 and ((p_i - 11 + s) mod 11) for p_i >= 11", () => {
      const cipher = new TwoLetterTableInvolution([0]); // s = 0
      const plaintext = [0, 5, 10, 11, 16, 21];
      const enc = cipher.encrypt(plaintext);
      expect(enc).toEqual([11, 16, 21, 0, 5, 10]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(plaintext);
    });

    it("should pair consecutive key characters to the exact same shift parameter s", () => {
      // Key pairs: (0,1)->s=0, (2,3)->s=1, (4,5)->s=2, ..., (20,21)->s=10
      for (let s = 0; s < 11; s++) {
        const keyA = 2 * s;
        const keyB = 2 * s + 1;

        const cipherA = new TwoLetterTableInvolution([keyA]);
        const cipherB = new TwoLetterTableInvolution([keyB]);

        expect(cipherA.getKeyShiftAt(0)).toBe(s);
        expect(cipherB.getKeyShiftAt(0)).toBe(s);

        const sampleText = [0, 3, 7, 10, 11, 15, 19, 21];
        expect(cipherA.encrypt(sampleText)).toEqual(cipherB.encrypt(sampleText));
      }
    });

    it("should verify shift s=1 transformation with key [2] and [3]", () => {
      const cipher = new TwoLetterTableInvolution([2]); // s = 1
      // p = 0 (< 11) => 11 + ((0 - 1) mod 11 + 11) mod 11 = 21
      // p = 1 (< 11) => 11 + (1 - 1) = 11
      // p = 11 (>= 11) => (11 - 11 + 1) = 1
      // p = 21 (>= 11) => (21 - 11 + 1) = 11 mod 11 = 0
      const input = [0, 1, 11, 21];
      const enc = cipher.encrypt(input);
      expect(enc).toEqual([21, 11, 1, 0]);

      // Involution check
      expect(cipher.decrypt(enc)).toEqual(input);
    });

    it("should verify self-reciprocal property E(p) === D(p) across any vector", () => {
      const cipher = new TwoLetterTableInvolution([4, 10, 16]);
      const input = [1, 5, 9, 13, 17, 21];

      const enc = cipher.encrypt(input);
      const dec = cipher.decrypt(input);
      expect(enc).toEqual(dec);
    });

    it("should verify applying transformation twice yields original vector E(E(p)) === p", () => {
      const cipher = new TwoLetterTableInvolution([2, 8, 14]);
      const input = [2, 8, 14, 20];

      const once = cipher.transform(input);
      const twice = cipher.transform(once);
      expect(twice).toEqual(input);
    });

    it("should verify periodic key repetition with known vector", () => {
      const cipher = new TwoLetterTableInvolution([0, 2]); // s_0 = 0, s_1 = 1
      const input = [0, 0, 0, 0];
      // i=0: s=0, p=0 (<11) => 11 + 0 = 11
      // i=1: s=1, p=0 (<11) => 11 + 10 = 21
      // i=2: s=0, p=0 (<11) => 11
      // i=3: s=1, p=0 (<11) => 21
      expect(cipher.encrypt(input)).toEqual([11, 21, 11, 21]);
      expect(cipher.decrypt([11, 21, 11, 21])).toEqual(input);
    });

    it("should return correct shift parameter s via getKeyShiftAt(index) including periodic repetitions", () => {
      const cipher = new TwoLetterTableInvolution([0, 5, 12]); // s = [0, 2, 6]
      expect(cipher.getKeyShiftAt(0)).toBe(0);
      expect(cipher.getKeyShiftAt(1)).toBe(2);
      expect(cipher.getKeyShiftAt(2)).toBe(6);
      expect(cipher.getKeyShiftAt(3)).toBe(0);
      expect(cipher.getKeyShiftAt(4)).toBe(2);
      expect(cipher.getKeyShiftAt(5)).toBe(6);
      expect(cipher.getKeyShiftAt(6)).toBe(0);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow fluent method chaining on transform output", () => {
      const cipher = new TwoLetterTableInvolution([0, 2]);
      const result = cipher
        .transform([0, 1])
        .map(v => ((v % 22) + 22) % 22);

      // p=0, s=0 => 11
      // p=1, s=1 => 11 + ((1 - 1) % 11) = 11
      expect(result).toEqual([11, 11]);
    });

    it("should support native for...of iteration over ciphertext", () => {
      const cipher = new TwoLetterTableInvolution([0, 2]);
      const ciphertext = cipher.encrypt([0, 11]);
      const collected: number[] = [];

      for (const val of ciphertext) {
        collected.push(val);
      }
      // p=0, s=0 => 11
      // p=11, s=1 => (11 - 11 + 1) = 1
      expect(collected).toEqual([11, 1]);
    });

    it("should support array spread syntax on ciphertext", () => {
      const cipher = new TwoLetterTableInvolution([0]);
      const ciphertext = cipher.encrypt([5, 15]);
      expect([...ciphertext]).toEqual([16, 4]);
    });

    it("should support at() index lookups with positive and negative indices on ciphertext", () => {
      const cipher = new TwoLetterTableInvolution([0, 2, 4]);
      const ciphertext = cipher.encrypt([0, 1, 2]);

      expect(ciphertext.at(0)).toBe(11);
      expect(ciphertext.at(-1)).toBe(11); // p=2, s=2 => 11 + 0 = 11
    });

    it("should allow iterating over cipher instance itself to yield raw key residues", () => {
      const cipher = new TwoLetterTableInvolution([0, 7, 14]);
      const keys = [...cipher];
      expect(keys).toEqual([0, 7, 14]);
    });

    it("should allow cipher.at() lookups with positive and negative indices", () => {
      const cipher = new TwoLetterTableInvolution([2, 6, 10]);
      expect(cipher.at(0)).toBe(2);
      expect(cipher.at(1)).toBe(6);
      expect(cipher.at(2)).toBe(10);
      expect(cipher.at(-1)).toBe(10);
      expect(cipher.at(-2)).toBe(6);
      expect(cipher.at(-3)).toBe(2);
      expect(cipher.at(10)).toBeUndefined();
      expect(cipher.at(-10)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format toString() cleanly with configuration values", () => {
      const cipher = new TwoLetterTableInvolution({ key: [0, 2, 4], alphabetSize: 22 });
      const str = cipher.toString();

      expect(str).toContain("TwoLetterTableInvolution");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("period=3");
      expect(str).toContain("key=[0, 2, 4]");
    });

    it("should serialize toJSON() into valid plain configuration record", () => {
      const cipher = new TwoLetterTableInvolution({ key: [0, 4], alphabetSize: 22 });
      const json = cipher.toJSON();

      expect(json).toEqual({
        alphabetSize: 22,
        halfAlphabetSize: 11,
        period: 2,
        key: [0, 4],
      });
    });

    it("should generate a multi-line ASCII diagnostic debug table via toDebugTable()", () => {
      const cipher = new TwoLetterTableInvolution([0, 2, 8]);
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("TwoLetterTableInvolution");
      expect(table).toContain("Index");
      expect(table).toContain("Key Element");
      expect(table).toContain("Shift (s)");
      const lines = table.split("\n");
      expect(lines.length).toBeGreaterThan(3);
    });
  });
});
