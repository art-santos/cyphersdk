import { describe, it, expect } from "bun:test";
import { BoustrophedonTriads } from "./boustrophedon-triads.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  BoustrophedonTriadsConfig,
  TriadRecord,
} from "./boustrophedon-triads.types.ts";

describe("TB-83: BoustrophedonTriads (Shem HaMephorash 72-Triad Formation)", () => {
  const sampleV1 = Object.freeze([1, 2, 3, 4, 5]);
  const sampleV2 = Object.freeze([6, 7, 8, 9, 10]);
  const sampleV3 = Object.freeze([11, 12, 13, 14, 15]);

  const sampleConfig: BoustrophedonTriadsConfig = Object.freeze({
    verse1: sampleV1,
    verse2: sampleV2,
    verse3: sampleV3,
    alphabetSize: 22,
  });

  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate from valid configuration object and initialize state", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.length).toBe(5);
      expect(cipher.triadCount).toBe(5);
      expect(cipher.totalLetters).toBe(15);
      expect(cipher.verse1).toEqual(sampleV1);
      expect(cipher.verse2).toEqual(sampleV2);
      expect(cipher.verse3).toEqual(sampleV3);
      expect(cipher.config.alphabetSize).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new BoustrophedonTriads(sampleV1, sampleV2, sampleV3);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.length).toBe(5);
      expect(cipher.triadCount).toBe(5);
      expect(cipher.totalLetters).toBe(15);
    });

    it("should instantiate via static create() factory method with config", () => {
      const cipher = BoustrophedonTriads.create(sampleConfig);
      expect(cipher).toBeInstanceOf(BoustrophedonTriads);
      expect(cipher.length).toBe(5);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should instantiate via static create() factory method with positional parameters", () => {
      const cipher = BoustrophedonTriads.create(sampleV1, sampleV2, sampleV3, 26);
      expect(cipher).toBeInstanceOf(BoustrophedonTriads);
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.length).toBe(5);
    });

    it("should throw VectorDimensionMismatchError if verses are empty arrays", () => {
      expect(() => new BoustrophedonTriads([], [], [])).toThrow(
        VectorDimensionMismatchError
      );
      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [],
            verse2: [],
            verse3: [],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError if verse parameters are not arrays", () => {
      expect(
        () =>
          new BoustrophedonTriads({
            verse1: null as unknown as readonly number[],
            verse2: [1],
            verse3: [1],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError if verse lengths do not match", () => {
      expect(() => new BoustrophedonTriads([1, 2], [3], [4, 5])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new BoustrophedonTriads([1, 2], [3, 4], [5])).toThrow(
        VectorDimensionMismatchError
      );
      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1, 2, 3],
            verse2: [4, 5],
            verse3: [6, 7, 8],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError for invalid alphabetSize (< 2, non-integer, non-finite)", () => {
      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1],
            verse2: [2],
            verse3: [3],
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1],
            verse2: [2],
            verse3: [3],
            alphabetSize: 0,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1],
            verse2: [2],
            verse3: [3],
            alphabetSize: -5,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1],
            verse2: [2],
            verse3: [3],
            alphabetSize: 22.5,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1],
            verse2: [2],
            verse3: [3],
            alphabetSize: Infinity,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError if verse elements are out of alphabet bounds or non-integer", () => {
      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [-1],
            verse2: [2],
            verse3: [3],
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1],
            verse2: [22], // 22 is out of range for alphabetSize=22 (range 0..21)
            verse3: [3],
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [1],
            verse2: [2],
            verse3: [3.14],
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new BoustrophedonTriads({
            verse1: [NaN],
            verse2: [2],
            verse3: [3],
          })
      ).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy algebraic identity across varied vector lengths and alignments", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const testCases = [
        [0],
        [21],
        [1, 2],
        [3, 4, 5],
        [6, 7, 8, 9],
        [10, 11, 12, 13, 14],
        [15, 16, 17, 18, 19, 20],
        [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21],
        Array.from({ length: 30 }, (_, i) => i % 22),
      ];

      for (const pt of testCases) {
        const ct = cipher.encrypt(pt);
        const rec = cipher.decrypt(ct);
        expect(rec).toEqual(pt);
      }
    });

    it("should satisfy algebraic roundtrip with custom alphabet size (m = 26)", () => {
      const cipher26 = new BoustrophedonTriads({
        verse1: [0, 5, 10],
        verse2: [15, 20, 25],
        verse3: [1, 6, 11],
        alphabetSize: 26,
      });

      const pt = [25, 0, 12, 13, 24];
      const ct = cipher26.encrypt(pt);
      const rec = cipher26.decrypt(ct);
      expect(rec).toEqual(pt);
    });

    it("should satisfy roundtrip using encryptDetailed and decryptDetailed contracts", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const plaintext = [4, 8, 15, 16, 21];

      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toEqual(cipher.encrypt(plaintext));

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all ciphertext and plaintext elements lie in [0, m - 1]", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const allResidues = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(allResidues);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }

      const decrypted = cipher.decrypt(ciphertext);
      for (const val of decrypted) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should normalize negative shifts via safeMod without producing negative outputs", () => {
      expect(BoustrophedonTriads.safeMod(-1, 22)).toBe(21);
      expect(BoustrophedonTriads.safeMod(-22, 22)).toBe(0);
      expect(BoustrophedonTriads.safeMod(-23, 22)).toBe(21);
      expect(BoustrophedonTriads.safeMod(0, 22)).toBe(0);
      expect(BoustrophedonTriads.safeMod(22, 22)).toBe(0);
      expect(BoustrophedonTriads.safeMod(23, 22)).toBe(1);

      const cipher = new BoustrophedonTriads(sampleConfig);
      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-43)).toBe(1);
      expect(cipher.safeMod(45)).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone input verses so external mutations do not affect cipher", () => {
      const v1 = [1, 2, 3];
      const v2 = [4, 5, 6];
      const v3 = [7, 8, 9];

      const cipher = new BoustrophedonTriads(v1, v2, v3);
      const baselineTriads = cipher.getTriads();

      // Mutate original arrays
      v1[0] = 99;
      v2[0] = 99;
      v3[0] = 99;

      expect(cipher.verse1[0]).toBe(1);
      expect(cipher.verse2[0]).toBe(4);
      expect(cipher.verse3[0]).toBe(7);
      expect(cipher.getTriads()).toEqual(baselineTriads);
    });

    it("should deeply freeze configuration, verse arrays, triads, and keystream", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.verse1)).toBe(true);
      expect(Object.isFrozen(cipher.verse2)).toBe(true);
      expect(Object.isFrozen(cipher.verse3)).toBe(true);
      expect(Object.isFrozen(cipher.triads)).toBe(true);
      expect(Object.isFrozen(cipher.keyStream)).toBe(true);

      for (const triad of cipher.triads) {
        expect(Object.isFrozen(triad)).toBe(true);
      }
    });

    it("should never mutate input vector during encrypt or decrypt", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const input = [1, 2, 3, 4, 5];
      const clone = [...input];

      const ct = cipher.encrypt(input);
      expect(input).toEqual(clone);
      expect(Object.isFrozen(ct)).toBe(true);

      const pt = cipher.decrypt(ct);
      expect(input).toEqual(clone);
      expect(Object.isFrozen(pt)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array [] when encrypting or decrypting empty vector", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);

      const ct = cipher.encrypt([]);
      expect(ct).toEqual([]);
      expect(Object.isFrozen(ct)).toBe(true);

      const pt = cipher.decrypt([]);
      expect(pt).toEqual([]);
      expect(Object.isFrozen(pt)).toBe(true);
    });

    it("should correctly encipher single-character vector [5]", () => {
      const cipher = new BoustrophedonTriads({
        verse1: [3],
        verse2: [7],
        verse3: [11],
      });
      // Triad 0: [3, 7, 11]. First keystream element k0 = 3.
      // encrypt([5]) -> (5 + 3) mod 22 = 8.
      const ct = cipher.encrypt([5]);
      expect(ct).toEqual([8]);

      const pt = cipher.decrypt(ct);
      expect(pt).toEqual([5]);
    });

    it("should throw VectorDimensionMismatchError if plaintext or ciphertext is not an array", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);

      expect(() =>
        cipher.encrypt(null as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);

      expect(() =>
        cipher.decrypt(undefined as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError if plaintext or ciphertext contains out-of-bounds or non-integer elements", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);

      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([2.718])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should construct triads following M = [v1[j], v2[L-1-j], v3[j]] with middle row reversed", () => {
      const v1 = [1, 2, 3];
      const v2 = [4, 5, 6];
      const v3 = [7, 8, 9];

      const cipher = new BoustrophedonTriads(v1, v2, v3);

      // v1: 1, 2, 3
      // v2 reversed: 6, 5, 4
      // v3: 7, 8, 9
      // Triad 0: [1, 6, 7]
      // Triad 1: [2, 5, 8]
      // Triad 2: [3, 4, 9]
      const expectedTriads: TriadRecord[] = [
        [1, 6, 7],
        [2, 5, 8],
        [3, 4, 9],
      ];

      expect(cipher.getTriads()).toEqual(expectedTriads);
      expect(cipher.triads).toEqual(expectedTriads);

      expect(cipher.getTriadAt(0)).toEqual([1, 6, 7]);
      expect(cipher.getTriadAt(1)).toEqual([2, 5, 8]);
      expect(cipher.getTriadAt(2)).toEqual([3, 4, 9]);
    });

    it("should throw VectorDimensionMismatchError for getTriadAt out-of-bounds index", () => {
      const cipher = new BoustrophedonTriads([1], [2], [3]);
      expect(() => cipher.getTriadAt(-1)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.getTriadAt(1)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.getTriadAt(5)).toThrow(VectorDimensionMismatchError);
    });

    it("should form linearized keystream by concatenating triad columns", () => {
      const v1 = [1, 2];
      const v2 = [3, 4];
      const v3 = [5, 6];

      const cipher = new BoustrophedonTriads(v1, v2, v3);
      // Triad 0: [1, 4, 5]
      // Triad 1: [2, 3, 6]
      // Keystream: [1, 4, 5, 2, 3, 6]
      expect(cipher.keyStream).toEqual([1, 4, 5, 2, 3, 6]);
      expect(cipher.getKeyStream()).toEqual([1, 4, 5, 2, 3, 6]);
      expect(cipher.getKeyStream(3)).toEqual([1, 4, 5]);
      expect(cipher.getKeyStream(0)).toEqual([]);
    });

    it("should support canonical 72-length vectors yielding 72 triads of length 3 (216 letters total)", () => {
      const v1 = Array.from({ length: 72 }, (_, i) => i % 22);
      const v2 = Array.from({ length: 72 }, (_, i) => (i * 2) % 22);
      const v3 = Array.from({ length: 72 }, (_, i) => (i * 3) % 22);

      const cipher = new BoustrophedonTriads(v1, v2, v3);

      expect(cipher.length).toBe(72);
      expect(cipher.triadCount).toBe(72);
      expect(cipher.totalLetters).toBe(216);
      expect(cipher.triads.length).toBe(72);
      expect(cipher.keyStream.length).toBe(216);

      // First triad (j = 0): [v1[0], v2[71], v3[0]]
      expect(cipher.getTriadAt(0)).toEqual([v1[0]!, v2[71]!, v3[0]!]);

      // Last triad (j = 71): [v1[71], v2[0], v3[71]]
      expect(cipher.getTriadAt(71)).toEqual([v1[71]!, v2[0]!, v3[71]!]);

      // Middle triad (j = 35): [v1[35], v2[36], v3[35]]
      expect(cipher.getTriadAt(35)).toEqual([v1[35]!, v2[36]!, v3[35]!]);
    });

    it("should apply keystream addition and modular reduction faithfully", () => {
      const cipher = new BoustrophedonTriads([10], [5], [20]);
      // Triad 0: [10, 5, 20]
      // KeyStream: [10, 5, 20]
      const plaintext = [15, 18, 5];
      // c0 = (15 + 10) mod 22 = 25 mod 22 = 3
      // c1 = (18 + 5) mod 22 = 23 mod 22 = 1
      // c2 = (5 + 20) mod 22 = 25 mod 22 = 3
      expect(cipher.encrypt(plaintext)).toEqual([3, 1, 3]);
      expect(cipher.decrypt([3, 1, 3])).toEqual(plaintext);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support fluent chaining via transform().map()", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const plaintext = [1, 13, 20, 12, 11, 4];
      const transformed = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed.length).toBe(plaintext.length);
      for (const val of transformed) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should support native for...of iteration over triad records", () => {
      const cipher = new BoustrophedonTriads([1, 2], [3, 4], [5, 6]);
      const collected: TriadRecord[] = [];

      for (const triad of cipher) {
        collected.push(triad);
      }

      expect(collected).toEqual([
        [1, 4, 5],
        [2, 3, 6],
      ]);
      expect([...cipher]).toEqual([
        [1, 4, 5],
        [2, 3, 6],
      ]);
    });

    it("should support native for...of and spread syntax on ciphertext output", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const ciphertext = cipher.encrypt([1, 13, 20]);

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected.length).toBe(3);
      expect([...ciphertext]).toEqual(collected);
      expect(ciphertext.at(0)).toBe(collected[0]);
      expect(ciphertext.at(-1)).toBe(collected[2]);
    });

    it("should support .at(index) on cipher instance with positive and negative indices", () => {
      const cipher = new BoustrophedonTriads(
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9]
      );
      // Triad 0: [1, 6, 7]
      // Triad 1: [2, 5, 8]
      // Triad 2: [3, 4, 9]
      expect(cipher.at(0)).toEqual([1, 6, 7]);
      expect(cipher.at(1)).toEqual([2, 5, 8]);
      expect(cipher.at(2)).toEqual([3, 4, 9]);

      // Negative indices
      expect(cipher.at(-1)).toEqual([3, 4, 9]);
      expect(cipher.at(-2)).toEqual([2, 5, 8]);
      expect(cipher.at(-3)).toEqual([1, 6, 7]);

      // Out-of-bounds
      expect(cipher.at(3)).toBeUndefined();
      expect(cipher.at(-4)).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return descriptive diagnostic summary via toString()", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const str = cipher.toString();

      expect(str).toContain("BoustrophedonTriads");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("triadCount=5");
      expect(str).toContain("totalLetters=15");
    });

    it("should return serialized state record via toJSON()", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const json = cipher.toJSON();

      expect(json.alphabetSize).toBe(22);
      expect(json.length).toBe(5);
      expect(json.triadCount).toBe(5);
      expect(json.totalLetters).toBe(15);
      expect(json.verse1).toEqual([...sampleV1]);
      expect(json.verse2).toEqual([...sampleV2]);
      expect(json.verse3).toEqual([...sampleV3]);
      expect(Array.isArray(json.triads)).toBe(true);
    });

    it("should generate diagnostic ASCII matrix table via toDebugTable()", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("BoustrophedonTriads");
      expect(table).toContain("Col  |");
      expect(table).toContain("Verse 1");
      expect(table).toContain("Verse 2 (Rev)");
      expect(table).toContain("Verse 3");
    });

    it("should generate diagnostic ASCII table with mapped vector transformations", () => {
      const cipher = new BoustrophedonTriads(sampleConfig);
      const table = cipher.toDebugTable([1, 13, 20]);

      expect(table).toContain("Vector Transformation Mapping:");
      expect(table).toContain("Index | Plaintext | Keystream | Ciphertext");
      expect(table).toContain("0 |");
    });
  });
});
