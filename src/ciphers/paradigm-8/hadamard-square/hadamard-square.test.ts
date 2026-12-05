/**
 * @file hadamard-square.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/hadamard-square
 * @description
 * Exhaustive BDD unit and invariant test suite for the Hadamard Square Quad
 * (Haka'ah Self-Multiplication), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants Tested:
 * 1. Construction & Configuration Validation:
 *    - Defaults to modulo 22 (classical Hebrew alphabet quotient ring Z/22Z).
 *    - Validates modulo m >= 2, finite integer; throws InvalidModulusError on violations.
 *    - Validates configuration parameters and constructor overloads.
 * 2. Roundtrip Reversibility (Algebraic Identity):
 *    - decrypt(encrypt(P)) === P for representative vectors in Ring Z/22Z.
 *    - decryptUnreduced(encryptUnreduced(P)) === P for arbitrary non-negative integer vectors.
 * 3. Modulo Ring Z/22Z Boundary Invariants:
 *    - Transformed elements reside strictly within [0..21].
 *    - Negative inputs normalize via safe Euclidean residue reduction ((n % 22) + 22) % 22.
 * 4. Deep Immutability & Defensive Copying:
 *    - Modifying input arrays does not alter cipher output.
 *    - Returned arrays and configuration objects are deeply frozen with Object.isFrozen.
 * 5. Empty Vector & Edge Cases:
 *    - Empty input [] returns empty frozen array [].
 *    - Single-character vectors handled correctly.
 *    - Non-array inputs throw VectorDimensionMismatchError.
 *    - Non-finite or non-integer elements throw UnmappedNumberError.
 *    - Non-quadratic residues passed to decrypt throw ConstraintUnsatisfiableError.
 * 6. Mathematical Contract Verification:
 *    - u (x) u = [u_0^2, u_1^2, ..., u_{n-1}^2] (mod m).
 *    - Quadratic residue mapping and modular square root enumeration.
 * 7. Fluent Chaining & Iterable Ergonomics:
 *    - Native iterable iteration (for...of, spread [...instance]).
 *    - at(index) indexing with positive and negative offsets.
 * 8. Inspection & DevEx Diagnostics:
 *    - toString(), toJSON(), toDebugTable(), encryptDetailed(), decryptDetailed().
 */

import { describe, it, expect } from "bun:test";
import { HadamardSquare } from "./hadamard-square.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type { HadamardSquareConfig } from "./hadamard-square.types.ts";

describe("TB-86: Hadamard Square Quad (Haka'ah Self-Multiplication)", () => {
  const sampleConfig: HadamardSquareConfig = Object.freeze({
    modulo: 22,
  });

  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with default configuration (modulo 22) when no parameters passed", () => {
      const cipher = new HadamardSquare();
      expect(cipher.modulo).toBe(22);
      expect(cipher.length).toBe(22);
      expect(cipher.config).toBeDefined();
      expect(cipher.config.modulo).toBe(22);
    });

    it("should instantiate from valid configuration object", () => {
      const cipher = new HadamardSquare(sampleConfig);
      expect(cipher.modulo).toBe(22);
      expect(cipher.length).toBe(22);
      expect(cipher.config.modulo).toBe(22);
    });

    it("should instantiate with custom valid modulo via config object", () => {
      const cipher = new HadamardSquare({ modulo: 26 });
      expect(cipher.modulo).toBe(26);
      expect(cipher.length).toBe(26);
      expect(cipher.config.modulo).toBe(26);
    });

    it("should instantiate via positional constructor parameter (number)", () => {
      const cipher = new HadamardSquare(22);
      expect(cipher.modulo).toBe(22);
      expect(cipher.length).toBe(22);
    });

    it("should instantiate via static create() factory method with config object", () => {
      const cipher = HadamardSquare.create(sampleConfig);
      expect(cipher).toBeInstanceOf(HadamardSquare);
      expect(cipher.modulo).toBe(22);
    });

    it("should instantiate via static create() factory method with positional number", () => {
      const cipher = HadamardSquare.create(22);
      expect(cipher).toBeInstanceOf(HadamardSquare);
      expect(cipher.modulo).toBe(22);
    });

    it("should instantiate via static create() factory method with no parameters", () => {
      const cipher = HadamardSquare.create();
      expect(cipher).toBeInstanceOf(HadamardSquare);
      expect(cipher.modulo).toBe(22);
    });

    it("should throw InvalidModulusError when modulo is less than 2", () => {
      expect(() => new HadamardSquare({ modulo: 1 })).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare({ modulo: 0 })).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare({ modulo: -5 })).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare(1)).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare(0)).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare(-22)).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when modulo is non-integer or non-finite", () => {
      expect(() => new HadamardSquare({ modulo: 22.5 })).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare({ modulo: NaN })).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare({ modulo: Infinity })).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare(22.7)).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare(NaN)).toThrow(InvalidModulusError);
      expect(() => new HadamardSquare(Infinity)).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when passed invalid non-object, non-number config", () => {
      expect(
        () => new HadamardSquare("invalid" as unknown as HadamardSquareConfig)
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new HadamardSquare([22] as unknown as HadamardSquareConfig)
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new HadamardSquare(true as unknown as HadamardSquareConfig)
      ).toThrow(VectorDimensionMismatchError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew plaintext vectors in [0..11]", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      // Each scalar in [0..11] is the canonical principal square root of its quadratic residue modulo 22
      const representative = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      const ciphertext = cipher.encrypt(representative);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(representative);
    });

    it("should satisfy decrypt(encrypt(P)) === P for arbitrary subset vectors in [0..11]", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const plaintext = [1, 5, 7, 2, 0, 11, 4, 9];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity for single representative elements", () => {
      const cipher = new HadamardSquare();
      for (let p = 0; p <= 11; p++) {
        const ciphertext = cipher.encrypt([p]);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual([p]);
      }
    });

    it("should satisfy roundtrip identity with custom modulus (e.g. modulo 26)", () => {
      const cipher = new HadamardSquare({ modulo: 26 });
      // In Z/26Z, elements in [0..13] map bijectively to quadratic residues with principal roots
      const plaintext = [0, 1, 3, 5, 7, 11, 13];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity for unreduced integer gematria squaring", () => {
      const cipher = new HadamardSquare();
      // Test the canonical historical phrase vector from context.md [1, 13, 20, 12, 11, 4]
      const gematriaVector = [1, 13, 20, 12, 11, 4];
      const squared = cipher.encryptUnreduced(gematriaVector);
      expect(squared).toEqual([1, 169, 400, 144, 121, 16]);
      const recovered = cipher.decryptUnreduced(squared);
      expect(recovered).toEqual(gematriaVector);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all transformed elements lie strictly in [0..21]", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const testInputs = Array.from({ length: 44 }, (_, i) => i - 22);
      const ciphertext = cipher.encrypt(testInputs);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should normalize negative input numbers via safeMod without producing negative outputs", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      // -1 mod 22 = 21 -> 21^2 mod 22 = 441 mod 22 = 1
      // -3 mod 22 = 19 -> 19^2 mod 22 = 361 mod 22 = 9
      // -22 mod 22 = 0 -> 0^2 mod 22 = 0
      const negativeInputs = [-1, -3, -22, -23];
      const ciphertext = cipher.encrypt(negativeInputs);
      expect(ciphertext).toEqual([1, 9, 0, 1]);
    });

    it("should normalize large out-of-bounds positive values via safeMod reduction", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      // 22 mod 22 = 0 -> 0^2 = 0
      // 23 mod 22 = 1 -> 1^2 = 1
      // 25 mod 22 = 3 -> 3^2 = 9
      const largeInputs = [22, 23, 25, 44, 45];
      const ciphertext = cipher.encrypt(largeInputs);
      expect(ciphertext).toEqual([0, 1, 9, 0, 1]);
    });

    it("should verify safeMod() utility handles positive, negative, and zero residues", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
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
      const cipher = new HadamardSquare();
      const input = [1, 2, 3];
      const ciphertext = cipher.encrypt(input);
      input[0] = 999;
      input[1] = 888;
      input[2] = 777;

      expect(ciphertext).toEqual([1, 4, 9]);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new HadamardSquare();
      const ciphertext = cipher.encrypt([1, 2, 3]);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform([1, 2, 3]);
      expect(Object.isFrozen(transformed)).toBe(true);

      const unreducedEnc = cipher.encryptUnreduced([1, 2, 3]);
      expect(Object.isFrozen(unreducedEnc)).toBe(true);

      const unreducedDec = cipher.decryptUnreduced(unreducedEnc);
      expect(Object.isFrozen(unreducedDec)).toBe(true);
    });

    it("should have deeply frozen config object", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should leave the original input vector completely unmodified", () => {
      const cipher = new HadamardSquare();
      const original = Object.freeze([2, 4, 6]);
      expect(() => cipher.encrypt(original)).not.toThrow();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty array []", () => {
      const cipher = new HadamardSquare();
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty array []", () => {
      const cipher = new HadamardSquare();
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty array []", () => {
      const cipher = new HadamardSquare();
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should correctly encipher single-character vector [5]", () => {
      const cipher = new HadamardSquare();
      // 5^2 = 25 = 22 + 3 -> 3 mod 22
      const result = cipher.encrypt([5]);
      expect(result).toEqual([3]);
    });

    it("should throw VectorDimensionMismatchError when passing non-array to encrypt, decrypt, or transform", () => {
      const cipher = new HadamardSquare();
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
      const cipher = new HadamardSquare();
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([-Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([2.5])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([3.14])).toThrow(UnmappedNumberError);
    });

    it("should throw ConstraintUnsatisfiableError when decrypting a non-quadratic residue modulo 22", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      // Non-quadratic residues in Z/22Z: 2, 6, 7, 8, 10, 13, 17, 18, 19, 21
      expect(() => cipher.decrypt([2])).toThrow(ConstraintUnsatisfiableError);
      expect(() => cipher.decrypt([7])).toThrow(ConstraintUnsatisfiableError);
      expect(() => cipher.decrypt([13])).toThrow(ConstraintUnsatisfiableError);
      expect(() => cipher.decrypt([1, 2, 3])).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw ConstraintUnsatisfiableError when decryptUnreduced receives non-perfect square or negative numbers", () => {
      const cipher = new HadamardSquare();
      expect(() => cipher.decryptUnreduced([2])).toThrow(ConstraintUnsatisfiableError);
      expect(() => cipher.decryptUnreduced([7])).toThrow(ConstraintUnsatisfiableError);
      expect(() => cipher.decryptUnreduced([-4])).toThrow(ConstraintUnsatisfiableError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy exact Hadamard squaring contract u (x) u = [u_0^2, ..., u_{n-1}^2] (mod m)", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      // [2, 3, 5] -> [2^2 mod 22, 3^2 mod 22, 5^2 mod 22] = [4, 9, 3]
      const input = [2, 3, 5];
      const result = cipher.encrypt(input);
      expect(result).toEqual([4, 9, 3]);
    });

    it("should satisfy public-seams unreduced verification contract [2, 3, 5] -> [4, 9, 25]", () => {
      const cipher = new HadamardSquare();
      const input = [2, 3, 5];
      const unreduced = cipher.encryptUnreduced(input);
      expect(unreduced).toEqual([4, 9, 25]);
    });

    it("should verify square() scalar method computes exact modular square", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      expect(cipher.square(0)).toBe(0);
      expect(cipher.square(1)).toBe(1);
      expect(cipher.square(2)).toBe(4);
      expect(cipher.square(3)).toBe(9);
      expect(cipher.square(4)).toBe(16);
      expect(cipher.square(5)).toBe(3);
      expect(cipher.square(6)).toBe(14);
      expect(cipher.square(7)).toBe(5);
      expect(cipher.square(8)).toBe(20);
      expect(cipher.square(9)).toBe(15);
      expect(cipher.square(10)).toBe(12);
      expect(cipher.square(11)).toBe(11);
    });

    it("should verify squareRoot() scalar method returns principal modular root", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      expect(cipher.squareRoot(0)).toBe(0);
      expect(cipher.squareRoot(1)).toBe(1);
      expect(cipher.squareRoot(4)).toBe(2);
      expect(cipher.squareRoot(9)).toBe(3);
      expect(cipher.squareRoot(16)).toBe(4);
      expect(cipher.squareRoot(3)).toBe(5);
      expect(cipher.squareRoot(14)).toBe(6);
      expect(cipher.squareRoot(5)).toBe(7);
      expect(cipher.squareRoot(20)).toBe(8);
      expect(cipher.squareRoot(15)).toBe(9);
      expect(cipher.squareRoot(12)).toBe(10);
      expect(cipher.squareRoot(11)).toBe(11);
    });

    it("should verify getSquareRoots() enumerates all distinct roots modulo m", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      expect(cipher.getSquareRoots(0)).toEqual([0]);
      expect(cipher.getSquareRoots(1)).toEqual([1, 21]);
      expect(cipher.getSquareRoots(4)).toEqual([2, 20]);
      expect(cipher.getSquareRoots(9)).toEqual([3, 19]);
      expect(cipher.getSquareRoots(16)).toEqual([4, 18]);
      expect(cipher.getSquareRoots(3)).toEqual([5, 17]);
      expect(cipher.getSquareRoots(14)).toEqual([6, 16]);
      expect(cipher.getSquareRoots(5)).toEqual([7, 15]);
      expect(cipher.getSquareRoots(20)).toEqual([8, 14]);
      expect(cipher.getSquareRoots(15)).toEqual([9, 13]);
      expect(cipher.getSquareRoots(12)).toEqual([10, 12]);
      expect(cipher.getSquareRoots(11)).toEqual([11]);
      expect(cipher.getSquareRoots(2)).toEqual([]);
    });

    it("should verify hasSquareRoot() correctly identifies quadratic residues", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const quadraticResidues = [0, 1, 3, 4, 5, 9, 11, 12, 14, 15, 16, 20];
      const nonResidues = [2, 6, 7, 8, 10, 13, 17, 18, 19, 21];

      for (const qr of quadraticResidues) {
        expect(cipher.hasSquareRoot(qr)).toBe(true);
      }
      for (const nr of nonResidues) {
        expect(cipher.hasSquareRoot(nr)).toBe(false);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of and spread syntax", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const ciphertext = cipher.encrypt([1, 2, 3]);

      const spread = [...ciphertext];
      expect(spread).toEqual([1, 4, 9]);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([1, 4, 9]);
    });

    it("should allow cipher instance to be iterated over alphabet squares", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const allSquares = [...cipher];
      expect(allSquares.length).toBe(22);
      expect(allSquares[0]).toBe(0);
      expect(allSquares[1]).toBe(1);
      expect(allSquares[2]).toBe(4);
      expect(allSquares[3]).toBe(9);
      expect(allSquares[21]).toBe(1);
    });

    it("should support at() index lookups with positive and negative indices on cipher instance", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      expect(cipher.at(0)).toBe(0);
      expect(cipher.at(1)).toBe(1);
      expect(cipher.at(2)).toBe(4);
      expect(cipher.at(3)).toBe(9);
      expect(cipher.at(-1)).toBe(1); // 21^2 mod 22 = 1
      expect(cipher.at(-2)).toBe(4); // 20^2 mod 22 = 4
      expect(cipher.at(22)).toBeUndefined();
      expect(cipher.at(-23)).toBeUndefined();
    });

    it("should support fluent chaining on transform() result", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const plaintext = [1, 2, 3, 4];
      const chained = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22)
        .filter((v) => v > 2);

      expect(chained).toEqual([4, 9, 16]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary from toString()", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      expect(cipher.toString()).toBe("HadamardSquare(modulo=22)");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const json = cipher.toJSON();
      expect(json).toEqual({
        name: "HadamardSquare",
        modulo: 22,
        length: 22,
      });
    });

    it("should generate formatted ASCII diagnostic matrix representation from toDebugTable()", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const table = cipher.toDebugTable([1, 2, 3]);
      expect(typeof table).toBe("string");
      expect(table).toContain("HadamardSquare");
      expect(table).toContain("Modulo 22");
      expect(table).toContain("Index");
      expect(table).toContain("Square");
    });

    it("should generate default toDebugTable() when no vector is provided", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("HadamardSquare");
      expect(table).toContain("Modulo 22");
    });

    it("should support encryptDetailed and decryptDetailed result encapsulation", () => {
      const cipher = new HadamardSquare({ modulo: 22 });
      const encResult = cipher.encryptDetailed([1, 2, 3]);
      expect(encResult.ciphertext).toEqual([1, 4, 9]);
      expect(Object.isFrozen(encResult)).toBe(true);
      expect(Object.isFrozen(encResult.ciphertext)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual([1, 2, 3]);
      expect(Object.isFrozen(decResult)).toBe(true);
      expect(Object.isFrozen(decResult.plaintext)).toBe(true);
    });
  });
});
