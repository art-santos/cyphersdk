/**
 * @file cylinder-helical-transposition.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/cylinder-helical-transposition
 * @description
 * Exhaustive outside-in BDD test suite verifying the Cylinder Helical Transposition Quad
 * (Spartan Scytale) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { CylinderHelicalTransposition } from "./cylinder-helical-transposition.ts";
import type { CylinderHelicalConfig } from "./cylinder-helical-transposition.types.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("CylinderHelicalTransposition (Spartan Scytale Quad)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new CylinderHelicalTransposition({
        diameter: 4,
        modulus: 22,
      });

      expect(cipher.diameter).toBe(4);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.diameter).toBe(4);
      expect(cipher.config.modulus).toBe(22);
    });

    it("should default modulus to 22 when omitted in configuration", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 5 });

      expect(cipher.diameter).toBe(5);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = CylinderHelicalTransposition.create({
        diameter: 3,
        modulus: 22,
      });

      expect(cipher.diameter).toBe(3);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new CylinderHelicalTransposition(4, 22);

      expect(cipher.diameter).toBe(4);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = CylinderHelicalTransposition.create(6);

      expect(cipher.diameter).toBe(6);
      expect(cipher.modulus).toBe(22);
    });

    it("should throw MatrixDimensionError when diameter is <= 0 or not an integer", () => {
      expect(() => new CylinderHelicalTransposition({ diameter: 0 })).toThrow(
        MatrixDimensionError
      );
      expect(() => new CylinderHelicalTransposition({ diameter: -3 })).toThrow(
        MatrixDimensionError
      );
      expect(() => new CylinderHelicalTransposition({ diameter: 2.5 })).toThrow(
        MatrixDimensionError
      );
      expect(() => new CylinderHelicalTransposition(0)).toThrow(
        MatrixDimensionError
      );
      expect(() => new CylinderHelicalTransposition(-1)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when diameter is missing from config object", () => {
      const emptyConfig = {} as unknown as CylinderHelicalConfig;
      expect(() => new CylinderHelicalTransposition(emptyConfig)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () => new CylinderHelicalTransposition({ diameter: 4, modulus: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new CylinderHelicalTransposition({ diameter: 4, modulus: -5 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new CylinderHelicalTransposition({ diameter: 4, modulus: 2.5 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw MatrixDimensionError when non-array is passed to encrypt or decrypt", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const invalid = null as unknown as readonly number[];
      expect(() => cipher.encrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.decrypt(invalid)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when input vector contains NaN or non-integer", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      expect(() => cipher.encrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2.5, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, Infinity, 3])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P on canonical sample vector", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const plaintext = [1, 13, 20, 12, 11, 4]; // Hebrew letter indices in Z/22Z

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across varied cylinder diameters", () => {
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

      for (let d = 1; d <= 10; d++) {
        const cipher = new CylinderHelicalTransposition({ diameter: d });
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      }
    });

    it("should satisfy roundtrip identity when vector length is not a multiple of diameter", () => {
      const plaintext = [3, 7, 14, 19, 2, 11, 8]; // Length 7, prime
      const cipher = new CylinderHelicalTransposition({ diameter: 4 }); // 7 not div by 4

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity via encryptDetailed and decryptDetailed", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4 });
      const plaintext = [2, 4, 6, 8, 10, 12, 14, 16];

      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all ciphertext elements are within valid residue boundaries [0..21]", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const plaintext = [0, 5, 10, 15, 20, 21];

      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThanOrEqual(21);
      }
    });

    it("should normalize negative input values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(CylinderHelicalTransposition.safeMod(-1, 22)).toBe(21);
      expect(CylinderHelicalTransposition.safeMod(-7, 22)).toBe(15);
    });

    it("should automatically normalize negative plaintext elements in encrypt()", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 2 });
      const ciphertext = cipher.encrypt([-1, 3]);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual([21, 3]);
    });

    it("should normalize multiple shifted plaintext elements", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const shifted = [-22, -21, -1, 22, 23, 45];
      const expected = [0, 1, 21, 0, 1, 1];

      const ciphertext = cipher.encrypt(shifted);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(expected);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should return deeply frozen arrays from encrypt and decrypt", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const input = [1, 2, 3, 4, 5, 6];

      const ciphertext = cipher.encrypt(input);
      const decrypted = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should not mutate the original input array passed to encrypt()", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const original = [1, 13, 20, 12, 11, 4];
      const copy = [...original];

      cipher.encrypt(original);

      expect(original).toEqual(copy);
    });

    it("should remain unaffected if caller mutates an array after passing it", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 2 });
      const mutable = [1, 2, 3, 4];
      const ciphertext1 = cipher.encrypt(mutable);

      mutable.push(5, 6);
      const ciphertext2 = cipher.encrypt([1, 2, 3, 4]);

      expect(ciphertext1).toEqual(ciphertext2);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty array when encrypting or decrypting empty vector []", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4 });

      expect(cipher.encrypt([])).toEqual([]);
      expect(cipher.decrypt([])).toEqual([]);
      expect(cipher.transform([])).toEqual([]);
    });

    it("should handle single-character vector [5] gracefully", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4 });

      expect(cipher.encrypt([5])).toEqual([5]);
      expect(cipher.decrypt([5])).toEqual([5]);
    });

    it("should act as identity transformation when diameter is 1", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 1 });
      const plaintext = [1, 2, 3, 4, 5];

      expect(cipher.encrypt(plaintext)).toEqual(plaintext);
      expect(cipher.decrypt(plaintext)).toEqual(plaintext);
    });

    it("should handle input vector length smaller than cylinder diameter", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 10 });
      const plaintext = [3, 7, 12];

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual(plaintext);
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);
    });

    it("should handle input vector length exactly equal to cylinder diameter", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4 });
      const plaintext = [1, 2, 3, 4];

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual(plaintext);
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should exactly match formula c_k = p_{(k * d) % N + floor((k * d) / N)} when N is multiple of d", () => {
      const d = 4;
      const N = 12; // 3 rows, 4 cols
      const cipher = new CylinderHelicalTransposition({ diameter: d });
      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

      const ciphertext = cipher.encrypt(plaintext);

      // Verify each index k matches mathematical formula
      for (let k = 0; k < N; k++) {
        const expectedPlainIndex = ((k * d) % N) + Math.floor((k * d) / N);
        expect(ciphertext[k]).toBe(plaintext[expectedPlainIndex]!);
      }

      // Expected matrix:
      // Row 0: 0,  1,  2,  3
      // Row 1: 4,  5,  6,  7
      // Row 2: 8,  9, 10, 11
      // Read column-by-column:
      // Col 0: 0, 4, 8
      // Col 1: 1, 5, 9
      // Col 2: 2, 6, 10
      // Col 3: 3, 7, 11
      const expectedCiphertext = [0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11];
      expect(ciphertext).toEqual(expectedCiphertext);
    });

    it("should verify canonical example with diameter 3 and length 6", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const plaintext = [1, 13, 20, 12, 11, 4];
      // Row 0: 1, 13, 20
      // Row 1: 12, 11, 4
      // Col 0: 1, 12
      // Col 1: 13, 11
      // Col 2: 20, 4
      const expectedCipher = [1, 12, 13, 11, 20, 4];
      expect(cipher.encrypt(plaintext)).toEqual(expectedCipher);
      expect(cipher.decrypt(expectedCipher)).toEqual(plaintext);
    });

    it("should handle irregular column lengths when N is not divisible by d", () => {
      const d = 3;
      const cipher = new CylinderHelicalTransposition({ diameter: d });
      const plaintext = [0, 1, 2, 3, 4, 5, 6]; // N = 7, rows = ceil(7/3) = 3
      // Row 0: 0, 1, 2
      // Row 1: 3, 4, 5
      // Row 2: 6
      // Col 0: 0, 3, 6 (len 3)
      // Col 1: 1, 4    (len 2)
      // Col 2: 2, 5    (len 2)
      const expectedCipher = [0, 3, 6, 1, 4, 2, 5];
      expect(cipher.encrypt(plaintext)).toEqual(expectedCipher);
      expect(cipher.decrypt(expectedCipher)).toEqual(plaintext);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of loops and spread syntax", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([...ciphertext]);
    });

    it("should support at(index) lookups on ciphertext with positive and negative indices", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(999)).toBeUndefined();
    });

    it("should allow cipher instance itself to be iterated yielding column offsets", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4 });
      const columns = [...cipher];

      expect(columns).toEqual([0, 1, 2, 3]);
    });

    it("should support cipher.at() with positive and negative column indices", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4 });

      expect(cipher.at(0)).toBe(0);
      expect(cipher.at(3)).toBe(3);
      expect(cipher.at(-1)).toBe(3);
      expect(cipher.at(-2)).toBe(2);
      expect(cipher.at(10)).toBeUndefined();
    });

    it("should support fluent chaining via transform()", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const plaintext = [1, 13, 20, 12, 11, 4];

      const transformed: readonly number[] = cipher
        .transform(plaintext)
        .map(v => ((v % 22) + 22) % 22);

      expect(transformed).toEqual(cipher.encrypt(plaintext));
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary with toString()", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4, modulus: 22 });

      const str = cipher.toString();
      expect(str).toContain("CylinderHelicalTransposition");
      expect(str).toContain("diameter=4");
      expect(str).toContain("modulus=22");
    });

    it("should serialize cipher configuration state into a JSON-compatible record", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 5, modulus: 22 });

      const json = cipher.toJSON();
      expect(json.diameter).toBe(5);
      expect(json.modulus).toBe(22);
    });

    it("should generate diagnostic ASCII matrix representation with toDebugTable()", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 3 });
      const plaintext = [1, 13, 20, 12, 11, 4];

      const table = cipher.toDebugTable(plaintext);
      expect(table).toContain("CylinderHelicalTransposition");
      expect(table).toContain("diameter=3");
      expect(table).toContain("Row");
      expect(table).toContain("Col");
    });

    it("should generate default toDebugTable() when vector is not provided", () => {
      const cipher = new CylinderHelicalTransposition({ diameter: 4 });

      const table = cipher.toDebugTable();
      expect(table).toContain("CylinderHelicalTransposition");
      expect(table).toContain("diameter=4");
    });
  });
});
