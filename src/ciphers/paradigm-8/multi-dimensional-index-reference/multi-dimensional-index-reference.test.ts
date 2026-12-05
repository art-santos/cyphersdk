/**
 * @file multi-dimensional-index-reference.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/multi-dimensional-index-reference
 * @description
 * Exhaustive outside-in BDD test suite verifying the Multi-Dimensional Index Reference Quad
 * (Book / Beale Cipher) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { MultiDimensionalIndexReference } from "./multi-dimensional-index-reference.ts";
import type { MultiDimensionalIndexConfig } from "./multi-dimensional-index-reference.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("MultiDimensionalIndexReference (Book / Beale Quad)", () => {
  // Standard 22-word test corpus where word i starts with letter index i
  const standardHebrewCorpus: readonly (readonly number[])[] = Object.freeze([
    [0, 10, 20],   // 0: Alef
    [1, 5, 9],     // 1: Bet
    [2, 7, 14],    // 2: Gimel
    [3, 8, 15],    // 3: Dalet
    [4, 11, 18],   // 4: He
    [5, 12, 19],   // 5: Vav
    [6, 13, 1],    // 6: Zayin
    [7, 14, 2],    // 7: Het
    [8, 16, 3],    // 8: Tet
    [9, 17, 4],    // 9: Yod
    [10, 18, 5],   // 10: Kaf
    [11, 19, 6],   // 11: Lamed
    [12, 20, 7],   // 12: Mem
    [13, 21, 8],   // 13: Nun
    [14, 0, 9],    // 14: Samekh
    [15, 1, 10],   // 15: Ayin
    [16, 2, 11],   // 16: Pe
    [17, 3, 12],   // 17: Tsadi
    [18, 4, 13],   // 18: Qof
    [19, 5, 14],   // 19: Resh
    [20, 6, 15],   // 20: Shin
    [21, 7, 16],   // 21: Tav
  ]);

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
        modulus: 22,
      });

      expect(cipher.corpusWords.length).toBe(22);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.corpusWords.length).toBe(22);
      expect(cipher.config.modulus).toBe(22);
    });

    it("should default modulus to 22 when omitted in configuration", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });

      expect(cipher.corpusWords.length).toBe(22);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = MultiDimensionalIndexReference.create({
        corpusWords: standardHebrewCorpus,
        modulus: 22,
      });

      expect(cipher.corpusWords.length).toBe(22);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new MultiDimensionalIndexReference(standardHebrewCorpus, 22);

      expect(cipher.corpusWords.length).toBe(22);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = MultiDimensionalIndexReference.create(standardHebrewCorpus);

      expect(cipher.corpusWords.length).toBe(22);
      expect(cipher.modulus).toBe(22);
    });

    it("should throw MatrixDimensionError when corpusWords is empty or not an array", () => {
      expect(() => new MultiDimensionalIndexReference({ corpusWords: [] })).toThrow(
        MatrixDimensionError
      );
      expect(
        () =>
          new MultiDimensionalIndexReference(
            null as unknown as MultiDimensionalIndexConfig
          )
      ).toThrow(MatrixDimensionError);
      expect(
        () =>
          new MultiDimensionalIndexReference(
            "invalid" as unknown as MultiDimensionalIndexConfig
          )
      ).toThrow(MatrixDimensionError);
      expect(() => new MultiDimensionalIndexReference([] as readonly (readonly number[])[])).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when any word in corpusWords is empty or not an array", () => {
      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: [[] as readonly number[]],
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: [[1, 2], [] as readonly number[]],
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: [123 as unknown as readonly number[]],
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when any word in corpusWords contains non-integers or NaN", () => {
      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: [[NaN, 1]],
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: [[1.5, 2]],
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: [[1, Infinity]],
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw MatrixDimensionError when config object does not have corpusWords", () => {
      const emptyConfig = {} as unknown as MultiDimensionalIndexConfig;
      expect(() => new MultiDimensionalIndexReference(emptyConfig)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: standardHebrewCorpus,
            modulus: 1,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: standardHebrewCorpus,
            modulus: -2,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new MultiDimensionalIndexReference({
            corpusWords: standardHebrewCorpus,
            modulus: 22.5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw MatrixDimensionError when non-array is passed to encrypt or decrypt", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const invalid = null as unknown as readonly number[];
      expect(() => cipher.encrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.decrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.transform(invalid)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when input vector contains NaN or non-integer", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      expect(() => cipher.encrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2.5, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, Infinity, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, -1.5, 3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypting a letter not found in corpus", () => {
      const smallCorpus = [[1, 2], [2, 3]]; // Only letters 1 and 2
      const cipher = new MultiDimensionalIndexReference({ corpusWords: smallCorpus });
      expect(() => cipher.encrypt([5])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting an out-of-bounds corpus index", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      expect(() => cipher.decrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([100])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P on canonical sample vector", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const plaintext = [1, 13, 20, 12, 11, 4]; // Hebrew letter indices in Z/22Z

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across full Hebrew alphabet residues [0..21]", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const allResidues = Array.from({ length: 22 }, (_, i) => i);

      const ciphertext = cipher.encrypt(allResidues);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(allResidues);
    });

    it("should satisfy roundtrip identity when corpus has multiple words starting with same letter", () => {
      const richCorpus: readonly (readonly number[])[] = [
        [1, 2],      // word 0 starts with 1
        [1, 99],     // word 1 also starts with 1
        [4, 10],     // word 2 starts with 4
        [4, 88, 77], // word 3 also starts with 4
        [12, 3],     // word 4 starts with 12
      ];
      const cipher = new MultiDimensionalIndexReference({ corpusWords: richCorpus });
      const plaintext = [1, 4, 12, 4, 1];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity via encryptDetailed and decryptDetailed", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const plaintext = [2, 4, 6, 8, 10, 12, 14, 16];

      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all decrypted elements are within valid residue boundaries [0..21]", () => {
      const corpusWithLargeValues = [
        [45, 1],  // 45 mod 22 = 1
        [-1, 2],  // -1 mod 22 = 21
        [66, 3],  // 66 mod 22 = 0
      ];
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: corpusWithLargeValues,
        modulus: 22,
      });

      const decrypted = cipher.decrypt([0, 1, 2]);

      expect(decrypted).toEqual([1, 21, 0]);
      for (const val of decrypted) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThanOrEqual(21);
      }
    });

    it("should normalize negative input values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(MultiDimensionalIndexReference.safeMod(-1, 22)).toBe(21);
      expect(MultiDimensionalIndexReference.safeMod(-7, 22)).toBe(15);
    });

    it("should automatically normalize negative plaintext elements in encrypt()", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      // -1 normalizes to 21 (word 21), 3 stays 3 (word 3)
      const ciphertext = cipher.encrypt([-1, 3]);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual([21, 3]);
    });

    it("should normalize multiple shifted plaintext elements", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const shifted = [-22, -21, -1, 22, 23, 45];
      const expected = [0, 1, 21, 0, 1, 1];

      const ciphertext = cipher.encrypt(shifted);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(expected);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should return deeply frozen arrays from encrypt and decrypt", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const input = [1, 2, 3, 4, 5, 6];

      const ciphertext = cipher.encrypt(input);
      const decrypted = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.corpusWords)).toBe(true);
    });

    it("should not mutate the original input array passed to encrypt()", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const original = [1, 13, 20, 12, 11, 4];
      const copy = [...original];

      cipher.encrypt(original);

      expect(original).toEqual(copy);
    });

    it("should remain unaffected if caller mutates original corpus array after instantiation", () => {
      const mutableCorpus: number[][] = [
        [1, 2],
        [3, 4],
      ];
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: mutableCorpus,
      });

      mutableCorpus[0] = [99, 99];
      mutableCorpus.push([5, 6]);

      expect(cipher.corpusWords.length).toBe(2);
      expect(cipher.corpusWords[0]![0]).toBe(1);
    });

    it("should remain unaffected if caller mutates an array after passing it to encrypt", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const mutable = [1, 2, 3, 4];
      const ciphertext1 = cipher.encrypt(mutable);

      mutable.push(5, 6);
      const ciphertext2 = cipher.encrypt([1, 2, 3, 4]);

      expect(ciphertext1).toEqual(ciphertext2);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty array when encrypting or decrypting empty vector []", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });

      expect(cipher.encrypt([])).toEqual([]);
      expect(cipher.decrypt([])).toEqual([]);
      expect(cipher.transform([])).toEqual([]);
    });

    it("should handle single-character vector [5] gracefully", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });

      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext.length).toBe(1);
      expect(cipher.decrypt(ciphertext)).toEqual([5]);
    });

    it("should handle corpus words of single character length", () => {
      const singleCharCorpus = [[1], [13], [20]];
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: singleCharCorpus,
      });

      const ciphertext = cipher.encrypt([1, 13, 20]);
      expect(ciphertext).toEqual([0, 1, 2]);
      expect(cipher.decrypt(ciphertext)).toEqual([1, 13, 20]);
    });

    it("should handle corpus words of long length", () => {
      const longWordsCorpus = [
        [7, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        [18, 20, 21, 22, 23, 24],
      ];
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: longWordsCorpus,
      });

      const ciphertext = cipher.encrypt([7, 18]);
      expect(ciphertext).toEqual([0, 1]);
      expect(cipher.decrypt(ciphertext)).toEqual([7, 18]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should assert transformation matches exact mathematical specification: p_i = Corpus[w_i][0] mod m", () => {
      const corpus: readonly (readonly number[])[] = [
        [10, 99, 100], // index 0
        [15, 88],      // index 1
        [3, 77, 66],   // index 2
        [21, 55],      // index 3
      ];
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: corpus,
        modulus: 22,
      });

      // Decrypting arbitrary word indices [2, 0, 3, 1]
      const ciphertext = [2, 0, 3, 1];
      const decrypted = cipher.decrypt(ciphertext);

      // Verify each p_i is Corpus[w_i][0] mod 22
      for (let i = 0; i < ciphertext.length; i++) {
        const w_i = ciphertext[i]!;
        const expectedLetter = ((corpus[w_i]![0]! % 22) + 22) % 22;
        expect(decrypted[i]).toBe(expectedLetter);
      }
      expect(decrypted).toEqual([3, 10, 21, 15]);
    });

    it("should assert plaintext letters are encoded by indices of words whose initial character matches", () => {
      const corpus: readonly (readonly number[])[] = [
        [5, 1],   // index 0 -> starts with 5
        [12, 2],  // index 1 -> starts with 12
        [5, 3],   // index 2 -> also starts with 5
        [8, 4],   // index 3 -> starts with 8
      ];
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: corpus,
      });

      // Encrypting [5, 12, 8]
      const ciphertext = cipher.encrypt([5, 12, 8]);

      // Every ciphertext index must point to a word starting with the corresponding plaintext letter
      expect(cipher.corpusWords[ciphertext[0]!]![0]).toBe(5);
      expect(cipher.corpusWords[ciphertext[1]!]![0]).toBe(12);
      expect(cipher.corpusWords[ciphertext[2]!]![0]).toBe(8);

      // Decrypting retrieves original plaintext
      expect(cipher.decrypt(ciphertext)).toEqual([5, 12, 8]);
    });

    it("should work with custom modulus (e.g. English alphabet modulus 26)", () => {
      const englishCorpus = [
        [0, 1],  // 'A' = 0
        [1, 2],  // 'B' = 1
        [2, 3],  // 'C' = 2
        [25, 4], // 'Z' = 25
      ];
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: englishCorpus,
        modulus: 26,
      });

      const ciphertext = cipher.encrypt([0, 25, 1]);
      expect(ciphertext).toEqual([0, 3, 1]);
      expect(cipher.decrypt(ciphertext)).toEqual([0, 25, 1]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of loops and spread syntax", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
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
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(999)).toBeUndefined();
    });

    it("should allow cipher instance itself to be iterated yielding corpus words", () => {
      const corpus = [[1, 2], [3, 4], [5, 6]];
      const cipher = new MultiDimensionalIndexReference({ corpusWords: corpus });
      const words = [...cipher];

      expect(words).toEqual(corpus);
    });

    it("should support cipher.at() with positive and negative word indices", () => {
      const corpus = [[1, 2], [3, 4], [5, 6]];
      const cipher = new MultiDimensionalIndexReference({ corpusWords: corpus });

      expect(cipher.at(0)).toEqual([1, 2]);
      expect(cipher.at(2)).toEqual([5, 6]);
      expect(cipher.at(-1)).toEqual([5, 6]);
      expect(cipher.at(-2)).toEqual([3, 4]);
      expect(cipher.at(10)).toBeUndefined();
    });

    it("should support fluent chaining via transform()", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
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
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
        modulus: 22,
      });

      const str = cipher.toString();
      expect(str).toContain("MultiDimensionalIndexReference");
      expect(str).toContain("corpusWords=22");
      expect(str).toContain("modulus=22");
    });

    it("should serialize cipher configuration state into a JSON-compatible record", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: [[1, 2], [3, 4]],
        modulus: 22,
      });

      const json = cipher.toJSON();
      expect(json.corpusWords).toEqual([[1, 2], [3, 4]]);
      expect(json.modulus).toBe(22);
    });

    it("should generate diagnostic ASCII matrix representation with toDebugTable()", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });
      const plaintext = [1, 13, 20];

      const table = cipher.toDebugTable(plaintext);
      expect(table).toContain("MultiDimensionalIndexReference");
      expect(table).toContain("words=22");
      expect(table).toContain("Index");
      expect(table).toContain("Value");
    });

    it("should generate default toDebugTable() when vector is not provided", () => {
      const cipher = new MultiDimensionalIndexReference({
        corpusWords: standardHebrewCorpus,
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("MultiDimensionalIndexReference");
      expect(table).toContain("Total Corpus Words: 22");
    });
  });
});
