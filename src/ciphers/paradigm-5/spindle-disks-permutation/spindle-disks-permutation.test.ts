import { describe, expect, it } from "bun:test";
import { SpindleDisksPermutation } from "./spindle-disks-permutation.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

/**
 * Helper to generate a valid canonical permutation of [0..size-1]
 * with an optional rotational shift and step multiplier.
 */
function createPermutation(size: number, shift: number = 0, step: number = 1): number[] {
  const perm: number[] = new Array(size);
  for (let i = 0; i < size; i++) {
    perm[i] = ((i * step + shift) % size + size) % size;
  }
  return perm;
}

// Canonical 22-element Hebrew permutations
const HEBREW_DISK_0 = Object.freeze([
  21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11,
  10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0,
]);
const HEBREW_DISK_1 = Object.freeze([
  1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21,
  0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20,
]);
const HEBREW_DISK_2 = Object.freeze([
  7, 14, 21, 6, 13, 20, 5, 12, 19, 4, 11,
  18, 3, 10, 17, 2, 9, 16, 1, 8, 15, 0,
]);
const CANONICAL_HEBREW_DISKS = Object.freeze([
  HEBREW_DISK_0,
  HEBREW_DISK_1,
  HEBREW_DISK_2,
]);

describe("TB-52: Spindle Disks Permutation Quad (Jefferson Wheel / M-94)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22)", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 3,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.diskCount).toBe(3);
      expect(cipher.spindleLength).toBe(3);
      expect(cipher.offset).toBe(3);
      expect(cipher.diskOrder).toEqual([0, 1, 2]);
      expect(cipher.disks.length).toBe(3);
      expect(cipher.config).toEqual({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 3,
        alphabetSize: 22,
      });
    });

    it("should instantiate with custom alphabetSize (e.g. alphabetSize=4)", () => {
      const disk0 = [2, 0, 3, 1];
      const disk1 = [3, 1, 0, 2];
      const cipher = new SpindleDisksPermutation({
        disks: [disk0, disk1],
        diskOrder: [1, 0],
        offset: 1,
        alphabetSize: 4,
      });

      expect(cipher.alphabetSize).toBe(4);
      expect(cipher.diskCount).toBe(2);
      expect(cipher.spindleLength).toBe(2);
      expect(cipher.offset).toBe(1);
    });

    it("should instantiate via static factory SpindleDisksPermutation.create() with config record", () => {
      const cipher = SpindleDisksPermutation.create({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [2, 0, 1],
        offset: 5,
        alphabetSize: 22,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.spindleLength).toBe(3);
      expect(cipher.diskOrder).toEqual([2, 0, 1]);
      expect(cipher.offset).toBe(5);
    });

    it("should accept positional arguments overload in constructor and static factory", () => {
      const cipher1 = new SpindleDisksPermutation(
        CANONICAL_HEBREW_DISKS,
        [1, 2, 0],
        4,
        22
      );
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.spindleLength).toBe(3);
      expect(cipher1.offset).toBe(4);

      const cipher2 = SpindleDisksPermutation.create(
        CANONICAL_HEBREW_DISKS,
        [0, 2],
        2
      );
      expect(cipher2.alphabetSize).toBe(22);
      expect(cipher2.spindleLength).toBe(2);
      expect(cipher2.offset).toBe(2);
    });

    it("should throw VectorDimensionMismatchError when disks is empty or not an array", () => {
      expect(
        () =>
          new SpindleDisksPermutation({
            disks: [],
            diskOrder: [0],
            offset: 1,
          })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: null as unknown as readonly (readonly number[])[],
            diskOrder: [0],
            offset: 1,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when diskOrder is empty or not an array", () => {
      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS,
            diskOrder: [],
            offset: 1,
          })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS,
            diskOrder: undefined as unknown as readonly number[],
            offset: 1,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when a disk length does not match alphabetSize", () => {
      const invalidDisks = [
        [0, 1, 2], // length 3 instead of 22
        ...CANONICAL_HEBREW_DISKS.slice(1),
      ];

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: invalidDisks,
            diskOrder: [0],
            offset: 1,
            alphabetSize: 22,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when a disk contains elements out of bounds [0, alphabetSize-1]", () => {
      const outOfBoundsDisk = Array.from({ length: 22 }, (_, i) => i);
      outOfBoundsDisk[0] = 99; // 99 is out of bounds for alphabetSize=22

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: [outOfBoundsDisk],
            diskOrder: [0],
            offset: 1,
            alphabetSize: 22,
          })
      ).toThrow(UnmappedNumberError);

      const negativeDisk = Array.from({ length: 22 }, (_, i) => i);
      negativeDisk[5] = -1;

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: [negativeDisk],
            diskOrder: [0],
            offset: 1,
            alphabetSize: 22,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when a disk is not a bijective permutation (duplicates)", () => {
      const duplicateDisk = Array.from({ length: 22 }, (_, i) => i);
      duplicateDisk[0] = duplicateDisk[1]!; // duplicate element 1, missing 0

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: [duplicateDisk],
            diskOrder: [0],
            offset: 1,
            alphabetSize: 22,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when diskOrder references a disk index out of range", () => {
      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS, // length 3 (indices 0, 1, 2)
            diskOrder: [0, 1, 5], // index 5 is out of range
            offset: 1,
          })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS,
            diskOrder: [0, -1], // negative disk index
            offset: 1,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when offset is non-integer or non-finite", () => {
      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS,
            diskOrder: [0],
            offset: 2.5,
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS,
            diskOrder: [0],
            offset: NaN,
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS,
            diskOrder: [0],
            offset: Infinity,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2 or non-integer", () => {
      expect(
        () =>
          new SpindleDisksPermutation({
            disks: [[0]],
            diskOrder: [0],
            offset: 0,
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new SpindleDisksPermutation({
            disks: CANONICAL_HEBREW_DISKS,
            diskOrder: [0],
            offset: 1,
            alphabetSize: 22.5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when encrypt or decrypt receives invalid elements", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1],
        offset: 3,
      });

      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([2.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);

      expect(() => cipher.decrypt([-3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([25])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2, 0, 2],
        offset: 7,
      });
      const plaintext = [1, 13, 20, 12, 11];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy encrypt(decrypt(C)) === C for arbitrary ciphertext vectors", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [1, 2, 0],
        offset: 11,
      });
      const ciphertext = [5, 14, 21, 0, 8, 19];

      const decrypted = cipher.decrypt(ciphertext);
      const reEncrypted = cipher.encrypt(decrypted);

      expect(reEncrypted).toEqual(ciphertext);
    });

    it("should preserve roundtrip identity across custom alphabet sizes", () => {
      const d0 = [1, 2, 3, 0];
      const d1 = [2, 0, 1, 3];
      const cipher = new SpindleDisksPermutation({
        disks: [d0, d1],
        diskOrder: [0, 1, 0],
        offset: 2,
        alphabetSize: 4,
      });
      const plaintext = [0, 2, 3];

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should preserve roundtrip identity across varying input lengths", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [2, 1, 0, 1],
        offset: 5,
      });

      for (let len = 1; len <= 12; len++) {
        const p = Array.from({ length: len }, (_, i) => (i * 7) % 22);
        const c = cipher.encrypt(p);
        expect(cipher.decrypt(c)).toEqual(p);
      }
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure all ciphertext elements lie strictly within [0, 21]", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 15,
      });
      const plaintext = [21, 21, 21, 20, 19, 18];

      const ciphertext = cipher.encrypt(plaintext);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative offset via safe modulo without producing negative outputs", () => {
      const cipherNeg = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: -1, // Equivalent to offset 21 mod 22
      });
      const cipherPos = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 21,
      });

      expect(cipherNeg.offset).toBe(21);
      const plaintext = [4, 9, 17];
      expect(cipherNeg.encrypt(plaintext)).toEqual(cipherPos.encrypt(plaintext));
      expect(cipherNeg.decrypt(cipherNeg.encrypt(plaintext))).toEqual(plaintext);
    });

    it("should handle offset 0 as the identity mapping on rim positions", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1],
        offset: 0,
      });
      const plaintext = [3, 10, 18];

      // Offset 0 means pi(pi^-1(p) + 0) === p
      expect(cipher.encrypt(plaintext)).toEqual(plaintext);
      expect(cipher.decrypt(plaintext)).toEqual(plaintext);
    });

    it("should correctly wrap backwards across 0 during decryption", () => {
      const d0 = [0, 1, 2, 3];
      const cipher = new SpindleDisksPermutation({
        disks: [d0],
        diskOrder: [0],
        offset: 1,
        alphabetSize: 4,
      });
      // At offset 1: encrypt(0) = 1. Decrypt(0) should be pos 0 - 1 = 3 mod 4 -> 3
      expect(cipher.decrypt([0])).toEqual([3]);
      for (const val of cipher.decrypt([0])) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(4);
      }
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of original disks or diskOrder arrays", () => {
      const disk0 = [0, 1, 2, 3];
      const disk1 = [3, 2, 1, 0];
      const disks = [disk0, disk1];
      const diskOrder = [0, 1];

      const cipher = new SpindleDisksPermutation({
        disks,
        diskOrder,
        offset: 1,
        alphabetSize: 4,
      });

      const initialEncrypted = cipher.encrypt([0, 0]);

      // Attempt to mutate source arrays
      disk0[0] = 99;
      (diskOrder as number[])[0] = 1;

      expect(cipher.encrypt([0, 0])).toEqual(initialEncrypted);
    });

    it("should freeze internal disks, diskOrder, and config objects", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1],
        offset: 2,
      });

      expect(Object.isFrozen(cipher.disks)).toBe(true);
      for (const d of cipher.disks) {
        expect(Object.isFrozen(d)).toBe(true);
      }
      expect(Object.isFrozen(cipher.diskOrder)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should return deeply frozen result vectors from encrypt and decrypt", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1],
        offset: 3,
      });
      const ciphertext = cipher.encrypt([1, 2]);
      const plaintext = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1],
        offset: 4,
      });
      const input = [2, 7, 11];
      const inputCopy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(inputCopy);

      const cipherInput = [5, 10, 15];
      const cipherCopy = [...cipherInput];
      cipher.decrypt(cipherInput);
      expect(cipherInput).toEqual(cipherCopy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array when given empty input array []", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1],
        offset: 2,
      });

      const enc = cipher.encrypt([]);
      expect(enc).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);

      const dec = cipher.decrypt([]);
      expect(dec).toEqual([]);
      expect(Object.isFrozen(dec)).toBe(true);

      const tr = cipher.transform([]);
      expect(tr).toEqual([]);
      expect(Object.isFrozen(tr)).toBe(true);
    });

    it("should correctly handle single-character vector with single disk", () => {
      const cipher = new SpindleDisksPermutation({
        disks: [CANONICAL_HEBREW_DISKS[0]!],
        diskOrder: [0],
        offset: 5,
      });

      const enc = cipher.encrypt([7]);
      expect(enc.length).toBe(1);
      expect(cipher.decrypt(enc)).toEqual([7]);
    });

    it("should cycle spindle disks periodically when input vector exceeds spindle length", () => {
      const d0 = [0, 1, 2, 3];
      const d1 = [3, 2, 1, 0];
      const cipher = new SpindleDisksPermutation({
        disks: [d0, d1],
        diskOrder: [0, 1], // Spindle length 2
        offset: 1,
        alphabetSize: 4,
      });

      // Input length 5 exceeds spindle length 2: uses d0, d1, d0, d1, d0
      const plaintext = [0, 1, 2, 3, 0];
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext.length).toBe(5);
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);

      // Verify each position used the expected cycled disk
      // Position 0: d0, p=0 -> pos 0 -> +1 = 1 -> d0[1] = 1
      expect(ciphertext[0]).toBe(1);
      // Position 1: d1, p=1 -> pos 2 -> +1 = 3 -> d1[3] = 0
      expect(ciphertext[1]).toBe(0);
      // Position 2: d0, p=2 -> pos 2 -> +1 = 3 -> d0[3] = 3
      expect(ciphertext[2]).toBe(3);
      // Position 3: d1, p=3 -> pos 0 -> +1 = 1 -> d1[1] = 2
      expect(ciphertext[3]).toBe(2);
      // Position 4: d0, p=0 -> pos 0 -> +1 = 1 -> d0[1] = 1
      expect(ciphertext[4]).toBe(1);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should execute exact transformation: c_j = pi_j((pi_j^-1(p_j) + delta) mod m)", () => {
      // Small predictable 4-letter alphabet
      // Disk 0: [2, 0, 3, 1]
      // Disk 1: [3, 1, 0, 2]
      const disk0 = [2, 0, 3, 1];
      const disk1 = [3, 1, 0, 2];

      const cipher = new SpindleDisksPermutation({
        disks: [disk0, disk1],
        diskOrder: [0, 1],
        offset: 1,
        alphabetSize: 4,
      });

      // Plaintext: [0, 1]
      // Disk 0: p=0 -> pos=1. pos+1=2. disk0[2] = 3 -> c_0 = 3
      // Disk 1: p=1 -> pos=1. pos+1=2. disk1[2] = 0 -> c_1 = 0
      const ciphertext = cipher.encrypt([0, 1]);
      expect(ciphertext).toEqual([3, 0]);

      // Decrypt [3, 0]:
      // Disk 0: c=3 -> pos=2. pos-1=1. disk0[1] = 0 -> p_0 = 0
      // Disk 1: c=0 -> pos=2. pos-1=1. disk1[1] = 1 -> p_1 = 1
      expect(cipher.decrypt([3, 0])).toEqual([0, 1]);
    });

    it("should execute exact transformation over canonical Hebrew alphabet with offset 6", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 6,
      });

      const plaintext = [0, 1, 2];

      // Hand verification:
      // Disk 0: HEBREW_DISK_0 = [21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
      // p_0 = 0 -> pos = 21. pos + 6 = 27 mod 22 = 5. disk0[5] = 16.
      // Disk 1: HEBREW_DISK_1 = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20]
      // p_1 = 1 -> pos = 0. pos + 6 = 6. disk1[6] = 13.
      // Disk 2: HEBREW_DISK_2 = [7, 14, 21, 6, 13, 20, 5, 12, 19, 4, 11, 18, 3, 10, 17, 2, 9, 16, 1, 8, 15, 0]
      // p_2 = 2 -> pos = 15. pos + 6 = 21 mod 22 = 21. disk2[21] = 0.

      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([16, 13, 0]);
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow functional chaining on transform result", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 2,
      });

      const result = cipher
        .transform([0, 1, 2])
        .map((x) => ((x % 22) + 22) % 22);

      expect(result.length).toBe(3);
    });

    it("should support native for...of iteration over cipher instance (yielding diskOrder)", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [2, 0, 1, 2],
        offset: 3,
      });

      const order: number[] = [];
      for (const d of cipher) {
        order.push(d);
      }
      expect(order).toEqual([2, 0, 1, 2]);
    });

    it("should support array spread [...cipher] returning all mounted disk indices", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [1, 2, 0],
        offset: 1,
      });

      expect([...cipher]).toEqual([1, 2, 0]);
    });

    it("should support at() index lookups with positive and negative indices on cipher", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 1,
      });

      expect(cipher.at(0)).toBe(0);
      expect(cipher.at(1)).toBe(1);
      expect(cipher.at(2)).toBe(2);
      expect(cipher.at(-1)).toBe(2);
      expect(cipher.at(-2)).toBe(1);
      expect(cipher.at(-3)).toBe(0);
      expect(cipher.at(10)).toBeUndefined();
      expect(cipher.at(-10)).toBeUndefined();
    });

    it("should support at() index lookups on returned ciphertext", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 1,
      });
      const ciphertext = cipher.encrypt([5, 10, 15]);

      expect(ciphertext.at(0)).toBeDefined();
      expect(ciphertext.at(-1)).toBeDefined();
    });

    it("should provide getDiskAt() and getDiskOrderAt() helpers with error throwing on invalid index", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [1, 0],
        offset: 2,
      });

      expect(cipher.getDiskAt(0)).toEqual(CANONICAL_HEBREW_DISKS[0]!);
      expect(cipher.getDiskAt(1)).toEqual(CANONICAL_HEBREW_DISKS[1]!);
      expect(() => cipher.getDiskAt(5)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.getDiskAt(-1)).toThrow(VectorDimensionMismatchError);

      expect(cipher.getDiskOrderAt(0)).toBe(1);
      expect(cipher.getDiskOrderAt(1)).toBe(0);
      expect(() => cipher.getDiskOrderAt(5)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.getDiskOrderAt(-1)).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should produce a clean string representation via toString()", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 4,
      });

      const str = cipher.toString();
      expect(str).toContain("SpindleDisksPermutation");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("diskCount=3");
      expect(str).toContain("spindleLength=3");
      expect(str).toContain("offset=4");
    });

    it("should serialize to JSON-compatible record via toJSON()", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1],
        offset: 2,
      });

      const json = cipher.toJSON();
      expect(json["alphabetSize"]).toBe(22);
      expect(json["offset"]).toBe(2);
      expect(json["diskOrder"]).toEqual([0, 1]);
      expect(Array.isArray(json["disks"])).toBe(true);
    });

    it("should generate a multi-line ASCII debug table via toDebugTable()", () => {
      const cipher = new SpindleDisksPermutation({
        disks: CANONICAL_HEBREW_DISKS,
        diskOrder: [0, 1, 2],
        offset: 3,
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("SpindleDisksPermutation");
      expect(table).toContain("Spindle Slot | Disk Index | Sample Mapping (0 -> c)");
      expect(table).toContain("-------------+------------+------------------------");
      expect(table.split("\n").length).toBeGreaterThanOrEqual(5);
    });
  });
});
