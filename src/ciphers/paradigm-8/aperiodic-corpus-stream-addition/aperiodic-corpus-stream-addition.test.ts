/**
 * @file aperiodic-corpus-stream-addition.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/aperiodic-corpus-stream-addition
 * @description
 * Exhaustive outside-in BDD test suite asserting the complete contract and DevEx
 * of the Aperiodic Corpus Stream Addition Quad (Running Key Cipher) across all 8 developer scenarios.
 */

import { describe, expect, it } from "bun:test";
import { AperiodicCorpusStreamAddition } from "./aperiodic-corpus-stream-addition.ts";
import type { AperiodicStreamConfig } from "./aperiodic-corpus-stream-addition.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

describe("TB-79: Aperiodic Corpus Stream Addition Quad (Running Key)", () => {
  // Representative aperiodic literature stream (e.g. Genesis 1:1 Hebrew uncial indices in Z/22Z):
  // ב (1) ר (19) א (0) ש (20) י (9) ת (21) ב (1) ר (19) א (0) א (0) ל (11) ה (4) י (9) ם (12)
  const genesisLiteratureStream: readonly number[] = Object.freeze([
    1, 19, 0, 20, 9, 21, 1, 19, 0, 0, 11, 4, 9, 12,
  ]);

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22)", () => {
      const cipher = new AperiodicCorpusStreamAddition({
        keyStream: genesisLiteratureStream,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.length).toBe(14);
      expect(cipher.keyStream).toEqual(genesisLiteratureStream);
      expect(cipher.config).toEqual({
        keyStream: genesisLiteratureStream,
        alphabetSize: 22,
      });
    });

    it("should instantiate with custom alphabetSize", () => {
      const cipher = new AperiodicCorpusStreamAddition({
        keyStream: [4, 5, 25],
        alphabetSize: 26,
      });

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.length).toBe(3);
      expect(cipher.keyStream).toEqual([4, 5, 25]);
    });

    it("should instantiate via static factory AperiodicCorpusStreamAddition.create()", () => {
      const cipher = AperiodicCorpusStreamAddition.create({
        keyStream: [3, 7, 9],
        alphabetSize: 22,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.length).toBe(3);
      expect(cipher.keyStream).toEqual([3, 7, 9]);
    });

    it("should accept direct array overload for keyStream in constructor and factory", () => {
      const cipher1 = new AperiodicCorpusStreamAddition([1, 5, 9, 13]);
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.length).toBe(4);
      expect(cipher1.keyStream).toEqual([1, 5, 9, 13]);

      const cipher2 = AperiodicCorpusStreamAddition.create([2, 4, 6], 26);
      expect(cipher2.alphabetSize).toBe(26);
      expect(cipher2.length).toBe(3);
      expect(cipher2.keyStream).toEqual([2, 4, 6]);
    });

    it("should throw VectorDimensionMismatchError when keyStream is empty array", () => {
      expect(() => new AperiodicCorpusStreamAddition({ keyStream: [] })).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new AperiodicCorpusStreamAddition([])).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw VectorDimensionMismatchError when keyStream is missing or non-array", () => {
      expect(
        () =>
          new AperiodicCorpusStreamAddition(
            {} as unknown as AperiodicStreamConfig
          )
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () =>
          new AperiodicCorpusStreamAddition(
            null as unknown as AperiodicStreamConfig
          )
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2", () => {
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [1, 2],
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [1, 2],
            alphabetSize: 0,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [1, 2],
            alphabetSize: -5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is not an integer or is non-finite", () => {
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [1, 2],
            alphabetSize: 22.5,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [1, 2],
            alphabetSize: NaN,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [1, 2],
            alphabetSize: Infinity,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when keyStream contains negative elements", () => {
      expect(
        () => new AperiodicCorpusStreamAddition({ keyStream: [-1, 2] })
      ).toThrow(UnmappedNumberError);
      expect(() => new AperiodicCorpusStreamAddition([-3])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError when keyStream contains elements >= alphabetSize", () => {
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [22],
            alphabetSize: 22,
          })
      ).toThrow(UnmappedNumberError);
      expect(
        () =>
          new AperiodicCorpusStreamAddition({
            keyStream: [0, 26],
            alphabetSize: 26,
          })
      ).toThrow(UnmappedNumberError);
      expect(() => new AperiodicCorpusStreamAddition([30])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError when keyStream contains non-integer or non-finite elements", () => {
      expect(
        () => new AperiodicCorpusStreamAddition({ keyStream: [1.5, 2] })
      ).toThrow(UnmappedNumberError);
      expect(
        () => new AperiodicCorpusStreamAddition({ keyStream: [NaN] })
      ).toThrow(UnmappedNumberError);
      expect(
        () => new AperiodicCorpusStreamAddition({ keyStream: [Infinity] })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives negative or out-of-range elements", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives negative or out-of-range elements", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);
      expect(() => cipher.decrypt([-2])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1.1])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new AperiodicCorpusStreamAddition({
        keyStream: genesisLiteratureStream,
      });
      const plaintext = [1, 13, 20, 12, 11, 4]; // Hebrew letter indices in Z/22Z

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy encrypt(decrypt(C)) === C for ciphertext vectors", () => {
      const cipher = new AperiodicCorpusStreamAddition([10, 4, 17, 2, 9]);
      const ciphertext = [3, 15, 0, 21, 8];

      const decrypted = cipher.decrypt(ciphertext);
      const reEncrypted = cipher.encrypt(decrypted);

      expect(reEncrypted).toEqual(ciphertext);
    });

    it("should preserve roundtrip identity across custom alphabet size (e.g. mod 26)", () => {
      const keyStream = [3, 25, 14, 9, 0, 18];
      const cipher = new AperiodicCorpusStreamAddition({
        keyStream,
        alphabetSize: 26,
      });
      const plaintext = [0, 25, 12, 7, 20, 1];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should preserve roundtrip across various input lengths up to keyStream length", () => {
      const keyStream = [2, 7, 11, 15, 19, 4, 8, 12];
      const cipher = new AperiodicCorpusStreamAddition(keyStream);

      for (let len = 1; len <= keyStream.length; len++) {
        const p = Array.from({ length: len }, (_, idx) => (idx * 3) % 22);
        expect(cipher.decrypt(cipher.encrypt(p))).toEqual(p);
      }
    });

    it("should preserve roundtrip reversibility with encryptDetailed and decryptDetailed", () => {
      const cipher = new AperiodicCorpusStreamAddition(genesisLiteratureStream);
      const plaintext = [5, 12, 19, 8];

      const encResult = cipher.encryptDetailed(plaintext);
      const decResult = cipher.decryptDetailed(encResult.ciphertext);

      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure all ciphertext elements lie strictly within [0, 21]", () => {
      const keyStream = [21, 20, 19, 18, 17];
      const cipher = new AperiodicCorpusStreamAddition(keyStream);
      const plaintext = [21, 21, 21, 21, 21];

      const ciphertext = cipher.encrypt(plaintext);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should wrap additions across the modulus boundary (21 + 1 = 0 mod 22)", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);
      const ciphertext = cipher.encrypt([21, 20, 19]);
      expect(ciphertext).toEqual([0, 0, 0]);
    });

    it("should wrap subtractions across zero without negative outputs (0 - 1 = 21 mod 22)", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 5, 10]);
      const plaintext = cipher.decrypt([0, 2, 4]);
      expect(plaintext).toEqual([21, 19, 16]);
      for (const val of plaintext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should handle exact 0 shifts without modifying characters", () => {
      const cipher = new AperiodicCorpusStreamAddition([0, 0, 0]);
      const plaintext = [5, 12, 21];
      expect(cipher.encrypt(plaintext)).toEqual([5, 12, 21]);
      expect(cipher.decrypt(plaintext)).toEqual([5, 12, 21]);
    });

    it("should correctly compute safeMod on instance and static methods", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);
      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(23)).toBe(1);
      expect(cipher.safeMod(-23)).toBe(21);
      expect(AperiodicCorpusStreamAddition.safeMod(-1, 22)).toBe(21);
      expect(AperiodicCorpusStreamAddition.safeMod(27, 26)).toBe(1);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of original keyStream array after instantiation", () => {
      const keyStream = [1, 2, 3];
      const cipher = new AperiodicCorpusStreamAddition(keyStream);

      (keyStream as number[])[0] = 99;
      expect(cipher.keyStream[0]).toBe(1);
      expect(cipher.encrypt([0, 0, 0])).toEqual([1, 2, 3]);
    });

    it("should freeze internal keyStream and config records", () => {
      const cipher = new AperiodicCorpusStreamAddition([4, 5, 6]);
      expect(Object.isFrozen(cipher.keyStream)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.config.keyStream)).toBe(true);
    });

    it("should return deeply frozen result vectors from encrypt, decrypt, and transform", () => {
      const cipher = new AperiodicCorpusStreamAddition([3, 7, 11]);
      const ciphertext = cipher.encrypt([1, 2, 3]);
      const plaintext = cipher.decrypt(ciphertext);
      const transformed = cipher.transform([1, 2, 3]);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(plaintext)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new AperiodicCorpusStreamAddition([5, 6, 7]);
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
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);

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
      const cipher = new AperiodicCorpusStreamAddition([7]);
      expect(cipher.encrypt([5])).toEqual([12]);
      expect(cipher.decrypt([12])).toEqual([5]);
    });

    it("should correctly handle single-character vector with multi-character key", () => {
      const cipher = new AperiodicCorpusStreamAddition([7, 14, 21]);
      expect(cipher.encrypt([5])).toEqual([12]);
      expect(cipher.decrypt([12])).toEqual([5]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification (Running Key Literature Stream)", () => {
    it("should execute exact running key addition: c_i = (p_i + k_i) mod 22", () => {
      const keyStream = [5, 10, 15, 20, 3, 18];
      const cipher = new AperiodicCorpusStreamAddition(keyStream);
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

    it("should encipher with non-repeating natural language literature stream exceeding plaintext length", () => {
      const cipher = new AperiodicCorpusStreamAddition({
        keyStream: genesisLiteratureStream, // length 14
      });
      const plaintext = [0, 1, 2, 3, 4, 5]; // length 6

      // Literature stream [1, 19, 0, 20, 9, 21] added to [0, 1, 2, 3, 4, 5]
      // (0 + 1) = 1
      // (1 + 19) = 20
      // (2 + 0) = 2
      // (3 + 20) = 23 mod 22 = 1
      // (4 + 9) = 13
      // (5 + 21) = 26 mod 22 = 4
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([1, 20, 2, 1, 13, 4]);
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);
    });

    it("should enforce running key invariant: throw VectorDimensionMismatchError when keyStream is shorter than input", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2]); // length 2
      const plaintext = [1, 2, 3]; // length 3

      expect(() => cipher.encrypt(plaintext)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.decrypt(plaintext)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.transform(plaintext)).toThrow(VectorDimensionMismatchError);
    });

    it("should succeed when keyStream is longer than input without wrapping or cycling", () => {
      const keyStream = [2, 4, 6, 8, 10, 12, 14, 16];
      const cipher = new AperiodicCorpusStreamAddition(keyStream);
      const plaintext = [1, 2, 3];

      // Only first 3 keystream symbols (2, 4, 6) should be used
      const expected = [3, 6, 9];
      expect(cipher.encrypt(plaintext)).toEqual(expected);
      expect(cipher.decrypt(expected)).toEqual(plaintext);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow functional chaining on transform result", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3, 4]);
      const result = cipher
        .transform([0, 1, 2, 3])
        .map((x) => ((x % 22) + 22) % 22);

      expect(result).toEqual([1, 3, 5, 7]);
    });

    it("should support native for...of iteration over keyStream elements", () => {
      const keyStream = [3, 8, 15, 20];
      const cipher = new AperiodicCorpusStreamAddition(keyStream);
      const collected: number[] = [];

      for (const k of cipher) {
        collected.push(k);
      }

      expect(collected).toEqual(keyStream);
    });

    it("should support array spread [...cipher] returning all keyStream elements", () => {
      const keyStream = [1, 5, 9, 13, 17];
      const cipher = new AperiodicCorpusStreamAddition(keyStream);
      expect([...cipher]).toEqual(keyStream);
    });

    it("should support native for...of and spread syntax on ciphertext output", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);
      const ciphertext = cipher.encrypt([4, 5, 6]);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([5, 7, 9]);
      expect([...ciphertext]).toEqual([5, 7, 9]);
      expect(ciphertext.at(0)).toBe(5);
      expect(ciphertext.at(-1)).toBe(9);
    });

    it("should support .at(index) with positive and negative indices on cipher instance", () => {
      const keyStream = [10, 20, 30];
      const cipher = new AperiodicCorpusStreamAddition(keyStream, 35);

      expect(cipher.at(0)).toBe(10);
      expect(cipher.at(1)).toBe(20);
      expect(cipher.at(2)).toBe(30);
      expect(cipher.at(-1)).toBe(30);
      expect(cipher.at(-2)).toBe(20);
      expect(cipher.at(-3)).toBe(10);
    });

    it("should return undefined for out-of-range index in .at()", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);
      expect(cipher.at(3)).toBeUndefined();
      expect(cipher.at(-4)).toBeUndefined();
      expect(cipher.at(100)).toBeUndefined();
    });

    it("should support getKeyAt(index) and throw VectorDimensionMismatchError when out of bounds", () => {
      const cipher = new AperiodicCorpusStreamAddition([5, 10, 15]);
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
      const cipher = new AperiodicCorpusStreamAddition({
        keyStream: [1, 2, 3],
        alphabetSize: 22,
      });
      expect(cipher.toString()).toBe(
        "AperiodicCorpusStreamAddition(alphabetSize=22, length=3, keyStream=[1, 2, 3])"
      );
    });

    it("should serialize to JSON-compatible record via toJSON()", () => {
      const cipher = new AperiodicCorpusStreamAddition({
        keyStream: [4, 7, 10],
        alphabetSize: 22,
      });
      expect(cipher.toJSON()).toEqual({
        alphabetSize: 22,
        length: 3,
        keyStream: [4, 7, 10],
      });
    });

    it("should generate a multi-line ASCII debug table via toDebugTable()", () => {
      const cipher = new AperiodicCorpusStreamAddition([2, 5, 8]);
      const table = cipher.toDebugTable();

      expect(table).toContain("AperiodicCorpusStreamAddition");
      expect(table).toContain("Index | Keystream Element | Sample Shift (0 -> c)");
      expect(table).toContain("------+-------------------+----------------------");
      expect(table.split("\n").length).toBe(6);
    });

    it("should generate a debug table mapped against an input vector", () => {
      const cipher = new AperiodicCorpusStreamAddition([1, 2, 3]);
      const table = cipher.toDebugTable([4, 5, 6]);

      expect(table).toContain("Vector Length: 3");
      expect(table).toContain("Plaintext");
      expect(table).toContain("Ciphertext");
    });
  });
});
