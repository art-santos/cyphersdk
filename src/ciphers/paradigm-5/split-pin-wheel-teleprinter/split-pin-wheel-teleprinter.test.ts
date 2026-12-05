import { describe, expect, it } from "bun:test";
import { SplitPinWheelTeleprinter } from "./split-pin-wheel-teleprinter.ts";
import type {
  WheelCylinder,
  SplitPinTeleprinterConfig,
} from "./split-pin-wheel-teleprinter.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

/**
 * Standard test wheel configurations for Lorenz SZ40/42 simulation.
 * Small coprime-like cycle lengths for clean, deterministically verifiable tests.
 */
const standardChiWheels: readonly WheelCylinder[] = Object.freeze([
  Object.freeze({ size: 3, pins: Object.freeze([1, 0, 1]), position: 0 }),
  Object.freeze({ size: 4, pins: Object.freeze([1, 1, 0, 0]), position: 0 }),
  Object.freeze({ size: 5, pins: Object.freeze([1, 0, 0, 1, 1]), position: 0 }),
  Object.freeze({ size: 3, pins: Object.freeze([0, 1, 1]), position: 0 }),
  Object.freeze({ size: 4, pins: Object.freeze([0, 1, 0, 1]), position: 0 }),
]);

const standardPsiWheels: readonly WheelCylinder[] = Object.freeze([
  Object.freeze({ size: 3, pins: Object.freeze([0, 1, 0]), position: 0 }),
  Object.freeze({ size: 4, pins: Object.freeze([1, 0, 1, 0]), position: 0 }),
  Object.freeze({ size: 5, pins: Object.freeze([0, 1, 1, 0, 1]), position: 0 }),
  Object.freeze({ size: 3, pins: Object.freeze([1, 0, 1]), position: 0 }),
  Object.freeze({ size: 4, pins: Object.freeze([1, 1, 0, 0]), position: 0 }),
]);

const standardMotorWheels: readonly WheelCylinder[] = Object.freeze([
  Object.freeze({ size: 3, pins: Object.freeze([1, 0, 1]), position: 0 }),
  Object.freeze({ size: 2, pins: Object.freeze([1, 0]), position: 0 }),
]);

const validConfig: SplitPinTeleprinterConfig = Object.freeze({
  chiWheels: standardChiWheels,
  psiWheels: standardPsiWheels,
  motorWheels: standardMotorWheels,
  alphabetSize: 22,
});

describe("TB-57: Split Pin Wheel Teleprinter Quad (Lorenz SZ40/42)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record and default alphabetSize = 22", () => {
      const config: SplitPinTeleprinterConfig = {
        chiWheels: standardChiWheels,
        psiWheels: standardPsiWheels,
        motorWheels: standardMotorWheels,
      };
      const cipher = new SplitPinWheelTeleprinter(config);

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.chiWheelCount).toBe(5);
      expect(cipher.psiWheelCount).toBe(5);
      expect(cipher.motorWheelCount).toBe(2);
      expect(cipher.chiWheels.length).toBe(5);
      expect(cipher.psiWheels.length).toBe(5);
      expect(cipher.motorWheels.length).toBe(2);
    });

    it("should instantiate with positional parameters constructor overload", () => {
      const cipher = new SplitPinWheelTeleprinter(
        standardChiWheels,
        standardPsiWheels,
        standardMotorWheels,
        26
      );

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.chiWheelCount).toBe(5);
      expect(cipher.psiWheelCount).toBe(5);
      expect(cipher.motorWheelCount).toBe(2);
    });

    it("should instantiate via static factory create() method", () => {
      const cipher = SplitPinWheelTeleprinter.create(validConfig);
      expect(cipher).toBeInstanceOf(SplitPinWheelTeleprinter);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should throw InvalidModulusError if alphabetSize < 2 or non-integer", () => {
      expect(() => {
        new SplitPinWheelTeleprinter({
          ...validConfig,
          alphabetSize: 1,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new SplitPinWheelTeleprinter({
          ...validConfig,
          alphabetSize: 2.5,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new SplitPinWheelTeleprinter({
          ...validConfig,
          alphabetSize: -22,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError if chiWheels or psiWheels is empty", () => {
      expect(() => {
        new SplitPinWheelTeleprinter({
          chiWheels: [],
          psiWheels: standardPsiWheels,
          motorWheels: standardMotorWheels,
        });
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new SplitPinWheelTeleprinter({
          chiWheels: standardChiWheels,
          psiWheels: [],
          motorWheels: standardMotorWheels,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError if config is invalid or not an object", () => {
      expect(() => {
        // Positional parameter with empty wheels
        new SplitPinWheelTeleprinter(
          [] as unknown as readonly WheelCylinder[],
          standardPsiWheels,
          standardMotorWheels
        );
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError if wheel size < 1", () => {
      expect(() => {
        new SplitPinWheelTeleprinter({
          chiWheels: [{ size: 0, pins: [], position: 0 }],
          psiWheels: standardPsiWheels,
          motorWheels: standardMotorWheels,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError if wheel pins length does not match size", () => {
      expect(() => {
        new SplitPinWheelTeleprinter({
          chiWheels: [{ size: 3, pins: [1, 0], position: 0 }],
          psiWheels: standardPsiWheels,
          motorWheels: standardMotorWheels,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError if pin values are not 0 or 1", () => {
      expect(() => {
        new SplitPinWheelTeleprinter({
          chiWheels: [{ size: 2, pins: [0, 2], position: 0 }],
          psiWheels: standardPsiWheels,
          motorWheels: standardMotorWheels,
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError if wheel position is out of bounds", () => {
      expect(() => {
        new SplitPinWheelTeleprinter({
          chiWheels: [{ size: 3, pins: [1, 0, 1], position: 3 }],
          psiWheels: standardPsiWheels,
          motorWheels: standardMotorWheels,
        });
      }).toThrow(UnmappedNumberError);

      expect(() => {
        new SplitPinWheelTeleprinter({
          chiWheels: [{ size: 3, pins: [1, 0, 1], position: -1 }],
          psiWheels: standardPsiWheels,
          motorWheels: standardMotorWheels,
        });
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy algebraic identity decrypt(encrypt(P)) === P for representative vectors in Ring Z/22Z", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const recovered = cipher.decrypt(ciphertext);

      expect(recovered).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity across boundary values [0, 21, 0, 21]", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const boundaryVector = [0, 21, 0, 21, 10, 0, 21];
      const ciphertext = cipher.encrypt(boundaryVector);
      const recovered = cipher.decrypt(ciphertext);

      expect(recovered).toEqual(boundaryVector);
    });

    it("should satisfy roundtrip identity with Latin alphabet (m = 26)", () => {
      const latinCipher = new SplitPinWheelTeleprinter(
        standardChiWheels,
        standardPsiWheels,
        standardMotorWheels,
        26
      );
      const plaintext = [0, 25, 12, 14, 23, 7];
      const ciphertext = latinCipher.encrypt(plaintext);
      const recovered = latinCipher.decrypt(ciphertext);

      expect(recovered).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity with teleprinter Baudot alphabet (m = 32)", () => {
      const baudotCipher = new SplitPinWheelTeleprinter({
        ...validConfig,
        alphabetSize: 32,
      });
      const plaintext = [0, 31, 15, 16, 7, 24];
      const ciphertext = baudotCipher.encrypt(plaintext);
      const recovered = baudotCipher.decrypt(ciphertext);

      expect(recovered).toEqual(plaintext);
    });

    it("should satisfy roundtrip for longer sequences exercising multiple rotor periods", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const longVector: number[] = [];
      for (let i = 0; i < 50; i++) {
        longVector.push(i % 22);
      }
      const ciphertext = cipher.encrypt(longVector);
      const recovered = cipher.decrypt(ciphertext);

      expect(recovered).toEqual(longVector);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee every ciphertext element c_i is in [0..21]", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const plaintext = [0, 1, 5, 10, 15, 20, 21];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(Number.isInteger(val)).toBe(true);
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should correctly handle negative modular residue normalization during decryption", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      // Construct a ciphertext vector directly and decrypt
      const arbitraryCiphertext = [0, 1, 2, 3, 4, 5];
      const decrypted = cipher.decrypt(arbitraryCiphertext);

      for (const val of decrypted) {
        expect(Number.isInteger(val)).toBe(true);
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should throw UnmappedNumberError if plaintext contains elements outside [0, m-1]", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);

      expect(() => {
        cipher.encrypt([1, 22]); // 22 is out of range for alphabetSize = 22
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.encrypt([-1, 5]);
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.encrypt([1.5, 4]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError if ciphertext contains elements outside [0, m-1]", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);

      expect(() => {
        cipher.decrypt([25]);
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.decrypt([-5]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError if input to encrypt/decrypt is not an array", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);

      expect(() => {
        cipher.encrypt(null as unknown as readonly number[]);
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        cipher.decrypt(undefined as unknown as readonly number[]);
      }).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone wheel arrays so external mutations do not affect cipher state", () => {
      const mutableChiWheels: WheelCylinder[] = [
        { size: 3, pins: [1, 0, 1], position: 0 },
        { size: 3, pins: [0, 1, 0], position: 0 },
      ];
      const mutablePsiWheels: WheelCylinder[] = [
        { size: 3, pins: [1, 1, 0], position: 0 },
        { size: 3, pins: [0, 0, 1], position: 0 },
      ];
      const mutableMotorWheels: WheelCylinder[] = [
        { size: 2, pins: [1, 0], position: 0 },
      ];

      const cipher = new SplitPinWheelTeleprinter({
        chiWheels: mutableChiWheels,
        psiWheels: mutablePsiWheels,
        motorWheels: mutableMotorWheels,
      });

      // External mutation attempt
      mutableChiWheels.push({ size: 4, pins: [1, 0, 0, 1], position: 0 });
      expect(cipher.chiWheelCount).toBe(2);

      // Mutate pins inside mutableChiWheels[0]
      (mutableChiWheels[0]!.pins as number[])[0] = 0;
      expect(cipher.chiWheels[0]!.pins[0]).toBe(1);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const plaintext = [1, 2, 3];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform(plaintext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should never mutate the input plaintext vector in place", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const original = [5, 12, 18];
      const copy = [...original];

      cipher.encrypt(original);
      expect(original).toEqual(copy);

      cipher.decrypt(original);
      expect(original).toEqual(copy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array when enciphering empty array []", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const ciphertext = cipher.encrypt([]);
      const decrypted = cipher.decrypt([]);

      expect(ciphertext).toEqual([]);
      expect(decrypted).toEqual([]);
      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should correctly encipher single-character vector [5]", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext.length).toBe(1);

      const recovered = cipher.decrypt(ciphertext);
      expect(recovered).toEqual([5]);
    });

    it("should handle configuration with single motor wheel", () => {
      const singleMotorCipher = new SplitPinWheelTeleprinter({
        chiWheels: standardChiWheels,
        psiWheels: standardPsiWheels,
        motorWheels: [{ size: 3, pins: [1, 0, 1], position: 0 }],
      });

      const plaintext = [2, 7, 14];
      const ciphertext = singleMotorCipher.encrypt(plaintext);
      const recovered = singleMotorCipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });

    it("should handle configuration with zero motor wheels (psi wheels remain stationary)", () => {
      const noMotorCipher = new SplitPinWheelTeleprinter({
        chiWheels: standardChiWheels,
        psiWheels: standardPsiWheels,
        motorWheels: [],
      });

      const plaintext = [3, 8, 15];
      const ciphertext = noMotorCipher.encrypt(plaintext);
      const recovered = noMotorCipher.decrypt(ciphertext);
      expect(recovered).toEqual(plaintext);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should advance Chi wheels every character, step motor wheels, and advance Psi wheels only when active", () => {
      // Create a small, hand-traceable configuration
      // Chi 0: size 3, pins [1, 0, 0], pos 0
      // Psi 0: size 2, pins [1, 0], pos 0
      // Motor 0: size 2, pins [1, 0], pos 0 (advances every step)
      // Motor 1: size 2, pins [1, 0], pos 0 (advances when Motor 0 pin is 1)
      // Psi steps when Motor 1 pin is 1
      const cipher = new SplitPinWheelTeleprinter({
        chiWheels: [{ size: 3, pins: [1, 0, 0], position: 0 }],
        psiWheels: [{ size: 2, pins: [1, 0], position: 0 }],
        motorWheels: [
          { size: 2, pins: [1, 0], position: 0 },
          { size: 2, pins: [1, 0], position: 0 },
        ],
        alphabetSize: 22,
      });

      // Step 0:
      // Chi 0 pos = 0 -> pin = 1 -> chiVal = 1
      // Psi 0 pos = 0 -> pin = 1 -> psiVal = 1
      // Motor 0 pos = 0 -> pin = 1
      // Motor 1 pos = 0 -> pin = 1
      // K_0 = chiVal ^ psiVal = 1 ^ 1 = 0
      // For next step (1):
      // - Chi advances: pos = (0 + 1) % 3 = 1
      // - Motor 0 advances: pos = (0 + 1) % 2 = 1
      // - Since Motor 0 pin was 1: Motor 1 advances -> pos = (0 + 1) % 2 = 1
      // - Since Motor 1 pin was 1: Psi 0 advances -> pos = (0 + 1) % 2 = 1
      expect(cipher.getKeystreamAt(0)).toBe(0);

      // Step 1:
      // Chi 0 pos = 1 -> pin = 0 -> chiVal = 0
      // Psi 0 pos = 1 -> pin = 0 -> psiVal = 0
      // Motor 0 pos = 1 -> pin = 0
      // Motor 1 pos = 1 -> pin = 0
      // K_1 = chiVal ^ psiVal = 0 ^ 0 = 0
      // For next step (2):
      // - Chi advances: pos = (1 + 1) % 3 = 2
      // - Motor 0 advances: pos = (1 + 1) % 2 = 0
      // - Since Motor 0 pin was 0: Motor 1 does NOT advance -> pos = 1
      // - Since Motor 1 pin was 0: Psi 0 does NOT advance -> pos = 1
      expect(cipher.getKeystreamAt(1)).toBe(0);

      // Step 2:
      // Chi 0 pos = 2 -> pin = 0 -> chiVal = 0
      // Psi 0 pos = 1 (stuttered!) -> pin = 0 -> psiVal = 0
      // Motor 0 pos = 0 -> pin = 1
      // Motor 1 pos = 1 (stuttered!) -> pin = 0
      // K_2 = 0 ^ 0 = 0
      // For next step (3):
      // - Chi advances: pos = (2 + 1) % 3 = 0
      // - Motor 0 advances: pos = (0 + 1) % 2 = 1
      // - Since Motor 0 pin was 1: Motor 1 advances -> pos = (1 + 1) % 2 = 0
      // - Since Motor 1 pin was 0: Psi 0 does NOT advance -> pos = 1
      expect(cipher.getKeystreamAt(2)).toBe(0);

      // Step 3:
      // Chi 0 pos = 0 -> pin = 1 -> chiVal = 1
      // Psi 0 pos = 1 (stuttered!) -> pin = 0 -> psiVal = 0
      // Motor 0 pos = 1 -> pin = 0
      // Motor 1 pos = 0 -> pin = 1
      // K_3 = 1 ^ 0 = 1
      expect(cipher.getKeystreamAt(3)).toBe(1);

      // Encrypting P = [10, 10, 10, 10]
      // c_0 = (10 + K_0) mod 22 = 10 + 0 = 10
      // c_1 = (10 + K_1) mod 22 = 10 + 0 = 10
      // c_2 = (10 + K_2) mod 22 = 10 + 0 = 10
      // c_3 = (10 + K_3) mod 22 = 10 + 1 = 11
      const ciphertext = cipher.encrypt([10, 10, 10, 10]);
      expect(ciphertext).toEqual([10, 10, 10, 11]);
    });

    it("should compute multi-wheel bitwise XOR keystream K_t = chi_t ^ psi_t correctly", () => {
      // 2 Chi wheels, 2 Psi wheels, 0 Motor wheels (stationary)
      // Chi: wheel 0 = pin 1, wheel 1 = pin 0 -> chiVal = 1 * 1 + 0 * 2 = 1
      // Psi: wheel 0 = pin 1, wheel 1 = pin 1 -> psiVal = 1 * 1 + 1 * 2 = 3
      // Keystream K_0 = chiVal ^ psiVal = 1 ^ 3 = 2
      const cipher = new SplitPinWheelTeleprinter({
        chiWheels: [
          { size: 2, pins: [1, 0], position: 0 },
          { size: 2, pins: [0, 1], position: 0 },
        ],
        psiWheels: [
          { size: 2, pins: [1, 1], position: 0 },
          { size: 2, pins: [1, 1], position: 0 },
        ],
        motorWheels: [],
        alphabetSize: 22,
      });

      expect(cipher.getKeystreamAt(0)).toBe(2);

      // Plaintext [5] -> c_0 = (5 + 2) mod 22 = 7
      expect(cipher.encrypt([5])).toEqual([7]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support fluent chaining via transform()", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const plaintext = [1, 2, 3];
      const result = cipher
        .transform(plaintext)
        .map((x: number) => ((x % 22) + 22) % 22);

      expect(result.length).toBe(3);
    });

    it("should support native for...of iteration yielding keystream values", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const keystreamValues: number[] = [];
      for (const k of cipher) {
        keystreamValues.push(k);
      }

      expect(keystreamValues.length).toBe(cipher.alphabetSize);
      expect(keystreamValues[0]).toBe(cipher.getKeystreamAt(0));
      expect(keystreamValues[1]).toBe(cipher.getKeystreamAt(1));
    });

    it("should support spread syntax [...cipher] yielding keystream array", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const spreadKeystream = [...cipher];

      expect(spreadKeystream.length).toBe(22);
      expect(spreadKeystream[0]).toBe(cipher.getKeystreamAt(0));
    });

    it("should support at() index lookups with positive, negative, and out-of-bounds indices", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);

      expect(cipher.at(0)).toBe(cipher.getKeystreamAt(0));
      expect(cipher.at(1)).toBe(cipher.getKeystreamAt(1));

      // Negative index counts back from alphabetSize (22 - 1 = 21)
      expect(cipher.at(-1)).toBe(cipher.getKeystreamAt(21));
      expect(cipher.at(-22)).toBe(cipher.getKeystreamAt(0));

      // Out of bounds
      expect(cipher.at(22)).toBeUndefined();
      expect(cipher.at(-23)).toBeUndefined();
    });

    it("should support encryptDetailed() and decryptDetailed() result contracts", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const plaintext = [1, 2, 3];
      const encResult = cipher.encryptDetailed(plaintext);

      expect(encResult.ciphertext).toEqual(cipher.encrypt(plaintext));
      expect(Object.isFrozen(encResult)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
      expect(Object.isFrozen(decResult)).toBe(true);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean descriptive string from toString()", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const str = cipher.toString();

      expect(str).toContain("SplitPinWheelTeleprinter");
      expect(str).toContain("chiWheelCount=5");
      expect(str).toContain("psiWheelCount=5");
      expect(str).toContain("motorWheelCount=2");
      expect(str).toContain("alphabetSize=22");
    });

    it("should return JSON-serializable record from toJSON()", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const json = cipher.toJSON();

      expect(json["alphabetSize"]).toBe(22);
      expect(json["chiWheelCount"]).toBe(5);
      expect(json["psiWheelCount"]).toBe(5);
      expect(json["motorWheelCount"]).toBe(2);
      expect(Array.isArray(json["chiWheels"])).toBe(true);
      expect(Array.isArray(json["psiWheels"])).toBe(true);
      expect(Array.isArray(json["motorWheels"])).toBe(true);
    });

    it("should generate diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new SplitPinWheelTeleprinter(validConfig);
      const table = cipher.toDebugTable(5);

      expect(typeof table).toBe("string");
      expect(table).toContain("SplitPinWheelTeleprinter");
      expect(table).toContain("Step");
      expect(table).toContain("Chi");
      expect(table).toContain("Psi");
      expect(table).toContain("Motor");
      expect(table).toContain("Keystream");
      const lines = table.split("\n");
      expect(lines.length).toBeGreaterThanOrEqual(8);
    });
  });
});
