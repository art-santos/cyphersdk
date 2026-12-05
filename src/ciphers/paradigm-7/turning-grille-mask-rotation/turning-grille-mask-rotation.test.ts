/**
 * @file turning-grille-mask-rotation.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/turning-grille-mask-rotation
 * @description
 * Exhaustive outside-in BDD test suite verifying the Turning Grille Mask Rotation Quad
 * (Cardan Grille / Fleissner Grille) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { TurningGrilleMaskRotation } from "./turning-grille-mask-rotation.ts";
import type { TurningGrilleMaskConfig } from "./turning-grille-mask-rotation.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("TurningGrilleMaskRotation (Cardan Grille Quad)", () => {
  // Canonical valid 4x4 apertures: one cell from each of the 4 orbits:
  // Orbit 1 (outer corners): (0, 0)
  // Orbit 2 (inner 4 cells): (1, 1)
  // Orbit 3 (outer edge pair A): (0, 1)
  // Orbit 4 (outer edge pair B): (0, 2)
  const canonical4x4Apertures: readonly (readonly [number, number])[] = [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 1],
  ];

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
        padNulls: false,
        nullValue: 0,
        modulus: 22,
      });

      expect(cipher.size).toBe(4);
      expect(cipher.apertures).toEqual(canonical4x4Apertures);
      expect(cipher.capacity).toBe(16);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.size).toBe(4);
      expect(cipher.config.apertures).toEqual(canonical4x4Apertures);
    });

    it("should default padNulls to false, nullValue to 0, and modulus to 22 when omitted", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      expect(cipher.size).toBe(4);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = TurningGrilleMaskRotation.create({
        size: 4,
        apertures: canonical4x4Apertures,
        modulus: 22,
      });

      expect(cipher.size).toBe(4);
      expect(cipher.capacity).toBe(16);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new TurningGrilleMaskRotation(
        4,
        canonical4x4Apertures,
        22
      );

      expect(cipher.size).toBe(4);
      expect(cipher.apertures).toEqual(canonical4x4Apertures);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = TurningGrilleMaskRotation.create(
        4,
        canonical4x4Apertures,
        22
      );

      expect(cipher.size).toBe(4);
      expect(cipher.capacity).toBe(16);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate a valid 2x2 grille with 1 aperture", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 2,
        apertures: [[0, 0]],
      });

      expect(cipher.size).toBe(2);
      expect(cipher.capacity).toBe(4);
      expect(cipher.apertures.length).toBe(1);
    });

    it("should throw MatrixDimensionError when size is odd, <= 0, or not an integer", () => {
      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 3,
            apertures: [[0, 0]],
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 0,
            apertures: [],
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: -4,
            apertures: canonical4x4Apertures,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4.5,
            apertures: canonical4x4Apertures,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when aperture count does not equal (size/2)^2", () => {
      // For size 4, N = 2, expected apertures = 4. Passing 3 or 5 must throw.
      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [
              [0, 0],
              [0, 1],
              [0, 2],
            ],
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [
              [0, 0],
              [0, 1],
              [0, 2],
              [1, 1],
              [1, 2],
            ],
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when apertures array is empty", () => {
      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [],
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when configuration is missing or invalid object", () => {
      const emptyConfig = {} as unknown as TurningGrilleMaskConfig;
      expect(() => new TurningGrilleMaskRotation(emptyConfig)).toThrow(
        MatrixDimensionError
      );

      const invalidStr = "invalid" as unknown as TurningGrilleMaskConfig;
      expect(() => new TurningGrilleMaskRotation(invalidStr)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError or UnmappedNumberError when aperture coordinates are out of bounds or non-integers", () => {
      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [
              [0, 0],
              [0, 1],
              [0, 4], // 4 is out of bounds for size 4 (0..3)
              [1, 1],
            ],
          })
      ).toThrow();

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [
              [0, 0],
              [-1, 1], // negative coordinate
              [0, 2],
              [1, 1],
            ],
          })
      ).toThrow();

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [
              [0, 0],
              [0, 1.5], // non-integer
              [0, 2],
              [1, 1],
            ],
          })
      ).toThrow();
    });

    it("should throw MatrixDimensionError when apertures violate mutual disjointness (orbit overlap)", () => {
      // (0, 0) and (0, 3) are in the same 4-orbit (R_90(0, 0) = (0, 3))
      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [
              [0, 0],
              [0, 3], // Collides with rotated [0, 0]!
              [0, 1],
              [1, 1],
            ],
          })
      ).toThrow(MatrixDimensionError);

      // (1, 1) and (1, 2) are in the same orbit
      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: [
              [0, 0],
              [0, 1],
              [1, 1],
              [1, 2], // Collides with rotated [1, 1]!
            ],
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw InvalidModulusError when modulus is < 2 or non-integer", () => {
      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: canonical4x4Apertures,
            modulus: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: canonical4x4Apertures,
            modulus: -5,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new TurningGrilleMaskRotation({
            size: 4,
            apertures: canonical4x4Apertures,
            modulus: 2.5,
          })
      ).toThrow(InvalidModulusError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for full-capacity plaintext vectors (16 elements)", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for partial-capacity plaintext vectors", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const testLengths = [1, 2, 3, 4, 5, 6, 7, 8, 11, 15];
      for (const len of testLengths) {
        const plaintext = Array.from({ length: len }, (_, i) => (i * 3 + 1) % 22);
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);

        expect(ciphertext.length).toBe(len);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy decrypt(encrypt(P)) === P for multi-block plaintext vectors", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      // 35 elements across 3 blocks (16 + 16 + 3)
      const plaintext = Array.from({ length: 35 }, (_, i) => (i * 7 + 2) % 22);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(ciphertext.length).toBe(35);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity on a 2x2 turning grille", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 2,
        apertures: [[0, 0]],
      });

      const plaintext = [5, 10, 15, 20];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should support encryptDetailed() and decryptDetailed() helper methods", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const encResult = cipher.encryptDetailed(plaintext);
      const decResult = cipher.decryptDetailed(encResult.ciphertext);

      expect(encResult.ciphertext).toEqual(cipher.encrypt(plaintext));
      expect(decResult.plaintext).toEqual(plaintext);
    });

    it("should support padNulls: true padding partial blocks to capacity multiples", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
        padNulls: true,
        nullValue: 21,
      });

      const plaintext = [1, 2, 3];
      const ciphertext = cipher.encrypt(plaintext);

      // Must be padded to 16 elements
      expect(ciphertext.length).toBe(16);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted.slice(0, 3)).toEqual([1, 2, 3]);
      expect(decrypted.slice(3)).toEqual(new Array(13).fill(21));
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should normalize all transformed elements into [0..21]", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const inputsWithExceedingValues = [
        22, 23, 44, 45, 100, 220, 221,
      ];
      const ciphertext = cipher.encrypt(inputsWithExceedingValues);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative input values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const negativeInputs = [-1, -22, -23, -44, -45];
      const ciphertext = cipher.encrypt(negativeInputs);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }

      // safeMod(-1) = 21, safeMod(-22) = 0, safeMod(-23) = 21
      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(-23)).toBe(21);
    });

    it("should support custom alphabet modulus via safeMod", () => {
      const cipher26 = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
        modulus: 26,
      });

      expect(cipher26.safeMod(-1)).toBe(25);
      expect(cipher26.safeMod(26)).toBe(0);
      expect(cipher26.safeMod(27)).toBe(1);

      const res = cipher26.encrypt([-1, 26]);
      expect(res).toContain(25);
      expect(res).toContain(0);
    });

    it("should compute static safeMod correctly", () => {
      expect(TurningGrilleMaskRotation.safeMod(-1, 22)).toBe(21);
      expect(TurningGrilleMaskRotation.safeMod(22, 22)).toBe(0);
      expect(TurningGrilleMaskRotation.safeMod(-5, 26)).toBe(21);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not mutate internal state when input apertures array is mutated after instantiation", () => {
      const mutableApertures: [number, number][] = [
        [0, 0],
        [0, 1],
        [0, 2],
        [1, 1],
      ];

      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: mutableApertures,
      });

      // Mutate the original array
      mutableApertures[0] = [3, 3];
      mutableApertures.push([2, 2]);

      expect(cipher.apertures[0]).toEqual([0, 0]);
      expect(cipher.apertures.length).toBe(4);
    });

    it("should not mutate the input plaintext vector during encrypt()", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const plaintext = Object.freeze([1, 13, 20, 12, 11, 4]);
      const copy = [...plaintext];

      cipher.encrypt(plaintext);

      expect(plaintext).toEqual(copy);
    });

    it("should return deeply frozen arrays from encrypt() and decrypt()", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const ciphertext = cipher.encrypt([1, 2, 3]);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const plaintext = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });

    it("should freeze internal config and apertures arrays", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.apertures)).toBe(true);
      expect(Object.isFrozen(cipher.writeOrder)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should gracefully handle empty input array [] without error", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const enc = cipher.encrypt([]);
      expect(enc).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);

      const dec = cipher.decrypt([]);
      expect(dec).toEqual([]);
      expect(Object.isFrozen(dec)).toBe(true);
    });

    it("should encipher single-character vector [5] into single-character vector", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext).toEqual([5]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5]);
    });

    it("should throw MatrixDimensionError when non-array is passed to encrypt or decrypt", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const invalid = "string" as unknown as number[];
      expect(() => cipher.encrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.decrypt(invalid)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when vector contains non-finite or non-integer values", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      expect(() => cipher.encrypt([1, NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2.7])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([1, NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, 3.14])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy union_{k=0}^3 R_{90}^k(Apertures) = complete grid space with mutual disjointness", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      // writeOrder contains all 16 coordinates in sequence
      expect(cipher.writeOrder.length).toBe(16);

      const coordSet = new Set<string>();
      for (const [r, c] of cipher.writeOrder) {
        coordSet.add(`${r},${c}`);
      }

      // Must cover all 16 cells of 4x4
      expect(coordSet.size).toBe(16);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          expect(coordSet.has(`${r},${c}`)).toBe(true);
        }
      }
    });

    it("should match exact hand-calculated 2x2 Cardan turning grille transformation", () => {
      // 2x2 grid, aperture at [0, 0].
      // Rotations:
      // R0: (0, 0)
      // R1: (0, 1)
      // R2: (1, 1)
      // R3: (1, 0)
      // Writing plaintext [10, 11, 12, 13]:
      // (0, 0) <- 10
      // (0, 1) <- 11
      // (1, 1) <- 12
      // (1, 0) <- 13
      // Grid is:
      // [10, 11]
      // [13, 12]
      // Row-by-row readout: [10, 11, 13, 12]
      const cipher = new TurningGrilleMaskRotation({
        size: 2,
        apertures: [[0, 0]],
      });

      const plaintext = [10, 11, 12, 13];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext).toEqual([10, 11, 13, 12]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([10, 11, 12, 13]);
    });

    it("should correctly rotate coordinates via static rotate90() helper", () => {
      // [0, 0] in 4x4 rotated 90 CW -> [0, 3]
      expect(TurningGrilleMaskRotation.rotate90([0, 0], 4)).toEqual([0, 3]);
      // [0, 3] rotated 90 CW -> [3, 3]
      expect(TurningGrilleMaskRotation.rotate90([0, 3], 4)).toEqual([3, 3]);
      // [3, 3] rotated 90 CW -> [3, 0]
      expect(TurningGrilleMaskRotation.rotate90([3, 3], 4)).toEqual([3, 0]);
      // [3, 0] rotated 90 CW -> [0, 0]
      expect(TurningGrilleMaskRotation.rotate90([3, 0], 4)).toEqual([0, 0]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of and spread syntax on ciphertext array", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);

      const values: number[] = [];
      for (const val of ciphertext) {
        values.push(val);
      }
      expect(values).toEqual([...ciphertext]);
    });

    it("should support at(index) on ciphertext array with positive and negative indices", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(999)).toBeUndefined();
    });

    it("should support transform() method as fluent chainable pipeline", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const transformed = cipher
        .transform(plaintext)
        .map(v => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([...cipher.encrypt(plaintext)]);
    });

    it("should iterate aperture coordinates on cipher instance via for...of", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const iterated: (readonly [number, number])[] = [];
      for (const ap of cipher) {
        iterated.push(ap);
      }

      expect(iterated).toEqual([...canonical4x4Apertures]);
    });

    it("should support cipher.at() with positive and negative aperture indices", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      expect(cipher.at(0)).toEqual([0, 0]);
      expect(cipher.at(1)).toEqual([0, 1]);
      expect(cipher.at(-1)).toEqual([1, 1]);
      expect(cipher.at(-2)).toEqual([0, 2]);
      expect(cipher.at(10)).toBeUndefined();
      expect(cipher.at(-10)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should output clean diagnostic summary from toString()", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
        modulus: 22,
      });

      expect(cipher.toString()).toBe(
        "TurningGrilleMaskRotation(size=4, apertures=4, modulus=22)"
      );
    });

    it("should output valid JSON serialized state record from toJSON()", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
        modulus: 22,
        padNulls: false,
        nullValue: 0,
      });

      const json = cipher.toJSON();
      expect(json).toEqual({
        size: 4,
        apertures: [
          [0, 0],
          [0, 1],
          [0, 2],
          [1, 1],
        ],
        modulus: 22,
        padNulls: false,
        nullValue: 0,
      });
    });

    it("should generate diagnostic ASCII debug table via toDebugTable()", () => {
      const cipher = new TurningGrilleMaskRotation({
        size: 4,
        apertures: canonical4x4Apertures,
      });

      const tableWithoutVector = cipher.toDebugTable();
      expect(tableWithoutVector).toContain("TurningGrilleMaskRotation");
      expect(tableWithoutVector).toContain("R0");
      expect(tableWithoutVector).toContain("R1");
      expect(tableWithoutVector).toContain("R2");
      expect(tableWithoutVector).toContain("R3");

      const tableWithVector = cipher.toDebugTable([1, 2, 3, 4, 5, 6, 7, 8]);
      expect(tableWithVector).toContain("Row");
      expect(tableWithVector).toContain("Col");
    });
  });
});
