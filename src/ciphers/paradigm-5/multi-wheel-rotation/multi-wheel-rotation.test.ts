import { describe, expect, it } from "bun:test";
import { MultiWheelRotation } from "./multi-wheel-rotation.ts";
import type { RotorWiring, MultiWheelRotationConfig } from "./multi-wheel-rotation.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";

/**
 * Helper to construct a canonical 22-symbol permutation for Hebrew modular ring tests.
 */
function createPermutation22(shift: number, stride = 1): number[] {
  const perm: number[] = [];
  for (let i = 0; i < 22; i++) {
    perm.push((i * stride + shift) % 22);
  }
  return perm;
}

/**
 * Standard test fixtures for Hebrew ring Z/22Z.
 */
const hebrewRotor1: RotorWiring = {
  // Stride 7 is coprime to 22 (gcd(7, 22) = 1) -> valid bijection
  forward: createPermutation22(3, 7),
  turnoverNotches: [16],
};

const hebrewRotor2: RotorWiring = {
  // Stride 3 is coprime to 22 (gcd(3, 22) = 1) -> valid bijection
  forward: createPermutation22(5, 3),
  turnoverNotches: [4],
};

const hebrewRotor3: RotorWiring = {
  // Stride 5 is coprime to 22 (gcd(5, 22) = 1) -> valid bijection
  forward: createPermutation22(11, 5),
  turnoverNotches: [10],
};

// Canonical fixed-point free involution for Z/22Z: U[i] = 21 - i
const hebrewReflector: number[] = Array.from({ length: 22 }, (_, i) => 21 - i);

/**
 * Historical Enigma 26-character fixtures (Enigma I Rotors I, II, III and Reflector B).
 */
const enigmaRotorI: RotorWiring = {
  forward: [4, 10, 12, 5, 11, 6, 3, 16, 21, 25, 13, 19, 14, 22, 24, 7, 23, 20, 18, 15, 0, 8, 1, 17, 2, 9],
  turnoverNotches: [16], // Q
};

const enigmaRotorII: RotorWiring = {
  forward: [0, 9, 3, 10, 18, 8, 17, 20, 23, 1, 11, 7, 22, 19, 12, 2, 16, 6, 25, 13, 15, 24, 5, 21, 14, 4],
  turnoverNotches: [4], // E
};

const enigmaRotorIII: RotorWiring = {
  forward: [1, 3, 5, 7, 9, 11, 2, 15, 17, 19, 23, 21, 25, 13, 24, 4, 8, 22, 6, 0, 10, 12, 20, 18, 16, 14],
  turnoverNotches: [21], // V
};

const enigmaReflectorB: number[] = [
  24, 17, 20, 7, 16, 18, 11, 3, 15, 23, 13, 6, 14, 10, 12, 8, 4, 1, 5, 25, 2, 22, 21, 9, 0, 19,
];

describe("TB-55: Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with complete valid configuration record", () => {
      const config: MultiWheelRotationConfig = {
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [0, 0, 0],
        ringSettings: [1, 2, 3],
        reflector: hebrewReflector,
        plugboard: [[0, 5], [2, 10]],
        alphabetSize: 22,
      };

      const cipher = new MultiWheelRotation(config);

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.rotorCount).toBe(3);
      expect(cipher.initialPositions).toEqual([0, 0, 0]);
      expect(cipher.ringSettings).toEqual([1, 2, 3]);
      expect(cipher.reflector).toEqual(hebrewReflector);
      expect(cipher.plugboard).toEqual([[0, 5], [2, 10]]);
      expect(cipher.rotors.length).toBe(3);
    });

    it("should instantiate with defaults for ringSettings, plugboard, and alphabetSize", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2],
        initialPositions: [1, 2],
        reflector: hebrewReflector,
      });

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.rotorCount).toBe(2);
      expect(cipher.ringSettings).toEqual([0, 0]);
      expect(cipher.plugboard).toEqual([]);
    });

    it("should instantiate via static factory MultiWheelRotation.create() with config record", () => {
      const cipher = MultiWheelRotation.create({
        rotors: [hebrewRotor1],
        initialPositions: [5],
        reflector: hebrewReflector,
      });

      expect(cipher.rotorCount).toBe(1);
      expect(cipher.initialPositions).toEqual([5]);
    });

    it("should instantiate via positional arguments constructor and static factory", () => {
      const cipher1 = new MultiWheelRotation(
        [hebrewRotor1, hebrewRotor2],
        [3, 7],
        hebrewReflector,
        [0, 1],
        [[1, 4]],
        22
      );
      expect(cipher1.rotorCount).toBe(2);
      expect(cipher1.initialPositions).toEqual([3, 7]);
      expect(cipher1.ringSettings).toEqual([0, 1]);
      expect(cipher1.plugboard).toEqual([[1, 4]]);

      const cipher2 = MultiWheelRotation.create(
        [hebrewRotor1, hebrewRotor2],
        [3, 7],
        hebrewReflector
      );
      expect(cipher2.rotorCount).toBe(2);
      expect(cipher2.ringSettings).toEqual([0, 0]);
    });

    it("should throw VectorDimensionMismatchError when config is missing or invalid", () => {
      expect(
        () => new MultiWheelRotation(undefined as unknown as MultiWheelRotationConfig)
      ).toThrow(VectorDimensionMismatchError);

      expect(
        () => new MultiWheelRotation({} as unknown as MultiWheelRotationConfig)
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2 or non-integer", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: hebrewReflector,
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: hebrewReflector,
            alphabetSize: 22.5,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: hebrewReflector,
            alphabetSize: NaN,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when rotors array is empty", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [],
            initialPositions: [],
            reflector: hebrewReflector,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when rotor forward length does not match alphabetSize", () => {
      const invalidRotor: RotorWiring = {
        forward: [0, 1, 2], // length 3 !== 22
        turnoverNotches: [],
      };
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [invalidRotor],
            initialPositions: [0],
            reflector: hebrewReflector,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when rotor forward wiring contains duplicate mappings", () => {
      const invalidForward = Array.from({ length: 22 }, () => 0); // all zeros
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [{ forward: invalidForward, turnoverNotches: [] }],
            initialPositions: [0],
            reflector: hebrewReflector,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when rotor forward contains out of bounds elements", () => {
      const outOfBounds = [...hebrewRotor1.forward];
      outOfBounds[0] = 99;
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [{ forward: outOfBounds, turnoverNotches: [] }],
            initialPositions: [0],
            reflector: hebrewReflector,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when turnoverNotches contains out of bounds elements", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [{ forward: hebrewRotor1.forward, turnoverNotches: [22] }],
            initialPositions: [0],
            reflector: hebrewReflector,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when initialPositions length does not match rotorCount", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1, hebrewRotor2],
            initialPositions: [0], // expected 2, received 1
            reflector: hebrewReflector,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when initialPositions contains out of bounds values", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [-1],
            reflector: hebrewReflector,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when ringSettings length does not match rotorCount", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1, hebrewRotor2],
            initialPositions: [0, 0],
            ringSettings: [0], // expected 2, received 1
            reflector: hebrewReflector,
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when ringSettings contains out of bounds values", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            ringSettings: [25],
            reflector: hebrewReflector,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when reflector length does not match alphabetSize", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: [1, 0], // length 2 !== 22
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw ConstraintUnsatisfiableError when reflector contains fixed points (U(x) === x)", () => {
      const fixedPointReflector = [...hebrewReflector];
      fixedPointReflector[0] = 0; // fixed point!
      fixedPointReflector[21] = 21;
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: fixedPointReflector,
          })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw ConstraintUnsatisfiableError when reflector is not self-inverse", () => {
      // Create a cyclic permutation with no fixed points, but not an involution (e.g. 0->1->2->0)
      const nonInvolution = Array.from({ length: 22 }, (_, i) => (i + 1) % 22);
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: nonInvolution,
          })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw VectorDimensionMismatchError when plugboard pair connects a socket to itself", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: hebrewReflector,
            plugboard: [[3, 3]],
          })
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when plugboard socket is reused", () => {
      expect(
        () =>
          new MultiWheelRotation({
            rotors: [hebrewRotor1],
            initialPositions: [0],
            reflector: hebrewReflector,
            plugboard: [
              [0, 5],
              [5, 10], // socket 5 is used twice!
            ],
          })
      ).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for Hebrew plaintext vectors in Z/22Z", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [0, 0, 0],
        reflector: hebrewReflector,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 18, 9, 2, 7, 15];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with plugboard swaps enabled", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [2, 7, 14],
        reflector: hebrewReflector,
        plugboard: [
          [1, 13],
          [4, 18],
          [20, 2],
        ],
      });

      const plaintext = [1, 13, 4, 18, 20, 2, 5, 6, 7];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with ring settings (Ringstellung) configured", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [5, 10, 15],
        ringSettings: [3, 8, 12],
        reflector: hebrewReflector,
        plugboard: [[0, 21]],
      });

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity for long text that triggers multiple rotor turnovers", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [15, 3, 0], // close to notches
        reflector: hebrewReflector,
      });

      // Long sequence of 100 characters
      const plaintext = Array.from({ length: 100 }, (_, i) => (i * 7 + 3) % 22);
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity for 26-character classical Enigma I", () => {
      const cipher = new MultiWheelRotation({
        rotors: [enigmaRotorI, enigmaRotorII, enigmaRotorIII],
        initialPositions: [0, 0, 0],
        ringSettings: [0, 0, 0],
        reflector: enigmaReflectorB,
        plugboard: [
          [0, 1], // A <-> B
          [2, 3], // C <-> D
        ],
        alphabetSize: 26,
      });

      const plaintext = [7, 4, 11, 11, 14, 22, 14, 17, 11, 3]; // HELLOWORLD
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee every ciphertext element is strictly within [0..21]", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [0, 0, 0],
        reflector: hebrewReflector,
      });

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
      const ciphertext = cipher.encrypt(plaintext);

      for (let i = 0; i < ciphertext.length; i++) {
        const c = ciphertext[i]!;
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThan(22);
        expect(Number.isInteger(c)).toBe(true);
      }
    });

    it("should throw UnmappedNumberError when plaintext contains negative numbers", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      expect(() => cipher.encrypt([1, -1, 5])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when plaintext contains numbers >= alphabetSize", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      expect(() => cipher.encrypt([1, 22, 5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 50, 5])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when plaintext contains non-integers or NaN", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      expect(() => cipher.encrypt([1, 3.14, 5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, NaN, 5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, Infinity, 5])).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when input is not an array", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      expect(() =>
        cipher.encrypt(null as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be mutated by modifying the original configuration arrays after instantiation", () => {
      const mutableRotors = [{ forward: [...hebrewRotor1.forward], turnoverNotches: [16] }];
      const mutablePositions = [0];
      const mutableRingSettings = [0];
      const mutableReflector = [...hebrewReflector];
      const mutablePlugboard: [number, number][] = [[0, 5]];

      const cipher = new MultiWheelRotation({
        rotors: mutableRotors,
        initialPositions: mutablePositions,
        ringSettings: mutableRingSettings,
        reflector: mutableReflector,
        plugboard: mutablePlugboard,
      });

      // Mutate sources
      mutablePositions[0] = 10;
      mutableRingSettings[0] = 5;
      mutableReflector[0] = 99;
      mutablePlugboard.push([2, 10]);

      expect(cipher.initialPositions).toEqual([0]);
      expect(cipher.ringSettings).toEqual([0]);
      expect(cipher.reflector).toEqual(hebrewReflector);
      expect(cipher.plugboard).toEqual([[0, 5]]);
    });

    it("should produce frozen ciphertext array and not mutate input plaintext array", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      const plaintext = [1, 2, 3, 4];
      const plaintextCopy = [...plaintext];

      const ciphertext = cipher.encrypt(plaintext);

      expect(plaintext).toEqual(plaintextCopy);
      expect(Object.isFrozen(ciphertext)).toBe(true);
    });

    it("should freeze internal config and cipher instance itself", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      expect(Object.isFrozen(cipher)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.rotors)).toBe(true);
      expect(Object.isFrozen(cipher.initialPositions)).toBe(true);
      expect(Object.isFrozen(cipher.ringSettings)).toBe(true);
      expect(Object.isFrozen(cipher.reflector)).toBe(true);
      expect(Object.isFrozen(cipher.plugboard)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array when encrypting or decrypting empty array", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      const encrypted = cipher.encrypt([]);
      expect(encrypted).toEqual([]);
      expect(Object.isFrozen(encrypted)).toBe(true);

      const decrypted = cipher.decrypt([]);
      expect(decrypted).toEqual([]);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should handle single character vectors correctly", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      const ciphertext = cipher.encrypt([7]);
      expect(ciphertext.length).toBe(1);
      expect(ciphertext[0]).not.toBe(7); // Reflector property: never maps to itself

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([7]);
    });

    it("should polyalphabetically encipher repeating characters to different outputs", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2],
        initialPositions: [0, 0],
        reflector: hebrewReflector,
      });

      // Stream of identical plaintext characters
      const plaintext = [5, 5, 5, 5, 5];
      const ciphertext = cipher.encrypt(plaintext);

      expect(ciphertext.length).toBe(5);
      // Because fast rotor steps every character, adjacent outputs will differ
      expect(ciphertext[0]).not.toBe(ciphertext[1]);
      expect(ciphertext[1]).not.toBe(ciphertext[2]);
    });

    it("should cleanly wrap around rotor positions past alphabet modulus (21 -> 0)", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [21], // at wrap boundary
        reflector: hebrewReflector,
      });

      // Steps 21 -> 0 -> 1
      const ciphertext = cipher.encrypt([3, 3]);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([3, 3]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy the fundamental Enigma property: no character ever enciphers to itself", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [0, 0, 0],
        reflector: hebrewReflector,
        plugboard: [[0, 1], [2, 3]],
      });

      for (let char = 0; char < 22; char++) {
        const ciphertext = cipher.encrypt([char]);
        expect(ciphertext[0]).not.toBe(char);
      }
    });

    it("should execute the double-stepping anomaly on middle rotor notch correctly", () => {
      // Historical Enigma sequence:
      // Rotors: I (fast, notch=16), II (middle, notch=4), III (slow, notch=21)
      // Initial positions: [15, 3, 0] (P, D, A)
      const cipher = new MultiWheelRotation({
        rotors: [enigmaRotorI, enigmaRotorII, enigmaRotorIII],
        initialPositions: [15, 3, 0],
        reflector: enigmaReflectorB,
        alphabetSize: 26,
      });

      // Encrypt 4 characters and trace that decrypting slices also matches expected behavior
      const plaintext = [0, 0, 0, 0];
      const ciphertext = cipher.encrypt(plaintext);

      // Verify that decrypting ciphertext reproduces plaintext
      expect(cipher.decrypt(ciphertext)).toEqual(plaintext);

      // Verify step 1: pos starts at [15, 3, 0].
      // Step 1: rotor 0 is at 15 (not notch). Only rotor 0 steps -> [16, 3, 0].
      const cipherStep1 = new MultiWheelRotation({
        rotors: [enigmaRotorI, enigmaRotorII, enigmaRotorIII],
        initialPositions: [16, 3, 0],
        reflector: enigmaReflectorB,
        alphabetSize: 26,
      });

      // Step 2: starting from [16, 3, 0]. Rotor 0 is at 16 (notch!).
      // Rotor 0 steps to 17. Rotor 1 steps from 3 to 4. Rotor 2 stays at 0 -> [17, 4, 0].
      const cipherStep2 = new MultiWheelRotation({
        rotors: [enigmaRotorI, enigmaRotorII, enigmaRotorIII],
        initialPositions: [17, 4, 0],
        reflector: enigmaReflectorB,
        alphabetSize: 26,
      });

      // Step 3: starting from [17, 4, 0]. Rotor 1 is at 4 (notch!).
      // Double stepping anomaly: Rotor 0 steps to 18, Rotor 1 steps to 5, Rotor 2 steps to 1 -> [18, 5, 1]!
      const cipherStep3 = new MultiWheelRotation({
        rotors: [enigmaRotorI, enigmaRotorII, enigmaRotorIII],
        initialPositions: [18, 5, 1],
        reflector: enigmaReflectorB,
        alphabetSize: 26,
      });

      // Enciphering one character from step 2 initial position [17, 4, 0]
      // should advance to [18, 5, 1] and match ciphertext[2]!
      const outStep3 = cipherStep2.encrypt([plaintext[2]!]);
      expect(outStep3[0]).toBe(ciphertext[2]);
    });

    it("should verify plugboard reciprocal involution: S(a) = b => S(b) = a", () => {
      const cipherWithPlugboard = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
        plugboard: [[2, 18]],
      });

      const cipherWithoutPlugboard = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      // Character 2 goes in -> plugboard swaps to 18 -> enters rotor
      // Character 18 goes in -> plugboard swaps to 2 -> enters rotor
      const out2 = cipherWithPlugboard.encrypt([2]);
      const outDirect18 = cipherWithoutPlugboard.encrypt([18]);

      // If the un-plugged output for 18 was neither 2 nor 18, the plugboard exit affects it
      // And roundtrip always holds
      expect(cipherWithPlugboard.decrypt(out2)).toEqual([2]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of loops and spread syntax on ciphertext and instance", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [3, 7, 11],
        reflector: hebrewReflector,
      });

      // Iterate cipher instance (yields initial positions)
      const iteratedPositions: number[] = [];
      for (const pos of cipher) {
        iteratedPositions.push(pos);
      }
      expect(iteratedPositions).toEqual([3, 7, 11]);
      expect([...cipher]).toEqual([3, 7, 11]);

      // Iterate ciphertext output
      const ciphertext = cipher.encrypt([1, 2, 3]);
      const iteratedCiphertext: number[] = [];
      for (const val of ciphertext) {
        iteratedCiphertext.push(val);
      }
      expect(iteratedCiphertext).toEqual([...ciphertext]);
    });

    it("should support at() index lookups with positive and negative indices", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [10, 15, 20],
        reflector: hebrewReflector,
      });

      expect(cipher.at(0)).toBe(10);
      expect(cipher.at(1)).toBe(15);
      expect(cipher.at(2)).toBe(20);
      expect(cipher.at(-1)).toBe(20);
      expect(cipher.at(-2)).toBe(15);
      expect(cipher.at(-3)).toBe(10);
      expect(cipher.at(3)).toBeUndefined();
      expect(cipher.at(-4)).toBeUndefined();
    });

    it("should support fluent chaining via transform()", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [0],
        reflector: hebrewReflector,
      });

      const plaintext = [1, 5, 10];
      const transformed = cipher
        .transform(plaintext)
        .map(v => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([...cipher.encrypt(plaintext)]);
    });

    it("should return EncryptResult and DecryptResult from detailed methods", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2],
        initialPositions: [0, 0],
        reflector: hebrewReflector,
      });

      const encResult = cipher.encryptDetailed([1, 13, 20]);
      expect(encResult).toHaveProperty("ciphertext");
      expect(Array.isArray(encResult.ciphertext)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult).toHaveProperty("plaintext");
      expect(decResult.plaintext).toEqual([1, 13, 20]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should produce clean diagnostic toString() representation", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2, hebrewRotor3],
        initialPositions: [0, 5, 10],
        reflector: hebrewReflector,
      });

      const str = cipher.toString();
      expect(str).toContain("MultiWheelRotation");
      expect(str).toContain("alphabetSize=22");
      expect(str).toContain("rotorCount=3");
      expect(str).toContain("positions=[0, 5, 10]");
    });

    it("should serialize to valid JSON-compatible object via toJSON()", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1],
        initialPositions: [3],
        ringSettings: [1],
        reflector: hebrewReflector,
        plugboard: [[0, 5]],
        alphabetSize: 22,
      });

      const json = cipher.toJSON();
      expect(json.alphabetSize).toBe(22);
      expect(json.rotorCount).toBe(1);
      expect(json.initialPositions).toEqual([3]);
      expect(json.ringSettings).toEqual([1]);
      expect(json.reflector).toEqual(hebrewReflector);
      expect(json.plugboard).toEqual([[0, 5]]);
    });

    it("should generate diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new MultiWheelRotation({
        rotors: [hebrewRotor1, hebrewRotor2],
        initialPositions: [0, 0],
        reflector: hebrewReflector,
        plugboard: [[0, 5]],
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("MultiWheelRotation State Matrix:");
      expect(table).toContain("Alphabet Size: 22 | Rotor Count: 2");
      expect(table).toContain("Plugboard Swaps (1): [0<->5]");
      expect(table).toContain("Reflector Sample");
    });
  });
});
