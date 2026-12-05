import { describe, expect, it } from "bun:test";
import { DualClockworkGearHand } from "./dual-clockwork-gear-hand.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

describe("TB-53: Dual Clockwork Gear Hand Quad (Wheatstone)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (outerSize=22, innerSize=22)", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 0,
        initialInnerPos: 0,
      });

      expect(cipher.outerSize).toBe(22);
      expect(cipher.innerSize).toBe(22);
      expect(cipher.initialOuterPos).toBe(0);
      expect(cipher.initialInnerPos).toBe(0);
      expect(cipher.config).toEqual({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 0,
        initialInnerPos: 0,
      });
    });

    it("should instantiate with default initial positions (0, 0)", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 23,
      });

      expect(cipher.outerSize).toBe(22);
      expect(cipher.innerSize).toBe(23);
      expect(cipher.initialOuterPos).toBe(0);
      expect(cipher.initialInnerPos).toBe(0);
    });

    it("should instantiate via static factory DualClockworkGearHand.create() with config record", () => {
      const cipher = DualClockworkGearHand.create({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 3,
        initialInnerPos: 7,
      });

      expect(cipher.outerSize).toBe(22);
      expect(cipher.innerSize).toBe(22);
      expect(cipher.initialOuterPos).toBe(3);
      expect(cipher.initialInnerPos).toBe(7);
    });

    it("should instantiate via positional arguments constructor and static factory", () => {
      const cipher1 = new DualClockworkGearHand(22, 23, 2, 4);
      expect(cipher1.outerSize).toBe(22);
      expect(cipher1.innerSize).toBe(23);
      expect(cipher1.initialOuterPos).toBe(2);
      expect(cipher1.initialInnerPos).toBe(4);

      const cipher2 = DualClockworkGearHand.create(22, 23, 2, 4);
      expect(cipher2.outerSize).toBe(22);
      expect(cipher2.innerSize).toBe(23);
      expect(cipher2.initialOuterPos).toBe(2);
      expect(cipher2.initialInnerPos).toBe(4);
    });

    it("should throw VectorDimensionMismatchError when config is missing or invalid", () => {
      expect(
        () => new DualClockworkGearHand(undefined as unknown as { outerSize: number; innerSize: number })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () => new DualClockworkGearHand({} as unknown as { outerSize: number; innerSize: number })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when outerSize or innerSize is less than 2 or non-integer", () => {
      expect(
        () => new DualClockworkGearHand({ outerSize: 1, innerSize: 22 })
      ).toThrow(InvalidModulusError);

      expect(
        () => new DualClockworkGearHand({ outerSize: 22, innerSize: 0 })
      ).toThrow(InvalidModulusError);

      expect(
        () => new DualClockworkGearHand({ outerSize: -5, innerSize: 22 })
      ).toThrow(InvalidModulusError);

      expect(
        () => new DualClockworkGearHand({ outerSize: 22.5, innerSize: 22 })
      ).toThrow(InvalidModulusError);

      expect(
        () => new DualClockworkGearHand({ outerSize: 22, innerSize: NaN })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when initial positions are out of bounds or non-integer", () => {
      expect(
        () =>
          new DualClockworkGearHand({
            outerSize: 22,
            innerSize: 22,
            initialOuterPos: -1,
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new DualClockworkGearHand({
            outerSize: 22,
            innerSize: 22,
            initialOuterPos: 22,
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new DualClockworkGearHand({
            outerSize: 22,
            innerSize: 22,
            initialInnerPos: 25,
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new DualClockworkGearHand({
            outerSize: 22,
            innerSize: 22,
            initialOuterPos: 1.5,
          })
      ).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for Hebrew plaintext vectors (Z/22Z)", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 0,
        initialInnerPos: 5,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across all elements in Z/22Z", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 3,
        initialInnerPos: 9,
      });

      const plaintext = [0, 5, 10, 15, 20, 21, 18, 12, 7, 2];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with repeated letters", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 0,
        initialInnerPos: 0,
      });

      const plaintext = [7, 7, 7, 14, 14, 0, 0];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with non-equal coprime dials (22 vs 23)", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 23,
        initialOuterPos: 0,
        initialInnerPos: 0,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should assert all transformed elements c_i in [0..21] for outerSize=22, innerSize=22", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 4,
        initialInnerPos: 11,
      });

      const plaintext = [0, 1, 2, 3, 10, 20, 21];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should normalize negative rotational shifts without producing negative residues", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 20,
        initialInnerPos: 2,
      });

      // Moving from 20 clockwise to 1 advances by (1 - 20 + 22) % 22 = 3 steps
      const ciphertext = cipher.encrypt([1]);
      expect(ciphertext[0]).toBeGreaterThanOrEqual(0);
      expect(ciphertext[0]).toBe((2 + 3) % 22);
    });

    it("should throw UnmappedNumberError when plaintext contains out-of-range elements", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
      });

      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when ciphertext contains out-of-range elements during decrypt", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
      });

      expect(() => cipher.decrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should return frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
      });

      const plaintext = [1, 2, 3];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform(plaintext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should maintain immutable config record", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should not be affected by mutation of original input vector after encryption", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialInnerPos: 3,
      });

      const input = [1, 2, 3];
      const ciphertext = cipher.encrypt(input);

      input[0] = 99; // mutate input

      expect(ciphertext[0]).not.toBe(99);
      expect(cipher.encrypt([1, 2, 3])).toEqual(ciphertext);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty array gracefully for empty input", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
      });

      expect(cipher.encrypt([])).toEqual([]);
      expect(cipher.decrypt([])).toEqual([]);
      expect(cipher.transform([])).toEqual([]);
      expect(Object.isFrozen(cipher.encrypt([]))).toBe(true);
    });

    it("should encipher and decipher single-character vectors correctly", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 0,
        initialInnerPos: 4,
      });

      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext.length).toBe(1);
      expect(ciphertext[0]).toBe((4 + 5) % 22);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5]);
    });

    it("should handle full revolution of hand where letter wraps around entire dial", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialOuterPos: 5,
        initialInnerPos: 0,
      });

      // Outer hand starts at 5, moves clockwise to 4 (distance 21 steps)
      const ciphertext = cipher.encrypt([4]);
      expect(ciphertext[0]).toBe(21);
      expect(cipher.decrypt(ciphertext)).toEqual([4]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should strictly verify the primary transformation formula: θ_inner(t) = (θ_inner(t-1) + Δθ_outer * (T_outer / T_inner)) mod T_inner", () => {
      const outerSize = 22;
      const innerSize = 23;
      const initialOuterPos = 0;
      const initialInnerPos = 0;

      const cipher = new DualClockworkGearHand({
        outerSize,
        innerSize,
        initialOuterPos,
        initialInnerPos,
      });

      const plaintext = [1, 2];
      const ciphertext = cipher.encrypt(plaintext);

      // Step 0:
      // p_0 = 1, prevOuter = 0, deltaOuter = 1
      // deltaInner = 1 * (22 / 23) = 22 / 23
      // thetaInner(0) = (0 + 22/23) mod 23 = 22/23
      const expectedC0 = 22 / 23;
      expect(ciphertext[0]).toBeCloseTo(expectedC0, 10);

      // Step 1:
      // p_1 = 2, prevOuter = 1, deltaOuter = 1
      // deltaInner = 1 * (22 / 23) = 22 / 23
      // thetaInner(1) = (22/23 + 22/23) mod 23 = 44/23
      const expectedC1 = 44 / 23;
      expect(ciphertext[1]).toBeCloseTo(expectedC1, 10);

      // Decryption recovers original plaintext
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should assert differential ratio advancement with coprime dials gcd(22, 23) = 1", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 23,
      });

      // When moving outer hand 22 steps (one full revolution)
      // inner hand advances by 22 * (22 / 23) = 484 / 23 mod 23 = 1 / 23 (differential shift!)
      const c = cipher.encrypt([0]); // outer hand starts at 0, deltaOuter = 0
      expect(c[0]).toBe(0);

      const cipher2 = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 23,
        initialOuterPos: 0,
        initialInnerPos: 0,
      });

      // Starting at 0, moving to 21 (deltaOuter = 21)
      const c2 = cipher2.encrypt([21]);
      const expectedTheta = (21 * 22) / 23;
      expect(c2[0]).toBeCloseTo(expectedTheta, 10);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of iteration and spread syntax over ciphertext", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
        initialInnerPos: 2,
      });

      const ciphertext = cipher.encrypt([1, 2, 3]);
      const values: number[] = [];
      for (const val of ciphertext) {
        values.push(val);
      }

      expect(values).toEqual([3, 4, 5]);
      expect([...ciphertext]).toEqual([3, 4, 5]);
      expect(ciphertext.at(0)).toBe(3);
      expect(ciphertext.at(-1)).toBe(5);
    });

    it("should support native iteration over cipher instance itself", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 4,
        innerSize: 4,
        initialOuterPos: 0,
        initialInnerPos: 1,
      });

      const positions = [...cipher];
      expect(positions.length).toBe(4);
      // For outer letter 0: delta = 0 -> inner = 1
      // For outer letter 1: delta = 1 -> inner = 2
      // For outer letter 2: delta = 2 -> inner = 3
      // For outer letter 3: delta = 3 -> inner = 0
      expect(positions).toEqual([1, 2, 3, 0]);
    });

    it("should support .at(index) on cipher instance with positive and negative indices", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 4,
        innerSize: 4,
        initialOuterPos: 0,
        initialInnerPos: 1,
      });

      expect(cipher.at(0)).toBe(1);
      expect(cipher.at(1)).toBe(2);
      expect(cipher.at(-1)).toBe(0);
      expect(cipher.at(-4)).toBe(1);
      expect(cipher.at(4)).toBeUndefined();
      expect(cipher.at(-5)).toBeUndefined();
    });

    it("should support fluent chaining via .transform(input).map()", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 22,
      });

      const result = cipher
        .transform([1, 13, 20])
        .map((v) => ((v % 22) + 22) % 22);

      expect(result).toEqual([1, 13, 20]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should produce descriptive summary via toString()", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 23,
        initialOuterPos: 1,
        initialInnerPos: 2,
      });

      expect(cipher.toString()).toBe(
        "DualClockworkGearHand(outerSize=22, innerSize=23, initialOuterPos=1, initialInnerPos=2)"
      );
    });

    it("should output valid JSON record via toJSON()", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 22,
        innerSize: 23,
        initialOuterPos: 1,
        initialInnerPos: 2,
      });

      expect(cipher.toJSON()).toEqual({
        outerSize: 22,
        innerSize: 23,
        initialOuterPos: 1,
        initialInnerPos: 2,
      });
    });

    it("should generate diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new DualClockworkGearHand({
        outerSize: 4,
        innerSize: 4,
        initialOuterPos: 0,
        initialInnerPos: 0,
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("DualClockworkGearHand");
      expect(table).toContain("Outer Pos");
      expect(table).toContain("Inner Hand Pos");
    });
  });
});
