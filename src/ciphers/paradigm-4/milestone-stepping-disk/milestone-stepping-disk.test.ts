import { describe, expect, it } from "bun:test";
import { MilestoneSteppingDisk } from "./milestone-stepping-disk.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

describe("TB-50: Milestone Stepping Disk Quad (Alberti Disk)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22)", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 3,
        steppingPeriod: 4,
        stepAngle: 5,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.initialOffset).toBe(3);
      expect(cipher.steppingPeriod).toBe(4);
      expect(cipher.stepAngle).toBe(5);
      expect(cipher.config).toEqual({
        initialOffset: 3,
        steppingPeriod: 4,
        stepAngle: 5,
        alphabetSize: 22,
      });
    });

    it("should instantiate with custom alphabetSize", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 0,
        steppingPeriod: 3,
        stepAngle: 2,
        alphabetSize: 26,
      });

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.initialOffset).toBe(0);
      expect(cipher.steppingPeriod).toBe(3);
      expect(cipher.stepAngle).toBe(2);
    });

    it("should instantiate via static factory MilestoneSteppingDisk.create()", () => {
      const cipher = MilestoneSteppingDisk.create({
        initialOffset: 1,
        steppingPeriod: 5,
        stepAngle: 3,
        alphabetSize: 22,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.initialOffset).toBe(1);
      expect(cipher.steppingPeriod).toBe(5);
      expect(cipher.stepAngle).toBe(3);
    });

    it("should accept positional arguments overload in constructor and factory", () => {
      const cipher1 = new MilestoneSteppingDisk(2, 3, 4);
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.initialOffset).toBe(2);
      expect(cipher1.steppingPeriod).toBe(3);
      expect(cipher1.stepAngle).toBe(4);

      const cipher2 = MilestoneSteppingDisk.create(2, 3, 4, 26);
      expect(cipher2.alphabetSize).toBe(26);
      expect(cipher2.initialOffset).toBe(2);
      expect(cipher2.steppingPeriod).toBe(3);
      expect(cipher2.stepAngle).toBe(4);
    });

    it("should throw VectorDimensionMismatchError when config is missing or invalid", () => {
      expect(
        () => new MilestoneSteppingDisk(null as unknown as { initialOffset: number; steppingPeriod: number; stepAngle: number })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () => new MilestoneSteppingDisk({} as unknown as { initialOffset: number; steppingPeriod: number; stepAngle: number })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2", () => {
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: 1, alphabetSize: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: 1, alphabetSize: 0 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: 1, alphabetSize: -5 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when alphabetSize is not an integer or is non-finite", () => {
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: 1, alphabetSize: 22.5 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: 1, alphabetSize: NaN })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: 1, alphabetSize: Infinity })
      ).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when steppingPeriod < 1", () => {
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 0, stepAngle: 1 })
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: -2, stepAngle: 1 })
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new MilestoneSteppingDisk(0, 0, 1)
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when steppingPeriod is non-integer or non-finite", () => {
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3.5, stepAngle: 1 })
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: NaN, stepAngle: 1 })
      ).toThrow(VectorDimensionMismatchError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: Infinity, stepAngle: 1 })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when initialOffset is non-integer or non-finite", () => {
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 1.5, steppingPeriod: 3, stepAngle: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: NaN, steppingPeriod: 3, stepAngle: 1 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: Infinity, steppingPeriod: 3, stepAngle: 1 })
      ).toThrow(InvalidModulusError);
    });

    it("should throw InvalidModulusError when stepAngle is non-integer or non-finite", () => {
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: 2.7 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: NaN })
      ).toThrow(InvalidModulusError);
      expect(
        () => new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 3, stepAngle: Infinity })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when encrypt receives negative elements", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 2, stepAngle: 1 });
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, -3, 4])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives elements >= alphabetSize", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 2, stepAngle: 1, alphabetSize: 22 });
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([0, 5, 23])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when encrypt receives non-integer elements", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 2, stepAngle: 1 });
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypt receives out-of-range elements", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 2, stepAngle: 1 });
      expect(() => cipher.decrypt([-2])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1.1])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 3, steppingPeriod: 4, stepAngle: 5 });
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip algebraic identity across all alphabet residues [0..21]", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 5, steppingPeriod: 3, stepAngle: 7 });
      const fullAlphabet = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(fullAlphabet);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(fullAlphabet);
    });

    it("should satisfy roundtrip identity with single-character vector", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 7, steppingPeriod: 2, stepAngle: 3 });
      const plaintext = [15];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length is smaller than steppingPeriod", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 2, steppingPeriod: 8, stepAngle: 3 });
      const plaintext = [5, 10, 15];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length equals steppingPeriod", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 4, steppingPeriod: 4, stepAngle: 2 });
      const plaintext = [0, 6, 12, 18];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity when plaintext length spans multiple stepping milestones", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 3, stepAngle: 5 });
      const plaintext = Array.from({ length: 65 }, (_, i) => (i * 7) % 22);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with arbitrary alphabet size (e.g. 26)", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 4,
        steppingPeriod: 5,
        stepAngle: 3,
        alphabetSize: 26,
      });
      const plaintext = [0, 25, 12, 7, 18, 9, 24, 1, 14, 21];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should strictly guarantee all transformed elements belong to [0..21]", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 15, steppingPeriod: 2, stepAngle: 9 });
      const plaintext = [21, 20, 19, 18, 17, 16, 15, 14, 13, 12];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative shifts in decryption via ((n % 22) + 22) % 22", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 5, steppingPeriod: 10, stepAngle: 1 });
      // For i=0, theta(0) = 5. Decrypting 2: (2 - 5) % 22 = -3 => 19
      const decrypted = cipher.decrypt([2]);
      expect(decrypted[0]).toBe(19);

      // Verify that encrypting 19 recovers 2: (19 + 5) % 22 = 2
      expect(cipher.encrypt([19])).toEqual([2]);
    });

    it("should handle subtraction wrap across multiple milestone intervals", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 10, steppingPeriod: 2, stepAngle: 7 });
      // i=0: theta = 10; c_0 = 1 => p_0 = (1 - 10) = -9 => 13
      // i=1: theta = 10; c_1 = 3 => p_1 = (3 - 10) = -7 => 15
      // i=2: theta = 17; c_2 = 5 => p_2 = (5 - 17) = -12 => 10
      // i=3: theta = 17; c_3 = 0 => p_3 = (0 - 17) = -17 => 5
      const ciphertext = [1, 3, 5, 0];
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([13, 15, 10, 5]);

      expect(cipher.encrypt(decrypted)).toEqual(ciphertext);
    });

    it("should handle large sequences crossing many milestones while preserving ring boundaries", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 3, steppingPeriod: 4, stepAngle: 5 });
      const longInput = Array.from({ length: 100 }, () => 10);
      const ciphertext = cipher.encrypt(longInput);

      expect(ciphertext.length).toBe(100);
      for (let i = 0; i < ciphertext.length; i++) {
        const milestone = Math.floor(i / 4);
        const theta = ((3 + milestone * 5) % 22 + 22) % 22;
        const expected = (10 + theta) % 22;
        expect(ciphertext[i]).toBe(expected);
        expect(ciphertext[i]!).toBeGreaterThanOrEqual(0);
        expect(ciphertext[i]!).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not mutate the input array passed to encrypt", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 3 });
      const input = [1, 2, 3, 4];
      const copy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(copy);
    });

    it("should not mutate the input array passed to decrypt", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 3 });
      const input = [1, 3, 5, 7];
      const copy = [...input];

      cipher.decrypt(input);
      expect(input).toEqual(copy);
    });

    it("should return frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 2, steppingPeriod: 3, stepAngle: 4 });
      const enc = cipher.encrypt([1, 2, 3]);
      const dec = cipher.decrypt(enc);
      const trans = cipher.transform([1, 2, 3]);

      expect(Object.isFrozen(enc)).toBe(true);
      expect(Object.isFrozen(dec)).toBe(true);
      expect(Object.isFrozen(trans)).toBe(true);
    });

    it("should prevent mutation of returned ciphertext in strict mode", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 1 });
      const enc = cipher.encrypt([1, 2, 3]);

      expect(() => {
        (enc as unknown as number[])[0] = 99;
      }).toThrow();
    });

    it("should freeze internal configuration state against external tampering", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 2,
        steppingPeriod: 4,
        stepAngle: 3,
        alphabetSize: 22,
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting empty vector", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 3 });
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when decrypting empty vector", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 3 });
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return empty frozen array when transforming empty vector", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 3 });
      const result = cipher.transform([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should encipher and decipher single-character vector correctly", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 4, steppingPeriod: 3, stepAngle: 7 });
      const enc = cipher.encrypt([5]);
      expect(enc).toEqual([(5 + 4) % 22]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual([5]);
    });

    it("should act as identity transformation when initialOffset is 0 and stepAngle is 0", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 0, steppingPeriod: 4, stepAngle: 0 });
      const input = [3, 7, 15, 21, 0, 11];
      expect(cipher.encrypt(input)).toEqual(input);
      expect(cipher.decrypt(input)).toEqual(input);
    });

    it("should handle negative initialOffset and negative stepAngle properly normalized in ring", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: -3, steppingPeriod: 2, stepAngle: -5 });
      // theta(0) = -3 => 19
      // theta(1) = -3 => 19
      // theta(2) = -3 + (-5) = -8 => 14
      // theta(3) = -8 => 14
      expect(cipher.getShiftAt(0)).toBe(19);
      expect(cipher.getShiftAt(1)).toBe(19);
      expect(cipher.getShiftAt(2)).toBe(14);
      expect(cipher.getShiftAt(3)).toBe(14);

      const plaintext = [0, 0, 0, 0];
      expect(cipher.encrypt(plaintext)).toEqual([19, 19, 14, 14]);
      expect(cipher.decrypt([19, 19, 14, 14])).toEqual(plaintext);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy exact formula c_i = (p_i + theta(i)) mod 22 where theta(i) = offset_0 + floor(i/T)*stepAngle mod 22", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 2,
        steppingPeriod: 3,
        stepAngle: 4,
      });

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      // i=0,1,2: floor(i/3)=0 => theta = 2
      //   c_0 = (0 + 2) % 22 = 2
      //   c_1 = (1 + 2) % 22 = 3
      //   c_2 = (2 + 2) % 22 = 4
      // i=3,4,5: floor(i/3)=1 => theta = 2 + 4 = 6
      //   c_3 = (3 + 6) % 22 = 9
      //   c_4 = (4 + 6) % 22 = 10
      //   c_5 = (5 + 6) % 22 = 11
      // i=6,7,8: floor(i/3)=2 => theta = 2 + 8 = 10
      //   c_6 = (6 + 10) % 22 = 16
      //   c_7 = (7 + 10) % 22 = 17
      //   c_8 = (8 + 10) % 22 = 18
      const enc = cipher.encrypt(plaintext);
      expect(enc).toEqual([2, 3, 4, 9, 10, 11, 16, 17, 18]);

      const dec = cipher.decrypt(enc);
      expect(dec).toEqual(plaintext);
    });

    it("should verify milestone progression stepping across multiple disk cycles", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 0,
        steppingPeriod: 2,
        stepAngle: 6,
      });

      // i=0,1: milestone 0, theta = 0
      // i=2,3: milestone 1, theta = 6
      // i=4,5: milestone 2, theta = 12
      // i=6,7: milestone 3, theta = 18
      // i=8,9: milestone 4, theta = 24 = 2 mod 22
      // i=10,11: milestone 5, theta = 30 = 8 mod 22
      expect(cipher.getShiftAt(0)).toBe(0);
      expect(cipher.getShiftAt(1)).toBe(0);
      expect(cipher.getShiftAt(2)).toBe(6);
      expect(cipher.getShiftAt(3)).toBe(6);
      expect(cipher.getShiftAt(4)).toBe(12);
      expect(cipher.getShiftAt(5)).toBe(12);
      expect(cipher.getShiftAt(6)).toBe(18);
      expect(cipher.getShiftAt(7)).toBe(18);
      expect(cipher.getShiftAt(8)).toBe(2);
      expect(cipher.getShiftAt(9)).toBe(2);
      expect(cipher.getShiftAt(10)).toBe(8);
      expect(cipher.getShiftAt(11)).toBe(8);
    });

    it("should provide getOffsetAt(i) as semantic alias for getShiftAt(i)", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 3,
        steppingPeriod: 4,
        stepAngle: 5,
      });

      for (let i = 0; i < 20; i++) {
        expect(cipher.getOffsetAt(i)).toBe(cipher.getShiftAt(i));
      }
    });

    it("should handle negative index lookups in getShiftAt and safe modulo reduction", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 5,
        steppingPeriod: 3,
        stepAngle: 2,
      });

      // For i = -1: floor(-1/3) = -1 => theta(-1) = (5 + (-1)*2) = 3
      expect(cipher.getShiftAt(-1)).toBe(3);
      // For i = -3: floor(-3/3) = -1 => theta(-3) = 3
      expect(cipher.getShiftAt(-3)).toBe(3);
      // For i = -4: floor(-4/3) = -2 => theta(-4) = (5 + (-2)*2) = 1
      expect(cipher.getShiftAt(-4)).toBe(1);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow fluent method chaining on transform output", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 3 });
      const result = cipher
        .transform([1, 13, 20])
        .map(v => ((v % 22) + 22) % 22);

      // theta(0)=1, theta(1)=1, theta(2)=4
      // c_0 = (1+1)%22 = 2
      // c_1 = (13+1)%22 = 14
      // c_2 = (20+4)%22 = 2
      expect(result).toEqual([2, 14, 2]);
    });

    it("should support native for...of iteration over ciphertext", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 2, steppingPeriod: 2, stepAngle: 1 });
      const ciphertext = cipher.encrypt([2, 4, 6]);
      const collected: number[] = [];

      for (const val of ciphertext) {
        collected.push(val);
      }
      // theta(0)=2, theta(1)=2, theta(2)=3
      // c = [4, 6, 9]
      expect(collected).toEqual([4, 6, 9]);
    });

    it("should support array spread syntax on ciphertext", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 3, stepAngle: 2 });
      const ciphertext = cipher.encrypt([5, 6, 7]);
      expect([...ciphertext]).toEqual([6, 7, 8]);
    });

    it("should support at() lookups on ciphertext with positive and negative indices", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 2 });
      const ciphertext = cipher.encrypt([10, 12, 14]);

      expect(ciphertext.at(0)).toBe(11);
      expect(ciphertext.at(1)).toBe(13);
      expect(ciphertext.at(-1)).toBe(17);
      expect(ciphertext.at(-2)).toBe(13);
    });

    it("should allow iterating over cipher instance itself to yield shifts across alphabetSize", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 3, stepAngle: 2, alphabetSize: 6 });
      const shifts = [...cipher];
      // i=0,1,2: theta=1
      // i=3,4,5: theta=3
      expect(shifts).toEqual([1, 1, 1, 3, 3, 3]);
    });

    it("should allow cipher.at() lookups with positive and negative indices", () => {
      const cipher = new MilestoneSteppingDisk({ initialOffset: 2, steppingPeriod: 3, stepAngle: 4, alphabetSize: 10 });
      // i=0: theta=2
      // i=1: theta=2
      // i=2: theta=2
      // i=3: theta=6
      expect(cipher.at(0)).toBe(2);
      expect(cipher.at(1)).toBe(2);
      expect(cipher.at(2)).toBe(2);
      expect(cipher.at(3)).toBe(6);
      expect(cipher.at(-1)).toBe(cipher.getShiftAt(9));
      expect(cipher.at(20)).toBeUndefined();
      expect(cipher.at(-20)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format toString() cleanly with configuration values", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 1,
        steppingPeriod: 4,
        stepAngle: 3,
        alphabetSize: 22,
      });
      const str = cipher.toString();

      expect(str).toContain("MilestoneSteppingDisk");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("initialOffset=1");
      expect(str).toContain("steppingPeriod=4");
      expect(str).toContain("stepAngle=3");
    });

    it("should serialize toJSON() into valid plain configuration record", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 3,
        steppingPeriod: 5,
        stepAngle: 2,
        alphabetSize: 22,
      });
      const json = cipher.toJSON();

      expect(json).toEqual({
        alphabetSize: 22,
        initialOffset: 3,
        steppingPeriod: 5,
        stepAngle: 2,
      });
    });

    it("should generate a multi-line ASCII diagnostic debug table via toDebugTable()", () => {
      const cipher = new MilestoneSteppingDisk({
        initialOffset: 2,
        steppingPeriod: 3,
        stepAngle: 4,
        alphabetSize: 22,
      });
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("MilestoneSteppingDisk");
      expect(table).toContain("Index");
      expect(table).toContain("Shift");
      const lines = table.split("\n");
      expect(lines.length).toBeGreaterThan(3);
    });
  });
});
