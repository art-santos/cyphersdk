/**
 * @file columnar-matrix-permutation.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/columnar-matrix-permutation
 * @description
 * Exhaustive outside-in BDD test suite verifying the Columnar Matrix Permutation Quad
 * (Single Columnar Transposition) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { ColumnarMatrixPermutation } from "./columnar-matrix-permutation.ts";
import type { ColumnarMatrixConfig } from "./columnar-matrix-permutation.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("ColumnarMatrixPermutation (Single Columnar Transposition Quad)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [3, 1, 4, 2],
        padNulls: false,
        nullValue: 0,
        modulus: 22,
      });

      expect(cipher.key).toEqual([3, 1, 4, 2]);
      expect(cipher.width).toBe(4);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.columnOrder).toEqual([1, 3, 0, 2]);
      expect(cipher.config.key).toEqual([3, 1, 4, 2]);
    });

    it("should default padNulls to false, nullValue to 0, and modulus to 22 when omitted", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [2, 0, 1] });

      expect(cipher.width).toBe(3);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.columnOrder).toEqual([1, 2, 0]);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = ColumnarMatrixPermutation.create({
        key: [1, 0],
        padNulls: true,
        nullValue: 21,
      });

      expect(cipher.width).toBe(2);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(21);
      expect(cipher.columnOrder).toEqual([1, 0]);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new ColumnarMatrixPermutation([3, 1, 2], true, 7, 22);

      expect(cipher.key).toEqual([3, 1, 2]);
      expect(cipher.width).toBe(3);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(7);
      expect(cipher.modulus).toBe(22);
      expect(cipher.columnOrder).toEqual([1, 2, 0]);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = ColumnarMatrixPermutation.create([0, 2, 1]);

      expect(cipher.width).toBe(3);
      expect(cipher.columnOrder).toEqual([0, 2, 1]);
    });

    it("should throw MatrixDimensionError when key is empty array", () => {
      expect(() => new ColumnarMatrixPermutation({ key: [] })).toThrow(
        MatrixDimensionError
      );
      expect(() => new ColumnarMatrixPermutation([])).toThrow(
        MatrixDimensionError
      );
      expect(() => ColumnarMatrixPermutation.create([])).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when key is missing or invalid object", () => {
      const emptyConfig = {} as unknown as ColumnarMatrixConfig;
      expect(() => new ColumnarMatrixPermutation(emptyConfig)).toThrow(
        MatrixDimensionError
      );
      const invalid = "invalid" as unknown as ColumnarMatrixConfig;
      expect(() => new ColumnarMatrixPermutation(invalid)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError or UnmappedNumberError when key contains NaN or non-integers", () => {
      expect(
        () => new ColumnarMatrixPermutation({ key: [1, NaN, 2] })
      ).toThrow();
      expect(
        () => new ColumnarMatrixPermutation({ key: [1, 2.5, 3] })
      ).toThrow();
      expect(
        () => new ColumnarMatrixPermutation({ key: [1, Infinity, 3] })
      ).toThrow();
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () => new ColumnarMatrixPermutation({ key: [1, 2], modulus: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new ColumnarMatrixPermutation({ key: [1, 2], modulus: -4 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new ColumnarMatrixPermutation({ key: [1, 2], modulus: 22.5 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw MatrixDimensionError when non-array is passed to encrypt or decrypt", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [1, 0] });
      const invalid = null as unknown as readonly number[];
      expect(() => cipher.encrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.decrypt(invalid)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when input vector contains NaN or non-integer", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [1, 0] });
      expect(() => cipher.encrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 3.14, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, Infinity, 3])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw MatrixDimensionError when decrypting unpadded ciphertext with invalid length under padNulls: true", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [2, 0, 1], // width 3
        padNulls: true,
      });
      // Length 5 is not divisible by width 3
      expect(() => cipher.decrypt([1, 2, 3, 4, 5])).toThrow(
        MatrixDimensionError
      );
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P on regular grid (N multiple of W)", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 2] });
      const plaintext = [1, 13, 20, 12, 11, 4]; // Length 6, divisible by 3

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across various keys and widths", () => {
      const plaintext = [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
        21,
      ];

      const testKeys: readonly number[][] = [
        [0],
        [1, 0],
        [2, 0, 1],
        [3, 1, 4, 2],
        [4, 2, 0, 3, 1],
        [5, 3, 1, 6, 2, 4, 0],
      ];

      for (const key of testKeys) {
        const cipher = new ColumnarMatrixPermutation({ key });
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip identity on irregular grids (N not divisible by W)", () => {
      const testLengths = [5, 7, 11, 13, 17, 19, 23];
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2] }); // width 4

      for (const len of testLengths) {
        const plaintext = Array.from({ length: len }, (_, i) => (i * 3 + 1) % 22);
        const ciphertext = cipher.encrypt(plaintext);
        expect(ciphertext.length).toBe(len);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip identity with padNulls: true when length is a multiple of width", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [2, 0, 1],
        padNulls: true,
      });
      const plaintext = [5, 12, 18, 2, 9, 15]; // length 6, multiple of 3

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(6);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should pad with nullValue and recover padded plaintext with padNulls: true when length is not multiple of width", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [2, 0, 1],
        padNulls: true,
        nullValue: 0,
      });
      const plaintext = [5, 12, 18, 2]; // length 4, not multiple of 3 -> padded to 6

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(6);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5, 12, 18, 2, 0, 0]);
    });

    it("should satisfy roundtrip identity via encryptDetailed and decryptDetailed", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [1, 3, 0, 2] });
      const plaintext = [4, 8, 12, 16, 20, 1, 5, 9];

      const { ciphertext } = cipher.encryptDetailed(plaintext);
      const { plaintext: recovered } = cipher.decryptDetailed(ciphertext);

      expect(recovered).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should normalize all ciphertext elements to residue range [0..21]", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [1, 0] });
      const input = [-1, -22, 22, 23, 44, 45, -45];

      const ciphertext = cipher.encrypt(input);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should compute safe modulo arithmetic correctly via static safeMod()", () => {
      expect(ColumnarMatrixPermutation.safeMod(0, 22)).toBe(0);
      expect(ColumnarMatrixPermutation.safeMod(21, 22)).toBe(21);
      expect(ColumnarMatrixPermutation.safeMod(22, 22)).toBe(0);
      expect(ColumnarMatrixPermutation.safeMod(-1, 22)).toBe(21);
      expect(ColumnarMatrixPermutation.safeMod(-22, 22)).toBe(0);
      expect(ColumnarMatrixPermutation.safeMod(-23, 22)).toBe(21);
    });

    it("should compute safe modulo arithmetic correctly via instance safeMod()", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [1, 0], modulus: 22 });

      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(23)).toBe(1);
    });

    it("should normalize custom nullValue into modulo ring residue", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [1, 0],
        padNulls: true,
        nullValue: -1, // in Z/22Z should be 21
      });
      expect(cipher.nullValue).toBe(21);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone and freeze key array passed to constructor", () => {
      const mutableKey = [3, 1, 2];
      const cipher = new ColumnarMatrixPermutation({ key: mutableKey });

      mutableKey[0] = 999;
      expect(cipher.key[0]).toBe(3);
      expect(Object.isFrozen(cipher.key)).toBe(true);
      expect(Object.isFrozen(cipher.columnOrder)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should never mutate the input plaintext array and return frozen ciphertext", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [2, 0, 1] });
      const plaintext = [1, 2, 3, 4, 5, 6];
      const copy = [...plaintext];

      const ciphertext = cipher.encrypt(plaintext);

      expect(plaintext).toEqual(copy);
      expect(Object.isFrozen(ciphertext)).toBe(true);
    });

    it("should never mutate the input ciphertext array and return frozen plaintext", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [2, 0, 1] });
      const ciphertext = [3, 1, 2, 6, 4, 5];
      const copy = [...ciphertext];

      const plaintext = cipher.decrypt(ciphertext);

      expect(ciphertext).toEqual(copy);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty vector [] returning frozen empty array []", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [2, 0, 1] });

      const enc = cipher.encrypt([]);
      const dec = cipher.decrypt([]);

      expect(enc).toEqual([]);
      expect(dec).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
    });

    it("should handle single-character vector [5]", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [2, 0, 1] });

      const enc = cipher.encrypt([5]);
      const dec = cipher.decrypt(enc);

      expect(enc).toEqual([5]);
      expect(dec).toEqual([5]);
    });

    it("should act as identity when key width is 1", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [0] });
      const plaintext = [3, 7, 14, 19, 2];

      const enc = cipher.encrypt(plaintext);
      expect(enc).toEqual(plaintext);
      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(plaintext);
    });

    it("should stably break ties when key contains duplicate values", () => {
      // Key with duplicates: 2 appears at index 0 and index 2
      const cipher = new ColumnarMatrixPermutation({ key: [2, 1, 2] });

      // Index 1 (val 1), Index 0 (val 2), Index 2 (val 2) -> columnOrder [1, 0, 2]
      expect(cipher.columnOrder).toEqual([1, 0, 2]);

      const plaintext = [10, 20, 15];
      // Row 0: 10, 20, 15
      // Col 1 is 20, Col 0 is 10, Col 2 is 15
      expect(cipher.encrypt(plaintext)).toEqual([20, 10, 15]);
      expect(cipher.decrypt([20, 10, 15])).toEqual(plaintext);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match exact hand-computed irregular single columnar formula C = Concat(Matrix[:, k])", () => {
      // Key: [3, 1, 4, 2] -> rank sort columnOrder: [1, 3, 0, 2]
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2] });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

      // Grid layout:
      // Row 0: 0, 1, 2, 3
      // Row 1: 4, 5, 6, 7
      // Row 2: 8, 9
      // Col 0: [0, 4, 8]
      // Col 1: [1, 5, 9]
      // Col 2: [2, 6]
      // Col 3: [3, 7]
      // Readout in columnOrder [1, 3, 0, 2]:
      // Col 1: 1, 5, 9
      // Col 3: 3, 7
      // Col 0: 0, 4, 8
      // Col 2: 2, 6
      const expectedCiphertext = [1, 5, 9, 3, 7, 0, 4, 8, 2, 6];

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual(expectedCiphertext);

      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should match exact hand-computed regular padded columnar permutation", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [2, 0, 1],
        padNulls: true,
        nullValue: 0,
      });
      const plaintext = [10, 11, 12, 13];

      // Grid with padding:
      // Row 0: 10, 11, 12
      // Row 1: 13,  0,  0
      // Col 0: [10, 13]
      // Col 1: [11, 0]
      // Col 2: [12, 0]
      // RankSort([2, 0, 1]):
      // Index 1 (0), Index 2 (1), Index 0 (2) -> [1, 2, 0]
      // Readout:
      // Col 1: 11, 0
      // Col 2: 12, 0
      // Col 0: 10, 13
      const expected = [11, 0, 12, 0, 10, 13];

      expect(cipher.encrypt(plaintext)).toEqual(expected);
      expect(cipher.decrypt(expected)).toEqual([10, 11, 12, 13, 0, 0]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of loops and spread syntax", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 2] });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([...ciphertext]);
    });

    it("should support at(index) lookups on ciphertext with positive and negative indices", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 2] });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(999)).toBeUndefined();
    });

    it("should allow cipher instance itself to be iterated yielding column permutation order", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2] });
      const columns = [...cipher];

      expect(columns).toEqual([1, 3, 0, 2]);
    });

    it("should support cipher.at() with positive and negative column rank indices", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2] });

      expect(cipher.at(0)).toBe(1);
      expect(cipher.at(1)).toBe(3);
      expect(cipher.at(2)).toBe(0);
      expect(cipher.at(3)).toBe(2);
      expect(cipher.at(-1)).toBe(2);
      expect(cipher.at(-2)).toBe(0);
      expect(cipher.at(10)).toBeUndefined();
    });

    it("should support fluent chaining via transform()", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 2] });
      const plaintext = [1, 13, 20, 12, 11, 4];

      const transformed: readonly number[] = cipher
        .transform(plaintext)
        .map(v => ((v % 22) + 22) % 22);

      expect(transformed).toEqual(cipher.encrypt(plaintext));
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary with toString()", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [3, 1, 4, 2],
        modulus: 22,
        padNulls: false,
      });

      const str = cipher.toString();
      expect(str).toContain("ColumnarMatrixPermutation");
      expect(str).toContain("width=4");
      expect(str).toContain("modulus=22");
      expect(str).toContain("padNulls=false");
    });

    it("should serialize cipher configuration state into a JSON-compatible record", () => {
      const cipher = new ColumnarMatrixPermutation({
        key: [3, 1, 4, 2],
        modulus: 22,
        padNulls: true,
        nullValue: 5,
      });

      const json = cipher.toJSON();
      expect(json.width).toBe(4);
      expect(json.modulus).toBe(22);
      expect(json.padNulls).toBe(true);
      expect(json.nullValue).toBe(5);
      expect(json.key).toEqual([3, 1, 4, 2]);
      expect(json.columnOrder).toEqual([1, 3, 0, 2]);
    });

    it("should generate diagnostic ASCII matrix representation with toDebugTable()", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2] });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

      const table = cipher.toDebugTable(plaintext);
      expect(table).toContain("ColumnarMatrixPermutation");
      expect(table).toContain("width=4");
      expect(table).toContain("Row");
      expect(table).toContain("Col");
    });

    it("should generate default toDebugTable() when vector is not provided", () => {
      const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2] });

      const table = cipher.toDebugTable();
      expect(table).toContain("ColumnarMatrixPermutation");
      expect(table).toContain("width=4");
      expect(table).toContain("No vector provided");
    });
  });
});
