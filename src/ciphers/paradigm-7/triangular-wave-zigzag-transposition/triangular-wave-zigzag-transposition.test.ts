/**
 * @file triangular-wave-zigzag-transposition.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/triangular-wave-zigzag-transposition
 * @description
 * Exhaustive outside-in BDD test suite verifying the Triangular Wave Zigzag Transposition Quad
 * (Rail Fence Cipher) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { TriangularWaveZigzagTransposition } from "./triangular-wave-zigzag-transposition.ts";
import type { TriangularWaveZigzagConfig } from "./triangular-wave-zigzag-transposition.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("TriangularWaveZigzagTransposition (Rail Fence Quad)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const config: TriangularWaveZigzagConfig = {
        rails: 3,
        offset: 1,
        modulus: 22,
      };
      const cipher = new TriangularWaveZigzagTransposition(config);

      expect(cipher.rails).toBe(3);
      expect(cipher.offset).toBe(1);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.rails).toBe(3);
      expect(cipher.config.offset).toBe(1);
      expect(cipher.config.modulus).toBe(22);
    });

    it("should default offset to 0 and modulus to 22 when omitted in configuration", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 4 });

      expect(cipher.rails).toBe(4);
      expect(cipher.offset).toBe(0);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.offset).toBe(0);
      expect(cipher.config.modulus).toBe(22);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = TriangularWaveZigzagTransposition.create({
        rails: 5,
        offset: 2,
        modulus: 22,
      });

      expect(cipher.rails).toBe(5);
      expect(cipher.offset).toBe(2);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new TriangularWaveZigzagTransposition(4, 1, 22);

      expect(cipher.rails).toBe(4);
      expect(cipher.offset).toBe(1);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = TriangularWaveZigzagTransposition.create(3, 0, 22);

      expect(cipher.rails).toBe(3);
      expect(cipher.offset).toBe(0);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor with default offset and modulus", () => {
      const cipher = new TriangularWaveZigzagTransposition(5);

      expect(cipher.rails).toBe(5);
      expect(cipher.offset).toBe(0);
      expect(cipher.modulus).toBe(22);
    });

    it("should throw MatrixDimensionError when rails is < 1 or not an integer", () => {
      expect(() => new TriangularWaveZigzagTransposition({ rails: 0 })).toThrow(
        MatrixDimensionError
      );
      expect(() => new TriangularWaveZigzagTransposition({ rails: -3 })).toThrow(
        MatrixDimensionError
      );
      expect(() => new TriangularWaveZigzagTransposition({ rails: 2.5 })).toThrow(
        MatrixDimensionError
      );
      expect(() => new TriangularWaveZigzagTransposition(0)).toThrow(
        MatrixDimensionError
      );
      expect(() => new TriangularWaveZigzagTransposition(-2)).toThrow(
        MatrixDimensionError
      );
      expect(() => new TriangularWaveZigzagTransposition(Number.NaN)).toThrow(
        MatrixDimensionError
      );
      expect(() => new TriangularWaveZigzagTransposition(Infinity)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when offset is non-finite or non-integer", () => {
      expect(
        () => new TriangularWaveZigzagTransposition({ rails: 3, offset: 1.5 })
      ).toThrow(MatrixDimensionError);
      expect(
        () =>
          new TriangularWaveZigzagTransposition({
            rails: 3,
            offset: Number.NaN,
          })
      ).toThrow(MatrixDimensionError);
      expect(
        () =>
          new TriangularWaveZigzagTransposition({
            rails: 3,
            offset: Infinity,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () => new TriangularWaveZigzagTransposition({ rails: 3, modulus: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TriangularWaveZigzagTransposition({ rails: 3, modulus: 0 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TriangularWaveZigzagTransposition({ rails: 3, modulus: -5 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new TriangularWaveZigzagTransposition({ rails: 3, modulus: 22.5 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw MatrixDimensionError when invalid config object is provided", () => {
      const nullConfig = null as unknown as TriangularWaveZigzagConfig;
      expect(() => new TriangularWaveZigzagTransposition(nullConfig)).toThrow(
        MatrixDimensionError
      );
      const emptyConfig = {} as unknown as TriangularWaveZigzagConfig;
      expect(() => new TriangularWaveZigzagTransposition(emptyConfig)).toThrow(
        MatrixDimensionError
      );
      const stringConfig = "invalid" as unknown as TriangularWaveZigzagConfig;
      expect(() => new TriangularWaveZigzagTransposition(stringConfig)).toThrow(
        MatrixDimensionError
      );
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for typical Hebrew numerical vector", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const plaintext = [1, 13, 20, 12, 11, 4, 7, 18, 9, 21, 5, 14];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip reversibility across various rail counts", () => {
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

      for (const rails of [2, 3, 4, 5, 7, 10]) {
        const cipher = new TriangularWaveZigzagTransposition({ rails });
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);

        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip reversibility across various phase offsets", () => {
      const plaintext = [3, 8, 15, 2, 19, 11, 4, 18, 0, 14, 7, 21];

      for (const offset of [-4, -2, -1, 0, 1, 2, 3, 5, 12]) {
        const cipher = new TriangularWaveZigzagTransposition({ rails: 4, offset });
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);

        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip reversibility when vector length is shorter than rails", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 6 });
      const plaintext = [4, 9, 15];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip reversibility when vector length equals rails", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 4 });
      const plaintext = [10, 11, 12, 13];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip reversibility when vector length is a prime number", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const plaintext = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should normalize negative scalars to canonical non-negative residues in Z/22Z", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 2, modulus: 22 });
      const plaintext = [-1, -22, -23, 44, 45, -5];

      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }

      const decrypted = cipher.decrypt(ciphertext);
      const expectedNormalized = [21, 0, 21, 0, 1, 17];
      expect(decrypted).toEqual(expectedNormalized);
    });

    it("should support custom quotient rings and normalize residues accordingly", () => {
      const cipher = new TriangularWaveZigzagTransposition({
        rails: 3,
        modulus: 10,
      });
      const plaintext = [12, -3, 25, 30, -11];

      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(10);
      }

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([2, 7, 5, 0, 9]);
    });

    it("should expose static safeMod utility normalizing negative numbers", () => {
      expect(TriangularWaveZigzagTransposition.safeMod(-1, 22)).toBe(21);
      expect(TriangularWaveZigzagTransposition.safeMod(-22, 22)).toBe(0);
      expect(TriangularWaveZigzagTransposition.safeMod(23, 22)).toBe(1);
      expect(TriangularWaveZigzagTransposition.safeMod(0, 22)).toBe(0);
    });

    it("should expose instance safeMod utility using configured modulus", () => {
      const cipher = new TriangularWaveZigzagTransposition({
        rails: 3,
        modulus: 26,
      });
      expect(cipher.safeMod(-1)).toBe(25);
      expect(cipher.safeMod(27)).toBe(1);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by subsequent mutations of input vector", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const mutablePlaintext = [1, 2, 3, 4, 5, 6];

      const ciphertext = cipher.encrypt(mutablePlaintext);
      mutablePlaintext[0] = 999;

      expect(ciphertext[0]).not.toBe(999);
      expect(cipher.decrypt(ciphertext)).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it("should return deeply frozen arrays from encrypt and decrypt", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const ciphertext = cipher.encrypt([1, 2, 3, 4, 5]);
      const plaintext = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(plaintext)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should throw when attempting to mutate returned ciphertext array in strict mode", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const ciphertext = cipher.encrypt([1, 2, 3, 4]);

      expect(() => {
        (ciphertext as unknown as number[])[0] = 99;
      }).toThrow();
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty vector gracefully returning empty frozen array", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });

      const cipherEmpty = cipher.encrypt([]);
      const plainEmpty = cipher.decrypt([]);

      expect(cipherEmpty).toEqual([]);
      expect(plainEmpty).toEqual([]);
      expect(Object.isFrozen(cipherEmpty)).toBe(true);
      expect(Object.isFrozen(plainEmpty)).toBe(true);
    });

    it("should handle single-element vector returning single-element array", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 4 });

      const cipherSingle = cipher.encrypt([7]);
      const plainSingle = cipher.decrypt(cipherSingle);

      expect(cipherSingle).toEqual([7]);
      expect(plainSingle).toEqual([7]);
    });

    it("should handle rails = 1 as an identity permutation", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 1 });
      const input = [4, 18, 9, 21, 3];

      const ciphertext = cipher.encrypt(input);
      const decrypted = cipher.decrypt(ciphertext);

      expect(ciphertext).toEqual(input);
      expect(decrypted).toEqual(input);
      expect(cipher.getRail(0)).toBe(0);
      expect(cipher.getRail(5)).toBe(0);
    });

    it("should throw MatrixDimensionError when input is not an array", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });

      const nullInput = null as unknown as readonly number[];
      expect(() => cipher.encrypt(nullInput)).toThrow(MatrixDimensionError);
      const strInput = "string" as unknown as readonly number[];
      expect(() => cipher.encrypt(strInput)).toThrow(MatrixDimensionError);
      const numInput = 123 as unknown as readonly number[];
      expect(() => cipher.decrypt(numInput)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when input vector contains non-integers or NaN", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });

      expect(() => cipher.encrypt([1, 2, Number.NaN, 4])).toThrow(
        UnmappedNumberError
      );
      expect(() => cipher.encrypt([1, 2.5, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, Infinity, 3])).toThrow(
        UnmappedNumberError
      );
      const invalidElemVector = [1, "two", 3] as unknown as readonly number[];
      expect(() => cipher.decrypt(invalidElemVector)).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match exact mathematical formula rail(i) = (D - 1) - |(i mod 2(D - 1)) - (D - 1)| for D = 3", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3, offset: 0 });

      // D = 3, period = 4.
      // i = 0: rail = 2 - |0 - 2| = 0
      // i = 1: rail = 2 - |1 - 2| = 1
      // i = 2: rail = 2 - |2 - 2| = 2
      // i = 3: rail = 2 - |3 - 2| = 1
      // i = 4: rail = 2 - |0 - 2| = 0
      // i = 5: rail = 2 - |1 - 2| = 1
      // i = 6: rail = 2 - |2 - 2| = 2
      // i = 7: rail = 2 - |3 - 2| = 1
      expect(cipher.getRail(0)).toBe(0);
      expect(cipher.getRail(1)).toBe(1);
      expect(cipher.getRail(2)).toBe(2);
      expect(cipher.getRail(3)).toBe(1);
      expect(cipher.getRail(4)).toBe(0);
      expect(cipher.getRail(5)).toBe(1);
      expect(cipher.getRail(6)).toBe(2);
      expect(cipher.getRail(7)).toBe(1);

      // Input: [0, 1, 2, 3, 4, 5, 6, 7]
      // Rail 0: [0, 4]
      // Rail 1: [1, 3, 5, 7]
      // Rail 2: [2, 6]
      // Concatenated: [0, 4, 1, 3, 5, 7, 2, 6]
      const input = [0, 1, 2, 3, 4, 5, 6, 7];
      const expectedCiphertext = [0, 4, 1, 3, 5, 7, 2, 6];
      expect(cipher.encrypt(input)).toEqual(expectedCiphertext);
    });

    it("should match exact trajectory for D = 4", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 4, offset: 0 });

      // Period = 2*(4-1) = 6
      // i:     0  1  2  3  4  5  6  7  8  9  10 11
      // rail:  0  1  2  3  2  1  0  1  2  3  2  1
      const input = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      // Rail 0: [0, 6]
      // Rail 1: [1, 5, 7, 11]
      // Rail 2: [2, 4, 8, 10]
      // Rail 3: [3, 9]
      const expected = [0, 6, 1, 5, 7, 11, 2, 4, 8, 10, 3, 9];
      expect(cipher.encrypt(input)).toEqual(expected);
      expect(cipher.decrypt(expected)).toEqual(input);
    });

    it("should correctly handle phase offset in mathematical trajectory", () => {
      // D = 3, offset = 1.
      // Period = 4.
      // i = 0: phase = 1 -> rail = 2 - |1 - 2| = 1 -> val = 10
      // i = 1: phase = 2 -> rail = 2 - |2 - 2| = 2 -> val = 20
      // i = 2: phase = 3 -> rail = 2 - |3 - 2| = 1 -> val = 8
      // i = 3: phase = 0 -> rail = 2 - |0 - 2| = 0 -> val = 18
      // i = 4: phase = 1 -> rail = 2 - |1 - 2| = 1 -> val = 6
      // Rail 0: [18]
      // Rail 1: [10, 8, 6]
      // Rail 2: [20]
      // Ciphertext: [18, 10, 8, 6, 20]
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3, offset: 1 });
      const input = [10, 20, 8, 18, 6];

      const ciphertext = cipher.encrypt(input);
      expect(ciphertext).toEqual([18, 10, 8, 6, 20]);
      expect(cipher.decrypt(ciphertext)).toEqual(input);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of iteration over ciphertext", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const ciphertext = cipher.encrypt([1, 2, 3, 4, 5, 6]);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }

      expect(collected).toEqual([...ciphertext]);
    });

    it("should support spread operator on ciphertext", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const ciphertext = cipher.encrypt([1, 2, 3, 4]);

      expect([...ciphertext]).toEqual([1, 2, 4, 3]);
    });

    it("should support .at(index) on ciphertext array with positive and negative indices", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const ciphertext = cipher.encrypt([10, 20, 30, 40]);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(99)).toBeUndefined();
    });

    it("should support .at(index) on cipher instance indexing rail range", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 4 });

      expect(cipher.at(0)).toBe(0);
      expect(cipher.at(3)).toBe(3);
      expect(cipher.at(-1)).toBe(3);
      expect(cipher.at(-4)).toBe(0);
      expect(cipher.at(4)).toBeUndefined();
      expect(cipher.at(-5)).toBeUndefined();
    });

    it("should support native iterator on cipher instance yielding rail indices", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 4 });

      const rails = [...cipher];
      expect(rails).toEqual([0, 1, 2, 3]);
    });

    it("should support fluent chaining via transform()", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const input = [1, 2, 3, 4, 5];

      const transformed = cipher
        .transform(input)
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([...cipher.encrypt(input)]);
    });

    it("should support encryptDetailed returning EncryptResult contract", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const { ciphertext } = cipher.encryptDetailed([1, 2, 3, 4]);

      expect(ciphertext).toEqual(cipher.encrypt([1, 2, 3, 4]));
      expect(Object.isFrozen(ciphertext)).toBe(true);
    });

    it("should support decryptDetailed returning DecryptResult contract", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
      const ciphertext = cipher.encrypt([1, 2, 3, 4]);
      const { plaintext } = cipher.decryptDetailed(ciphertext);

      expect(plaintext).toEqual([1, 2, 3, 4]);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format clean diagnostic summary with toString()", () => {
      const cipher = new TriangularWaveZigzagTransposition({
        rails: 4,
        offset: 1,
        modulus: 22,
      });

      expect(cipher.toString()).toBe(
        "TriangularWaveZigzagTransposition(rails=4, offset=1, modulus=22)"
      );
    });

    it("should serialize state to JSON with toJSON()", () => {
      const cipher = new TriangularWaveZigzagTransposition({
        rails: 5,
        offset: 2,
        modulus: 22,
      });

      expect(cipher.toJSON()).toEqual({
        rails: 5,
        offset: 2,
        modulus: 22,
      });
    });

    it("should generate diagnostic ASCII matrix representation with toDebugTable()", () => {
      const cipher = new TriangularWaveZigzagTransposition({ rails: 3, offset: 0 });

      const tableNoVector = cipher.toDebugTable();
      expect(tableNoVector).toContain("TriangularWaveZigzagTransposition");
      expect(tableNoVector).toContain("No vector provided");

      const tableWithVector = cipher.toDebugTable([10, 11, 12, 13, 14, 15]);
      expect(tableWithVector).toContain("Rail \\ Idx");
      expect(tableWithVector).toContain("Rail 0");
      expect(tableWithVector).toContain("Rail 1");
      expect(tableWithVector).toContain("Rail 2");
      expect(tableWithVector).toContain("10");
      expect(tableWithVector).toContain("11");
    });
  });
});
