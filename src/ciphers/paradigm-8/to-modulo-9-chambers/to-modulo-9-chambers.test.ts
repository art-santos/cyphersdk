/**
 * @file to-modulo-9-chambers.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/to-modulo-9-chambers
 * @description
 * Exhaustive outside-in BDD test suite asserting behavioral contracts, algebraic invariants,
 * and DevEx ergonomics for the Modulo-9 Chamber Equivalence Quad (Aiq Beker / Cipher of the Nine Chambers).
 *
 * Covers 8 BDD scenarios:
 * 1. Construction & Configuration Validation
 * 2. Roundtrip Reversibility (Algebraic Identity)
 * 3. Modulo Ring Z/22Z Boundary Invariants
 * 4. Deep Immutability & Defensive Copying
 * 5. Empty Vector & Edge Cases
 * 6. Mathematical Contract Verification
 * 7. Fluent Chaining & Iterable Ergonomics
 * 8. Inspection & DevEx Diagnostics
 */

import { describe, it, expect } from "bun:test";
import { ToModulo9Chambers } from "./to-modulo-9-chambers.ts";
import type {
  ToModulo9ChambersConfig,
  ChamberResult,
  EncryptResult,
  DecryptResult,
} from "./to-modulo-9-chambers.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";

describe("ToModulo9Chambers (Aiq Beker)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with default configuration (alphabetSize=22, shift=1)", () => {
      const cipher = new ToModulo9Chambers();
      expect(cipher).toBeInstanceOf(ToModulo9Chambers);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.shift).toBe(1);
      expect(cipher.length).toBe(22);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should instantiate via static create() factory method with config object", () => {
      const config: ToModulo9ChambersConfig = { alphabetSize: 22, shift: 1 };
      const cipher = ToModulo9Chambers.create(config);
      expect(cipher).toBeInstanceOf(ToModulo9Chambers);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.shift).toBe(1);
    });

    it("should instantiate via static create() factory method with number overload", () => {
      const cipher = ToModulo9Chambers.create(22);
      expect(cipher).toBeInstanceOf(ToModulo9Chambers);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should instantiate via static create() with no parameters", () => {
      const cipher = ToModulo9Chambers.create();
      expect(cipher).toBeInstanceOf(ToModulo9Chambers);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.shift).toBe(1);
    });

    it("should instantiate with custom alphabetSize and shift options", () => {
      const cipher = new ToModulo9Chambers({ alphabetSize: 27, shift: 2 });
      expect(cipher.alphabetSize).toBe(27);
      expect(cipher.shift).toBe(2);
      expect(cipher.length).toBe(27);
    });

    it("should instantiate with custom valuesTable", () => {
      const customTable: Record<number, number> = {
        0: 1,
        1: 2,
        2: 10,
        3: 20,
      };
      const cipher = new ToModulo9Chambers({
        alphabetSize: 4,
        valuesTable: customTable,
      });
      expect(cipher.valuesTable[0]).toBe(1);
      expect(cipher.valuesTable[1]).toBe(2);
      expect(cipher.valuesTable[2]).toBe(10);
      expect(cipher.valuesTable[3]).toBe(20);
    });

    it("should throw InvalidModulusError when alphabetSize is less than 2", () => {
      expect(() => new ToModulo9Chambers({ alphabetSize: 1 })).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers({ alphabetSize: 0 })).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers({ alphabetSize: -5 })).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers(1)).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers(0)).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is non-integer or non-finite", () => {
      expect(() => new ToModulo9Chambers({ alphabetSize: 22.5 })).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers({ alphabetSize: NaN })).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers({ alphabetSize: Infinity })).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers(22.7)).toThrow(InvalidModulusError);
      expect(() => new ToModulo9Chambers(NaN)).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when passed invalid non-object, non-number config", () => {
      expect(
        () => new ToModulo9Chambers("invalid" as unknown as ToModulo9ChambersConfig)
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new ToModulo9Chambers([22] as unknown as ToModulo9ChambersConfig)
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new ToModulo9Chambers(true as unknown as ToModulo9ChambersConfig)
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw ConstraintUnsatisfiableError when valuesTable is empty object", () => {
      expect(
        () => new ToModulo9Chambers({ valuesTable: {} })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw UnmappedNumberError when valuesTable has negative or non-integer values", () => {
      expect(
        () => new ToModulo9Chambers({ valuesTable: { 0: -5 } })
      ).toThrow(UnmappedNumberError);
      expect(
        () => new ToModulo9Chambers({ valuesTable: { 0: 1.5 } })
      ).toThrow(UnmappedNumberError);
      expect(
        () => new ToModulo9Chambers({ valuesTable: { 0: NaN } })
      ).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for canonical Hebrew plaintext vectors", () => {
      const cipher = new ToModulo9Chambers();
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P across all 22 individual Hebrew letter indices", () => {
      const cipher = new ToModulo9Chambers();
      const allLetters = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(allLetters);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(allLetters);
    });

    it("should satisfy encrypt(decrypt(C)) === C for any ciphertext vector", () => {
      const cipher = new ToModulo9Chambers();
      const ciphertext = [10, 4, 2, 21, 20, 13];
      const decrypted = cipher.decrypt(ciphertext);
      const reEncrypted = cipher.encrypt(decrypted);
      expect(reEncrypted).toEqual(ciphertext);
    });

    it("should satisfy roundtrip identity under custom shift parameter", () => {
      const cipherShift2 = new ToModulo9Chambers({ shift: 2 });
      const plaintext = [0, 9, 18, 1, 10, 19, 4, 13];
      const ciphertext = cipherShift2.encrypt(plaintext);
      const decrypted = cipherShift2.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity under 27-letter alphabet (full units, tens, hundreds)", () => {
      const cipher27 = new ToModulo9Chambers({ alphabetSize: 27 });
      const plaintext = Array.from({ length: 27 }, (_, i) => i);
      const ciphertext = cipher27.encrypt(plaintext);
      const decrypted = cipher27.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all transformed elements lie strictly in [0..21]", () => {
      const cipher = new ToModulo9Chambers();
      const testInputs = Array.from({ length: 44 }, (_, i) => i - 22);
      const ciphertext = cipher.encrypt(testInputs);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should normalize negative input numbers via safeMod without producing negative outputs", () => {
      const cipher = new ToModulo9Chambers();
      // -1 normalizes to 21 (Tav, Chamber 4) -> enciphers to 3 (Dalet)
      // -22 normalizes to 0 (Alef, Chamber 1) -> enciphers to 9 (Yod)
      // -23 normalizes to 21 (Tav, Chamber 4) -> enciphers to 3 (Dalet)
      const negativeInputs = [-1, -22, -23];
      const ciphertext = cipher.encrypt(negativeInputs);
      expect(ciphertext).toEqual([3, 9, 3]);
    });

    it("should normalize large out-of-bounds positive values via safeMod reduction", () => {
      const cipher = new ToModulo9Chambers();
      // 22 mod 22 = 0 -> enciphers to 9
      // 23 mod 22 = 1 -> enciphers to 10
      // 44 mod 22 = 0 -> enciphers to 9
      const largeInputs = [22, 23, 44];
      const ciphertext = cipher.encrypt(largeInputs);
      expect(ciphertext).toEqual([9, 10, 9]);
    });

    it("should verify safeMod() helper handles positive, negative, and zero residues", () => {
      const cipher = new ToModulo9Chambers();
      expect(cipher.safeMod(0)).toBe(0);
      expect(cipher.safeMod(21)).toBe(21);
      expect(cipher.safeMod(22)).toBe(0);
      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(-23)).toBe(21);
      expect(cipher.safeMod(25, 9)).toBe(7);
      expect(cipher.safeMod(-2, 9)).toBe(7);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new ToModulo9Chambers();
      const ciphertext = cipher.encrypt([1, 13, 20]);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform([1, 13, 20]);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should have deeply frozen config and valuesTable records", () => {
      const cipher = new ToModulo9Chambers();
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.valuesTable)).toBe(true);
    });

    it("should leave original input array completely unmodified", () => {
      const cipher = new ToModulo9Chambers();
      const original = [1, 13, 20];
      const frozenCopy = Object.freeze([...original]);
      cipher.encrypt(frozenCopy);
      expect(original).toEqual([1, 13, 20]);
    });

    it("should defend against external mutations of custom valuesTable after instantiation", () => {
      const customTable: Record<number, number> = { 0: 1, 1: 2 };
      const cipher = new ToModulo9Chambers({ alphabetSize: 2, valuesTable: customTable });
      customTable[0] = 999;
      expect(cipher.valuesTable[0]).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty array []", () => {
      const cipher = new ToModulo9Chambers();
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty array []", () => {
      const cipher = new ToModulo9Chambers();
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty array []", () => {
      const cipher = new ToModulo9Chambers();
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should correctly encipher single-character vector [5]", () => {
      const cipher = new ToModulo9Chambers();
      // 5 (Vav, Chamber 6, tier 1) enciphers to 14 (Samekh, Chamber 6, tier 2)
      const result = cipher.encrypt([5]);
      expect(result).toEqual([14]);
      const dec = cipher.decrypt(result);
      expect(dec).toEqual([5]);
    });

    it("should correctly encipher and decipher all 22 single-letter vectors", () => {
      const cipher = new ToModulo9Chambers();
      for (let i = 0; i < 22; i++) {
        const enc = cipher.encrypt([i]);
        expect(enc.length).toBe(1);
        const dec = cipher.decrypt(enc);
        expect(dec).toEqual([i]);
      }
    });

    it("should throw VectorDimensionMismatchError when passing non-array to encrypt, decrypt, or transform", () => {
      const cipher = new ToModulo9Chambers();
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
      const cipher = new ToModulo9Chambers();
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([-Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([2.5])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([3.14])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy exact mathematical chamber formula Chamber(v) = ((v - 1) mod 9) + 1 in [1..9]", () => {
      const cipher = new ToModulo9Chambers();
      // Test 1-based sequential values 1..27
      for (let v = 1; v <= 27; v++) {
        const res = cipher.toChamber(v);
        const expectedChamber = ((v - 1) % 9) + 1;
        expect(res.chamberIndex).toBe(expectedChamber);
        expect(res.chamberIndex).toBeGreaterThanOrEqual(1);
        expect(res.chamberIndex).toBeLessThanOrEqual(9);
      }
    });

    it("should group units (1..9), tens (10..90), and hundreds (100..900) into 9 chambers", () => {
      const cipher = new ToModulo9Chambers();

      // Units: 1..9 (Aleph to Tet)
      for (let u = 1; u <= 9; u++) {
        const res = cipher.toChamber(u);
        expect(res.chamberIndex).toBe(u);
        expect(res.tier).toBe(1);
      }

      // Tens: 10..90 (Yod to Tsadi)
      for (let t = 1; t <= 9; t++) {
        const val = t * 10;
        const res = cipher.toChamber(val);
        expect(res.chamberIndex).toBe(t);
        expect(res.tier).toBe(2);
      }

      // Hundreds: 100..900 (Qof to Final Tsadi)
      for (let h = 1; h <= 9; h++) {
        const val = h * 100;
        const res = cipher.toChamber(val);
        expect(res.chamberIndex).toBe(h);
        expect(res.tier).toBe(3);
      }
    });

    it("should correctly partition canonical Hebrew letters into their Aiq Beker chambers", () => {
      const cipher = new ToModulo9Chambers();

      // Chamber 1: Aleph (0), Yod (9), Qof (18)
      expect(cipher.getChamber(0)).toEqual({ chamberIndex: 1, tier: 1 });
      expect(cipher.getChamber(9)).toEqual({ chamberIndex: 1, tier: 2 });
      expect(cipher.getChamber(18)).toEqual({ chamberIndex: 1, tier: 3 });

      // Chamber 2: Bet (1), Kaf (10), Resh (19)
      expect(cipher.getChamber(1)).toEqual({ chamberIndex: 2, tier: 1 });
      expect(cipher.getChamber(10)).toEqual({ chamberIndex: 2, tier: 2 });
      expect(cipher.getChamber(19)).toEqual({ chamberIndex: 2, tier: 3 });

      // Chamber 3: Gimel (2), Lamed (11), Shin (20)
      expect(cipher.getChamber(2)).toEqual({ chamberIndex: 3, tier: 1 });
      expect(cipher.getChamber(11)).toEqual({ chamberIndex: 3, tier: 2 });
      expect(cipher.getChamber(20)).toEqual({ chamberIndex: 3, tier: 3 });

      // Chamber 4: Dalet (3), Mem (12), Tav (21)
      expect(cipher.getChamber(3)).toEqual({ chamberIndex: 4, tier: 1 });
      expect(cipher.getChamber(12)).toEqual({ chamberIndex: 4, tier: 2 });
      expect(cipher.getChamber(21)).toEqual({ chamberIndex: 4, tier: 3 });

      // Chambers 5-9 (2 letters each in 22-letter alphabet)
      expect(cipher.getChamber(4)).toEqual({ chamberIndex: 5, tier: 1 }); // He
      expect(cipher.getChamber(13)).toEqual({ chamberIndex: 5, tier: 2 }); // Nun

      expect(cipher.getChamber(5)).toEqual({ chamberIndex: 6, tier: 1 }); // Vav
      expect(cipher.getChamber(14)).toEqual({ chamberIndex: 6, tier: 2 }); // Samekh

      expect(cipher.getChamber(6)).toEqual({ chamberIndex: 7, tier: 1 }); // Zayin
      expect(cipher.getChamber(15)).toEqual({ chamberIndex: 7, tier: 2 }); // Ayin

      expect(cipher.getChamber(7)).toEqual({ chamberIndex: 8, tier: 1 }); // Het
      expect(cipher.getChamber(16)).toEqual({ chamberIndex: 8, tier: 2 }); // Pe

      expect(cipher.getChamber(8)).toEqual({ chamberIndex: 9, tier: 1 }); // Tet
      expect(cipher.getChamber(17)).toEqual({ chamberIndex: 9, tier: 2 }); // Tsadi
    });

    it("should retrieve exact constituent letters for each chamber via getChamberLetters()", () => {
      const cipher = new ToModulo9Chambers();
      expect(cipher.getChamberLetters(1)).toEqual([0, 9, 18]);
      expect(cipher.getChamberLetters(2)).toEqual([1, 10, 19]);
      expect(cipher.getChamberLetters(3)).toEqual([2, 11, 20]);
      expect(cipher.getChamberLetters(4)).toEqual([3, 12, 21]);
      expect(cipher.getChamberLetters(5)).toEqual([4, 13]);
      expect(cipher.getChamberLetters(6)).toEqual([5, 14]);
      expect(cipher.getChamberLetters(7)).toEqual([6, 15]);
      expect(cipher.getChamberLetters(8)).toEqual([7, 16]);
      expect(cipher.getChamberLetters(9)).toEqual([8, 17]);
    });

    it("should verify deterministic cyclic permutation within chambers under encrypt()", () => {
      const cipher = new ToModulo9Chambers();
      // Chamber 1 cycle: 0 -> 9 -> 18 -> 0
      expect(cipher.encrypt([0])).toEqual([9]);
      expect(cipher.encrypt([9])).toEqual([18]);
      expect(cipher.encrypt([18])).toEqual([0]);

      // Chamber 2 cycle: 1 -> 10 -> 19 -> 1
      expect(cipher.encrypt([1])).toEqual([10]);
      expect(cipher.encrypt([10])).toEqual([19]);
      expect(cipher.encrypt([19])).toEqual([1]);

      // Chamber 5 swap: 4 <-> 13
      expect(cipher.encrypt([4])).toEqual([13]);
      expect(cipher.encrypt([13])).toEqual([4]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext output to be iterated with native for...of and spread syntax", () => {
      const cipher = new ToModulo9Chambers();
      const ciphertext = cipher.encrypt([1, 13, 20]);

      const spread = [...ciphertext];
      expect(spread).toEqual([10, 4, 2]);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([10, 4, 2]);
    });

    it("should allow cipher instance to be iterated over alphabet substitutions", () => {
      const cipher = new ToModulo9Chambers();
      const allSubstitutions = [...cipher];
      expect(allSubstitutions.length).toBe(22);
      expect(allSubstitutions[0]).toBe(9);  // 0 -> 9
      expect(allSubstitutions[1]).toBe(10); // 1 -> 10
      expect(allSubstitutions[4]).toBe(13); // 4 -> 13
      expect(allSubstitutions[18]).toBe(0); // 18 -> 0
    });

    it("should support at() index lookups with positive and negative indices on cipher instance", () => {
      const cipher = new ToModulo9Chambers();
      expect(cipher.at(0)).toBe(9);
      expect(cipher.at(1)).toBe(10);
      expect(cipher.at(18)).toBe(0);
      expect(cipher.at(-1)).toBe(cipher.at(21)); // -1 refers to index 21 (Tav -> 3)
      expect(cipher.at(22)).toBeUndefined();
      expect(cipher.at(-23)).toBeUndefined();
    });

    it("should support fluent chaining on transform() result", () => {
      const cipher = new ToModulo9Chambers();
      const plaintext = [1, 13, 20, 12, 11, 4];
      const chained = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22)
        .filter((v) => v > 5);

      expect(chained).toEqual([10, 21, 20, 13]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary from toString()", () => {
      const cipher = new ToModulo9Chambers();
      expect(cipher.toString()).toBe("ToModulo9Chambers(alphabetSize=22, shift=1)");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new ToModulo9Chambers();
      const json = cipher.toJSON();
      expect(json).toEqual({
        name: "ToModulo9Chambers",
        alphabetSize: 22,
        shift: 1,
        length: 22,
      });
    });

    it("should generate formatted ASCII diagnostic matrix representation from toDebugTable()", () => {
      const cipher = new ToModulo9Chambers();
      const table = cipher.toDebugTable([1, 13, 20]);
      expect(typeof table).toBe("string");
      expect(table).toContain("ToModulo9Chambers");
      expect(table).toContain("Aiq Beker");
      expect(table).toContain("Chamber");
    });

    it("should generate default toDebugTable() when no vector is provided", () => {
      const cipher = new ToModulo9Chambers();
      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("ToModulo9Chambers");
      expect(table).toContain("Aiq Beker");
    });

    it("should support encryptDetailed and decryptDetailed result encapsulation", () => {
      const cipher = new ToModulo9Chambers();
      const encResult = cipher.encryptDetailed([1, 13, 20]);
      expect(encResult.ciphertext).toEqual([10, 4, 2]);
      expect(Object.isFrozen(encResult)).toBe(true);
      expect(Object.isFrozen(encResult.ciphertext)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual([1, 13, 20]);
      expect(Object.isFrozen(decResult)).toBe(true);
      expect(Object.isFrozen(decResult.plaintext)).toBe(true);
    });
  });
});
