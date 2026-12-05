import { describe, it, expect } from "bun:test";
import { MorseHomophonicFractionation } from "./morse-homophonic-fractionation.ts";
import {
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("MorseHomophonicFractionation (Pollux Cipher Quad)", () => {
  // Canonical partition of decimal digits 0..9 into 3 disjoint sets:
  // Dot: [1, 2, 3], Dash: [4, 5, 6], Separator: [7, 8, 9, 0]
  const sampleDotDigits: readonly number[] = [1, 2, 3];
  const sampleDashDigits: readonly number[] = [4, 5, 6];
  const sampleSepDigits: readonly number[] = [7, 8, 9, 0];

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
      });

      expect(cipher.dotDigits).toEqual(sampleDotDigits);
      expect(cipher.dashDigits).toEqual(sampleDashDigits);
      expect(cipher.sepDigits).toEqual(sampleSepDigits);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.dotDigits).toEqual(sampleDotDigits);
      expect(cipher.config.dashDigits).toEqual(sampleDashDigits);
      expect(cipher.config.sepDigits).toEqual(sampleSepDigits);
    });

    it("should instantiate via static factory create() method", () => {
      const cipher = MorseHomophonicFractionation.create({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
      });

      expect(cipher.dotDigits).toEqual(sampleDotDigits);
      expect(cipher.dashDigits).toEqual(sampleDashDigits);
      expect(cipher.sepDigits).toEqual(sampleSepDigits);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new MorseHomophonicFractionation(
        sampleDotDigits,
        sampleDashDigits,
        sampleSepDigits,
        22
      );

      expect(cipher.dotDigits).toEqual(sampleDotDigits);
      expect(cipher.dashDigits).toEqual(sampleDashDigits);
      expect(cipher.sepDigits).toEqual(sampleSepDigits);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = MorseHomophonicFractionation.create(
        sampleDotDigits,
        sampleDashDigits,
        sampleSepDigits
      );

      expect(cipher.dotDigits).toEqual(sampleDotDigits);
      expect(cipher.dashDigits).toEqual(sampleDashDigits);
      expect(cipher.sepDigits).toEqual(sampleSepDigits);
    });

    it("should instantiate with default canonical digit partition when called without configuration", () => {
      const cipher = new MorseHomophonicFractionation();

      expect(cipher.dotDigits.length).toBeGreaterThan(0);
      expect(cipher.dashDigits.length).toBeGreaterThan(0);
      expect(cipher.sepDigits.length).toBeGreaterThan(0);
      expect(cipher.modulus).toBe(22);

      const allDigits = [
        ...cipher.dotDigits,
        ...cipher.dashDigits,
        ...cipher.sepDigits,
      ].sort((a, b) => a - b);
      expect(allDigits).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    it("should throw VectorDimensionMismatchError on empty dotDigits", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [],
          dashDigits: [1, 2, 3, 4, 5],
          sepDigits: [6, 7, 8, 9, 0],
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError on empty dashDigits", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [1, 2, 3, 4, 5],
          dashDigits: [],
          sepDigits: [6, 7, 8, 9, 0],
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError on empty sepDigits", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [1, 2, 3, 4, 5],
          dashDigits: [6, 7, 8, 9, 0],
          sepDigits: [],
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError on overlapping digits between sets", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [1, 2, 3],
          dashDigits: [3, 4, 5], // 3 overlaps with dotDigits
          sepDigits: [6, 7, 8, 9, 0],
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError if total digits do not equal 10", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [1, 2],
          dashDigits: [3, 4],
          sepDigits: [5, 6, 7], // Missing 8, 9, 0
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError if any digit is out of decimal range [0..9]", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [1, 2, 10], // 10 out of bounds
          dashDigits: [3, 4, 5],
          sepDigits: [6, 7, 8, 9],
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError if any digit is negative", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [-1, 1, 2],
          dashDigits: [3, 4, 5],
          sepDigits: [6, 7, 8, 9],
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError if any digit is non-integer", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: [1.5, 2, 3],
          dashDigits: [4, 5, 6],
          sepDigits: [7, 8, 9, 0],
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw InvalidModulusError on modulus < 2", () => {
      expect(() => {
        new MorseHomophonicFractionation({
          dotDigits: sampleDotDigits,
          dashDigits: sampleDashDigits,
          sepDigits: sampleSepDigits,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy algebraic identity decrypt(encrypt(P)) === P for representative vectors in Z/22Z", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
      });

      const representativePlaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(representativePlaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(representativePlaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for all single alphabet elements [0..21]", () => {
      const cipher = new MorseHomophonicFractionation();

      for (let i = 0; i < 22; i++) {
        const pt = [i];
        const ct = cipher.encrypt(pt);
        const dt = cipher.decrypt(ct);
        expect(dt).toEqual(pt);
      }
    });

    it("should satisfy decrypt(encrypt(P)) === P across the entire 22-letter alphabet sequence", () => {
      const cipher = new MorseHomophonicFractionation();
      const allLetters = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(allLetters);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(allLetters);
    });

    it("should satisfy detailed result contracts encryptDetailed and decryptDetailed", () => {
      const cipher = new MorseHomophonicFractionation();
      const plaintext = [0, 5, 10, 15, 20];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all ciphertext elements are within valid residue boundaries [0..21]", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
      });

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThanOrEqual(9);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative input values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new MorseHomophonicFractionation();

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(MorseHomophonicFractionation.safeMod(-1, 22)).toBe(21);
      expect(MorseHomophonicFractionation.safeMod(-7, 22)).toBe(15);
    });

    it("should automatically normalize negative plaintext elements in encrypt()", () => {
      const cipher = new MorseHomophonicFractionation();
      // -1 in Z/22Z is 21 (Tav, Morse '-')
      const ciphertext = cipher.encrypt([-1]);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual([21]);
    });

    it("should normalize multiple shifted plaintext elements", () => {
      const cipher = new MorseHomophonicFractionation();
      const shifted = [-22, -21, -1, 22, 23];
      const expected = [0, 1, 21, 0, 1];

      const ciphertext = cipher.encrypt(shifted);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(expected);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively copy and freeze digit configuration arrays", () => {
      const mutableDots = [1, 2, 3];
      const mutableDashes = [4, 5, 6];
      const mutableSeps = [7, 8, 9, 0];

      const cipher = new MorseHomophonicFractionation({
        dotDigits: mutableDots,
        dashDigits: mutableDashes,
        sepDigits: mutableSeps,
      });

      mutableDots.push(99);
      mutableDashes[0] = 99;
      mutableSeps.pop();

      expect(cipher.dotDigits).toEqual([1, 2, 3]);
      expect(cipher.dashDigits).toEqual([4, 5, 6]);
      expect(cipher.sepDigits).toEqual([7, 8, 9, 0]);

      expect(Object.isFrozen(cipher.dotDigits)).toBe(true);
      expect(Object.isFrozen(cipher.dashDigits)).toBe(true);
      expect(Object.isFrozen(cipher.sepDigits)).toBe(true);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new MorseHomophonicFractionation();
      const plaintext = [1, 13, 20];

      const ciphertext = cipher.encrypt(plaintext);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform(plaintext);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new MorseHomophonicFractionation();
      const input = [1, 13, 20, 12];
      const inputCopy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(inputCopy);

      const ciphertext = cipher.encrypt(input);
      const ciphertextCopy = [...ciphertext];

      cipher.decrypt(ciphertext);
      expect(ciphertext).toEqual(ciphertextCopy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty plaintext array [] gracefully returning empty []", () => {
      const cipher = new MorseHomophonicFractionation();

      const encResult = cipher.encrypt([]);
      expect(encResult).toEqual([]);
      expect(Object.isFrozen(encResult)).toBe(true);

      const decResult = cipher.decrypt([]);
      expect(decResult).toEqual([]);
      expect(Object.isFrozen(decResult)).toBe(true);
    });

    it("should handle single character vector [5] (Vav, Morse '.')", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: [1, 2],
        dashDigits: [3, 4],
        sepDigits: [5, 6, 7, 8, 9, 0],
      });

      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext.length).toBe(1);
      // Dot should be mapped to dotDigits (1 or 2)
      expect(cipher.dotDigits.includes(ciphertext[0]!)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5]);
    });

    it("should throw UnmappedNumberError on non-integer plaintext elements", () => {
      const cipher = new MorseHomophonicFractionation();

      expect(() => {
        cipher.encrypt([1.5]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError during decryption on unmapped ciphertext digits", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: [1, 2, 3],
        dashDigits: [4, 5, 6],
        sepDigits: [7, 8, 9, 0],
      });

      expect(() => {
        cipher.decrypt([15]); // 15 is not in 0..9
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError on malformed Morse sequence during decryption", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: [1],
        dashDigits: [2],
        sepDigits: [3, 4, 5, 6, 7, 8, 9, 0],
      });

      // Morse sequence '------' (six dashes) does not map to any letter in canonical table
      const malformedCiphertext = [2, 2, 2, 2, 2, 2];
      expect(() => {
        cipher.decrypt(malformedCiphertext);
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy mathematical disjointness and union condition: D_dot U D_dash U D_sep = {0..9}", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: [1, 2, 3],
        dashDigits: [4, 5, 6],
        sepDigits: [7, 8, 9, 0],
      });

      const dotSet = new Set(cipher.dotDigits);
      const dashSet = new Set(cipher.dashDigits);
      const sepSet = new Set(cipher.sepDigits);

      // Disjointness
      for (const d of dotSet) {
        expect(dashSet.has(d)).toBe(false);
        expect(sepSet.has(d)).toBe(false);
      }
      for (const d of dashSet) {
        expect(sepSet.has(d)).toBe(false);
      }

      // Exact union {0..9}
      const all = new Set([...dotSet, ...dashSet, ...sepSet]);
      expect(all.size).toBe(10);
      for (let i = 0; i <= 9; i++) {
        expect(all.has(i)).toBe(true);
      }
    });

    it("should correctly convert Morse symbols to partitioned digits and invert back", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: [1, 2],
        dashDigits: [3, 4],
        sepDigits: [5, 6, 7, 8, 9, 0],
      });

      expect(cipher.invertDigit(1)).toBe(".");
      expect(cipher.invertDigit(2)).toBe(".");
      expect(cipher.invertDigit(3)).toBe("-");
      expect(cipher.invertDigit(4)).toBe("-");
      expect(cipher.invertDigit(5)).toBe("x");
      expect(cipher.invertDigit(0)).toBe("x");
    });

    it("should transform text to Morse code with letter separator x and word separator xx", () => {
      const cipher = new MorseHomophonicFractionation();

      // Test textToMorse and morseToText
      const morse = cipher.textToMorse("א ב");
      // א = .-, space = xx, ב = -... => .-xx-...
      expect(morse).toBe(".-xx-...");

      const recoveredText = cipher.morseToText(morse);
      expect(recoveredText).toBe("א ב");
    });

    it("should encrypt and decrypt string text preserving word boundaries", () => {
      const cipher = new MorseHomophonicFractionation();
      const text = "שלום עולם";
      const ciphertext = cipher.encryptText(text);
      const decryptedText = cipher.decryptText(ciphertext);

      expect(decryptedText).toBe(text);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext to be iterated with native for...of and spread syntax", () => {
      const cipher = new MorseHomophonicFractionation();
      const plaintext = [1, 13, 20];
      const ciphertext = cipher.encrypt(plaintext);

      const iterated: number[] = [];
      for (const val of ciphertext) {
        iterated.push(val);
      }
      expect(iterated).toEqual([...ciphertext]);
    });

    it("should support native .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new MorseHomophonicFractionation();
      const ciphertext = cipher.encrypt([1, 13, 20]);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(9999)).toBeUndefined();
    });

    it("should allow the cipher instance itself to be iterated yielding digit partition arrays", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
      });

      const partitions = [...cipher];
      expect(partitions.length).toBe(3);
      expect(partitions[0]).toEqual(sampleDotDigits);
      expect(partitions[1]).toEqual(sampleDashDigits);
      expect(partitions[2]).toEqual(sampleSepDigits);
    });

    it("should support cipher.at() with positive and negative indices", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
      });

      expect(cipher.at(0)).toEqual(sampleDotDigits);
      expect(cipher.at(1)).toEqual(sampleDashDigits);
      expect(cipher.at(2)).toEqual(sampleSepDigits);
      expect(cipher.at(-1)).toEqual(sampleSepDigits);
      expect(cipher.at(-2)).toEqual(sampleDashDigits);
      expect(cipher.at(-3)).toEqual(sampleDotDigits);
      expect(cipher.at(5)).toBeUndefined();
    });

    it("should support fluent transformation pipeline chaining", () => {
      const cipher = new MorseHomophonicFractionation();
      const plaintext = [1, 13, 20, 12, 11, 4];

      const transformed: readonly number[] = cipher
        .transform(plaintext)
        .map((v: number) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual(cipher.encrypt(plaintext));
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format clean diagnostic summary with toString()", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
        modulus: 22,
      });

      const str = cipher.toString();
      expect(str).toContain("MorseHomophonicFractionation");
      expect(str).toContain("dotDigits=[1, 2, 3]");
      expect(str).toContain("dashDigits=[4, 5, 6]");
      expect(str).toContain("sepDigits=[7, 8, 9, 0]");
      expect(str).toContain("modulus=22");
    });

    it("should serialize cipher configuration state into a JSON-compatible record", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
        modulus: 22,
      });

      const json = cipher.toJSON();
      expect(json).toEqual({
        dotDigits: [1, 2, 3],
        dashDigits: [4, 5, 6],
        sepDigits: [7, 8, 9, 0],
        modulus: 22,
      });
    });

    it("should format multi-line ASCII diagnostic table with toDebugTable()", () => {
      const cipher = new MorseHomophonicFractionation({
        dotDigits: sampleDotDigits,
        dashDigits: sampleDashDigits,
        sepDigits: sampleSepDigits,
        modulus: 22,
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("MorseHomophonicFractionation");
      expect(table).toContain("Symbol | Digits");
      expect(table).toContain(".      | 1, 2, 3");
      expect(table).toContain("-      | 4, 5, 6");
      expect(table).toContain("x      | 7, 8, 9, 0");
    });
  });
});
