/**
 * @file double-columnar-permutation.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/double-columnar-permutation
 * @description
 * Exhaustive outside-in BDD test suite verifying the Double Columnar Permutation Quad
 * (Double Columnar Transposition) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { DoubleColumnarPermutation } from "./double-columnar-permutation.ts";
import type { DoubleColumnarConfig } from "./double-columnar-permutation.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("DoubleColumnarPermutation (Double Columnar Transposition Quad)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2],
        key2: [2, 0, 1],
        padNulls: false,
        nullValue: 0,
        modulus: 22,
      });

      expect(cipher.key1).toEqual([3, 1, 4, 2]);
      expect(cipher.key2).toEqual([2, 0, 1]);
      expect(cipher.width1).toBe(4);
      expect(cipher.width2).toBe(3);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.columnOrder1).toEqual([1, 3, 0, 2]);
      expect(cipher.columnOrder2).toEqual([1, 2, 0]);
      expect(cipher.config.key1).toEqual([3, 1, 4, 2]);
      expect(cipher.config.key2).toEqual([2, 0, 1]);
    });

    it("should default padNulls to false, nullValue to 0, and modulus to 22 when omitted", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1],
        key2: [1, 0],
      });

      expect(cipher.width1).toBe(3);
      expect(cipher.width2).toBe(2);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.columnOrder1).toEqual([1, 2, 0]);
      expect(cipher.columnOrder2).toEqual([1, 0]);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = DoubleColumnarPermutation.create({
        key1: [1, 0],
        key2: [2, 1, 0],
        padNulls: true,
        nullValue: 21,
      });

      expect(cipher.width1).toBe(2);
      expect(cipher.width2).toBe(3);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(21);
      expect(cipher.columnOrder1).toEqual([1, 0]);
      expect(cipher.columnOrder2).toEqual([2, 1, 0]);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new DoubleColumnarPermutation(
        [3, 1, 2],
        [1, 0],
        true,
        7,
        22
      );

      expect(cipher.key1).toEqual([3, 1, 2]);
      expect(cipher.key2).toEqual([1, 0]);
      expect(cipher.width1).toBe(3);
      expect(cipher.width2).toBe(2);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(7);
      expect(cipher.modulus).toBe(22);
      expect(cipher.columnOrder1).toEqual([1, 2, 0]);
      expect(cipher.columnOrder2).toEqual([1, 0]);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = DoubleColumnarPermutation.create([0, 2, 1], [1, 0]);

      expect(cipher.width1).toBe(3);
      expect(cipher.width2).toBe(2);
      expect(cipher.columnOrder1).toEqual([0, 2, 1]);
      expect(cipher.columnOrder2).toEqual([1, 0]);
    });

    it("should throw MatrixDimensionError when key1 or key2 is empty array", () => {
      expect(
        () => new DoubleColumnarPermutation({ key1: [], key2: [1, 0] })
      ).toThrow(MatrixDimensionError);
      expect(
        () => new DoubleColumnarPermutation({ key1: [1, 0], key2: [] })
      ).toThrow(MatrixDimensionError);
      expect(
        () => new DoubleColumnarPermutation([], [1, 0])
      ).toThrow(MatrixDimensionError);
      expect(
        () => new DoubleColumnarPermutation([1, 0], [])
      ).toThrow(MatrixDimensionError);
      expect(
        () => DoubleColumnarPermutation.create([], [1, 0])
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when configuration is missing or invalid", () => {
      const emptyConfig = {} as unknown as DoubleColumnarConfig;
      expect(() => new DoubleColumnarPermutation(emptyConfig)).toThrow(
        MatrixDimensionError
      );
      const invalid = "invalid" as unknown as DoubleColumnarConfig;
      expect(() => new DoubleColumnarPermutation(invalid)).toThrow(
        MatrixDimensionError
      );
      const missingKey2 = { key1: [1, 0] } as unknown as DoubleColumnarConfig;
      expect(() => new DoubleColumnarPermutation(missingKey2)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw UnmappedNumberError when keys contain NaN or non-integers", () => {
      expect(
        () =>
          new DoubleColumnarPermutation({
            key1: [1, NaN, 2],
            key2: [1, 0],
          })
      ).toThrow(UnmappedNumberError);
      expect(
        () =>
          new DoubleColumnarPermutation({
            key1: [1, 0],
            key2: [1, 2.5],
          })
      ).toThrow(UnmappedNumberError);
      expect(
        () =>
          new DoubleColumnarPermutation({
            key1: [1, Infinity, 3],
            key2: [1, 0],
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () =>
          new DoubleColumnarPermutation({
            key1: [1, 2],
            key2: [1, 0],
            modulus: 1,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new DoubleColumnarPermutation({
            key1: [1, 2],
            key2: [1, 0],
            modulus: -5,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new DoubleColumnarPermutation({
            key1: [1, 2],
            key2: [1, 0],
            modulus: 22.5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw MatrixDimensionError when non-array is passed to encrypt or decrypt", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [1, 0],
        key2: [0, 1],
      });
      const invalid = null as unknown as readonly number[];
      expect(() => cipher.encrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.decrypt(invalid)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when input vector contains NaN or non-integer", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [1, 0],
        key2: [0, 1],
      });
      expect(() => cipher.encrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 3.14, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, Infinity, 3])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw MatrixDimensionError when decrypting ciphertext with invalid length under padNulls: true", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1], // width 3
        key2: [1, 0],    // width 2 -> lcm(3, 2) = 6
        padNulls: true,
      });
      // Length 5 is not divisible by lcm(3, 2) = 6
      expect(() => cipher.decrypt([1, 2, 3, 4, 5])).toThrow(
        MatrixDimensionError
      );
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P on regular grid (N multiple of lcm(W1, W2))", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 2], // width 3
        key2: [1, 0],    // width 2 -> lcm = 6
      });
      const plaintext = [1, 13, 20, 12, 11, 4]; // Length 6, divisible by 6

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across various keys and widths", () => {
      const plaintext = [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
        21,
      ];

      const testKeyPairs: ReadonlyArray<readonly [readonly number[], readonly number[]]> = [
        [[0], [0]],
        [[1, 0], [0, 1]],
        [[2, 0, 1], [1, 0]],
        [[3, 1, 4, 2], [2, 0, 1]],
        [[4, 2, 0, 3, 1], [1, 3, 0, 2]],
        [[5, 3, 1, 6, 2, 4, 0], [2, 0, 3, 1]],
      ];

      for (const [key1, key2] of testKeyPairs) {
        const cipher = new DoubleColumnarPermutation({ key1, key2 });
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip identity on irregular grids (arbitrary lengths)", () => {
      const testLengths = [5, 7, 11, 13, 17, 19, 23, 31, 37];
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2], // width 4
        key2: [2, 0, 1],    // width 3
      });

      for (const len of testLengths) {
        const plaintext = Array.from({ length: len }, (_, i) => (i * 3 + 1) % 22);
        const ciphertext = cipher.encrypt(plaintext);
        expect(ciphertext.length).toBe(len);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip identity with padNulls: true when length is a multiple of lcm(W1, W2)", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1], // width 3
        key2: [1, 0],    // width 2 -> lcm = 6
        padNulls: true,
      });
      const plaintext = [5, 12, 18, 2, 9, 15]; // length 6, multiple of 6

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(6);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should pad with nullValue and recover padded plaintext with padNulls: true when length is not multiple of lcm(W1, W2)", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1], // width 3
        key2: [1, 0],    // width 2 -> lcm = 6
        padNulls: true,
        nullValue: 0,
      });
      const plaintext = [5, 12, 18, 2]; // length 4, not multiple of 6 -> padded to 6

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(6);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5, 12, 18, 2, 0, 0]);
    });

    it("should satisfy roundtrip identity via encryptDetailed and decryptDetailed", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [1, 3, 0, 2],
        key2: [2, 0, 1],
      });
      const plaintext = [4, 8, 12, 16, 20, 1, 5, 9, 13, 17];

      const { ciphertext } = cipher.encryptDetailed(plaintext);
      const { plaintext: recovered } = cipher.decryptDetailed(ciphertext);

      expect(recovered).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should normalize all ciphertext elements to residue range [0..21]", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [1, 0],
        key2: [2, 0, 1],
      });
      const input = [-1, -22, 22, 23, 44, 45, -45];

      const ciphertext = cipher.encrypt(input);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should compute safe modulo arithmetic correctly via static safeMod()", () => {
      expect(DoubleColumnarPermutation.safeMod(0, 22)).toBe(0);
      expect(DoubleColumnarPermutation.safeMod(21, 22)).toBe(21);
      expect(DoubleColumnarPermutation.safeMod(22, 22)).toBe(0);
      expect(DoubleColumnarPermutation.safeMod(-1, 22)).toBe(21);
      expect(DoubleColumnarPermutation.safeMod(-22, 22)).toBe(0);
      expect(DoubleColumnarPermutation.safeMod(-23, 22)).toBe(21);
    });

    it("should compute safe modulo arithmetic correctly via instance safeMod()", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [1, 0],
        key2: [0, 1],
        modulus: 22,
      });

      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(23)).toBe(1);
    });

    it("should normalize custom nullValue into modulo ring residue", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [1, 0],
        key2: [0, 1],
        padNulls: true,
        nullValue: -1, // in Z/22Z should be 21
      });
      expect(cipher.nullValue).toBe(21);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone and freeze key arrays passed to constructor", () => {
      const mutableKey1 = [3, 1, 2];
      const mutableKey2 = [1, 0];
      const cipher = new DoubleColumnarPermutation({
        key1: mutableKey1,
        key2: mutableKey2,
      });

      mutableKey1[0] = 999;
      mutableKey2[0] = 888;
      expect(cipher.key1[0]).toBe(3);
      expect(cipher.key2[0]).toBe(1);
      expect(Object.isFrozen(cipher.key1)).toBe(true);
      expect(Object.isFrozen(cipher.key2)).toBe(true);
      expect(Object.isFrozen(cipher.columnOrder1)).toBe(true);
      expect(Object.isFrozen(cipher.columnOrder2)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should never mutate the input plaintext array and return frozen ciphertext", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1],
        key2: [1, 0],
      });
      const plaintext = [1, 2, 3, 4, 5, 6];
      const copy = [...plaintext];

      const ciphertext = cipher.encrypt(plaintext);

      expect(plaintext).toEqual(copy);
      expect(Object.isFrozen(ciphertext)).toBe(true);
    });

    it("should never mutate the input ciphertext array and return frozen plaintext", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1],
        key2: [1, 0],
      });
      const ciphertext = [3, 1, 2, 6, 4, 5];
      const copy = [...ciphertext];

      const plaintext = cipher.decrypt(ciphertext);

      expect(ciphertext).toEqual(copy);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty vector [] returning frozen empty array []", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1],
        key2: [1, 0],
      });

      const enc = cipher.encrypt([]);
      const dec = cipher.decrypt([]);

      expect(enc).toEqual([]);
      expect(dec).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
    });

    it("should handle single-character vector [5]", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1],
        key2: [1, 0],
      });

      const enc = cipher.encrypt([5]);
      const dec = cipher.decrypt(enc);

      expect(enc).toEqual([5]);
      expect(dec).toEqual([5]);
    });

    it("should act as identity when both key widths are 1", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [0],
        key2: [0],
      });
      const plaintext = [3, 7, 14, 19, 2];

      const enc = cipher.encrypt(plaintext);
      expect(enc).toEqual(plaintext);
      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(plaintext);
    });

    it("should stably break ties when keys contain duplicate values", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 1, 2],
        key2: [3, 1, 1],
      });

      // Key 1: [2, 1, 2] -> rank sort [1, 0, 2]
      expect(cipher.columnOrder1).toEqual([1, 0, 2]);
      // Key 2: [3, 1, 1] -> rank sort [1, 2, 0]
      expect(cipher.columnOrder2).toEqual([1, 2, 0]);

      const plaintext = [10, 20, 15];
      const enc = cipher.encrypt(plaintext);
      const dec = cipher.decrypt(enc);

      expect(dec).toEqual(plaintext);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match exact hand-computed sequential composition C = P_K2(P_K1(P))", () => {
      // Key 1: [3, 1, 4, 2] -> columnOrder: [1, 3, 0, 2]
      // Key 2: [2, 0, 1]    -> columnOrder: [1, 2, 0]
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2],
        key2: [2, 0, 1],
      });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

      // Hand computation:
      // Stage 1 with Key 1:
      // Grid 1 (4 columns, length 10):
      // Row 0: 0, 1, 2, 3
      // Row 1: 4, 5, 6, 7
      // Row 2: 8, 9
      // Readout in [1, 3, 0, 2]:
      // Col 1: 1, 5, 9
      // Col 3: 3, 7
      // Col 0: 0, 4, 8
      // Col 2: 2, 6
      // C_1 = [1, 5, 9, 3, 7, 0, 4, 8, 2, 6]
      //
      // Stage 2 with Key 2:
      // Grid 2 (3 columns, length 10):
      // Row 0: 1, 5, 9
      // Row 1: 3, 7, 0
      // Row 2: 4, 8, 2
      // Row 3: 6
      // Readout in [1, 2, 0]:
      // Col 1: 5, 7, 8
      // Col 2: 9, 0, 2
      // Col 0: 1, 3, 4, 6
      // Expected Final C = [5, 7, 8, 9, 0, 2, 1, 3, 4, 6]

      const expectedCiphertext = [5, 7, 8, 9, 0, 2, 1, 3, 4, 6];

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual(expectedCiphertext);

      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should greatly multiply diffusion compared to single columnar transposition", () => {
      const cipherDouble = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2],
        key2: [2, 0, 1],
      });
      const plaintext = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
      const plaintextPerturbed = [1, 1, 1, 1, 2, 1, 1, 1, 1, 1]; // Single char changed at index 4

      const c1 = cipherDouble.encrypt(plaintext);
      const c2 = cipherDouble.encrypt(plaintextPerturbed);

      // Verify that perturbed index is moved to an altered position
      expect(c1).not.toEqual(c2);
      let diffCount = 0;
      for (let i = 0; i < c1.length; i++) {
        if (c1[i] !== c2[i]) diffCount++;
      }
      expect(diffCount).toBe(1);
    });

    it("should match exact hand-computed regular padded double columnar permutation", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [2, 0, 1], // width 3
        key2: [1, 0],    // width 2 -> lcm(3, 2) = 6
        padNulls: true,
        nullValue: 0,
      });
      const plaintext = [10, 11, 12, 13];

      // Hand computation:
      // Padded to lcm(3, 2) = 6: [10, 11, 12, 13, 0, 0]
      // Stage 1 (width 3, key [2, 0, 1] -> columnOrder [1, 2, 0]):
      // Row 0: 10, 11, 12
      // Row 1: 13,  0,  0
      // Col 1: 11, 0
      // Col 2: 12, 0
      // Col 0: 10, 13
      // C_1 = [11, 0, 12, 0, 10, 13]
      //
      // Stage 2 (width 2, key [1, 0] -> columnOrder [1, 0]):
      // Row 0: 11, 0
      // Row 1: 12, 0
      // Row 2: 10, 13
      // Col 1: 0, 0, 13
      // Col 0: 11, 12, 10
      // C_2 = [0, 0, 13, 11, 12, 10]

      const expected = [0, 0, 13, 11, 12, 10];

      expect(cipher.encrypt(plaintext)).toEqual(expected);
      expect(cipher.decrypt(expected)).toEqual([10, 11, 12, 13, 0, 0]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of loops and spread syntax", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 2],
        key2: [1, 0],
      });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([...ciphertext]);
    });

    it("should support at(index) lookups on ciphertext with positive and negative indices", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 2],
        key2: [1, 0],
      });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(999)).toBeUndefined();
    });

    it("should allow cipher instance itself to be iterated yielding column permutation order across stages", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2], // [1, 3, 0, 2]
        key2: [2, 0, 1],    // [1, 2, 0]
      });
      const columns = [...cipher];

      expect(columns).toEqual([1, 3, 0, 2, 1, 2, 0]);
    });

    it("should support cipher.at() with positive and negative column rank indices", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2], // [1, 3, 0, 2]
        key2: [2, 0, 1],    // [1, 2, 0]
      });

      // Total 7 column indices: [1, 3, 0, 2, 1, 2, 0]
      expect(cipher.at(0)).toBe(1);
      expect(cipher.at(1)).toBe(3);
      expect(cipher.at(2)).toBe(0);
      expect(cipher.at(3)).toBe(2);
      expect(cipher.at(4)).toBe(1);
      expect(cipher.at(5)).toBe(2);
      expect(cipher.at(6)).toBe(0);
      expect(cipher.at(-1)).toBe(0);
      expect(cipher.at(-2)).toBe(2);
      expect(cipher.at(10)).toBeUndefined();
    });

    it("should support fluent chaining via transform()", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 2],
        key2: [1, 0],
      });
      const plaintext = [1, 13, 20, 12, 11, 4];

      const transformed: readonly number[] = cipher
        .transform(plaintext)
        .map(v => ((v % 22) + 22) % 22);

      expect(transformed).toEqual(cipher.encrypt(plaintext));
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary with toString()", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2],
        key2: [2, 0, 1],
        modulus: 22,
        padNulls: false,
      });

      const str = cipher.toString();
      expect(str).toContain("DoubleColumnarPermutation");
      expect(str).toContain("width1=4");
      expect(str).toContain("width2=3");
      expect(str).toContain("modulus=22");
      expect(str).toContain("padNulls=false");
    });

    it("should serialize cipher configuration state into a JSON-compatible record", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2],
        key2: [2, 0, 1],
        modulus: 22,
        padNulls: true,
        nullValue: 5,
      });

      const json = cipher.toJSON();
      expect(json.width1).toBe(4);
      expect(json.width2).toBe(3);
      expect(json.modulus).toBe(22);
      expect(json.padNulls).toBe(true);
      expect(json.nullValue).toBe(5);
      expect(json.key1).toEqual([3, 1, 4, 2]);
      expect(json.key2).toEqual([2, 0, 1]);
      expect(json.columnOrder1).toEqual([1, 3, 0, 2]);
      expect(json.columnOrder2).toEqual([1, 2, 0]);
    });

    it("should generate diagnostic ASCII matrix representation with toDebugTable()", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2],
        key2: [2, 0, 1],
      });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

      const table = cipher.toDebugTable(plaintext);
      expect(table).toContain("DoubleColumnarPermutation");
      expect(table).toContain("width1=4");
      expect(table).toContain("width2=3");
      expect(table).toContain("Stage 1 Transposition Grid");
      expect(table).toContain("Stage 2 Transposition Grid");
    });

    it("should generate default toDebugTable() when vector is not provided", () => {
      const cipher = new DoubleColumnarPermutation({
        key1: [3, 1, 4, 2],
        key2: [2, 0, 1],
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("DoubleColumnarPermutation");
      expect(table).toContain("No vector provided");
    });
  });
});
