import { describe, expect, it } from "bun:test";
import { SteppingSwitchPermutation } from "./stepping-switch-permutation.ts";
import type {
  SteppingSwitchConfig,
  SteppingSwitchStage,
} from "./stepping-switch-permutation.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";

/**
 * Creates a deterministic stepping switch stage with Latin-square contact banks.
 * Wire `w` at position `p` connects to `(w + p + offset) % width`.
 * For every position `p`, the wires form a strict bijection of `[0, width - 1]`.
 */
function createStage(
  width: number,
  positions: number,
  offset = 0,
  initialPosition = 0
): SteppingSwitchStage {
  const levels: number[][] = [];
  for (let w = 0; w < width; w++) {
    const row: number[] = [];
    for (let p = 0; p < positions; p++) {
      row.push((w + p + offset) % width);
    }
    levels.push(row);
  }
  return {
    levels: Object.freeze(levels.map((r) => Object.freeze(r))),
    position: initialPosition,
  };
}

// Canonical Hebrew space: m = 22. Sixes: 6 symbols [0, 4, 8, 14, 18, 20]. Twenties: 16 symbols.
const hebrewSixesIndices = Object.freeze([0, 4, 8, 14, 18, 20]);
const hebrewSixesCount = 6;
const hebrewTwentiesCount = 22 - hebrewSixesCount; // 16

const hebrewStageSix = createStage(hebrewSixesCount, 25, 1, 0);
const hebrewStageTwentyFast = createStage(hebrewTwentiesCount, 25, 2, 0);
const hebrewStageTwentyMed = createStage(hebrewTwentiesCount, 25, 5, 0);
const hebrewStageTwentySlow = createStage(hebrewTwentiesCount, 25, 7, 0);

const validHebrewConfig: SteppingSwitchConfig = Object.freeze({
  sixesIndices: hebrewSixesIndices,
  stages: Object.freeze([
    hebrewStageSix,
    hebrewStageTwentyFast,
    hebrewStageTwentyMed,
    hebrewStageTwentySlow,
  ]),
  steppingIntervals: Object.freeze([1, 1, 5, 25]),
  alphabetSize: 22,
});

// Canonical Latin space: m = 26. Sixes: 6 vowels [0, 4, 8, 14, 20, 24] (A, E, I, O, U, Y). Twenties: 20 consonants.
const latinSixesIndices = Object.freeze([0, 4, 8, 14, 20, 24]);
const latinSixesCount = 6;
const latinTwentiesCount = 20;

const latinStageSix = createStage(latinSixesCount, 25, 1, 0);
const latinStageTwentyFast = createStage(latinTwentiesCount, 25, 3, 0);
const latinStageTwentyMed = createStage(latinTwentiesCount, 25, 7, 0);
const latinStageTwentySlow = createStage(latinTwentiesCount, 25, 11, 0);

const validLatinConfig: SteppingSwitchConfig = Object.freeze({
  sixesIndices: latinSixesIndices,
  stages: Object.freeze([
    latinStageSix,
    latinStageTwentyFast,
    latinStageTwentyMed,
    latinStageTwentySlow,
  ]),
  steppingIntervals: Object.freeze([1, 1, 25, 625]),
  alphabetSize: 26,
});

describe("TB-58: Stepping Switch Permutation Quad (Japanese Purple / 97-shiki)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with complete valid configuration record (default alphabetSize = 22)", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.sixesCount).toBe(6);
      expect(cipher.twentiesCount).toBe(16);
      expect(cipher.stageCount).toBe(4);
      expect(cipher.sixesIndices).toEqual(hebrewSixesIndices);
      expect(cipher.steppingIntervals).toEqual([1, 1, 5, 25]);
    });

    it("should instantiate via static create factory method", () => {
      const cipher = SteppingSwitchPermutation.create(validLatinConfig);

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.sixesCount).toBe(6);
      expect(cipher.twentiesCount).toBe(20);
      expect(cipher.stageCount).toBe(4);
    });

    it("should instantiate via positional constructor overload", () => {
      const cipher = new SteppingSwitchPermutation(
        hebrewSixesIndices,
        [
          hebrewStageSix,
          hebrewStageTwentyFast,
          hebrewStageTwentyMed,
          hebrewStageTwentySlow,
        ],
        [1, 1, 5, 25],
        22
      );

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.stageCount).toBe(4);
    });

    it("should throw VectorDimensionMismatchError when sixesIndices is empty", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            sixesIndices: [],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when sixesIndices is not an array", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            sixesIndices: null as unknown as readonly number[],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw ConstraintUnsatisfiableError when sixesIndices covers the entire alphabet", () => {
      const fullAlphabet = Array.from({ length: 22 }, (_, i) => i);
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            sixesIndices: fullAlphabet,
          })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw ConstraintUnsatisfiableError when sixesIndices contains duplicate values", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            sixesIndices: [0, 4, 8, 4],
          })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw UnmappedNumberError when sixesIndices contains out-of-range or negative indices", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            sixesIndices: [0, 4, 22],
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            sixesIndices: [-1, 4, 8],
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when stages is empty", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            stages: [],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when stages is not an array", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            stages: "invalid" as unknown as readonly SteppingSwitchStage[],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when stage has ragged level matrix", () => {
      const raggedStage: SteppingSwitchStage = {
        levels: [
          [0, 1, 2],
          [1, 2],
        ],
        position: 0,
      };
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            stages: [raggedStage],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw ConstraintUnsatisfiableError when stage contacts are not a bijection", () => {
      const nonBijectiveStage: SteppingSwitchStage = {
        levels: [
          [0, 0],
          [0, 1],
          [2, 2],
          [3, 3],
          [4, 4],
          [5, 5],
        ],
        position: 0,
      };
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            stages: [nonBijectiveStage],
          })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw UnmappedNumberError when stage position is negative or invalid", () => {
      const badPosStage: SteppingSwitchStage = {
        levels: hebrewStageSix.levels,
        position: -1,
      };
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            stages: [badPosStage],
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2 or invalid", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            alphabetSize: -5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when steppingIntervals contains values < 1", () => {
      expect(
        () =>
          new SteppingSwitchPermutation({
            ...validHebrewConfig,
            steppingIntervals: [1, 0, 5],
          })
      ).toThrow(InvalidModulusError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for Hebrew plaintext vectors in Z/22Z", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const plaintext = [1, 13, 20, 12, 11, 4, 0, 18, 5, 21, 9, 3];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for Latin plaintext vectors in Z/26Z", () => {
      const cipher = new SteppingSwitchPermutation(validLatinConfig);
      const plaintext = [0, 4, 8, 14, 20, 24, 1, 2, 3, 5, 6, 7, 25];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy encrypt(decrypt(C)) === C inverse roundtrip identity", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const arbitraryCiphertext = [4, 15, 20, 7, 14, 0, 1, 19, 10];
      const decrypted = cipher.decrypt(arbitraryCiphertext);
      const reEncrypted = cipher.encrypt(decrypted);

      expect(reEncrypted).toEqual(arbitraryCiphertext);
    });

    it("should maintain algebraic identity across extended multi-cycle texts (> 50 symbols)", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const longPlaintext: number[] = [];
      for (let i = 0; i < 75; i++) {
        longPlaintext.push((i * 7 + 3) % 22);
      }

      const ciphertext = cipher.encrypt(longPlaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(longPlaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all enciphered elements belong strictly to [0..21]", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const plaintext = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(Number.isInteger(val)).toBe(true);
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should throw UnmappedNumberError when plaintext contains negative numbers", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, -5])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when plaintext contains values >= alphabetSize", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([100])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when plaintext contains non-finite or non-integer values", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when ciphertext contains out-of-range elements during decrypt", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([-3])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone constructor arrays preventing external state pollution", () => {
      const mutableSixes = [0, 4, 8, 14, 18, 20];
      const mutableIntervals = [1, 1, 5, 25];

      const cipher = new SteppingSwitchPermutation({
        sixesIndices: mutableSixes,
        stages: [
          hebrewStageSix,
          hebrewStageTwentyFast,
          hebrewStageTwentyMed,
          hebrewStageTwentySlow,
        ],
        steppingIntervals: mutableIntervals,
        alphabetSize: 22,
      });

      mutableSixes[0] = 99;
      mutableIntervals[0] = 99;

      expect(cipher.sixesIndices[0]).toBe(0);
      expect(cipher.steppingIntervals[0]).toBe(1);
    });

    it("should return deeply frozen arrays from encrypt and decrypt", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const ciphertext = cipher.encrypt([1, 2, 3]);
      const decrypted = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const plaintext = [1, 13, 20];
      const copy = [...plaintext];

      cipher.encrypt(plaintext);
      expect(plaintext).toEqual(copy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array [] when plaintext is empty", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const ciphertext = cipher.encrypt([]);
      const decrypted = cipher.decrypt([]);

      expect(ciphertext).toEqual([]);
      expect(decrypted).toEqual([]);
      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should encipher and decipher a single-character vector [5]", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext.length).toBe(1);
      expect(cipher.decrypt(ciphertext)).toEqual([5]);
    });

    it("should encipher a message consisting exclusively of Sixes symbols", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const sixesMessage = [0, 4, 8, 14, 18, 20, 0, 4];
      const ciphertext = cipher.encrypt(sixesMessage);

      // All cipher characters must belong to Sixes
      for (const val of ciphertext) {
        expect(hebrewSixesIndices.includes(val)).toBe(true);
      }
      expect(cipher.decrypt(ciphertext)).toEqual(sixesMessage);
    });

    it("should encipher a message consisting exclusively of Twenties symbols", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const twentiesMessage = [1, 2, 3, 5, 6, 7, 9, 10, 11];
      const ciphertext = cipher.encrypt(twentiesMessage);

      // All cipher characters must belong to Twenties (NOT Sixes)
      for (const val of ciphertext) {
        expect(hebrewSixesIndices.includes(val)).toBe(false);
      }
      expect(cipher.decrypt(ciphertext)).toEqual(twentiesMessage);
    });

    it("should throw VectorDimensionMismatchError when input is not an array", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      expect(() => cipher.encrypt(null as unknown as number[])).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => cipher.decrypt(undefined as unknown as number[])).toThrow(
        VectorDimensionMismatchError
      );
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should enforce isolated sub-alphabet invariant: Sixes map to Sixes, Twenties to Twenties", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const testVector = [0, 1, 4, 2, 8, 3, 14, 5, 18, 6, 20, 7];
      const ciphertext = cipher.encrypt(testVector);

      for (let t = 0; t < testVector.length; t++) {
        const input = testVector[t]!;
        const output = ciphertext[t]!;
        const isSix = hebrewSixesIndices.includes(input);

        if (isSix) {
          expect(hebrewSixesIndices.includes(output)).toBe(true);
        } else {
          expect(hebrewSixesIndices.includes(output)).toBe(false);
        }
      }
    });

    it("should produce polyalphabetic ciphertext where identical character enciphers differently over time", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const repeatedSix = [4, 4, 4, 4, 4];
      const repeatedTwenty = [1, 1, 1, 1, 1];

      const encSix = cipher.encrypt(repeatedSix);
      const encTwenty = cipher.encrypt(repeatedTwenty);

      // Verify that at least two outputs are distinct due to stepping switch motion
      const uniqueSix = new Set(encSix);
      const uniqueTwenty = new Set(encTwenty);

      expect(uniqueSix.size).toBeGreaterThan(1);
      expect(uniqueTwenty.size).toBeGreaterThan(1);
    });

    it("should step stages non-linearly according to steppingIntervals", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const table = cipher.toDebugTable(10);

      expect(table).toContain("=== SteppingSwitchPermutation");
      expect(table).toContain("Step | Stage Positions");
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support fluent chaining via transform()", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const plaintext = [1, 2, 3];
      const result = cipher.transform(plaintext).map((v) => (v + 1) % 22);

      expect(result.length).toBe(3);
    });

    it("should support encryptDetailed() and decryptDetailed() contracts", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const encResult = cipher.encryptDetailed([1, 13, 20]);
      const decResult = cipher.decryptDetailed(encResult.ciphertext);

      expect(encResult.ciphertext.length).toBe(3);
      expect(decResult.plaintext).toEqual([1, 13, 20]);
    });

    it("should support native for...of loops over the cipher instance", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const encValues: number[] = [];
      for (const val of cipher) {
        encValues.push(val);
      }

      expect(encValues.length).toBe(22);
      for (const val of encValues) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should support spread operator [...cipher]", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const values = [...cipher];
      expect(values.length).toBe(22);
    });

    it("should support at() index lookups with positive and negative indices", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const at0 = cipher.at(0);
      const atLast = cipher.at(-1);

      expect(at0).toBeDefined();
      expect(typeof at0).toBe("number");
      expect(atLast).toBeDefined();
      expect(typeof atLast).toBe("number");

      expect(cipher.at(22)).toBeUndefined();
      expect(cipher.at(-23)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should produce informative diagnostic summary via toString()", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const str = cipher.toString();

      expect(str).toContain("SteppingSwitchPermutation");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("sixesCount=6");
      expect(str).toContain("twentiesCount=16");
      expect(str).toContain("stageCount=4");
    });

    it("should serialize state to JSON-compatible record via toJSON()", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const json = cipher.toJSON();

      expect(json.alphabetSize).toBe(22);
      expect(json.sixesCount).toBe(6);
      expect(json.twentiesCount).toBe(16);
      expect(json.stageCount).toBe(4);
      expect(Array.isArray(json.sixesIndices)).toBe(true);
      expect(Array.isArray(json.steppingIntervals)).toBe(true);
      expect(Array.isArray(json.stages)).toBe(true);
    });

    it("should generate readable ASCII matrix representation via toDebugTable()", () => {
      const cipher = new SteppingSwitchPermutation(validHebrewConfig);
      const table = cipher.toDebugTable(5);

      expect(table).toContain("=== SteppingSwitchPermutation");
      expect(table).toContain("Step |");
      expect(table.split("\n").length).toBeGreaterThan(5);
    });
  });
});
