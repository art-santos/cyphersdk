/**
 * @file inner-product.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/inner-product
 * @description
 * Exhaustive BDD unit and invariant test suite for the Inner Product Quad
 * (Haka'ah Dot Product / Bilinear Dot Product), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants Tested:
 * 1. Construction & Configuration Validation:
 *    - Defaults to modulo 22 (classical Hebrew alphabet quotient ring Z/22Z).
 *    - Validates modulo m >= 2, finite integer; throws InvalidModulusError on violations.
 *    - Validates vector dimensions and coprime multipliers.
 * 2. Roundtrip Reversibility (Algebraic Identity):
 *    - decrypt(encrypt(P)) === P for representative vectors in Ring Z/22Z.
 *    - Reversibility under identity, custom multiplier, and key vector configurations.
 * 3. Modulo Ring Z/22Z Boundary Invariants:
 *    - Transformed elements reside strictly within [0..21].
 *    - Negative inputs normalize via safe Euclidean residue reduction ((n % 22) + 22) % 22.
 * 4. Deep Immutability & Defensive Copying:
 *    - Modifying input arrays does not alter cipher output.
 *    - Returned arrays and configuration objects are deeply frozen with Object.isFrozen.
 * 5. Empty Vector & Edge Cases:
 *    - Empty input [] returns empty frozen array [].
 *    - Single-character vectors handled correctly.
 *    - Vector dimension mismatches throw VectorDimensionMismatchError.
 *    - Non-finite or non-integer elements throw UnmappedNumberError.
 * 6. Mathematical Contract Verification:
 *    - Exact dot product: u · v = sum(u_j * v_j) (mod m).
 *    - Exact unreduced dot product: u · v = sum(u_j * v_j) in Z.
 *    - Public seams verification: [1, 2, 3] · [4, 5, 6] = 32.
 * 7. Fluent Chaining & Iterable Ergonomics:
 *    - Native iterable iteration (for...of, spread [...instance]).
 *    - at(index) indexing with positive and negative offsets.
 * 8. Inspection & DevEx Diagnostics:
 *    - toString(), toJSON(), toDebugTable(), encryptDetailed(), decryptDetailed().
 */

import { describe, it, expect } from "bun:test";
import { InnerProduct } from "./inner-product.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type { InnerProductConfig } from "./inner-product.types.ts";

describe("TB-87: Inner Product Quad (Haka'ah Dot Product)", () => {
  const sampleConfig: InnerProductConfig = Object.freeze({
    modulo: 22,
  });

  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with default configuration (modulo 22, multiplier 1) when no parameters passed", () => {
      const cipher = new InnerProduct();
      expect(cipher.modulo).toBe(22);
      expect(cipher.length).toBe(22);
      expect(cipher.multiplier).toBe(1);
      expect(cipher.vector).toBeUndefined();
      expect(cipher.config).toBeDefined();
      expect(cipher.config.modulo).toBe(22);
    });

    it("should instantiate from valid configuration object", () => {
      const cipher = new InnerProduct(sampleConfig);
      expect(cipher.modulo).toBe(22);
      expect(cipher.length).toBe(22);
      expect(cipher.config.modulo).toBe(22);
    });

    it("should instantiate with custom valid modulo via config object", () => {
      const cipher = new InnerProduct({ modulo: 26 });
      expect(cipher.modulo).toBe(26);
      expect(cipher.length).toBe(26);
      expect(cipher.config.modulo).toBe(26);
    });

    it("should instantiate with custom valid vector via config object", () => {
      const cipher = new InnerProduct({ vector: [3, 5, 7], modulo: 22 });
      expect(cipher.vector).toEqual([3, 5, 7]);
      expect(Object.isFrozen(cipher.vector)).toBe(true);
      expect(cipher.config.vector).toEqual([3, 5, 7]);
    });

    it("should instantiate with keyVector alias in config object", () => {
      const cipher = new InnerProduct({ keyVector: [1, 3, 5], modulo: 22 });
      expect(cipher.vector).toEqual([1, 3, 5]);
      expect(Object.isFrozen(cipher.vector)).toBe(true);
    });

    it("should instantiate with custom coprime multiplier", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      expect(cipher.multiplier).toBe(3);
      expect(cipher.config.multiplier).toBe(3);
    });

    it("should instantiate via positional constructor parameter (number)", () => {
      const cipher = new InnerProduct(22);
      expect(cipher.modulo).toBe(22);
      expect(cipher.length).toBe(22);
    });

    it("should instantiate via positional constructor parameter (vector, modulo)", () => {
      const cipher = new InnerProduct([3, 5, 7], 22);
      expect(cipher.vector).toEqual([3, 5, 7]);
      expect(cipher.modulo).toBe(22);
    });

    it("should instantiate via static create() factory method with config object", () => {
      const cipher = InnerProduct.create(sampleConfig);
      expect(cipher).toBeInstanceOf(InnerProduct);
      expect(cipher.modulo).toBe(22);
    });

    it("should instantiate via static create() factory method with positional number", () => {
      const cipher = InnerProduct.create(22);
      expect(cipher).toBeInstanceOf(InnerProduct);
      expect(cipher.modulo).toBe(22);
    });

    it("should instantiate via static create() factory method with vector", () => {
      const cipher = InnerProduct.create([3, 5, 7], 22);
      expect(cipher).toBeInstanceOf(InnerProduct);
      expect(cipher.vector).toEqual([3, 5, 7]);
      expect(cipher.modulo).toBe(22);
    });

    it("should instantiate via static create() factory method with no parameters", () => {
      const cipher = InnerProduct.create();
      expect(cipher).toBeInstanceOf(InnerProduct);
      expect(cipher.modulo).toBe(22);
    });

    it("should throw InvalidModulusError when modulo is less than 2", () => {
      expect(() => new InnerProduct({ modulo: 1 })).toThrow(InvalidModulusError);
      expect(() => new InnerProduct({ modulo: 0 })).toThrow(InvalidModulusError);
      expect(() => new InnerProduct({ modulo: -5 })).toThrow(InvalidModulusError);
      expect(() => new InnerProduct(1)).toThrow(InvalidModulusError);
      expect(() => new InnerProduct(0)).toThrow(InvalidModulusError);
      expect(() => new InnerProduct(-22)).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when modulo is non-integer or non-finite", () => {
      expect(() => new InnerProduct({ modulo: 22.5 })).toThrow(InvalidModulusError);
      expect(() => new InnerProduct({ modulo: NaN })).toThrow(InvalidModulusError);
      expect(() => new InnerProduct({ modulo: Infinity })).toThrow(InvalidModulusError);
      expect(() => new InnerProduct(22.7)).toThrow(InvalidModulusError);
      expect(() => new InnerProduct(NaN)).toThrow(InvalidModulusError);
      expect(() => new InnerProduct(Infinity)).toThrow(InvalidModulusError);
    });

    it("should throw ConstraintUnsatisfiableError when multiplier is not coprime to modulo", () => {
      // In Z/22Z, 2, 4, 11 share factors with 22
      expect(() => new InnerProduct({ multiplier: 2, modulo: 22 })).toThrow(
        ConstraintUnsatisfiableError
      );
      expect(() => new InnerProduct({ multiplier: 11, modulo: 22 })).toThrow(
        ConstraintUnsatisfiableError
      );
      expect(() => new InnerProduct({ multiplier: 0, modulo: 22 })).toThrow(
        ConstraintUnsatisfiableError
      );
    });

    it("should throw VectorDimensionMismatchError when vector in config is empty array", () => {
      expect(() => new InnerProduct({ vector: [] })).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw UnmappedNumberError when vector contains NaN, Infinity, or non-integer elements", () => {
      expect(() => new InnerProduct({ vector: [1, NaN, 3] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new InnerProduct({ vector: [1, Infinity, 3] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new InnerProduct({ vector: [1, 2.5, 3] })).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw VectorDimensionMismatchError when passed invalid non-object, non-number config", () => {
      expect(
        () => new InnerProduct("invalid" as unknown as InnerProductConfig)
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new InnerProduct(true as unknown as InnerProductConfig)
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should have deeply frozen config object", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P with default configuration", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for all elements in Ring Z/22Z", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      const allElements = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(allElements);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(allElements);
    });

    it("should satisfy decrypt(encrypt(P)) === P with custom coprime multiplier", () => {
      // Multiplier 3 in Z/22Z, inverse is 15 (3 * 15 = 45 = 2*22 + 1)
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).not.toEqual(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P with coprime key vector", () => {
      // Vector [3, 5, 7] - all coprime to 22
      const cipher = new InnerProduct({ vector: [3, 5, 7], modulo: 22 });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P with custom modulus (e.g. modulo 26)", () => {
      // In Z/26Z, multiplier 5 has inverse 21 (5 * 21 = 105 = 4*26 + 1)
      const cipher = new InnerProduct({ multiplier: 5, modulo: 26 });
      const plaintext = [0, 5, 10, 15, 20, 25];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity for single elements", () => {
      const cipher = new InnerProduct({ multiplier: 7, modulo: 22 });
      for (let p = 0; p < 22; p++) {
        const ciphertext = cipher.encrypt([p]);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual([p]);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all transformed elements lie strictly in [0..21]", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const testInputs = Array.from({ length: 44 }, (_, i) => i - 22);
      const ciphertext = cipher.encrypt(testInputs);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should normalize negative input numbers via safeMod without producing negative outputs", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      // -1 mod 22 = 21 -> (21 * 3) mod 22 = 63 mod 22 = 19
      // -2 mod 22 = 20 -> (20 * 3) mod 22 = 60 mod 22 = 16
      const negativeInputs = [-1, -2, -22, -23];
      const ciphertext = cipher.encrypt(negativeInputs);
      expect(ciphertext).toEqual([19, 16, 0, 19]);
    });

    it("should normalize large out-of-bounds positive values via safeMod reduction", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      // 22 mod 22 = 0 -> 0 * 3 = 0
      // 23 mod 22 = 1 -> 1 * 3 = 3
      // 45 mod 22 = 1 -> 1 * 3 = 3
      const largeInputs = [22, 23, 44, 45];
      const ciphertext = cipher.encrypt(largeInputs);
      expect(ciphertext).toEqual([0, 3, 0, 3]);
    });

    it("should verify safeMod() utility handles positive, negative, and zero residues", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      expect(cipher.safeMod(0)).toBe(0);
      expect(cipher.safeMod(21)).toBe(21);
      expect(cipher.safeMod(22)).toBe(0);
      expect(cipher.safeMod(23)).toBe(1);
      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(-23)).toBe(21);
      expect(cipher.safeMod(10, 7)).toBe(3);
      expect(cipher.safeMod(-1, 7)).toBe(6);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of plaintext array after encrypt", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const input = [1, 2, 3];
      const ciphertext = cipher.encrypt(input);
      input[0] = 999;
      input[1] = 888;
      input[2] = 777;

      expect(ciphertext).toEqual([3, 6, 9]);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const ciphertext = cipher.encrypt([1, 2, 3]);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform([1, 2, 3]);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should leave the original input vector completely unmodified", () => {
      const cipher = new InnerProduct();
      const original = Object.freeze([2, 4, 6]);
      expect(() => cipher.encrypt(original)).not.toThrow();
    });

    it("should not allow mutation of constructor input vector", () => {
      const rawVector = [3, 5, 7];
      const cipher = new InnerProduct({ vector: rawVector, modulo: 22 });
      rawVector[0] = 999;
      expect(cipher.vector).toEqual([3, 5, 7]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty array []", () => {
      const cipher = new InnerProduct();
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty array []", () => {
      const cipher = new InnerProduct();
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty array []", () => {
      const cipher = new InnerProduct();
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return 0 when computing dot product of empty vectors", () => {
      const cipher = new InnerProduct();
      expect(cipher.dotProduct([], [])).toBe(0);
      expect(cipher.dotProductUnreduced([], [])).toBe(0);
    });

    it("should correctly encipher single-character vector [5]", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      // 5 * 3 = 15 mod 22
      const result = cipher.encrypt([5]);
      expect(result).toEqual([15]);
      expect(cipher.decrypt(result)).toEqual([5]);
    });

    it("should correctly encipher single-character vector [5] with default configuration", () => {
      const cipher = new InnerProduct();
      const result = cipher.encrypt([5]);
      expect(result).toEqual([5]);
      expect(cipher.decrypt(result)).toEqual([5]);
    });

    it("should throw VectorDimensionMismatchError when passing non-array to encrypt, decrypt, or transform", () => {
      const cipher = new InnerProduct();
      expect(() => cipher.encrypt(null as unknown as readonly number[])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.encrypt(undefined as unknown as readonly number[])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.encrypt("string" as unknown as readonly number[])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.decrypt(null as unknown as readonly number[])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.decrypt({} as unknown as readonly number[])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.transform(123 as unknown as readonly number[])).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw UnmappedNumberError when input vector contains NaN, Infinity, or non-integer elements", () => {
      const cipher = new InnerProduct();
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([-Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([2.5])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([3.14])).toThrow(UnmappedNumberError);
    });

    it("should throw ConstraintUnsatisfiableError when decrypting with non-invertible key vector element", () => {
      // Vector contains 2 which has gcd(2, 22) = 2 != 1
      const cipher = new InnerProduct({ vector: [2, 3], modulo: 22 });
      expect(() => cipher.decrypt([4, 6])).toThrow(ConstraintUnsatisfiableError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy public-seams unreduced verification contract: [1, 2, 3] · [4, 5, 6] = 32", () => {
      const cipher = new InnerProduct();
      const u = [1, 2, 3];
      const v = [4, 5, 6];
      // 1*4 + 2*5 + 3*6 = 4 + 10 + 18 = 32
      const unreduced = cipher.dotProductUnreduced(u, v);
      expect(unreduced).toBe(32);
    });

    it("should satisfy exact modular dot product formula u · v = sum(u_j * v_j) (mod m)", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      const u = [1, 2, 3];
      const v = [4, 5, 6];
      // (1*4 + 2*5 + 3*6) mod 22 = 32 mod 22 = 10
      const modularDot = cipher.dotProduct(u, v);
      expect(modularDot).toBe(10);
    });

    it("should satisfy innerProduct and bilinearProduct aliases matching dotProduct", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      const u = [1, 2, 3];
      const v = [4, 5, 6];
      expect(cipher.innerProduct(u, v)).toBe(cipher.dotProduct(u, v));
      expect(cipher.bilinearProduct(u, v)).toBe(cipher.dotProduct(u, v));
    });

    it("should throw VectorDimensionMismatchError when vectors have incompatible dimensions", () => {
      const cipher = new InnerProduct();
      const u = [1, 2, 3];
      const v = [4, 5];
      expect(() => cipher.dotProduct(u, v)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.dotProductUnreduced(u, v)).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should compute self dot product when second vector is omitted", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      const u = [2, 3, 5];
      // 2^2 + 3^2 + 5^2 = 4 + 9 + 25 = 38 mod 22 = 16
      expect(cipher.dotProduct(u)).toBe(16);
      expect(cipher.dotProductUnreduced(u)).toBe(38);
    });

    it("should use instance vector when second vector is omitted and instance vector is set", () => {
      const cipher = new InnerProduct({ vector: [4, 5, 6], modulo: 22 });
      const u = [1, 2, 3];
      expect(cipher.dotProduct(u)).toBe(10);
      expect(cipher.dotProductUnreduced(u)).toBe(32);
    });

    it("should verify modularInverse() scalar method computes exact inverse", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      // In Z/22Z:
      // 1 * 1 = 1 = 1 mod 22
      // 3 * 15 = 45 = 1 mod 22
      // 5 * 9 = 45 = 1 mod 22
      // 7 * 19 = 133 = 1 mod 22
      expect(cipher.modularInverse(1)).toBe(1);
      expect(cipher.modularInverse(3)).toBe(15);
      expect(cipher.modularInverse(5)).toBe(9);
      expect(cipher.modularInverse(7)).toBe(19);
      expect(cipher.modularInverse(9)).toBe(5);
      expect(cipher.modularInverse(15)).toBe(3);
      expect(cipher.modularInverse(19)).toBe(7);
    });

    it("should throw ConstraintUnsatisfiableError when computing modular inverse of non-coprime number", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      expect(() => cipher.modularInverse(2)).toThrow(ConstraintUnsatisfiableError);
      expect(() => cipher.modularInverse(11)).toThrow(ConstraintUnsatisfiableError);
      expect(() => cipher.modularInverse(0)).toThrow(ConstraintUnsatisfiableError);
    });

    it("should verify isCoprime() correctly identifies coprime numbers", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      const coprime = [1, 3, 5, 7, 9, 13, 15, 17, 19, 21];
      const nonCoprime = [0, 2, 4, 6, 8, 10, 11, 12, 14, 16, 18, 20];

      for (const val of coprime) {
        expect(cipher.isCoprime(val)).toBe(true);
      }
      for (const val of nonCoprime) {
        expect(cipher.isCoprime(val)).toBe(false);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of and spread syntax", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const ciphertext = cipher.encrypt([1, 2, 3]);

      const spread = [...ciphertext];
      expect(spread).toEqual([3, 6, 9]);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([3, 6, 9]);
    });

    it("should allow cipher instance to be iterated over alphabet transformations", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const allTransformed = [...cipher];
      expect(allTransformed.length).toBe(22);
      expect(allTransformed[0]).toBe(0);
      expect(allTransformed[1]).toBe(3);
      expect(allTransformed[2]).toBe(6);
      expect(allTransformed[7]).toBe((7 * 3) % 22); // 21
      expect(allTransformed[8]).toBe((8 * 3) % 22); // 2
    });

    it("should support at() index lookups with positive and negative indices on cipher instance", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      expect(cipher.at(0)).toBe(0);
      expect(cipher.at(1)).toBe(3);
      expect(cipher.at(2)).toBe(6);
      expect(cipher.at(-1)).toBe((21 * 3) % 22); // 19
      expect(cipher.at(-2)).toBe((20 * 3) % 22); // 16
      expect(cipher.at(22)).toBeUndefined();
      expect(cipher.at(-23)).toBeUndefined();
    });

    it("should support fluent chaining on transform() result", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const plaintext = [1, 2, 3, 4];
      const chained = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22)
        .filter((v) => v > 6);

      expect(chained).toEqual([9, 12]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary from toString()", () => {
      const cipher = new InnerProduct({ modulo: 22, multiplier: 3 });
      expect(cipher.toString()).toBe("InnerProduct(modulo=22, multiplier=3)");
    });

    it("should return clean diagnostic summary from toString() with vector", () => {
      const cipher = new InnerProduct({ vector: [3, 5, 7], modulo: 22 });
      expect(cipher.toString()).toBe("InnerProduct(modulo=22, vector=[3, 5, 7])");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new InnerProduct({ modulo: 22, multiplier: 3 });
      const json = cipher.toJSON();
      expect(json).toEqual({
        name: "InnerProduct",
        modulo: 22,
        length: 22,
        multiplier: 3,
        vector: undefined,
      });
    });

    it("should output valid serialized state record from toJSON() with vector", () => {
      const cipher = new InnerProduct({ vector: [3, 5, 7], modulo: 22 });
      const json = cipher.toJSON();
      expect(json).toEqual({
        name: "InnerProduct",
        modulo: 22,
        length: 22,
        multiplier: 1,
        vector: [3, 5, 7],
      });
    });

    it("should generate formatted ASCII diagnostic representation from toDebugTable()", () => {
      const cipher = new InnerProduct({ modulo: 22, multiplier: 3 });
      const table = cipher.toDebugTable([1, 2, 3]);
      expect(typeof table).toBe("string");
      expect(table).toContain("InnerProduct");
      expect(table).toContain("Modulo 22");
      expect(table).toContain("Index");
      expect(table).toContain("Transform");
    });

    it("should generate default toDebugTable() when no vector is provided", () => {
      const cipher = new InnerProduct({ modulo: 22 });
      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("InnerProduct");
      expect(table).toContain("Modulo 22");
    });

    it("should support encryptDetailed and decryptDetailed result encapsulation", () => {
      const cipher = new InnerProduct({ multiplier: 3, modulo: 22 });
      const encResult = cipher.encryptDetailed([1, 2, 3]);
      expect(encResult.ciphertext).toEqual([3, 6, 9]);
      expect(Object.isFrozen(encResult)).toBe(true);
      expect(Object.isFrozen(encResult.ciphertext)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual([1, 2, 3]);
      expect(Object.isFrozen(decResult)).toBe(true);
      expect(Object.isFrozen(decResult.plaintext)).toBe(true);
    });
  });
});
