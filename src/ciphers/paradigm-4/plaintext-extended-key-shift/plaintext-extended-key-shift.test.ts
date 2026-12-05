import { describe, expect, it } from "bun:test";
import { PlaintextExtendedKeyShift } from "./plaintext-extended-key-shift.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

describe("TB-48: Plaintext Extended Key Shift Quad (Autokey)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22)", () => {
      const cipher = new PlaintextExtendedKeyShift({ primerKey: [1, 2, 3] });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.primerLength).toBe(3);
      expect(cipher.primerKey).toEqual([1, 2, 3]);
      expect(cipher.config).toEqual({
        primerKey: [1, 2, 3],
        alphabetSize: 22,
      });
    });

    it("should instantiate with custom alphabetSize", () => {
      const cipher = new PlaintextExtendedKeyShift({
        primerKey: [4, 5],
        alphabetSize: 26,
      });
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.primerLength).toBe(2);
      expect(cipher.primerKey).toEqual([4, 5]);
      expect(cipher.config.alphabetSize).toBe(26);
    });

    it("should instantiate via static factory PlaintextExtendedKeyShift.create()", () => {
      const cipher = PlaintextExtendedKeyShift.create({
        primerKey: [3, 7, 11],
        alphabetSize: 22,
      });
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.primerLength).toBe(3);
      expect(cipher.primerKey).toEqual([3, 7, 11]);
    });

    it("should accept direct array overload for primerKey in constructor and factory", () => {
      const cipher1 = new PlaintextExtendedKeyShift([1, 5, 9]);
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.primerLength).toBe(3);
      expect(cipher1.primerKey).toEqual([1, 5, 9]);

      const cipher2 = PlaintextExtendedKeyShift.create([2, 4, 6], 26);
      expect(cipher2.alphabetSize).toBe(26);
      expect(cipher2.primerLength).toBe(3);
      expect(cipher2.primerKey).toEqual([2, 4, 6]);
    });

    it("should throw VectorDimensionMismatchError when primerKey is empty array", () => {
      expect(() => new PlaintextExtendedKeyShift({ primerKey: [] })).toThrow(
        VectorDimensionMismatchError
      );
      expect(() => new PlaintextExtendedKeyShift([])).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw VectorDimensionMismatchError when primerKey is missing or non-array", () => {
      expect(
        () =>
          new PlaintextExtendedKeyShift(
            {} as unknown as { primerKey: readonly number[] }
          )
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2", () => {
      expect(
        () => new PlaintextExtendedKeyShift({ primerKey: [1, 2], alphabetSize: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new PlaintextExtendedKeyShift({ primerKey: [1, 2], alphabetSize: 0 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new PlaintextExtendedKeyShift({ primerKey: [1, 2], alphabetSize: -5 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is not an integer or is non-finite", () => {
      expect(
        () =>
          new PlaintextExtendedKeyShift({ primerKey: [1, 2], alphabetSize: 22.5 })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new PlaintextExtendedKeyShift({ primerKey: [1, 2], alphabetSize: NaN })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new PlaintextExtendedKeyShift({
            primerKey: [1, 2],
            alphabetSize: Infinity,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when primerKey contains negative elements", () => {
      expect(() => new PlaintextExtendedKeyShift({ primerKey: [-1, 2] })).toThrow(
        UnmappedNumberError
      );
      expect(() => new PlaintextExtendedKeyShift([-3])).toThrow(
        UnmappedNumberError
      );
    });

    it("should throw UnmappedNumberError when primerKey contains elements >= alphabetSize", () => {
      expect(
        () =>
          new PlaintextExtendedKeyShift({ primerKey: [22], alphabetSize: 22 })
      ).toThrow(UnmappedNumberError);
      expect(
        () =>
          new PlaintextExtendedKeyShift({ primerKey: [0, 26], alphabetSize: 26 })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when primerKey contains non-integer or non-finite elements", () => {
      expect(
        () => new PlaintextExtendedKeyShift({ primerKey: [1.5, 2] })
      ).toThrow(UnmappedNumberError);
      expect(() => new PlaintextExtendedKeyShift({ primerKey: [NaN] })).toThrow(
        UnmappedNumberError
      );
      expect(
        () => new PlaintextExtendedKeyShift({ primerKey: [Infinity] })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives negative elements", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2]);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, -3, 4])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives elements >= alphabetSize", () => {
      const cipher = new PlaintextExtendedKeyShift({
        primerKey: [1, 2],
        alphabetSize: 22,
      });
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([0, 5, 23])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives non-integer elements", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2]);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives negative elements", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2]);
      expect(() => cipher.decrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, 2, -3, 4])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives elements >= alphabetSize", () => {
      const cipher = new PlaintextExtendedKeyShift({
        primerKey: [1, 2],
        alphabetSize: 22,
      });
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([0, 5, 23])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives non-integer elements", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2]);
      expect(() => cipher.decrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for short vector (length < primerLength)", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7, 11, 15]);
      const plaintext = [1, 13];
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for vector of length == primerLength", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7, 11]);
      const plaintext = [1, 13, 20];
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for vector extending beyond primerLength", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const plaintext = [1, 13, 20, 12, 11, 4, 0, 19, 8, 15];
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for large vector (50+ elements)", () => {
      const cipher = new PlaintextExtendedKeyShift([5, 12, 19]);
      const plaintext = Array.from({ length: 60 }, (_, i) => (i * 7 + 3) % 22);
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across all 22 Hebrew alphabet characters", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2]);
      const alphabet = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(alphabet);
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(alphabet);
    });

    it("should satisfy roundtrip identity under custom alphabetSize=26", () => {
      const cipher = new PlaintextExtendedKeyShift([4, 17, 9], 26);
      const plaintext = [0, 4, 11, 11, 14, 22, 14, 17, 11, 3];
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all ciphertext elements are within [0, 21]", () => {
      const cipher = new PlaintextExtendedKeyShift([21, 20]);
      const plaintext = [21, 21, 21, 21, 21];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should normalize negative modular subtractions strictly via ((n % 22) + 22) % 22", () => {
      const cipher = new PlaintextExtendedKeyShift([15, 20]);
      const ciphertext = [0, 5, 2, 8];
      const decrypted = cipher.decrypt(ciphertext);

      for (const val of decrypted) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should handle boundary values 0 and 21 cleanly", () => {
      const cipher = new PlaintextExtendedKeyShift([0, 21]);
      const plaintext = [0, 21, 0, 21];
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);

      expect(recovered).toEqual(plaintext);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone primerKey so external mutation does not affect cipher", () => {
      const mutableKey = [3, 7, 11];
      const cipher = new PlaintextExtendedKeyShift(mutableKey);
      mutableKey[0] = 99;
      expect(cipher.primerKey[0]).toBe(3);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const ciphertext = cipher.encrypt([1, 2, 3]);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform([1, 2, 3]);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
      expect(Object.isFrozen(cipher.primerKey)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new PlaintextExtendedKeyShift([5, 10]);
      const input = [1, 2, 3, 4];
      const copy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(copy);

      cipher.decrypt(input);
      expect(input).toEqual(copy);
    });

    it("should return frozen keystream from getKeyStream without mutating input", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const input = [1, 13, 20, 12];
      const copy = [...input];

      const keyStream = cipher.getKeyStream(input, "encrypt");
      expect(input).toEqual(copy);
      expect(Object.isFrozen(keyStream)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty array", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2, 3]);
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty array", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2, 3]);
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array from getKeyStream with empty input", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 2, 3]);
      const result = cipher.getKeyStream([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should correctly handle single-element vector [5]", () => {
      const cipher = new PlaintextExtendedKeyShift([3]);
      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext).toEqual([8]);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5]);
    });

    it("should handle single primer element with multi-character plaintext", () => {
      const cipher = new PlaintextExtendedKeyShift([5]);
      const plaintext = [2, 4, 6, 8];
      // K = [5, 2, 4, 6]
      // c = [(2+5)%22, (4+2)%22, (6+4)%22, (8+6)%22] = [7, 6, 10, 14]
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([7, 6, 10, 14]);
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match exact hand-calculated step-by-step vector: primer=[3, 7], plaintext=[1, 13, 20, 12, 11, 4]", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const plaintext = [1, 13, 20, 12, 11, 4];
      // Keystream K = [3, 7, 1, 13, 20, 12]
      // i=0: (1 + 3) mod 22 = 4
      // i=1: (13 + 7) mod 22 = 20
      // i=2: (20 + 1) mod 22 = 21
      // i=3: (12 + 13) mod 22 = 25 mod 22 = 3
      // i=4: (11 + 20) mod 22 = 31 mod 22 = 9
      // i=5: (4 + 12) mod 22 = 16
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([4, 20, 21, 3, 9, 16]);

      // Keystream inspection
      const keyStream = cipher.getKeyStream(plaintext, "encrypt");
      expect(keyStream).toEqual([3, 7, 1, 13, 20, 12]);

      // Decryption step-by-step
      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);

      // Keystream from ciphertext decryption mode
      const keyStreamFromCipher = cipher.getKeyStream(ciphertext, "decrypt");
      expect(keyStreamFromCipher).toEqual([3, 7, 1, 13, 20, 12]);
    });

    it("should verify getKeyShiftAt behavior for primer indices and stream context", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      expect(cipher.getKeyShiftAt(0)).toBe(3);
      expect(cipher.getKeyShiftAt(1)).toBe(7);

      // Using streamContext
      expect(cipher.getKeyShiftAt(2, [1, 13, 20])).toBe(1);
      expect(cipher.getKeyShiftAt(3, [1, 13, 20])).toBe(13);
      expect(cipher.getKeyShiftAt(4, [1, 13, 20])).toBe(20);

      // Fallback behavior when streamContext is not provided
      expect(cipher.getKeyShiftAt(2)).toBe(3);
      expect(cipher.getKeyShiftAt(3)).toBe(7);
    });

    it("should verify transform is an alias for encrypt", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const plaintext = [1, 13, 20, 12];
      expect(cipher.transform(plaintext)).toEqual(cipher.encrypt(plaintext));
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of iteration over primer key", () => {
      const cipher = new PlaintextExtendedKeyShift([2, 5, 8]);
      const items: number[] = [];
      for (const k of cipher) {
        items.push(k);
      }
      expect(items).toEqual([2, 5, 8]);
    });

    it("should support spread operator on cipher instance", () => {
      const cipher = new PlaintextExtendedKeyShift([10, 15, 20]);
      expect([...cipher]).toEqual([10, 15, 20]);
    });

    it("should support at(index) with positive and negative indexing on primerKey", () => {
      const cipher = new PlaintextExtendedKeyShift([1, 4, 9]);
      expect(cipher.at(0)).toBe(1);
      expect(cipher.at(1)).toBe(4);
      expect(cipher.at(2)).toBe(9);
      expect(cipher.at(3)).toBeUndefined();

      expect(cipher.at(-1)).toBe(9);
      expect(cipher.at(-2)).toBe(4);
      expect(cipher.at(-3)).toBe(1);
      expect(cipher.at(-4)).toBeUndefined();
    });

    it("should support functional chaining on transform result", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const plaintext = [1, 13, 20, 12];
      const chained = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22)
        .filter((v) => v > 10);

      expect(chained).toEqual([20, 21]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean descriptive summary from toString()", () => {
      const cipher = new PlaintextExtendedKeyShift({
        primerKey: [3, 7],
        alphabetSize: 22,
      });
      expect(cipher.toString()).toBe(
        "PlaintextExtendedKeyShift(alphabetSize=22, primerLength=2, primerKey=[3, 7])"
      );
    });

    it("should serialize configuration state via toJSON()", () => {
      const cipher = new PlaintextExtendedKeyShift({
        primerKey: [3, 7, 11],
        alphabetSize: 22,
      });
      expect(cipher.toJSON()).toEqual({
        alphabetSize: 22,
        primerLength: 3,
        primerKey: [3, 7, 11],
      });
    });

    it("should generate diagnostic ASCII table via toDebugTable() without sample", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const table = cipher.toDebugTable();
      expect(table).toContain("PlaintextExtendedKeyShift");
      expect(table).toContain("Primer Key");
      expect(table).toContain("Sample Shift");
    });

    it("should generate diagnostic ASCII table via toDebugTable() with sample plaintext", () => {
      const cipher = new PlaintextExtendedKeyShift([3, 7]);
      const table = cipher.toDebugTable([1, 13, 20, 12]);
      expect(table).toContain("Plaintext (p)");
      expect(table).toContain("Keystream (K)");
      expect(table).toContain("Ciphertext (c)");
      expect(table).toContain("4");
      expect(table).toContain("20");
    });
  });
});
