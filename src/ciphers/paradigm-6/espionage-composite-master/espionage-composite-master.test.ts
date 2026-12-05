import { describe, it, expect } from "bun:test";
import { EspionageCompositeMaster } from "./espionage-composite-master.ts";
import type { EspionageCompositeConfig } from "./espionage-composite-master.types.ts";
import type { StraddlingCheckerboardDefinition } from "../prefix-free-fractionating-compression/index.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("EspionageCompositeMaster (The VIC Cipher Quad)", () => {
  // Canonical 10-column Straddling Checkerboard
  // 0..27 distinct symbols:
  // Row 0: 0, 1, (null), 2, 3, 4, (null), 5, 6, 7  (8 symbols)
  // Row 1: 8, 9, 10, 11, 12, 13, 14, 15, 16, 17   (10 symbols)
  // Row 2: 18, 19, 20, 21, 22, 23, 24, 25, 26, 27 (10 symbols)
  const canonicalBoard: StraddlingCheckerboardDefinition = {
    row0: [0, 1, null, 2, 3, 4, null, 5, 6, 7],
    escapeIndices: [2, 6],
    row1: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    row2: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
  };

  const sampleDate = 19530913;
  const samplePersonalNumber = 13;
  const samplePhrase: readonly number[] = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21];
  const sampleKey1: readonly number[] = [3, 1, 4, 2];
  const sampleKey2: readonly number[] = [2, 0, 1];
  const sampleTranspositionKeys: readonly [readonly number[], readonly number[]] = [
    sampleKey1,
    sampleKey2,
  ];

  const validConfig: EspionageCompositeConfig = {
    date: sampleDate,
    personalNumber: samplePersonalNumber,
    phrase: samplePhrase,
    checkerboard: canonicalBoard,
    transpositionKeys: sampleTranspositionKeys,
    modulus: 22,
  };

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      expect(cipher.date).toBe(sampleDate);
      expect(cipher.personalNumber).toBe(samplePersonalNumber);
      expect(cipher.phrase).toEqual(samplePhrase);
      expect(cipher.checkerboard.escapeIndices).toEqual([2, 6]);
      expect(cipher.transpositionKeys).toEqual(sampleTranspositionKeys);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.date).toBe(sampleDate);
    });

    it("should instantiate via static factory create() method with config object", () => {
      const cipher = EspionageCompositeMaster.create(validConfig);

      expect(cipher.date).toBe(sampleDate);
      expect(cipher.modulus).toBe(22);
      expect(cipher.transpositionKeys).toEqual(sampleTranspositionKeys);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new EspionageCompositeMaster(
        sampleDate,
        samplePersonalNumber,
        samplePhrase,
        canonicalBoard,
        sampleTranspositionKeys,
        28
      );

      expect(cipher.date).toBe(sampleDate);
      expect(cipher.modulus).toBe(28);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = EspionageCompositeMaster.create(
        sampleDate,
        samplePersonalNumber,
        samplePhrase,
        canonicalBoard,
        sampleTranspositionKeys
      );

      expect(cipher.modulus).toBe(22);
    });

    it("should throw VectorDimensionMismatchError on empty phrase", () => {
      expect(() => {
        new EspionageCompositeMaster({
          ...validConfig,
          phrase: [],
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw MatrixDimensionError on empty transposition keys", () => {
      expect(() => {
        new EspionageCompositeMaster({
          ...validConfig,
          transpositionKeys: [[], [1, 2]],
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new EspionageCompositeMaster({
          ...validConfig,
          transpositionKeys: [[1, 2], []],
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw InvalidModulusError on invalid modulus (< 2)", () => {
      expect(() => {
        new EspionageCompositeMaster({
          ...validConfig,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw MatrixDimensionError on ragged checkerboard rows", () => {
      expect(() => {
        new EspionageCompositeMaster({
          ...validConfig,
          checkerboard: {
            row0: [0, 1, null, 2, 3, 4, null, 5, 6, 7],
            escapeIndices: [2, 6],
            row1: [8, 9, 10], // ragged
            row2: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
          },
        });
      }).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should verify algebraic identity: decrypt(encrypt(P)) === P for Hebrew plaintext", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const plaintext = [1, 13, 20, 12, 11, 4];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should verify reversibility over various plaintext lengths", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      const vectors = [
        [0],
        [1, 2],
        [0, 8, 1, 18],
        [1, 13, 20, 12, 11, 4, 14, 9],
        [7, 15, 21, 3, 10, 19, 0, 1, 2, 5, 6],
      ];

      for (const p of vectors) {
        const c = cipher.encrypt(p);
        const d = cipher.decrypt(c);
        expect(d).toEqual(p);
      }
    });

    it("should verify reversibility with repeated symbols", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const plaintext = [1, 1, 1, 20, 20, 12, 12, 12];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should assert that all enciphered digits satisfy 0 <= c_i <= 9 (hence c_i in [0..21])", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21, 5, 8];

      const ciphertext = cipher.encrypt(plaintext);
      for (const digit of ciphertext) {
        expect(digit).toBeGreaterThanOrEqual(0);
        expect(digit).toBeLessThanOrEqual(9);
        expect(digit).toBeLessThanOrEqual(21);
      }
    });

    it("should normalize negative plaintext numbers via safe ring modulo ((n % 22) + 22) % 22", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      // -21 mod 22 = 1, -9 mod 22 = 13, -2 mod 22 = 20
      const negativePlaintext = [-21, -9, -2];
      const normalizedPlaintext = [1, 13, 20];

      const c1 = cipher.encrypt(negativePlaintext);
      const c2 = cipher.encrypt(normalizedPlaintext);

      expect(c1).toEqual(c2);
    });

    it("should provide safeMod helper method producing canonical positive residues", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(25)).toBe(3);
      expect(EspionageCompositeMaster.safeMod(-1, 22)).toBe(21);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not mutate internal state when configuration arrays are modified post-construction", () => {
      const mutablePhrase = [1, 13, 20, 12];
      const mutableKey1 = [3, 1, 4, 2];
      const mutableKey2 = [2, 0, 1];

      const cipher = new EspionageCompositeMaster({
        date: 12345,
        personalNumber: 7,
        phrase: mutablePhrase,
        checkerboard: canonicalBoard,
        transpositionKeys: [mutableKey1, mutableKey2],
      });

      mutablePhrase.push(99);
      mutableKey1.push(99);
      mutableKey2.push(99);

      expect(cipher.phrase).toEqual([1, 13, 20, 12]);
      expect(cipher.transpositionKeys[0]).toEqual([3, 1, 4, 2]);
      expect(cipher.transpositionKeys[1]).toEqual([2, 0, 1]);
    });

    it("should return frozen arrays from encrypt and decrypt without mutating input vectors", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const plaintext = [1, 13, 20];
      const inputCopy = [...plaintext];

      const ciphertext = cipher.encrypt(plaintext);

      expect(plaintext).toEqual(inputCopy);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should return detailed result objects with frozen arrays", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const plaintext = [1, 13, 20];

      const encResult = cipher.encryptDetailed(plaintext);
      expect(Object.isFrozen(encResult.ciphertext)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(Object.isFrozen(decResult.plaintext)).toBe(true);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty array for empty plaintext input", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      const ciphertext = cipher.encrypt([]);
      expect(ciphertext).toEqual([]);

      const decrypted = cipher.decrypt([]);
      expect(decrypted).toEqual([]);
    });

    it("should handle single character vector correctly", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      const single = [5];
      const ciphertext = cipher.encrypt(single);
      expect(ciphertext.length).toBeGreaterThanOrEqual(1);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(single);
    });

    it("should throw UnmappedNumberError on character outside checkerboard alphabet", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      expect(() => {
        cipher.encrypt([999]);
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy mathematical specification: C = T2 o T1(Mod10Add(Checkerboard(P), LaggedFib(K)))", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const plaintext = [1, 13, 20, 12];

      // 1. Fractionate via Checkerboard
      // 1 is in row0 at index 1 -> [1]
      // 13 is in row1 at index 5 -> [2, 5]
      // 20 is in row2 at index 2 -> [6, 2]
      // 12 is in row1 at index 4 -> [2, 4]
      // Fractionated digits: [1, 2, 5, 6, 2, 2, 4] (length 7)
      expect(cipher.projectCharacter(1)).toEqual([1]);
      expect(cipher.projectCharacter(13)).toEqual([2, 5]);
      expect(cipher.projectCharacter(20)).toEqual([6, 2]);
      expect(cipher.projectCharacter(12)).toEqual([2, 4]);

      // 2. Generate Lagged Fibonacci keystream of length 7
      const keystream = cipher.generateKeystream(7);
      expect(keystream.length).toBe(7);
      for (const k of keystream) {
        expect(k).toBeGreaterThanOrEqual(0);
        expect(k).toBeLessThanOrEqual(9);
      }

      // 3. Encrypt and decrypt roundtrip
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(7);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should verify Lagged Fibonacci PRNG recurrence K_i = (K_{i-1} + K_{i-10}) mod 10 for i >= 10", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const keystream = cipher.generateKeystream(25);

      expect(keystream.length).toBe(25);
      for (let i = 10; i < 25; i++) {
        const expected = (keystream[i - 1]! + keystream[i - 10]!) % 10;
        expect(keystream[i]).toBe(expected);
      }
    });

    it("should provide hasCharacter query method", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      expect(cipher.hasCharacter(0)).toBe(true);
      expect(cipher.hasCharacter(13)).toBe(true);
      expect(cipher.hasCharacter(27)).toBe(true);
      expect(cipher.hasCharacter(999)).toBe(false);
    });

    it("should provide invertDigits helper method", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      expect(cipher.invertDigits([1])).toBe(1);
      expect(cipher.invertDigits([2, 5])).toBe(13);
      expect(cipher.invertDigits([6, 2])).toBe(20);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext to be iterated with native for...of and spread syntax", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const ciphertext = cipher.encrypt([1, 13, 20]);

      const gathered: number[] = [];
      for (const digit of ciphertext) {
        gathered.push(digit);
      }
      expect(gathered).toEqual([...ciphertext]);
    });

    it("should allow at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const ciphertext = cipher.encrypt([1, 13, 20]);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
    });

    it("should support fluent chaining via transform() method", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const plaintext = [1, 13, 20];

      const mapped = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22);

      expect(mapped).toEqual([...cipher.encrypt(plaintext)]);
    });

    it("should allow cipher instance iteration over transposition keys and at() access", () => {
      const cipher = new EspionageCompositeMaster(validConfig);

      const keys: (readonly number[])[] = [];
      for (const k of cipher) {
        keys.push(k);
      }
      expect(keys.length).toBe(2);
      expect(keys[0]).toEqual(sampleKey1);
      expect(keys[1]).toEqual(sampleKey2);

      expect(cipher.at(0)).toEqual(sampleKey1);
      expect(cipher.at(1)).toEqual(sampleKey2);
      expect(cipher.at(-1)).toEqual(sampleKey2);
      expect(cipher.at(2)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary from toString()", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const str = cipher.toString();

      expect(str).toContain("EspionageCompositeMaster");
      expect(str).toContain("date=19530913");
      expect(str).toContain("personal=13");
      expect(str).toContain("modulus=22");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const json = cipher.toJSON();

      expect(json.date).toBe(sampleDate);
      expect(json.personalNumber).toBe(samplePersonalNumber);
      expect(json.phrase).toEqual([...samplePhrase]);
      expect(json.modulus).toBe(22);
      expect(json.transpositionKeys).toBeDefined();
    });

    it("should generate formatted ASCII table from toDebugTable()", () => {
      const cipher = new EspionageCompositeMaster(validConfig);
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("EspionageCompositeMaster");
      expect(table).toContain("Straddling Checkerboard");
      expect(table).toContain("Transposition Keys");
    });
  });
});
