import { describe, it, expect } from "bun:test";
import {
  ExtractExpansionResidual,
  DEFAULT_HEBREW_SPELLING_TABLE,
} from "./extract-expansion-residual.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  MatrixDimensionError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  ExtractExpansionResidualConfig,
} from "./extract-expansion-residual.types.ts";

describe("TB-85: ExtractExpansionResidual (Ne'elam Hidden Letters of Expansion)", () => {
  // Simple custom spelling table with unique residuals for isolated tests
  // 0 -> [0, 1] (residual: [1])
  // 1 -> [1, 2] (residual: [2])
  // 2 -> [2, 0] (residual: [0])
  const miniTable: Readonly<Record<number, readonly number[]>> = Object.freeze({
    0: Object.freeze([0, 1]),
    1: Object.freeze([1, 2]),
    2: Object.freeze([2, 0]),
  });

  const sampleConfig: ExtractExpansionResidualConfig = Object.freeze({
    spellingTable: DEFAULT_HEBREW_SPELLING_TABLE,
    alphabetSize: 22,
  });

  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate from valid configuration object and initialize state", () => {
      const cipher = new ExtractExpansionResidual(sampleConfig);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.spellingTable).toBeDefined();
      expect(cipher.residualTable).toBeDefined();
      expect(Object.keys(cipher.spellingTable).length).toBe(22);
      expect(Object.keys(cipher.residualTable).length).toBe(22);
      expect(cipher.config.alphabetSize).toBe(22);
      expect(cipher.config.spellingTable).toBeDefined();
    });

    it("should instantiate with default configuration when no params passed", () => {
      const cipher = new ExtractExpansionResidual();
      expect(cipher.alphabetSize).toBe(22);
      expect(Object.keys(cipher.spellingTable).length).toBe(22);
      expect(Object.keys(cipher.residualTable).length).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      expect(cipher.alphabetSize).toBe(3);
      expect(Object.keys(cipher.spellingTable).length).toBe(3);
      expect(Object.keys(cipher.residualTable).length).toBe(3);
    });

    it("should instantiate via static create() factory method with config", () => {
      const cipher = ExtractExpansionResidual.create(sampleConfig);
      expect(cipher).toBeInstanceOf(ExtractExpansionResidual);
      expect(cipher.alphabetSize).toBe(22);
      expect(Object.keys(cipher.residualTable).length).toBe(22);
    });

    it("should instantiate via static create() factory method with positional parameters", () => {
      const cipher = ExtractExpansionResidual.create(miniTable, 3);
      expect(cipher).toBeInstanceOf(ExtractExpansionResidual);
      expect(cipher.alphabetSize).toBe(3);
      expect(Object.keys(cipher.residualTable).length).toBe(3);
    });

    it("should throw MatrixDimensionError if spelling table is empty object", () => {
      expect(() => new ExtractExpansionResidual({ spellingTable: {} })).toThrow(
        MatrixDimensionError
      );
      expect(
        () =>
          new ExtractExpansionResidual(
            {} as Readonly<Record<number, readonly number[]>>
          )
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError if spellingTable is not an object", () => {
      expect(
        () =>
          new ExtractExpansionResidual({
            spellingTable: "invalid" as unknown as Readonly<
              Record<number, readonly number[]>
            >,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw VectorDimensionMismatchError if an entry in spellingTable has length < 2", () => {
      const badTable: Record<number, readonly number[]> = {
        0: [0], // Only 1 letter, cannot extract residual
        1: [1, 2],
      };
      expect(
        () => new ExtractExpansionResidual({ spellingTable: badTable, alphabetSize: 3 })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError for invalid modulus values", () => {
      expect(() => new ExtractExpansionResidual({ alphabetSize: 1 })).toThrow(
        InvalidModulusError
      );
      expect(() => new ExtractExpansionResidual({ alphabetSize: -5 })).toThrow(
        InvalidModulusError
      );
      expect(() => new ExtractExpansionResidual({ alphabetSize: 3.14 })).toThrow(
        InvalidModulusError
      );
      expect(() => new ExtractExpansionResidual({ alphabetSize: NaN })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw UnmappedNumberError for invalid keys or out-of-bounds letters", () => {
      const badKeyTable: Record<number, readonly number[]> = {
        [-1]: [0, 1],
      };
      expect(() => new ExtractExpansionResidual(badKeyTable, 3)).toThrow(
        UnmappedNumberError
      );

      const outOfBoundsTable: Record<number, readonly number[]> = {
        0: [0, 99], // 99 >= alphabetSize 3
      };
      expect(() => new ExtractExpansionResidual(outOfBoundsTable, 3)).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw MatrixDimensionError if sequence is not an array", () => {
      const badSeqTable = {
        0: "not-array" as unknown as readonly number[],
      };
      expect(() => new ExtractExpansionResidual(badSeqTable, 3)).toThrow(
        MatrixDimensionError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for vectors with unique residuals", () => {
      const cipher = new ExtractExpansionResidual(sampleConfig);
      // Letters with distinct residuals in Hebrew:
      // 0 (Alef): [11, 16]
      // 2 (Gimel): [9, 12, 11]
      // 3 (Dalet): [11, 21]
      // 9 (Yod): [5, 3]
      // 11 (Lamed): [12, 3]
      // 12 (Mem): [12]
      // 13 (Nun): [5, 13]
      // 14 (Samekh): [12, 10]
      // 17 (Tsadi): [3, 9]
      // 18 (Qof): [5, 16]
      // 19 (Resh): [9, 20]
      const plaintext = Object.freeze([0, 2, 3, 9, 11, 12, 13, 14, 17, 18, 19]);

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P with miniTable where all residuals are unique", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      const plaintext = Object.freeze([0, 1, 2, 1, 0, 2]);

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([1, 2, 0, 2, 1, 0]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for canonical representative vectors", () => {
      const cipher = new ExtractExpansionResidual();
      // 1 (Bet), 13 (Nun), 6 (Zayin), 12 (Mem), 11 (Lamed), 4 (He)
      const plaintext = Object.freeze([1, 13, 6, 12, 11, 4]);

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip for individual unique Hebrew letters", () => {
      const cipher = new ExtractExpansionResidual();
      const testLetters = [0, 2, 3, 9, 10, 11, 12, 13, 14, 17, 18, 19];
      for (const charIdx of testLetters) {
        const input = Object.freeze([charIdx]);
        const ciphertext = cipher.encrypt(input);
        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(input);
      }
    });

    it("should throw ConstraintUnsatisfiableError if ciphertext cannot be decomposed", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      // Residuals in miniTable are [1], [2], [0].
      // For miniTable, any sequence of 0, 1, 2 can be decomposed, but with custom multi-element residuals:
      const strictTable: Readonly<Record<number, readonly number[]>> = Object.freeze({
        0: Object.freeze([0, 1, 1]), // residual: [1, 1]
        1: Object.freeze([1, 2, 2]), // residual: [2, 2]
      });
      const strictCipher = new ExtractExpansionResidual(strictTable, 3);
      // [1, 2] does not match [1, 1] or [2, 2]
      expect(() => strictCipher.decrypt([1, 2])).toThrow(
        ConstraintUnsatisfiableError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all encrypted elements lie in [0, alphabetSize - 1]", () => {
      const cipher = new ExtractExpansionResidual();
      const allLetters = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(allLetters);

      for (const c of ciphertext) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThan(22);
      }
    });

    it("should safely normalize negative inputs using safe Hebrew modulo reduction", () => {
      const cipher = new ExtractExpansionResidual();
      const negativeInput = Object.freeze([-22, -21, -20]); // equivalent to [0, 1, 2]
      const positiveInput = Object.freeze([0, 1, 2]);

      const cipherFromNeg = cipher.encrypt(negativeInput);
      const cipherFromPos = cipher.encrypt(positiveInput);

      expect(cipherFromNeg).toEqual(cipherFromPos);
    });

    it("should correctly compute static safeMod across negative and out-of-range values", () => {
      expect(ExtractExpansionResidual.safeMod(0, 22)).toBe(0);
      expect(ExtractExpansionResidual.safeMod(21, 22)).toBe(21);
      expect(ExtractExpansionResidual.safeMod(22, 22)).toBe(0);
      expect(ExtractExpansionResidual.safeMod(-1, 22)).toBe(21);
      expect(ExtractExpansionResidual.safeMod(-22, 22)).toBe(0);
      expect(ExtractExpansionResidual.safeMod(-23, 22)).toBe(21);
      expect(ExtractExpansionResidual.safeMod(-45, 22)).toBe(21);
    });

    it("should correctly compute instance safeMod with default and explicit modulus", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      expect(cipher.safeMod(-1)).toBe(2);
      expect(cipher.safeMod(4)).toBe(1);
      expect(cipher.safeMod(-1, 5)).toBe(4);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone and freeze spelling and residual tables", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      expect(Object.isFrozen(cipher.spellingTable)).toBe(true);
      expect(Object.isFrozen(cipher.residualTable)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.spellingTable[0])).toBe(true);
      expect(Object.isFrozen(cipher.residualTable[0])).toBe(true);
    });

    it("should not mutate the input array during encrypt or decrypt", () => {
      const cipher = new ExtractExpansionResidual();
      const plaintext = [0, 1, 2];
      const copy = [...plaintext];

      const ciphertext = cipher.encrypt(plaintext);
      expect(plaintext).toEqual(copy);

      const cipherCopy = [...ciphertext];
      cipher.decrypt(ciphertext);
      expect(ciphertext).toEqual(cipherCopy);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new ExtractExpansionResidual();
      const plaintext = Object.freeze([0, 1]);

      const ciphertext = cipher.encrypt(plaintext);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const transformed = cipher.transform(plaintext);
      expect(Object.isFrozen(transformed)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty array", () => {
      const cipher = new ExtractExpansionResidual();
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty array", () => {
      const cipher = new ExtractExpansionResidual();
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should handle single character vector correctly", () => {
      const cipher = new ExtractExpansionResidual();
      const result = cipher.encrypt([5]); // Vav: [5, 5] -> residual [5]
      expect(result).toEqual([5]);
      expect(cipher.decrypt(result)).toEqual([5]);
    });

    it("should throw VectorDimensionMismatchError when passing non-array to encrypt or decrypt", () => {
      const cipher = new ExtractExpansionResidual();
      expect(() =>
        cipher.encrypt(null as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
      expect(() =>
        cipher.decrypt(undefined as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError for non-finite or non-integer elements", () => {
      const cipher = new ExtractExpansionResidual();
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([2.7])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should verify exact Ne'elam formula Ne'elam(x) = Miluy(x)[1..]", () => {
      const cipher = new ExtractExpansionResidual();
      // Alef: [0, 11, 16] -> residual [11, 16]
      expect(cipher.getResidual(0)).toEqual([11, 16]);
      // Bet: [1, 9, 21] -> residual [9, 21]
      expect(cipher.getResidual(1)).toEqual([9, 21]);
      // Gimel: [2, 9, 12, 11] -> residual [9, 12, 11]
      expect(cipher.getResidual(2)).toEqual([9, 12, 11]);
      // Dalet: [3, 11, 21] -> residual [11, 21]
      expect(cipher.getResidual(3)).toEqual([11, 21]);
      // He: [4, 0] -> residual [0]
      expect(cipher.getResidual(4)).toEqual([0]);
      // Vav: [5, 5] -> residual [5]
      expect(cipher.getResidual(5)).toEqual([5]);
    });

    it("should verify TotalResidual(w) = Concat_{x in w}(Miluy(x)[1..])", () => {
      const cipher = new ExtractExpansionResidual();
      const word = [0, 1]; // Alef, Bet
      const expected = [...cipher.getResidual(0), ...cipher.getResidual(1)];
      expect(cipher.encrypt(word)).toEqual(expected);
      expect(cipher.encrypt(word)).toEqual([11, 16, 9, 21]);
    });

    it("should verify getSpelling returns the full Miluy spelling sequence", () => {
      const cipher = new ExtractExpansionResidual();
      expect(cipher.getSpelling(0)).toEqual([0, 11, 16]);
      expect(cipher.getSpelling(1)).toEqual([1, 9, 21]);
      expect(cipher.getSpelling(4)).toEqual([4, 0]);
    });

    it("should verify arithmetic gematria residual calculations", () => {
      const cipher = new ExtractExpansionResidual();
      // Alef: residual [11, 16] -> sum = 27
      expect(cipher.getGematriaResidual(0)).toBe(27);
      // Bet: residual [9, 21] -> sum = 30
      expect(cipher.getGematriaResidual(1)).toBe(30);
      // He: residual [0] -> sum = 0
      expect(cipher.getGematriaResidual(4)).toBe(0);

      // Total gematria residual for [0, 1, 4] -> 27 + 30 + 0 = 57
      expect(cipher.totalGematriaResidual([0, 1, 4])).toBe(57);
    });

    it("should throw VectorDimensionMismatchError if totalGematriaResidual input is not an array", () => {
      const cipher = new ExtractExpansionResidual();
      expect(() =>
        cipher.totalGematriaResidual("invalid" as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native iteration yielding [letter, residual] pairs", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      const entries: [number, readonly number[]][] = [];
      for (const entry of cipher) {
        entries.push(entry);
      }

      expect(entries.length).toBe(3);
      expect(entries[0]).toEqual([0, [1]]);
      expect(entries[1]).toEqual([1, [2]]);
      expect(entries[2]).toEqual([2, [0]]);
    });

    it("should support spread operator on cipher instance", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      const spreadEntries = [...cipher];
      expect(spreadEntries.length).toBe(3);
      expect(spreadEntries[0]).toEqual([0, [1]]);
    });

    it("should support native iteration and spread on ciphertext", () => {
      const cipher = new ExtractExpansionResidual();
      const ciphertext = cipher.encrypt([0, 1]);
      const iterated: number[] = [];
      for (const val of ciphertext) {
        iterated.push(val);
      }
      expect(iterated).toEqual([11, 16, 9, 21]);
      expect([...ciphertext]).toEqual([11, 16, 9, 21]);
    });

    it("should support at(index) lookups with positive, negative, and invalid offsets", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      expect(cipher.at(0)).toEqual([1]);
      expect(cipher.at(1)).toEqual([2]);
      expect(cipher.at(2)).toEqual([0]);
      expect(cipher.at(-1)).toEqual([0]);
      expect(cipher.at(-2)).toEqual([2]);
      expect(cipher.at(-3)).toEqual([1]);
      expect(cipher.at(10)).toBeUndefined();
      expect(cipher.at(-10)).toBeUndefined();
    });

    it("should support fluent chaining via transform().map()", () => {
      const cipher = new ExtractExpansionResidual();
      const transformed = cipher
        .transform([0, 1])
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([11, 16, 9, 21]);
    });

    it("should support encryptDetailed and decryptDetailed result encapsulation", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      const plain = Object.freeze([0, 1, 2]);

      const encResult = cipher.encryptDetailed(plain);
      expect(encResult.ciphertext).toEqual([1, 2, 0]);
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
    it("should format clean diagnostic summary via toString()", () => {
      const cipher = new ExtractExpansionResidual();
      const str = cipher.toString();
      expect(str).toContain("ExtractExpansionResidual");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("tableSize=22");
    });

    it("should serialize configuration state via toJSON()", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      const json = cipher.toJSON();

      expect(json.name).toBe("ExtractExpansionResidual");
      expect(json.alphabetSize).toBe(3);
      expect(json.tableSize).toBe(3);
      expect(json.spellingTable).toBeDefined();
      expect(json.residualTable).toBeDefined();
    });

    it("should generate diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new ExtractExpansionResidual(miniTable, 3);
      const table = cipher.toDebugTable();

      expect(table).toContain("ExtractExpansionResidual");
      expect(table).toContain("Letter | Full Spelling");
      expect(table).toContain("0 | [0, 1]");

      const tableWithVector = cipher.toDebugTable([0, 1]);
      expect(tableWithVector).toContain("Vector Residual Mapping");
      expect(tableWithVector).toContain("Residual Ciphertext");
    });
  });
});
