import { describe, it, expect } from "bun:test";
import { BinaryFiveBitEncoding } from "./binary-five-bit-encoding.ts";
import {
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type { BinaryFiveBitConfig } from "./binary-five-bit-encoding.types.ts";

describe("TB-80: BinaryFiveBitEncoding (Bacon's Cipher)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with default configuration (alphabetSize=22, zeroSymbol=0, oneSymbol=1)", () => {
      const cipher = new BinaryFiveBitEncoding();
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.zeroSymbol).toBe(0);
      expect(cipher.oneSymbol).toBe(1);
      expect(cipher.bitsPerChar).toBe(5);
      expect(cipher.config).toEqual({
        alphabetSize: 22,
        zeroSymbol: 0,
        oneSymbol: 1,
      });
    });

    it("should instantiate with custom configuration object", () => {
      const config: BinaryFiveBitConfig = {
        alphabetSize: 26,
        zeroSymbol: 0,
        oneSymbol: 1,
      };
      const cipher = new BinaryFiveBitEncoding(config);
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.zeroSymbol).toBe(0);
      expect(cipher.oneSymbol).toBe(1);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new BinaryFiveBitEncoding(24, 10, 20);
      expect(cipher.alphabetSize).toBe(24);
      expect(cipher.zeroSymbol).toBe(10);
      expect(cipher.oneSymbol).toBe(20);
    });

    it("should create instances using static factory method .create()", () => {
      const cipher = BinaryFiveBitEncoding.create({
        alphabetSize: 22,
        zeroSymbol: 0,
        oneSymbol: 1,
      });
      expect(cipher).toBeInstanceOf(BinaryFiveBitEncoding);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should throw InvalidModulusError when alphabetSize is less than 2", () => {
      expect(() => new BinaryFiveBitEncoding({ alphabetSize: 1 })).toThrow(
        InvalidModulusError
      );
      expect(() => new BinaryFiveBitEncoding({ alphabetSize: 0 })).toThrow(
        InvalidModulusError
      );
      expect(() => new BinaryFiveBitEncoding({ alphabetSize: -5 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw InvalidModulusError when alphabetSize exceeds 32 (5-bit maximum)", () => {
      expect(() => new BinaryFiveBitEncoding({ alphabetSize: 33 })).toThrow(
        InvalidModulusError
      );
      expect(() => new BinaryFiveBitEncoding({ alphabetSize: 100 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw InvalidModulusError when alphabetSize is non-integer or non-finite", () => {
      expect(() => new BinaryFiveBitEncoding({ alphabetSize: 22.5 })).toThrow(
        InvalidModulusError
      );
      expect(() => new BinaryFiveBitEncoding({ alphabetSize: NaN })).toThrow(
        InvalidModulusError
      );
      expect(
        () => new BinaryFiveBitEncoding({ alphabetSize: Infinity })
      ).toThrow(InvalidModulusError);
    });

    it("should throw ConstraintUnsatisfiableError when zeroSymbol and oneSymbol are identical", () => {
      expect(
        () => new BinaryFiveBitEncoding({ zeroSymbol: 1, oneSymbol: 1 })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw InvalidModulusError when zeroSymbol or oneSymbol are non-integer or non-finite", () => {
      expect(
        () => new BinaryFiveBitEncoding({ zeroSymbol: 0.5, oneSymbol: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new BinaryFiveBitEncoding({ zeroSymbol: 0, oneSymbol: NaN })
      ).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when passed an invalid config array", () => {
      const invalid = [1, 2, 3] as unknown as BinaryFiveBitConfig;
      expect(() => new BinaryFiveBitEncoding(invalid)).toThrow(
        VectorDimensionMismatchError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew plaintext vector", () => {
      const cipher = new BinaryFiveBitEncoding();
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip algebraic identity for all letters in Z/22Z", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      const fullAlphabet = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(fullAlphabet);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(fullAlphabet);
    });

    it("should satisfy roundtrip algebraic identity with maximum alphabetSize 32 and custom symbols", () => {
      const cipher = new BinaryFiveBitEncoding({
        alphabetSize: 32,
        zeroSymbol: 10,
        oneSymbol: 20,
      });
      const vector = [0, 15, 31, 7, 16];
      const ciphertext = cipher.encrypt(vector);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(vector);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should produce ciphertext containing strictly zeroSymbol and oneSymbol", () => {
      const cipher = new BinaryFiveBitEncoding({
        alphabetSize: 22,
        zeroSymbol: 0,
        oneSymbol: 1,
      });
      const plaintext = [0, 5, 10, 15, 20, 21];
      const ciphertext = cipher.encrypt(plaintext);
      for (const symbol of ciphertext) {
        expect([0, 1]).toContain(symbol);
      }
    });

    it("should normalize negative plaintext numbers via Euclidean residue ((n % 22) + 22) % 22", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      // -1 mod 22 = 21, -22 mod 22 = 0, -43 mod 22 = 1
      const negativeInput = [-1, -22, -43];
      const expectedNormalized = [21, 0, 1];
      const ciphertext = cipher.encrypt(negativeInput);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(expectedNormalized);
    });

    it("should normalize out-of-bounds positive values via modulo ring reduction", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      // 22 mod 22 = 0, 23 mod 22 = 1, 45 mod 22 = 1
      const largeInput = [22, 23, 45];
      const expectedNormalized = [0, 1, 1];
      const ciphertext = cipher.encrypt(largeInput);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(expectedNormalized);
    });

    it("should verify safeMod() utility function handles negative and positive integers", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      expect(cipher.safeMod(0)).toBe(0);
      expect(cipher.safeMod(21)).toBe(21);
      expect(cipher.safeMod(22)).toBe(0);
      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(-23)).toBe(21);
      expect(cipher.safeMod(5, 7)).toBe(5);
      expect(cipher.safeMod(-1, 7)).toBe(6);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of plaintext array after encrypt", () => {
      const cipher = new BinaryFiveBitEncoding();
      const input = [1, 2, 3];
      const ciphertext = cipher.encrypt(input);
      input[0] = 99;
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([1, 2, 3]);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new BinaryFiveBitEncoding();
      const ciphertext = cipher.encrypt([1, 2]);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform([3, 4]);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should have frozen config object and frozen character bit patterns", () => {
      const cipher = new BinaryFiveBitEncoding();
      expect(Object.isFrozen(cipher.config)).toBe(true);

      const bits = cipher.encodeCharacter(5);
      expect(Object.isFrozen(bits)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty array for empty plaintext and ciphertext", () => {
      const cipher = new BinaryFiveBitEncoding();
      expect(cipher.encrypt([])).toEqual([]);
      expect(cipher.decrypt([])).toEqual([]);
      expect(cipher.transform([])).toEqual([]);
    });

    it("should correctly handle single character vector [5]", () => {
      const cipher = new BinaryFiveBitEncoding();
      // 5 in 5-bit binary: 00101
      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext).toEqual([0, 0, 1, 0, 1]);
      expect(cipher.decrypt(ciphertext)).toEqual([5]);
    });

    it("should throw VectorDimensionMismatchError if ciphertext length is not a multiple of 5", () => {
      const cipher = new BinaryFiveBitEncoding();
      expect(() => cipher.decrypt([0, 1, 0])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.decrypt([0, 1, 0, 1, 0, 1])).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw UnmappedNumberError if ciphertext contains symbol neither zeroSymbol nor oneSymbol", () => {
      const cipher = new BinaryFiveBitEncoding({ zeroSymbol: 0, oneSymbol: 1 });
      expect(() => cipher.decrypt([0, 0, 2, 0, 0])).toThrow(
        UnmappedNumberError
      );
      expect(() => cipher.decrypt([0, 0, -1, 0, 0])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError if decoded 5-bit value exceeds alphabetSize", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      // 31 in 5-bit binary: [1, 1, 1, 1, 1] -> 31 >= 22
      expect(() => cipher.decrypt([1, 1, 1, 1, 1])).toThrow(
        UnmappedNumberError
      );
      // 22 in 5-bit binary: [1, 0, 1, 1, 0] -> 22 >= 22
      expect(() => cipher.decrypt([1, 0, 1, 1, 0])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw VectorDimensionMismatchError if input is not an array", () => {
      const cipher = new BinaryFiveBitEncoding();
      const notAnArray = "invalid" as unknown as readonly number[];
      expect(() => cipher.encrypt(notAnArray)).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.decrypt(notAnArray)).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw UnmappedNumberError if plaintext element is non-integer or non-finite", () => {
      const cipher = new BinaryFiveBitEncoding();
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should map character indices exactly to 5-bit binary words: p_i <-> b4 b3 b2 b1 b0", () => {
      const cipher = new BinaryFiveBitEncoding();
      // 0 -> 00000
      expect(cipher.encodeCharacter(0)).toEqual([0, 0, 0, 0, 0]);
      // 1 -> 00001
      expect(cipher.encodeCharacter(1)).toEqual([0, 0, 0, 0, 1]);
      // 2 -> 00010
      expect(cipher.encodeCharacter(2)).toEqual([0, 0, 0, 1, 0]);
      // 3 -> 00011
      expect(cipher.encodeCharacter(3)).toEqual([0, 0, 0, 1, 1]);
      // 15 -> 01111
      expect(cipher.encodeCharacter(15)).toEqual([0, 1, 1, 1, 1]);
      // 16 -> 10000
      expect(cipher.encodeCharacter(16)).toEqual([1, 0, 0, 0, 0]);
      // 21 -> 10101 (16 + 4 + 1)
      expect(cipher.encodeCharacter(21)).toEqual([1, 0, 1, 0, 1]);
    });

    it("should decode 5-bit blocks back to exact character scalars", () => {
      const cipher = new BinaryFiveBitEncoding();
      expect(cipher.decodeCharacter([0, 0, 0, 0, 0])).toBe(0);
      expect(cipher.decodeCharacter([0, 0, 0, 0, 1])).toBe(1);
      expect(cipher.decodeCharacter([0, 0, 0, 1, 0])).toBe(2);
      expect(cipher.decodeCharacter([0, 1, 1, 1, 1])).toBe(15);
      expect(cipher.decodeCharacter([1, 0, 0, 0, 0])).toBe(16);
      expect(cipher.decodeCharacter([1, 0, 1, 0, 1])).toBe(21);
    });

    it("should throw VectorDimensionMismatchError if decodeCharacter is not passed exactly 5 bits", () => {
      const cipher = new BinaryFiveBitEncoding();
      expect(() => cipher.decodeCharacter([0, 1, 0])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.decodeCharacter([0, 1, 0, 1, 0, 1])).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should provide encryptDetailed and decryptDetailed result envelopes", () => {
      const cipher = new BinaryFiveBitEncoding();
      const plaintext = [1, 2];
      const { ciphertext } = cipher.encryptDetailed(plaintext);
      expect(ciphertext).toEqual([0, 0, 0, 0, 1, 0, 0, 0, 1, 0]);

      const { plaintext: recovered } = cipher.decryptDetailed(ciphertext);
      expect(recovered).toEqual(plaintext);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow native for...of and spread syntax on ciphertext array", () => {
      const cipher = new BinaryFiveBitEncoding();
      const ciphertext = cipher.encrypt([1]);
      const collected: number[] = [];
      for (const bit of ciphertext) {
        collected.push(bit);
      }
      expect(collected).toEqual([0, 0, 0, 0, 1]);
      expect([...ciphertext]).toEqual([0, 0, 0, 0, 1]);
    });

    it("should support .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new BinaryFiveBitEncoding();
      const ciphertext = cipher.encrypt([5]); // [0, 0, 1, 0, 1]
      expect(ciphertext.at(0)).toBe(0);
      expect(ciphertext.at(2)).toBe(1);
      expect(ciphertext.at(-1)).toBe(1);
      expect(ciphertext.at(-2)).toBe(0);
      expect(ciphertext.at(99)).toBeUndefined();
    });

    it("should allow cipher instance to be iterated over all 22 alphabet codewords", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      const allCodewords = [...cipher];
      expect(allCodewords.length).toBe(22);
      expect(allCodewords[0]).toEqual([0, 0, 0, 0, 0]);
      expect(allCodewords[21]).toEqual([1, 0, 1, 0, 1]);
    });

    it("should support cipher.at() lookups with positive and negative character indices", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      expect(cipher.at(0)).toEqual([0, 0, 0, 0, 0]);
      expect(cipher.at(1)).toEqual([0, 0, 0, 0, 1]);
      expect(cipher.at(21)).toEqual([1, 0, 1, 0, 1]);
      expect(cipher.at(-1)).toEqual([1, 0, 1, 0, 1]);
      expect(cipher.at(-22)).toEqual([0, 0, 0, 0, 0]);
      expect(cipher.at(22)).toBeUndefined();
      expect(cipher.at(-23)).toBeUndefined();
    });

    it("should support fluent transformation chaining", () => {
      const cipher = new BinaryFiveBitEncoding();
      const transformed = cipher
        .transform([1, 2])
        .map((b) => (b === 1 ? 99 : 0));
      expect(transformed).toEqual([0, 0, 0, 0, 99, 0, 0, 0, 99, 0]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return formatted string from toString()", () => {
      const cipher = new BinaryFiveBitEncoding({
        alphabetSize: 22,
        zeroSymbol: 0,
        oneSymbol: 1,
      });
      expect(cipher.toString()).toBe(
        "BinaryFiveBitEncoding(alphabetSize=22, zeroSymbol=0, oneSymbol=1)"
      );
    });

    it("should return serialized state from toJSON()", () => {
      const cipher = new BinaryFiveBitEncoding({
        alphabetSize: 22,
        zeroSymbol: 0,
        oneSymbol: 1,
      });
      expect(cipher.toJSON()).toEqual({
        alphabetSize: 22,
        zeroSymbol: 0,
        oneSymbol: 1,
        bitsPerChar: 5,
      });
    });

    it("should generate diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new BinaryFiveBitEncoding({ alphabetSize: 22 });
      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("BinaryFiveBitEncoding Table");
      expect(table).toContain("Idx");
      expect(table).toContain("Bits");

      const tableWithVector = cipher.toDebugTable([1, 13, 20]);
      expect(tableWithVector).toContain("Plaintext Vector Mapping");
    });
  });
});
