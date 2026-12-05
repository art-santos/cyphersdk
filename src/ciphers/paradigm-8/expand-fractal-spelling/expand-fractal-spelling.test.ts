import { describe, it, expect } from "bun:test";
import {
  ExpandFractalSpelling,
  DEFAULT_HEBREW_SPELLING_TABLE,
} from "./expand-fractal-spelling.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  MatrixDimensionError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  ExpandFractalSpellingConfig,
} from "./expand-fractal-spelling.types.ts";

describe("TB-84: ExpandFractalSpelling (Miluy Plene Spelling Expansion)", () => {
  // Simple custom spelling table for isolated deterministic tests
  // 0 -> [0, 1]
  // 1 -> [1, 2]
  // 2 -> [2, 0]
  const miniTable: Readonly<Record<number, readonly number[]>> = Object.freeze({
    0: Object.freeze([0, 1]),
    1: Object.freeze([1, 2]),
    2: Object.freeze([2, 0]),
  });

  const sampleConfig: ExpandFractalSpellingConfig = Object.freeze({
    spellingTable: DEFAULT_HEBREW_SPELLING_TABLE,
    depth: 1,
    alphabetSize: 22,
  });

  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate from valid configuration object and initialize state", () => {
      const cipher = new ExpandFractalSpelling(sampleConfig);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.depth).toBe(1);
      expect(cipher.spellingTable).toBeDefined();
      expect(Object.keys(cipher.spellingTable).length).toBe(22);
      expect(cipher.config.depth).toBe(1);
      expect(cipher.config.alphabetSize).toBe(22);
    });

    it("should instantiate with default configuration when no params passed", () => {
      const cipher = new ExpandFractalSpelling();
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.depth).toBe(1);
      expect(Object.keys(cipher.spellingTable).length).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new ExpandFractalSpelling(miniTable, 2, 3);
      expect(cipher.alphabetSize).toBe(3);
      expect(cipher.depth).toBe(2);
      expect(Object.keys(cipher.spellingTable).length).toBe(3);
    });

    it("should instantiate via static create() factory method with config", () => {
      const cipher = ExpandFractalSpelling.create(sampleConfig);
      expect(cipher).toBeInstanceOf(ExpandFractalSpelling);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.depth).toBe(1);
    });

    it("should instantiate via static create() factory method with positional parameters", () => {
      const cipher = ExpandFractalSpelling.create(miniTable, 2, 3);
      expect(cipher).toBeInstanceOf(ExpandFractalSpelling);
      expect(cipher.alphabetSize).toBe(3);
      expect(cipher.depth).toBe(2);
    });

    it("should throw MatrixDimensionError if spelling table is empty object", () => {
      expect(() => new ExpandFractalSpelling({ spellingTable: {} })).toThrow(
        MatrixDimensionError
      );
      expect(
        () =>
          new ExpandFractalSpelling(
            {} as Readonly<Record<number, readonly number[]>>
          )
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError if spellingTable is not an object", () => {
      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: "invalid" as unknown as Readonly<
              Record<number, readonly number[]>
            >,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw VectorDimensionMismatchError if an entry in spellingTable is empty", () => {
      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: {
              0: [],
            },
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError if depth is less than 1 or non-integer", () => {
      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: miniTable,
            depth: 0,
          })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: miniTable,
            depth: -2,
          })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: miniTable,
            depth: 1.5,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError if alphabetSize is less than 2 or non-integer", () => {
      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: miniTable,
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: miniTable,
            alphabetSize: -5,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: miniTable,
            alphabetSize: 2.5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError if a key or sequence element is out of bounds", () => {
      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: {
              30: [0, 1], // key 30 >= alphabetSize 22
            },
            alphabetSize: 22,
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new ExpandFractalSpelling({
            spellingTable: {
              0: [0, 25], // element 25 >= alphabetSize 22
            },
            alphabetSize: 22,
          })
      ).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for canonical Hebrew plaintext vectors", () => {
      const cipher = new ExpandFractalSpelling(sampleConfig);
      const plaintext = Object.freeze([1, 13, 20, 12, 11, 4]);

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P across all 22 individual Hebrew letters", () => {
      const cipher = new ExpandFractalSpelling();
      for (let i = 0; i < 22; i++) {
        const letter = Object.freeze([i]);
        const ciphertext = cipher.encrypt(letter);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(letter);
      }
    });

    it("should satisfy roundtrip identity at depth k = 2", () => {
      const cipher = new ExpandFractalSpelling({
        spellingTable: DEFAULT_HEBREW_SPELLING_TABLE,
        depth: 2,
        alphabetSize: 22,
      });

      const plaintext = Object.freeze([0, 1, 2]);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity at depth k = 3 with miniTable", () => {
      const cipher = new ExpandFractalSpelling(miniTable, 3, 3);
      const plaintext = Object.freeze([0, 2, 1]);

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should throw ConstraintUnsatisfiableError if ciphertext cannot be decomposed during decryption", () => {
      const cipher = new ExpandFractalSpelling({
        spellingTable: {
          0: [0, 1, 2],
          1: [1, 2, 0],
        },
        alphabetSize: 3,
        depth: 1,
      });

      // [2, 2] cannot be formed by any valid spelling entry
      expect(() => cipher.decrypt([2, 2])).toThrow(ConstraintUnsatisfiableError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all ciphertext elements are within [0, alphabetSize - 1]", () => {
      const cipher = new ExpandFractalSpelling();
      const plaintext = Object.freeze([0, 5, 10, 15, 20]);
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative plaintext coordinates to valid positive residues", () => {
      const cipher = new ExpandFractalSpelling();
      // -22 === 0 mod 22, -21 === 1 mod 22
      const input = Object.freeze([-22, -21]);
      const expectedNormalized = Object.freeze([0, 1]);

      const ciphertextFromNeg = cipher.encrypt(input);
      const ciphertextFromNorm = cipher.encrypt(expectedNormalized);

      expect(ciphertextFromNeg).toEqual(ciphertextFromNorm);
    });

    it("should compute safe modulo arithmetic via static and instance safeMod", () => {
      expect(ExpandFractalSpelling.safeMod(-1, 22)).toBe(21);
      expect(ExpandFractalSpelling.safeMod(-22, 22)).toBe(0);
      expect(ExpandFractalSpelling.safeMod(25, 22)).toBe(3);

      const cipher = new ExpandFractalSpelling(miniTable, 1, 3);
      expect(cipher.safeMod(-1)).toBe(2);
      expect(cipher.safeMod(4)).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutations to configuration spellingTable after instantiation", () => {
      const mutableTable: Record<number, number[]> = {
        0: [0, 1],
        1: [1, 2],
      };

      const cipher = new ExpandFractalSpelling({
        spellingTable: mutableTable,
        alphabetSize: 3,
      });

      // Mutate external object
      mutableTable[0] = [0, 0, 0];
      (mutableTable as Record<number, number[]>)[2] = [2, 1];

      // Cipher state remains intact
      expect(cipher.getSpelling(0)).toEqual([0, 1]);
      expect(Object.keys(cipher.spellingTable).length).toBe(2);
    });

    it("should not mutate the input array during encrypt or decrypt", () => {
      const cipher = new ExpandFractalSpelling();
      const plaintext = [0, 1, 2];
      const clone = [...plaintext];

      const ciphertext = cipher.encrypt(plaintext);
      expect(plaintext).toEqual(clone);

      const cipherClone = [...ciphertext];
      cipher.decrypt(ciphertext);
      expect(ciphertext).toEqual(cipherClone);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new ExpandFractalSpelling();
      const plaintext = Object.freeze([1, 2, 3]);

      const ciphertext = cipher.encrypt(plaintext);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform(plaintext);
      expect(Object.isFrozen(transformed)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty array", () => {
      const cipher = new ExpandFractalSpelling();
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty array", () => {
      const cipher = new ExpandFractalSpelling();
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty array", () => {
      const cipher = new ExpandFractalSpelling();
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should correctly encipher single-character vector [5]", () => {
      const cipher = new ExpandFractalSpelling();
      const input = Object.freeze([5]); // Vav
      const result = cipher.encrypt(input);

      // Vav expands to [5, 5] (ו -> ו ו)
      expect(result).toEqual([5, 5]);

      const recovered = cipher.decrypt(result);
      expect(recovered).toEqual(input);
    });

    it("should throw VectorDimensionMismatchError when passing non-array to encrypt or decrypt", () => {
      const cipher = new ExpandFractalSpelling();

      expect(() =>
        cipher.encrypt(null as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);

      expect(() =>
        cipher.decrypt(undefined as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when input contains non-finite or non-integer numbers", () => {
      const cipher = new ExpandFractalSpelling();

      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1.7])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([2.3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError if a character index is not present in spellingTable", () => {
      const cipher = new ExpandFractalSpelling(miniTable, 1, 10);
      // Character 7 is within alphabet [0..9], but not mapped in miniTable (which has 0, 1, 2)
      expect(() => cipher.encrypt([7])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should expand Aleph (0) to [0, 11, 16] (Aleph, Lamed, Pe)", () => {
      const cipher = new ExpandFractalSpelling();
      const ciphertext = cipher.encrypt([0]);
      expect(ciphertext).toEqual([0, 11, 16]);
    });

    it("should verify depth 1 formula: Miluy^1(w) = Concat_{x in w}(SpellName(x))", () => {
      const cipher = new ExpandFractalSpelling();
      const word = Object.freeze([0, 1]); // Aleph, Bet
      // Aleph -> [0, 11, 16], Bet -> [1, 9, 21]
      const expected = Object.freeze([0, 11, 16, 1, 9, 21]);

      const ciphertext = cipher.encrypt(word);
      expect(ciphertext).toEqual(expected);
    });

    it("should verify depth 2 formula: Miluy^2(w) = Miluy^1(Miluy^1(w))", () => {
      const cipherD1 = new ExpandFractalSpelling({
        spellingTable: miniTable,
        depth: 1,
        alphabetSize: 3,
      });
      const cipherD2 = new ExpandFractalSpelling({
        spellingTable: miniTable,
        depth: 2,
        alphabetSize: 3,
      });

      const word = Object.freeze([0]);
      // Step 1: 0 -> [0, 1]
      // Step 2: [0, 1] -> [0, 1, 1, 2]
      const expectedD2 = Object.freeze([0, 1, 1, 2]);

      const resD1 = cipherD1.encrypt(word);
      const resD2FromD1 = cipherD1.encrypt(resD1);
      const resD2 = cipherD2.encrypt(word);

      expect(resD2).toEqual(expectedD2);
      expect(resD2).toEqual(resD2FromD1);
    });

    it("should retrieve spelling via getSpelling()", () => {
      const cipher = new ExpandFractalSpelling();
      expect(cipher.getSpelling(0)).toEqual([0, 11, 16]);
      expect(cipher.getSpelling(1)).toEqual([1, 9, 21]);
    });

    it("should throw UnmappedNumberError in getSpelling() for unmapped letter", () => {
      const cipher = new ExpandFractalSpelling(miniTable, 1, 5);
      expect(() => cipher.getSpelling(4)).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of iteration and spread syntax on ciphertext", () => {
      const cipher = new ExpandFractalSpelling();
      const ciphertext = cipher.encrypt([0, 1]);

      const elements: number[] = [];
      for (const val of ciphertext) {
        elements.push(val);
      }
      expect(elements).toEqual([...ciphertext]);
    });

    it("should support .at() lookups on ciphertext with positive and negative indices", () => {
      const cipher = new ExpandFractalSpelling();
      const ciphertext = cipher.encrypt([0]); // [0, 11, 16]

      expect(ciphertext.at(0)).toBe(0);
      expect(ciphertext.at(1)).toBe(11);
      expect(ciphertext.at(-1)).toBe(16);
      expect(ciphertext.at(-2)).toBe(11);
    });

    it("should support native for...of iteration over cipher instance entries", () => {
      const cipher = new ExpandFractalSpelling(miniTable, 1, 3);
      const entries: [number, readonly number[]][] = [];

      for (const item of cipher) {
        entries.push(item);
      }

      expect(entries.length).toBe(3);
      expect(entries[0]).toEqual([0, [0, 1]]);
      expect(entries[1]).toEqual([1, [1, 2]]);
      expect(entries[2]).toEqual([2, [2, 0]]);
    });

    it("should support .at() lookups on cipher instance for sorted spelling entries", () => {
      const cipher = new ExpandFractalSpelling(miniTable, 1, 3);

      expect(cipher.at(0)).toEqual([0, 1]);
      expect(cipher.at(1)).toEqual([1, 2]);
      expect(cipher.at(-1)).toEqual([2, 0]);
      expect(cipher.at(10)).toBeUndefined();
    });

    it("should support fluent chaining via transform().map()", () => {
      const cipher = new ExpandFractalSpelling();
      const transformed = cipher
        .transform([0, 1])
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([0, 11, 16, 1, 9, 21]);
    });

    it("should support encryptDetailed and decryptDetailed result encapsulation", () => {
      const cipher = new ExpandFractalSpelling();
      const plain = Object.freeze([0, 1]);

      const encResult = cipher.encryptDetailed(plain);
      expect(encResult.ciphertext).toEqual([0, 11, 16, 1, 9, 21]);
      expect(Object.isFrozen(encResult)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plain);
      expect(Object.isFrozen(decResult)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return informative diagnostic string from toString()", () => {
      const cipher = new ExpandFractalSpelling(sampleConfig);
      const str = cipher.toString();

      expect(str).toContain("ExpandFractalSpelling");
      expect(str).toContain("depth=1");
      expect(str).toContain("alphabetSize=22");
    });

    it("should return serializable state record from toJSON()", () => {
      const cipher = new ExpandFractalSpelling(sampleConfig);
      const json = cipher.toJSON();

      expect(json.name).toBe("ExpandFractalSpelling");
      expect(json.depth).toBe(1);
      expect(json.alphabetSize).toBe(22);
      expect(json.tableSize).toBe(22);
      expect(typeof json.spellingTable).toBe("object");
    });

    it("should generate formatted ASCII debug table from toDebugTable()", () => {
      const cipher = new ExpandFractalSpelling(miniTable, 1, 3);
      const table = cipher.toDebugTable([0, 1]);

      expect(typeof table).toBe("string");
      expect(table).toContain("ExpandFractalSpelling");
      expect(table).toContain("Letter");
      expect(table).toContain("Spelling");
    });
  });
});
