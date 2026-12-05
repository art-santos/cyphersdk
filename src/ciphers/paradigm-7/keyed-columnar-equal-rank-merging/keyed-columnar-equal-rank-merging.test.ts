/**
 * @file keyed-columnar-equal-rank-merging.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/keyed-columnar-equal-rank-merging
 * @description
 * Exhaustive outside-in BDD test suite verifying the Keyed Columnar Equal Rank Merging Quad
 * (Myszkowski Transposition) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { KeyedColumnarEqualRankMerging } from "./keyed-columnar-equal-rank-merging.ts";
import type { KeyedColumnarMergingConfig } from "./keyed-columnar-equal-rank-merging.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("KeyedColumnarEqualRankMerging (Myszkowski Transposition Quad)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
        padNulls: false,
        nullValue: 0,
        modulus: 22,
      });

      expect(cipher.key).toEqual([2, 1, 2]);
      expect(cipher.width).toBe(3);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.ranks).toEqual([1, 0, 1]);
      expect(cipher.uniqueRanks).toEqual([0, 1]);
      expect(cipher.columnOrder).toEqual([1, 0, 2]);
      expect(cipher.config.key).toEqual([2, 1, 2]);
    });

    it("should default padNulls to false, nullValue to 0, and modulus to 22 when omitted", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [3, 1, 3, 2],
      });

      expect(cipher.width).toBe(4);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.ranks).toEqual([2, 0, 2, 1]);
      expect(cipher.uniqueRanks).toEqual([0, 1, 2]);
      expect(cipher.columnOrder).toEqual([1, 3, 0, 2]);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = KeyedColumnarEqualRankMerging.create({
        key: [1, 0, 1],
        padNulls: true,
        nullValue: 21,
      });

      expect(cipher.width).toBe(3);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(21);
      expect(cipher.ranks).toEqual([1, 0, 1]);
      expect(cipher.columnOrder).toEqual([1, 0, 2]);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new KeyedColumnarEqualRankMerging(
        [2, 0, 1, 0],
        true,
        5,
        22
      );

      expect(cipher.key).toEqual([2, 0, 1, 0]);
      expect(cipher.width).toBe(4);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(5);
      expect(cipher.modulus).toBe(22);
      expect(cipher.ranks).toEqual([2, 0, 1, 0]);
      expect(cipher.columnOrder).toEqual([1, 3, 2, 0]);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = KeyedColumnarEqualRankMerging.create([0, 2, 1, 2]);

      expect(cipher.width).toBe(4);
      expect(cipher.ranks).toEqual([0, 2, 1, 2]);
      expect(cipher.columnOrder).toEqual([0, 2, 1, 3]);
    });

    it("should throw MatrixDimensionError when key is empty array or missing", () => {
      expect(
        () => new KeyedColumnarEqualRankMerging({ key: [] })
      ).toThrow(MatrixDimensionError);
      expect(
        () => new KeyedColumnarEqualRankMerging([] as readonly number[])
      ).toThrow(MatrixDimensionError);
      expect(
        () => KeyedColumnarEqualRankMerging.create([])
      ).toThrow(MatrixDimensionError);
      const emptyConfig = {} as unknown as KeyedColumnarMergingConfig;
      expect(() => new KeyedColumnarEqualRankMerging(emptyConfig)).toThrow(
        MatrixDimensionError
      );
      const invalid = "invalid" as unknown as KeyedColumnarMergingConfig;
      expect(() => new KeyedColumnarEqualRankMerging(invalid)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw UnmappedNumberError when key contains NaN or non-integers", () => {
      expect(
        () => new KeyedColumnarEqualRankMerging({ key: [1, NaN, 2] })
      ).toThrow(UnmappedNumberError);
      expect(
        () => new KeyedColumnarEqualRankMerging({ key: [1, 2.5] })
      ).toThrow(UnmappedNumberError);
      expect(
        () => new KeyedColumnarEqualRankMerging({ key: [1, Infinity, 3] })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () =>
          new KeyedColumnarEqualRankMerging({
            key: [1, 2],
            modulus: 1,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new KeyedColumnarEqualRankMerging({
            key: [1, 2],
            modulus: -5,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new KeyedColumnarEqualRankMerging({
            key: [1, 2],
            modulus: 22.5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw MatrixDimensionError when non-array is passed to encrypt or decrypt", () => {
      const cipher = new KeyedColumnarEqualRankMerging({ key: [1, 0, 1] });
      const invalid = null as unknown as readonly number[];
      expect(() => cipher.encrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.decrypt(invalid)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when input vector contains NaN or non-integer", () => {
      const cipher = new KeyedColumnarEqualRankMerging({ key: [1, 0, 1] });
      expect(() => cipher.encrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 3.14, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, Infinity, 3])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw MatrixDimensionError when decrypting ciphertext with invalid length under padNulls: true", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2], // width 3
        padNulls: true,
      });
      // Length 5 is not divisible by width 3
      expect(() => cipher.decrypt([1, 2, 3, 4, 5])).toThrow(
        MatrixDimensionError
      );
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P on regular grid (N multiple of width)", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2], // width 3
      });
      const plaintext = [1, 13, 20, 12, 11, 4]; // Length 6, divisible by 3

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across various keys with unique and tied ranks", () => {
      const plaintext = [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
        21,
      ];

      const testKeys: ReadonlyArray<readonly number[]> = [
        [0],
        [1, 1],
        [1, 0],
        [2, 1, 2],
        [3, 1, 4, 2],
        [1, 0, 1, 2, 1],
        [2, 2, 2, 2],
        [5, 3, 1, 6, 2, 4, 0],
        [4, 2, 0, 3, 1, 2, 4],
      ];

      for (const key of testKeys) {
        const cipher = new KeyedColumnarEqualRankMerging({ key });
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip identity on irregular grids (arbitrary lengths)", () => {
      const testLengths = [5, 7, 11, 13, 17, 19, 23, 31, 37];
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 0, 2, 1], // width 5, tied ranks
      });

      for (const len of testLengths) {
        const plaintext = Array.from({ length: len }, (_, i) => (i * 3 + 1) % 22);
        const ciphertext = cipher.encrypt(plaintext);
        expect(ciphertext.length).toBe(len);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip identity with padNulls: true when length is a multiple of width", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2], // width 3
        padNulls: true,
      });
      const plaintext = [5, 12, 18, 2, 9, 15]; // length 6, multiple of 3

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(6);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should pad with nullValue and recover padded plaintext with padNulls: true when length is not multiple of width", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2], // width 3
        padNulls: true,
        nullValue: 0,
      });
      const plaintext = [5, 12, 18, 2]; // length 4, padded to 6

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(6);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5, 12, 18, 2, 0, 0]);
    });

    it("should satisfy roundtrip identity via encryptDetailed and decryptDetailed", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [1, 0, 1, 2, 1],
      });
      const plaintext = [4, 8, 12, 16, 20, 1, 5, 9, 13, 17];

      const { ciphertext } = cipher.encryptDetailed(plaintext);
      const { plaintext: recovered } = cipher.decryptDetailed(ciphertext);

      expect(recovered).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should normalize all ciphertext elements to residue range [0..21]", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });
      const input = [-1, -22, 22, 23, 44, 45, -45];

      const ciphertext = cipher.encrypt(input);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should compute safe modulo arithmetic correctly via static safeMod()", () => {
      expect(KeyedColumnarEqualRankMerging.safeMod(0, 22)).toBe(0);
      expect(KeyedColumnarEqualRankMerging.safeMod(21, 22)).toBe(21);
      expect(KeyedColumnarEqualRankMerging.safeMod(22, 22)).toBe(0);
      expect(KeyedColumnarEqualRankMerging.safeMod(-1, 22)).toBe(21);
      expect(KeyedColumnarEqualRankMerging.safeMod(-22, 22)).toBe(0);
      expect(KeyedColumnarEqualRankMerging.safeMod(-23, 22)).toBe(21);
    });

    it("should compute safe modulo arithmetic correctly via instance safeMod()", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
        modulus: 22,
      });

      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(23)).toBe(1);
    });

    it("should normalize custom nullValue into modulo ring residue", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [1, 0, 1],
        padNulls: true,
        nullValue: -1, // in Z/22Z should be 21
      });
      expect(cipher.nullValue).toBe(21);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone and freeze key arrays passed to constructor", () => {
      const mutableKey = [2, 1, 2];
      const cipher = new KeyedColumnarEqualRankMerging({
        key: mutableKey,
      });

      mutableKey[0] = 999;
      expect(cipher.key[0]).toBe(2);
      expect(Object.isFrozen(cipher.key)).toBe(true);
      expect(Object.isFrozen(cipher.ranks)).toBe(true);
      expect(Object.isFrozen(cipher.uniqueRanks)).toBe(true);
      expect(Object.isFrozen(cipher.columnOrder)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should never mutate the input plaintext array and return frozen ciphertext", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });
      const plaintext = [1, 2, 3, 4, 5, 6];
      const copy = [...plaintext];

      const ciphertext = cipher.encrypt(plaintext);

      expect(plaintext).toEqual(copy);
      expect(Object.isFrozen(ciphertext)).toBe(true);
    });

    it("should never mutate the input ciphertext array and return frozen plaintext", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });
      const ciphertext = [1, 4, 2, 5, 3, 6];
      const copy = [...ciphertext];

      const plaintext = cipher.decrypt(ciphertext);

      expect(ciphertext).toEqual(copy);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty vector [] returning frozen empty array []", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });

      const enc = cipher.encrypt([]);
      const dec = cipher.decrypt([]);

      expect(enc).toEqual([]);
      expect(dec).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
    });

    it("should handle single-character vector [5]", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });

      const enc = cipher.encrypt([5]);
      const dec = cipher.decrypt(enc);

      expect(enc).toEqual([5]);
      expect(dec).toEqual([5]);
    });

    it("should act as identity when key width is 1", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [0],
      });
      const plaintext = [3, 7, 14, 19, 2];

      const enc = cipher.encrypt(plaintext);
      expect(enc).toEqual(plaintext);
      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(plaintext);
    });

    it("should preserve reading order when all key values are identical", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [3, 3, 3],
      });

      expect(cipher.uniqueRanks).toEqual([0]);
      expect(cipher.ranks).toEqual([0, 0, 0]);
      expect(cipher.columnOrder).toEqual([0, 1, 2]);

      const plaintext = [10, 20, 15, 7, 8, 9];
      const enc = cipher.encrypt(plaintext);
      expect(enc).toEqual(plaintext);
      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(plaintext);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match exact hand-computed Myszkowski transposition with tied and unique ranks", () => {
      // Key: [2, 1, 2] -> width 3.
      // Unique values: [1, 2].
      // Rank 0: col 1 (unique)
      // Rank 1: cols 0, 2 (tied)
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7];

      // Hand computation:
      // Plaintext (length 8, width 3, 3 rows):
      // Row 0: 0, 1, 2
      // Row 1: 3, 4, 5
      // Row 2: 6, 7 (col 2 is empty)
      //
      // Rank 0 (col 1, unique): read vertically -> 1, 4, 7
      // Rank 1 (cols 0, 2, tied): read horizontally row-by-row across tied columns:
      // Row 0: 0, 2
      // Row 1: 3, 5
      // Row 2: 6 (col 2 empty)
      // Concat: [1, 4, 7, 0, 2, 3, 5, 6]
      const expected = [1, 4, 7, 0, 2, 3, 5, 6];

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual(expected);

      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should match exact hand-computed Myszkowski transposition with multiple tied columns", () => {
      // Key: [1, 0, 1, 2, 1] -> width 5.
      // Unique values: [0, 1, 2].
      // Rank 0: col 1 (unique)
      // Rank 1: cols 0, 2, 4 (tied: 3 columns)
      // Rank 2: col 3 (unique)
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [1, 0, 1, 2, 1],
      });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; // Length 13

      // Hand computation:
      // Row 0: 0, 1, 2, 3, 4
      // Row 1: 5, 6, 7, 8, 9
      // Row 2: 10, 11, 12 (col 3, 4 empty)
      //
      // Rank 0 (col 1, unique): 1, 6, 11
      // Rank 1 (cols 0, 2, 4, tied):
      // Row 0: 0, 2, 4
      // Row 1: 5, 7, 9
      // Row 2: 10, 12 (col 4 empty)
      // Rank 2 (col 3, unique): 3, 8 (row 2 col 3 empty)
      // Concat: [1, 6, 11, 0, 2, 4, 5, 7, 9, 10, 12, 3, 8]
      const expected = [1, 6, 11, 0, 2, 4, 5, 7, 9, 10, 12, 3, 8];

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual(expected);

      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should match exact hand-computed padded Myszkowski transposition", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2], // width 3
        padNulls: true,
        nullValue: 0,
      });
      const plaintext = [10, 20, 8, 18];

      // Hand computation:
      // Padded to multiple of 3 -> length 6: [10, 20, 8, 18, 0, 0]
      // Row 0: 10, 20, 8
      // Row 1: 18,  0, 0
      // Rank 0 (col 1): 20, 0
      // Rank 1 (cols 0, 2):
      // Row 0: 10, 8
      // Row 1: 18, 0
      // Concat: [20, 0, 10, 8, 18, 0]
      const expected = [20, 0, 10, 8, 18, 0];

      expect(cipher.encrypt(plaintext)).toEqual(expected);
      expect(cipher.decrypt(expected)).toEqual([10, 20, 8, 18, 0, 0]);
    });

    it("should behave identically to standard columnar transposition when all key elements are unique", () => {
      const key = [3, 1, 4, 2];
      const cipher = new KeyedColumnarEqualRankMerging({ key });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

      // With unique keys, each column has unique rank:
      // Rank 0: col 1 (1, 5, 9)
      // Rank 1: col 3 (3, 7)
      // Rank 2: col 0 (0, 4, 8)
      // Rank 3: col 2 (2, 6)
      // Concat: [1, 5, 9, 3, 7, 0, 4, 8, 2, 6]
      const expected = [1, 5, 9, 3, 7, 0, 4, 8, 2, 6];

      expect(cipher.encrypt(plaintext)).toEqual(expected);
      expect(cipher.decrypt(expected)).toEqual(plaintext);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of loops and spread syntax", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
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
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(999)).toBeUndefined();
    });

    it("should allow cipher instance itself to be iterated yielding column permutation order", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [1, 0, 1, 2, 1], // ranks: col 0: 1, col 1: 0, col 2: 1, col 3: 2, col 4: 1
      });
      // Rank 0: [1]
      // Rank 1: [0, 2, 4]
      // Rank 2: [3]
      const columns = [...cipher];

      expect(columns).toEqual([1, 0, 2, 4, 3]);
    });

    it("should support cipher.at() with positive and negative column rank indices", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [1, 0, 1, 2, 1],
      });

      // Column order: [1, 0, 2, 4, 3]
      expect(cipher.at(0)).toBe(1);
      expect(cipher.at(1)).toBe(0);
      expect(cipher.at(2)).toBe(2);
      expect(cipher.at(3)).toBe(4);
      expect(cipher.at(4)).toBe(3);
      expect(cipher.at(-1)).toBe(3);
      expect(cipher.at(-2)).toBe(4);
      expect(cipher.at(10)).toBeUndefined();
    });

    it("should support fluent chaining via transform()", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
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
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
        modulus: 22,
        padNulls: false,
      });

      const str = cipher.toString();
      expect(str).toContain("KeyedColumnarEqualRankMerging");
      expect(str).toContain("width=3");
      expect(str).toContain("modulus=22");
      expect(str).toContain("padNulls=false");
    });

    it("should serialize cipher configuration state into a JSON-compatible record", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
        modulus: 22,
        padNulls: true,
        nullValue: 5,
      });

      const json = cipher.toJSON();
      expect(json.width).toBe(3);
      expect(json.modulus).toBe(22);
      expect(json.padNulls).toBe(true);
      expect(json.nullValue).toBe(5);
      expect(json.key).toEqual([2, 1, 2]);
      expect(json.ranks).toEqual([1, 0, 1]);
      expect(json.uniqueRanks).toEqual([0, 1]);
      expect(json.columnOrder).toEqual([1, 0, 2]);
    });

    it("should generate diagnostic ASCII matrix representation with toDebugTable()", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7];

      const table = cipher.toDebugTable(plaintext);
      expect(table).toContain("KeyedColumnarEqualRankMerging");
      expect(table).toContain("width=3");
      expect(table).toContain("Ranks:");
      expect(table).toContain("Col 0");
    });

    it("should generate default toDebugTable() when vector is not provided", () => {
      const cipher = new KeyedColumnarEqualRankMerging({
        key: [2, 1, 2],
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("KeyedColumnarEqualRankMerging");
      expect(table).toContain("No vector provided");
    });
  });
});
