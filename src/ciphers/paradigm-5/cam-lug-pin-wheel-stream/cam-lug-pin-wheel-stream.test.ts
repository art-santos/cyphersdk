import { describe, expect, it } from "bun:test";
import { CamLugPinWheelStream } from "./cam-lug-pin-wheel-stream.ts";
import type {
  PinWheelDefinition,
  DrumBarDefinition,
  CamLugPinWheelsConfig,
} from "./cam-lug-pin-wheel-stream.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

/**
 * Standard test fixtures:
 * A 6-wheel bank with historical coprime sizes [26, 25, 23, 21, 19, 17] or simplified smaller wheels.
 */
function createWheel(size: number, activePattern: boolean[], initialPosition = 0): PinWheelDefinition {
  const activePins: boolean[] = [];
  for (let i = 0; i < size; i++) {
    activePins.push(activePattern[i % activePattern.length] ?? false);
  }
  return { size, activePins, initialPosition };
}

// Canonical Hebrew test wheels (sizes 3, 4, 5 for predictable cycles)
const TEST_WHEEL_0: PinWheelDefinition = Object.freeze({
  size: 3,
  activePins: Object.freeze([true, false, true]),
  initialPosition: 0,
});

const TEST_WHEEL_1: PinWheelDefinition = Object.freeze({
  size: 4,
  activePins: Object.freeze([false, true, true, false]),
  initialPosition: 0,
});

const TEST_WHEEL_2: PinWheelDefinition = Object.freeze({
  size: 5,
  activePins: Object.freeze([true, true, false, false, true]),
  initialPosition: 0,
});

const TEST_WHEELS_3: readonly PinWheelDefinition[] = Object.freeze([
  TEST_WHEEL_0,
  TEST_WHEEL_1,
  TEST_WHEEL_2,
]);

// Drum bars with lugs
const TEST_BARS_5: readonly DrumBarDefinition[] = Object.freeze([
  Object.freeze({ lugs: Object.freeze([0]) }),        // Lug on wheel 0
  Object.freeze({ lugs: Object.freeze([1]) }),        // Lug on wheel 1
  Object.freeze({ lugs: Object.freeze([2]) }),        // Lug on wheel 2
  Object.freeze({ lugs: Object.freeze([0, 1]) }),     // Dual lugs on wheel 0 and 1
  Object.freeze({ lugs: Object.freeze([1, 2]) }),     // Dual lugs on wheel 1 and 2
]);

// Standard 6-wheel M-209 style configuration
const M209_WHEEL_SIZES = [26, 25, 23, 21, 19, 17] as const;
const M209_WHEELS: PinWheelDefinition[] = M209_WHEEL_SIZES.map((size, idx) => {
  const activePins: boolean[] = [];
  for (let i = 0; i < size; i++) {
    // Alternating pin activation pattern
    activePins.push((i + idx) % 2 === 0);
  }
  return { size, activePins, initialPosition: 0 };
});

const M209_BARS: DrumBarDefinition[] = [
  { lugs: [0] },
  { lugs: [1] },
  { lugs: [2] },
  { lugs: [3] },
  { lugs: [4] },
  { lugs: [5] },
  { lugs: [0, 1] },
  { lugs: [1, 2] },
  { lugs: [2, 3] },
  { lugs: [3, 4] },
  { lugs: [4, 5] },
  { lugs: [0, 2] },
  { lugs: [1, 3] },
  { lugs: [2, 4] },
];

describe("TB-54: Cam Lug Pin Wheel Stream Quad (M-209 / Hagelin)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22)", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.wheelCount).toBe(3);
      expect(cipher.barCount).toBe(5);
      expect(cipher.wheels.length).toBe(3);
      expect(cipher.bars.length).toBe(5);
      expect(cipher.config.wheels.length).toBe(3);
      expect(cipher.config.bars.length).toBe(5);
      expect(cipher.config.alphabetSize).toBe(22);
    });

    it("should instantiate with custom alphabetSize (e.g. alphabetSize=26)", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
        alphabetSize: 26,
      });

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.config.alphabetSize).toBe(26);
    });

    it("should instantiate via static factory CamLugPinWheelStream.create() with config record", () => {
      const cipher = CamLugPinWheelStream.create({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
        alphabetSize: 22,
      });

      expect(cipher.wheelCount).toBe(3);
      expect(cipher.barCount).toBe(5);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should accept positional arguments in constructor and static factory", () => {
      const cipher1 = new CamLugPinWheelStream(TEST_WHEELS_3, TEST_BARS_5, 22);
      expect(cipher1.wheelCount).toBe(3);
      expect(cipher1.barCount).toBe(5);
      expect(cipher1.alphabetSize).toBe(22);

      const cipher2 = CamLugPinWheelStream.create(TEST_WHEELS_3, TEST_BARS_5, 26);
      expect(cipher2.wheelCount).toBe(3);
      expect(cipher2.barCount).toBe(5);
      expect(cipher2.alphabetSize).toBe(26);
    });

    it("should throw VectorDimensionMismatchError when config is missing or invalid", () => {
      expect(
        () => new CamLugPinWheelStream(undefined as unknown as CamLugPinWheelsConfig)
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () => new CamLugPinWheelStream({} as unknown as CamLugPinWheelsConfig)
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when wheels is empty or invalid", () => {
      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: [],
            bars: TEST_BARS_5,
          })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: "not-an-array" as unknown as readonly PinWheelDefinition[],
            bars: TEST_BARS_5,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when wheel size is less than 1 or non-integer", () => {
      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: [{ size: 0, activePins: [] }],
            bars: TEST_BARS_5,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: [{ size: 3.5, activePins: [true, false, true] }],
            bars: TEST_BARS_5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when wheel activePins length does not match size", () => {
      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: [{ size: 3, activePins: [true, false] }], // length 2 !== 3
            bars: TEST_BARS_5,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when wheel initialPosition is out of range or non-integer", () => {
      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: [{ size: 3, activePins: [true, false, true], initialPosition: 3 }],
            bars: TEST_BARS_5,
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: [{ size: 3, activePins: [true, false, true], initialPosition: -1 }],
            bars: TEST_BARS_5,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when bars is empty or invalid", () => {
      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: TEST_WHEELS_3,
            bars: [],
          })
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: TEST_WHEELS_3,
            bars: null as unknown as readonly DrumBarDefinition[],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when a bar lug references an out-of-bounds wheel index", () => {
      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: TEST_WHEELS_3, // 3 wheels: indices 0, 1, 2
            bars: [{ lugs: [3] }], // wheel 3 does not exist
          })
      ).toThrow(UnmappedNumberError);

      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: TEST_WHEELS_3,
            bars: [{ lugs: [-1] }],
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw InvalidModulusError when alphabetSize is less than 2 or non-integer", () => {
      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: TEST_WHEELS_3,
            bars: TEST_BARS_5,
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new CamLugPinWheelStream({
            wheels: TEST_WHEELS_3,
            bars: TEST_BARS_5,
            alphabetSize: 22.7,
          })
      ).toThrow(InvalidModulusError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 0, 21, 5, 8];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should preserve reversibility over a long message spanning multiple full wheel cycles", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3, // sizes 3, 4, 5 -> LCM period = 60
        bars: TEST_BARS_5,
      });

      // 120 character message (two full periods)
      const plaintext: number[] = [];
      for (let i = 0; i < 120; i++) {
        plaintext.push((i * 7 + 3) % 22);
      }

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should preserve reversibility on all individual alphabet symbols [0..21]", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      for (let char = 0; char < 22; char++) {
        const ct = cipher.encrypt([char]);
        const pt = cipher.decrypt(ct);
        expect(pt).toEqual([char]);
      }
    });

    it("should demonstrate reciprocal Beaufort property: encrypt(ciphertext) === plaintext", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const plaintext = [4, 9, 15, 2, 18, 21];
      const ciphertext = cipher.encrypt(plaintext);
      // Reciprocal Beaufort: encrypting the ciphertext with the same key yields plaintext
      const reciprocalPlaintext = cipher.encrypt(ciphertext);

      expect(reciprocalPlaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure all ciphertext elements lie strictly within [0..21]", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: M209_WHEELS,
        bars: M209_BARS,
      });

      const plaintext = [0, 5, 10, 15, 20, 21, 0, 1, 2, 3];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
        expect(Number.isInteger(val)).toBe(true);
      }
    });

    it("should correctly normalize negative differences when s_t < p_t", () => {
      // Create a scenario where keystream s_t is small and p_t is large
      // Wheel with only 1 pin active out of 10, 1 bar
      const smallKeystreamCipher = new CamLugPinWheelStream({
        wheels: [{ size: 3, activePins: [false, false, false] }], // s_t = 0 always
        bars: [{ lugs: [0] }],
      });

      // s_t = 0, p_t = 15 -> (0 - 15) mod 22 = -15 mod 22 = 7
      const ciphertext = smallKeystreamCipher.encrypt([15]);
      expect(ciphertext[0]).toBe(7); // (-15 + 22) % 22 === 7
      expect(ciphertext[0]).toBeGreaterThanOrEqual(0);

      const decrypted = smallKeystreamCipher.decrypt(ciphertext);
      expect(decrypted[0]).toBe(15);
    });

    it("should enforce modular ring invariants for custom alphabet sizes", () => {
      const cipher26 = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
        alphabetSize: 26,
      });

      const plaintext = [0, 25, 13, 7, 24];
      const ciphertext = cipher26.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(26);
      }

      expect(cipher26.decrypt(ciphertext)).toEqual(plaintext);
    });

    it("should throw UnmappedNumberError when plaintext contains out-of-range elements", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([3.14])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when ciphertext contains out-of-range elements in decrypt", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([-1])).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone input wheels and bars so external mutation does not affect cipher", () => {
      const mutableWheels: PinWheelDefinition[] = [
        { size: 3, activePins: [true, false, true] },
        { size: 4, activePins: [false, true, false, true] },
      ];
      const mutableBars: DrumBarDefinition[] = [{ lugs: [0] }, { lugs: [1] }];

      const cipher = new CamLugPinWheelStream({
        wheels: mutableWheels,
        bars: mutableBars,
      });

      const baselineCiphertext = cipher.encrypt([1, 2, 3]);

      // Mutate external arrays
      mutableWheels.push({ size: 5, activePins: [true, true, true, true, true] });
      mutableBars.push({ lugs: [0, 1] });

      expect(cipher.wheelCount).toBe(2);
      expect(cipher.barCount).toBe(2);
      expect(cipher.encrypt([1, 2, 3])).toEqual(baselineCiphertext);
    });

    it("should not mutate the input plaintext vector and return deeply frozen output", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const input = [1, 2, 3, 4];
      const inputCopy = [...input];
      const ciphertext = cipher.encrypt(input);

      expect(input).toEqual(inputCopy);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should deeply freeze wheels and bars inside the cipher instance", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      expect(Object.isFrozen(cipher.wheels)).toBe(true);
      expect(Object.isFrozen(cipher.bars)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.wheels[0])).toBe(true);
      expect(Object.isFrozen(cipher.wheels[0]!.activePins)).toBe(true);
      expect(Object.isFrozen(cipher.bars[0])).toBe(true);
      expect(Object.isFrozen(cipher.bars[0]!.lugs)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array when encrypting empty array", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const res = cipher.encrypt([]);
      expect(res).toEqual([]);
      expect(Object.isFrozen(res)).toBe(true);
    });

    it("should return frozen empty array when decrypting empty array", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const res = cipher.decrypt([]);
      expect(res).toEqual([]);
      expect(Object.isFrozen(res)).toBe(true);
    });

    it("should correctly encipher and decipher a single-character vector", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext.length).toBe(1);
      expect(cipher.decrypt(ciphertext)).toEqual([5]);
    });

    it("should handle drum bars with empty lugs (never actuates)", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: [{ size: 3, activePins: [true, true, true] }],
        bars: [{ lugs: [] }], // bar with 0 lugs
      });

      // With 0 lugs, bar is never actuated, so s_t = 0 for all t
      // c_t = (0 - p_t + 22) mod 22 = (22 - p_t) mod 22
      const ciphertext = cipher.encrypt([5, 10]);
      expect(ciphertext).toEqual([(22 - 5) % 22, (22 - 10) % 22]);
    });

    it("should count bar only once when multiple lugs on the bar are simultaneously active", () => {
      // Bar with lugs on wheel 0 and wheel 1
      // Both wheels have active pins at step 0
      const cipher = new CamLugPinWheelStream({
        wheels: [
          { size: 2, activePins: [true, false] },
          { size: 2, activePins: [true, false] },
        ],
        bars: [
          { lugs: [0, 1] }, // both wheel 0 and 1 active at step 0
        ],
      });

      // Step 0: wheel 0 is active (true), wheel 1 is active (true)
      // Even though both lugs engage, bar is actuated ONCE -> s_0 = 1
      expect(cipher.getKeystreamAt(0)).toBe(1);

      // Step 1: wheel 0 is inactive (false), wheel 1 is inactive (false)
      // Neither engages -> s_1 = 0
      expect(cipher.getKeystreamAt(1)).toBe(0);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match hand-calculated keystream and Beaufort transformation step-by-step", () => {
      // Configuration:
      // Wheel 0: size 3, pins [true, false, false], pos 0
      // Wheel 1: size 2, pins [true, true], pos 0
      // Bar 0: lugs [0] (actuated when wheel 0 active)
      // Bar 1: lugs [1] (actuated when wheel 1 active)
      // Bar 2: lugs [0, 1] (actuated when wheel 0 OR wheel 1 active)
      const cipher = new CamLugPinWheelStream({
        wheels: [
          { size: 3, activePins: [true, false, false] },
          { size: 2, activePins: [true, true] },
        ],
        bars: [
          { lugs: [0] },
          { lugs: [1] },
          { lugs: [0, 1] },
        ],
      });

      // Step 0:
      // Wheel 0 pos: 0 -> pin true
      // Wheel 1 pos: 0 -> pin true
      // Bar 0: w0 active -> true
      // Bar 1: w1 active -> true
      // Bar 2: w0 active -> true
      // Total s_0 = 3
      expect(cipher.isPinActive(0, 0)).toBe(true);
      expect(cipher.isPinActive(1, 0)).toBe(true);
      expect(cipher.isBarActuated(0, 0)).toBe(true);
      expect(cipher.isBarActuated(1, 0)).toBe(true);
      expect(cipher.isBarActuated(2, 0)).toBe(true);
      expect(cipher.getKeystreamAt(0)).toBe(3);

      // Step 1:
      // Wheel 0 pos: 1 -> pin false
      // Wheel 1 pos: 1 -> pin true
      // Bar 0: w0 active -> false
      // Bar 1: w1 active -> true
      // Bar 2: w1 active -> true
      // Total s_1 = 2
      expect(cipher.isPinActive(0, 1)).toBe(false);
      expect(cipher.isPinActive(1, 1)).toBe(true);
      expect(cipher.isBarActuated(0, 1)).toBe(false);
      expect(cipher.isBarActuated(1, 1)).toBe(true);
      expect(cipher.isBarActuated(2, 1)).toBe(true);
      expect(cipher.getKeystreamAt(1)).toBe(2);

      // Step 2:
      // Wheel 0 pos: 2 -> pin false
      // Wheel 1 pos: 0 -> pin true (cycle 2 wraps: (0 + 2) % 2 = 0)
      // Bar 0: false, Bar 1: true, Bar 2: true
      // Total s_2 = 2
      expect(cipher.getKeystreamAt(2)).toBe(2);

      // Step 3:
      // Wheel 0 pos: (0 + 3) % 3 = 0 -> pin true
      // Wheel 1 pos: (0 + 3) % 2 = 1 -> pin true
      // Total s_3 = 3
      expect(cipher.getKeystreamAt(3)).toBe(3);

      // Encryption test for P = [0, 0, 0, 0]
      // c_t = (s_t - p_t + 22) mod 22 = s_t mod 22
      const ciphertext = cipher.encrypt([0, 0, 0, 0]);
      expect(ciphertext).toEqual([3, 2, 2, 3]);

      // Encryption test for P = [1, 5, 10, 20]
      // c_0 = (3 - 1 + 22) % 22 = 2
      // c_1 = (2 - 5 + 22) % 22 = 19
      // c_2 = (2 - 10 + 22) % 22 = 14
      // c_3 = (3 - 20 + 22) % 22 = 5
      expect(cipher.encrypt([1, 5, 10, 20])).toEqual([2, 19, 14, 5]);
    });

    it("should honor initialPosition offsets on pin wheels", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: [
          { size: 3, activePins: [true, false, false], initialPosition: 1 }, // starts at pin 1 (false)
        ],
        bars: [{ lugs: [0] }],
      });

      // Step 0: pin at (1 + 0) % 3 = 1 -> false -> s_0 = 0
      expect(cipher.getKeystreamAt(0)).toBe(0);
      // Step 1: pin at (1 + 1) % 3 = 2 -> false -> s_1 = 0
      expect(cipher.getKeystreamAt(1)).toBe(0);
      // Step 2: pin at (1 + 2) % 3 = 0 -> true -> s_2 = 1
      expect(cipher.getKeystreamAt(2)).toBe(1);
    });

    it("should support startOffset parameter in encrypt and decrypt", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const fullPlaintext = [1, 2, 3, 4, 5, 6];
      const fullCiphertext = cipher.encrypt(fullPlaintext);

      // Encrypting second half [4, 5, 6] starting at offset 3
      const secondHalfCiphertext = cipher.encrypt([4, 5, 6], 3);
      expect(secondHalfCiphertext).toEqual(fullCiphertext.slice(3));

      // Decrypting second half with startOffset 3
      const recoveredSecondHalf = cipher.decrypt(secondHalfCiphertext, 3);
      expect(recoveredSecondHalf).toEqual([4, 5, 6]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support functional chaining over transform()", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const plaintext = [1, 2, 3];
      const mapped = cipher
        .transform(plaintext)
        .map(x => ((x % 22) + 22) % 22);

      expect(mapped.length).toBe(3);
      expect(cipher.decrypt(mapped)).toEqual(plaintext);
    });

    it("should support native for...of iteration and spread over ciphertext vector", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const ciphertext = cipher.encrypt([5, 12, 19]);

      const gathered: number[] = [];
      for (const val of ciphertext) {
        gathered.push(val);
      }
      expect(gathered).toEqual([...ciphertext]);
    });

    it("should support at() index lookups on ciphertext with positive and negative indices", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const ciphertext = cipher.encrypt([1, 13, 20]);
      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
    });

    it("should support native for...of iteration over cipher instance (yielding keystream values)", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
        alphabetSize: 22,
      });

      const keystreamValues: number[] = [];
      for (const s of cipher) {
        keystreamValues.push(s);
      }

      expect(keystreamValues.length).toBe(22);
      for (let i = 0; i < 22; i++) {
        expect(keystreamValues[i]).toBe(cipher.getKeystreamAt(i));
      }
    });

    it("should support cipher.at() lookups with positive and negative indices", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
        alphabetSize: 22,
      });

      expect(cipher.at(0)).toBe(cipher.getKeystreamAt(0));
      expect(cipher.at(5)).toBe(cipher.getKeystreamAt(5));
      // Negative indexing: -1 corresponds to alphabetSize - 1 = 21
      expect(cipher.at(-1)).toBe(cipher.getKeystreamAt(21));
      // Out of bounds lookups
      expect(cipher.at(25)).toBeUndefined();
      expect(cipher.at(-25)).toBeUndefined();
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary from toString()", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
        alphabetSize: 22,
      });

      expect(cipher.toString()).toBe(
        "CamLugPinWheelStream(wheelCount=3, barCount=5, alphabetSize=22)"
      );
    });

    it("should return serialized configuration record from toJSON()", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
        alphabetSize: 22,
      });

      const json = cipher.toJSON();
      expect(json.alphabetSize).toBe(22);
      expect(json.wheelCount).toBe(3);
      expect(json.barCount).toBe(5);
      expect(Array.isArray(json.wheels)).toBe(true);
      expect(Array.isArray(json.bars)).toBe(true);
    });

    it("should generate diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const table = cipher.toDebugTable(5);
      expect(typeof table).toBe("string");
      expect(table).toContain("CamLugPinWheelStream");
      expect(table).toContain("Step");
      expect(table).toContain("Keystream (s_t)");
      const lines = table.split("\n");
      expect(lines.length).toBeGreaterThanOrEqual(7);
    });

    it("should return EncryptResult and DecryptResult from detailed methods", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const encResult = cipher.encryptDetailed([1, 2, 3]);
      expect(encResult.ciphertext).toEqual(cipher.encrypt([1, 2, 3]));
      expect(Object.isFrozen(encResult.ciphertext)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual([1, 2, 3]);
      expect(Object.isFrozen(decResult.plaintext)).toBe(true);
    });

    it("should expose getWheelAt() and getBarAt() accessors", () => {
      const cipher = new CamLugPinWheelStream({
        wheels: TEST_WHEELS_3,
        bars: TEST_BARS_5,
      });

      const wheel0 = cipher.getWheelAt(0);
      expect(wheel0.size).toBe(3);
      expect(wheel0.activePins).toEqual([true, false, true]);

      const bar0 = cipher.getBarAt(0);
      expect(bar0.lugs).toEqual([0]);

      expect(() => cipher.getWheelAt(10)).toThrow(VectorDimensionMismatchError);
      expect(() => cipher.getBarAt(10)).toThrow(VectorDimensionMismatchError);
    });
  });
});
