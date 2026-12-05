/**
 * @file disrupted-matrix-transposition.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/disrupted-matrix-transposition
 * @description
 * Exhaustive outside-in BDD test suite verifying the Disrupted Matrix Transposition Quad
 * (Übchi / Rasterschlüssel 44) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { DisruptedMatrixTransposition } from "./disrupted-matrix-transposition.ts";
import type { DisruptedMatrixConfig } from "./disrupted-matrix-transposition.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("DisruptedMatrixTransposition (Übchi / Rasterschlüssel 44 Quad)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const config: DisruptedMatrixConfig = {
        key: [3, 1, 4, 2],
        forbiddenCells: [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
        rows: 3,
        cols: 4,
        padNulls: false,
        nullValue: 0,
        modulus: 22,
      };
      const cipher = new DisruptedMatrixTransposition(config);

      expect(cipher.key).toEqual([3, 1, 4, 2]);
      expect(cipher.rows).toBe(3);
      expect(cipher.cols).toBe(4);
      expect(cipher.width).toBe(4);
      expect(cipher.height).toBe(3);
      expect(cipher.activeCellCount).toBe(9); // 3 * 4 - 3 = 9
      expect(cipher.forbiddenCells).toEqual([
        [0, 1],
        [1, 2],
        [2, 0],
      ]);
      expect(cipher.columnOrder).toEqual([1, 3, 0, 2]); // sorted indices of [3, 1, 4, 2]
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.key).toEqual([3, 1, 4, 2]);
    });

    it("should default padNulls to false, nullValue to 0, and modulus to 22 when omitted", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 0, 1],
        forbiddenCells: [[0, 0]],
        rows: 2,
        cols: 3,
      });

      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.activeCellCount).toBe(5); // 2 * 3 - 1 = 5
      expect(cipher.columnOrder).toEqual([1, 2, 0]);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = DisruptedMatrixTransposition.create({
        key: [1, 0],
        forbiddenCells: [[1, 1]],
        rows: 2,
        cols: 2,
        padNulls: true,
        nullValue: 21,
      });

      expect(cipher.width).toBe(2);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(21);
      expect(cipher.columnOrder).toEqual([1, 0]);
      expect(cipher.activeCellCount).toBe(3);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new DisruptedMatrixTransposition(
        [3, 1, 2],
        [[0, 0]],
        2,
        3,
        true,
        7,
        22
      );

      expect(cipher.key).toEqual([3, 1, 2]);
      expect(cipher.rows).toBe(2);
      expect(cipher.cols).toBe(3);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(7);
      expect(cipher.modulus).toBe(22);
      expect(cipher.columnOrder).toEqual([1, 2, 0]);
      expect(cipher.activeCellCount).toBe(5);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = DisruptedMatrixTransposition.create(
        [0, 2, 1],
        [[1, 0]],
        2,
        3
      );

      expect(cipher.cols).toBe(3);
      expect(cipher.columnOrder).toEqual([0, 2, 1]);
      expect(cipher.activeCellCount).toBe(5);
    });

    it("should automatically infer cols from key.length if cols omitted in positional constructor", () => {
      const cipher = new DisruptedMatrixTransposition([1, 0, 2], [[0, 1]], 2);

      expect(cipher.cols).toBe(3);
      expect(cipher.width).toBe(3);
    });

    it("should throw MatrixDimensionError when key is empty array", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [],
            forbiddenCells: [],
            rows: 2,
            cols: 0,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () => new DisruptedMatrixTransposition([], [], 2, 0)
      ).toThrow(MatrixDimensionError);

      expect(
        () => DisruptedMatrixTransposition.create([], [], 2, 0)
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when key length does not match cols", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2, 3],
            forbiddenCells: [],
            rows: 2,
            cols: 4,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when rows or cols are non-positive or non-integer", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [],
            rows: 0,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [],
            rows: -3,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [],
            rows: 2.5,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when config is missing or invalid object", () => {
      const emptyConfig = {} as unknown as DisruptedMatrixConfig;
      expect(() => new DisruptedMatrixTransposition(emptyConfig)).toThrow(
        MatrixDimensionError
      );
      const invalid = "invalid" as unknown as DisruptedMatrixConfig;
      expect(() => new DisruptedMatrixTransposition(invalid)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw UnmappedNumberError when key contains NaN or non-integers", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, NaN, 2],
            forbiddenCells: [],
            rows: 2,
            cols: 3,
          })
      ).toThrow();

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2.5, 3],
            forbiddenCells: [],
            rows: 2,
            cols: 3,
          })
      ).toThrow();

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, Infinity, 3],
            forbiddenCells: [],
            rows: 2,
            cols: 3,
          })
      ).toThrow();
    });

    it("should throw MatrixDimensionError when forbiddenCells coordinates are out of bounds", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [[2, 0]], // rows = 2, valid rows are 0, 1
            rows: 2,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [[0, 2]], // cols = 2, valid cols are 0, 1
            rows: 2,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [[-1, 0]],
            rows: 2,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when forbiddenCells contains invalid coordinates", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [[0, NaN]] as unknown as readonly [number, number][],
            rows: 2,
            cols: 2,
          })
      ).toThrow();

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [0 as unknown as [number, number]],
            rows: 2,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when all cells are forbidden (activeCellCount = 0)", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [0, 1],
            forbiddenCells: [
              [0, 0],
              [0, 1],
              [1, 0],
              [1, 1],
            ],
            rows: 2,
            cols: 2,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should deduplicate duplicate forbidden cell coordinates", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [
          [0, 0],
          [0, 0],
          [0, 1],
        ],
        rows: 2,
        cols: 2,
      });

      expect(cipher.activeCellCount).toBe(2); // 4 - 2 unique forbidden = 2
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [],
            rows: 2,
            cols: 2,
            modulus: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [],
            rows: 2,
            cols: 2,
            modulus: -4,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new DisruptedMatrixTransposition({
            key: [1, 2],
            forbiddenCells: [],
            rows: 2,
            cols: 2,
            modulus: 2.7,
          })
      ).toThrow(InvalidModulusError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for full-capacity plaintext vectors", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [3, 1, 4, 2],
        forbiddenCells: [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
        rows: 3,
        cols: 4,
      });

      // Capacity = 3 * 4 - 3 = 9
      const plaintext = [1, 13, 20, 12, 11, 4, 0, 7, 19];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
      expect(ciphertext).toHaveLength(plaintext.length);
      expect(ciphertext).not.toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for partial-capacity plaintext vectors", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [3, 1, 4, 2],
        forbiddenCells: [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
        rows: 3,
        cols: 4,
      });

      // Partial lengths
      for (const len of [2, 3, 4, 5, 6, 7, 8]) {
        const plaintext = Array.from({ length: len }, (_, i) => (i * 3 + 1) % 22);
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);

        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should preserve identity with duplicate key elements (stable ranking order)", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 1, 2, 1],
        forbiddenCells: [[0, 0], [1, 3]],
        rows: 2,
        cols: 4,
      });

      const plaintext = [3, 7, 11, 15, 19, 21];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should support detailed encryptDetailed and decryptDetailed result contracts", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 0, 1],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 3,
      });

      const plaintext = [4, 8, 12, 16, 20];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult).toHaveProperty("ciphertext");
      expect(encResult.ciphertext).toEqual(cipher.encrypt(plaintext));

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult).toHaveProperty("plaintext");
      expect(decResult.plaintext).toEqual(plaintext);
    });

    it("should support padNulls=true roundtrip reversibility", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [1, 0, 2],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 3,
        padNulls: true,
        nullValue: 0,
      });

      // Capacity = 6 - 1 = 5
      const plaintext = [7, 14, 21]; // length 3, padded to 5 with 0s
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toHaveLength(5);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([7, 14, 21, 0, 0]);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should strictly map all output elements c_i into [0..21]", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [1, 0],
        forbiddenCells: [],
        rows: 2,
        cols: 2,
      });

      const inputs = [0, 1, 21, 22, 23, 44];
      const ciphertext = cipher.encrypt(inputs.slice(0, 4));

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative input values via safe modulo ((n % 22) + 22) % 22", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [],
        rows: 2,
        cols: 2,
      });

      // Grid:
      // Row 0: [-1, -22]
      // Row 1: [-23, -45]
      // Column order [0, 1]:
      // Col 0: row 0 (-1 mod 22 = 21), row 1 (-23 mod 22 = 21)
      // Col 1: row 0 (-22 mod 22 = 0), row 1 (-45 mod 22 = 21)
      const negativeInputs = [-1, -22, -23, -45];
      const ciphertext = cipher.encrypt(negativeInputs);

      expect(ciphertext[0]).toBe(21); // Col 0, Row 0: -1 mod 22 = 21
      expect(ciphertext[1]).toBe(21); // Col 0, Row 1: -23 mod 22 = 21
      expect(ciphertext[2]).toBe(0);  // Col 1, Row 0: -22 mod 22 = 0
      expect(ciphertext[3]).toBe(21); // Col 1, Row 1: -45 mod 22 = 21

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should support custom ring modulus (e.g. m = 26 or m = 37)", () => {
      const cipher26 = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [],
        rows: 1,
        cols: 2,
        modulus: 26,
      });

      expect(cipher26.safeMod(-1)).toBe(25);
      expect(cipher26.encrypt([-1, 26])).toEqual([25, 0]);

      const cipher37 = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [],
        rows: 1,
        cols: 2,
        modulus: 37,
      });

      expect(cipher37.safeMod(-1)).toBe(36);
      expect(cipher37.encrypt([-1, 37])).toEqual([36, 0]);
    });

    it("should provide static safeMod method", () => {
      expect(DisruptedMatrixTransposition.safeMod(-1, 22)).toBe(21);
      expect(DisruptedMatrixTransposition.safeMod(-23, 22)).toBe(21);
      expect(DisruptedMatrixTransposition.safeMod(22, 22)).toBe(0);
      expect(DisruptedMatrixTransposition.safeMod(45, 22)).toBe(1);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone the key and forbiddenCells arrays at construction", () => {
      const rawKey = [3, 1, 2];
      const rawForbidden: [number, number][] = [[0, 0]];
      const cipher = new DisruptedMatrixTransposition({
        key: rawKey,
        forbiddenCells: rawForbidden,
        rows: 2,
        cols: 3,
      });

      rawKey[0] = 999;
      rawForbidden[0] = [1, 2];

      expect(cipher.key).toEqual([3, 1, 2]);
      expect(cipher.forbiddenCells).toEqual([[0, 0]]);
    });

    it("should never mutate the input plaintext or ciphertext arrays", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [1, 0],
        forbiddenCells: [],
        rows: 2,
        cols: 2,
      });

      const plaintext = [10, 20];
      const originalPlaintext = [...plaintext];
      const ciphertext = cipher.encrypt(plaintext);

      expect(plaintext).toEqual(originalPlaintext);

      const originalCiphertext = [...ciphertext];
      cipher.decrypt(ciphertext);
      expect(ciphertext).toEqual(originalCiphertext);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [1, 0],
        forbiddenCells: [],
        rows: 2,
        cols: 2,
      });

      const ciphertext = cipher.encrypt([5, 10]);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform([5, 10]);
      expect(Object.isFrozen(transformed)).toBe(true);

      expect(Object.isFrozen(cipher.key)).toBe(true);
      expect(Object.isFrozen(cipher.forbiddenCells)).toBe(true);
      expect(Object.isFrozen(cipher.columnOrder)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array [] when plaintext is empty", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 0, 1],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 3,
      });

      const res = cipher.encrypt([]);
      expect(res).toEqual([]);
      expect(Object.isFrozen(res)).toBe(true);
    });

    it("should return frozen empty array [] when ciphertext is empty", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 0, 1],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 3,
      });

      const res = cipher.decrypt([]);
      expect(res).toEqual([]);
      expect(Object.isFrozen(res)).toBe(true);
    });

    it("should correctly handle single-character vector [5]", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [3, 1, 2],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 3,
      });

      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext).toEqual([5]);
      expect(cipher.decrypt(ciphertext)).toEqual([5]);
    });

    it("should throw MatrixDimensionError when plaintext length exceeds active cell capacity", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [[0, 0]],
        rows: 2,
        cols: 2,
      });
      // capacity is 4 - 1 = 3
      expect(() => cipher.encrypt([1, 2, 3, 4])).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when ciphertext length exceeds active cell capacity", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [[0, 0]],
        rows: 2,
        cols: 2,
      });
      // capacity is 3
      expect(() => cipher.decrypt([1, 2, 3, 4])).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when padNulls is true and ciphertext length !== capacity", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [[0, 0]],
        rows: 2,
        cols: 2,
        padNulls: true,
      });
      // capacity is 3
      expect(() => cipher.decrypt([1, 2])).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when input is not an array", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [],
        rows: 2,
        cols: 2,
      });

      expect(() => cipher.encrypt("hello" as unknown as number[])).toThrow(
        MatrixDimensionError
      );
      expect(() => cipher.decrypt(null as unknown as number[])).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw UnmappedNumberError when input vector contains NaN or non-integers", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [0, 1],
        forbiddenCells: [],
        rows: 2,
        cols: 2,
      });

      expect(() => cipher.encrypt([1, NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2.7])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity, 2])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should strictly match hand-calculated Übchi / Rasterschlüssel matrix transformation", () => {
      // 3 rows x 4 cols, key = [3, 1, 4, 2] -> columnOrder = [1, 3, 0, 2]
      // forbiddenCells: (0, 1), (1, 2), (2, 0)
      // Active cells in row-major order:
      // Row 0: (0, 0), [X], (0, 2), (0, 3)
      // Row 1: (1, 0), (1, 1), [X], (1, 3)
      // Row 2: [X], (2, 1), (2, 2), (2, 3)
      //
      // Plaintext: [10, 11, 12, 13, 14, 15] (length 6)
      // Placed into active cells:
      // (0, 0) -> 10
      // (0, 2) -> 11
      // (0, 3) -> 12
      // (1, 0) -> 13
      // (1, 1) -> 14
      // (1, 3) -> 15
      //
      // Matrix:
      // Col 0  Col 1  Col 2  Col 3
      //   10     X     11     12
      //   13    14      X     15
      //    X     .      .      .
      //
      // Read out column by column in order [1, 3, 0, 2]:
      // Col 1: row 1 (14) -> [14]
      // Col 3: row 0 (12), row 1 (15) -> [12, 15]
      // Col 0: row 0 (10), row 1 (13) -> [10, 13]
      // Col 2: row 0 (11) -> [11]
      // Total ciphertext: [14, 12, 15, 10, 13, 11]

      const cipher = new DisruptedMatrixTransposition({
        key: [3, 1, 4, 2],
        forbiddenCells: [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
        rows: 3,
        cols: 4,
      });

      const plaintext = [10, 11, 12, 13, 14, 15];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext).toEqual([14, 12, 15, 10, 13, 11]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should verify triangular stepped disruption (Übchi pattern)", () => {
      // 4x4 matrix with stepped cutoffs:
      // Row 0: no cutoffs
      // Row 1: cut off col 3
      // Row 2: cut off col 2, 3
      // Row 3: cut off col 1, 2, 3
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 0, 3, 1],
        forbiddenCells: [
          [1, 3],
          [2, 2],
          [2, 3],
          [3, 1],
          [3, 2],
          [3, 3],
        ],
        rows: 4,
        cols: 4,
      });

      expect(cipher.activeCellCount).toBe(10); // 16 - 6 = 10

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support fluent chaining via transform().map()", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 0, 1],
        forbiddenCells: [[0, 0]],
        rows: 2,
        cols: 3,
      });

      const plaintext = [1, 2, 3, 4, 5];
      const result = cipher.transform(plaintext).map((v) => (v * 2) % 22);

      expect(result).toHaveLength(5);
    });

    it("should support native for...of iteration over cipher yielding columnOrder", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [3, 1, 4, 2],
        forbiddenCells: [],
        rows: 2,
        cols: 4,
      });

      const cols: number[] = [];
      for (const col of cipher) {
        cols.push(col);
      }

      expect(cols).toEqual([1, 3, 0, 2]);
      expect([...cipher]).toEqual([1, 3, 0, 2]);
    });

    it("should support at(index) on cipher instance with positive and negative indices", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [3, 1, 4, 2],
        forbiddenCells: [],
        rows: 2,
        cols: 4,
      });

      // columnOrder is [1, 3, 0, 2]
      expect(cipher.at(0)).toBe(1);
      expect(cipher.at(1)).toBe(3);
      expect(cipher.at(2)).toBe(0);
      expect(cipher.at(3)).toBe(2);

      // Negative indices
      expect(cipher.at(-1)).toBe(2);
      expect(cipher.at(-2)).toBe(0);
      expect(cipher.at(-4)).toBe(1);

      // Out of bounds
      expect(cipher.at(4)).toBeUndefined();
      expect(cipher.at(-5)).toBeUndefined();
    });

    it("should support for...of and .at() on returned ciphertext array", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [1, 0],
        forbiddenCells: [],
        rows: 1,
        cols: 2,
      });

      const ciphertext = cipher.encrypt([7, 14]);
      const iterated: number[] = [];
      for (const val of ciphertext) {
        iterated.push(val);
      }

      expect(iterated).toEqual([14, 7]);
      expect(ciphertext.at(0)).toBe(14);
      expect(ciphertext.at(-1)).toBe(7);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format a concise diagnostic string via toString()", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [3, 1, 4, 2],
        forbiddenCells: [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
        rows: 3,
        cols: 4,
      });

      const str = cipher.toString();
      expect(str).toContain("DisruptedMatrixTransposition");
      expect(str).toContain("rows=3");
      expect(str).toContain("cols=4");
      expect(str).toContain("activeCells=9");
    });

    it("should serialize cipher configuration state via toJSON()", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [2, 0, 1],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 3,
        padNulls: false,
        nullValue: 0,
        modulus: 22,
      });

      const json = cipher.toJSON();
      expect(json).toEqual({
        key: [2, 0, 1],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 3,
        columnOrder: [1, 2, 0],
        activeCellCount: 5,
        padNulls: false,
        nullValue: 0,
        modulus: 22,
      });
    });

    it("should render multi-line ASCII representation via toDebugTable()", () => {
      const cipher = new DisruptedMatrixTransposition({
        key: [1, 0],
        forbiddenCells: [[0, 1]],
        rows: 2,
        cols: 2,
      });

      const tableWithoutVector = cipher.toDebugTable();
      expect(tableWithoutVector).toContain("DisruptedMatrixTransposition");
      expect(tableWithoutVector).toContain("Row 0");
      expect(tableWithoutVector).toContain("Row 1");

      const tableWithVector = cipher.toDebugTable([10, 15, 20]);
      expect(tableWithVector).toContain("10");
      expect(tableWithVector).toContain("Row 0");
    });
  });
});
