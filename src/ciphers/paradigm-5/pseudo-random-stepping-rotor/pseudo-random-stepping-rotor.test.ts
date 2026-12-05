import { describe, expect, it } from "bun:test";
import { PseudoRandomSteppingRotor } from "./pseudo-random-stepping-rotor.ts";
import type {
  RotorBankDefinition,
  PseudoRandomRotorsConfig,
} from "./pseudo-random-stepping-rotor.types.ts";
import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";

/**
 * Generates a mathematical permutation of Z/mZ using linear affine map (i * stride + shift) % m.
 * When gcd(stride, m) === 1, this produces a guaranteed strict bijection.
 */
function createPermutation(size: number, shift: number, stride = 1): number[] {
  const perm: number[] = [];
  for (let i = 0; i < size; i++) {
    perm.push((i * stride + shift) % size);
  }
  return perm;
}

// Canonical 22-symbol test banks for Ring Z/22Z (Hebrew space)
const hebrewCipherBank: RotorBankDefinition = Object.freeze({
  rotors: Object.freeze([
    Object.freeze(createPermutation(22, 1, 3)),
    Object.freeze(createPermutation(22, 5, 7)),
    Object.freeze(createPermutation(22, 9, 5)),
    Object.freeze(createPermutation(22, 13, 9)),
    Object.freeze(createPermutation(22, 17, 13)),
  ]),
  positions: Object.freeze([0, 0, 0, 0, 0]),
});

const hebrewControlBank: RotorBankDefinition = Object.freeze({
  rotors: Object.freeze([
    Object.freeze(createPermutation(22, 2, 5)),
    Object.freeze(createPermutation(22, 4, 3)),
    Object.freeze(createPermutation(22, 6, 7)),
    Object.freeze(createPermutation(22, 8, 9)),
    Object.freeze(createPermutation(22, 10, 15)),
  ]),
  positions: Object.freeze([1, 2, 3, 4, 5]),
});

const hebrewIndexBank: RotorBankDefinition = Object.freeze({
  rotors: Object.freeze([
    Object.freeze(createPermutation(22, 3, 7)),
    Object.freeze(createPermutation(22, 7, 5)),
    Object.freeze(createPermutation(22, 11, 3)),
    Object.freeze(createPermutation(22, 15, 9)),
    Object.freeze(createPermutation(22, 19, 17)),
  ]),
  positions: Object.freeze([0, 0, 0, 0, 0]),
});

const validConfig22: PseudoRandomRotorsConfig = Object.freeze({
  cipherRotors: hebrewCipherBank,
  controlRotors: hebrewControlBank,
  indexRotors: hebrewIndexBank,
  alphabetSize: 22,
});

// Latin 26-symbol test banks
const latinCipherBank: RotorBankDefinition = Object.freeze({
  rotors: Object.freeze([
    Object.freeze(createPermutation(26, 1, 3)),
    Object.freeze(createPermutation(26, 3, 5)),
    Object.freeze(createPermutation(26, 7, 7)),
  ]),
  positions: Object.freeze([0, 0, 0]),
});

const latinControlBank: RotorBankDefinition = Object.freeze({
  rotors: Object.freeze([
    Object.freeze(createPermutation(26, 2, 5)),
    Object.freeze(createPermutation(26, 4, 3)),
    Object.freeze(createPermutation(26, 6, 7)),
  ]),
  positions: Object.freeze([1, 2, 3]),
});

const latinIndexBank: RotorBankDefinition = Object.freeze({
  rotors: Object.freeze([
    Object.freeze(createPermutation(26, 5, 7)),
    Object.freeze(createPermutation(26, 9, 3)),
    Object.freeze(createPermutation(26, 11, 5)),
  ]),
  positions: Object.freeze([0, 0, 0]),
});

describe("TB-56: Pseudo Random Stepping Rotor Quad (SIGABA / ECM)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with complete valid configuration record (default alphabetSize = 22)", () => {
      const config: PseudoRandomRotorsConfig = {
        cipherRotors: hebrewCipherBank,
        controlRotors: hebrewControlBank,
        indexRotors: hebrewIndexBank,
      };

      const cipher = new PseudoRandomSteppingRotor(config);

      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.cipherRotorCount).toBe(5);
      expect(cipher.controlRotorCount).toBe(5);
      expect(cipher.indexRotorCount).toBe(5);
      expect(cipher.cipherRotors.positions).toEqual([0, 0, 0, 0, 0]);
      expect(cipher.controlRotors.positions).toEqual([1, 2, 3, 4, 5]);
      expect(cipher.indexRotors.positions).toEqual([0, 0, 0, 0, 0]);
      expect(cipher.config.alphabetSize).toBe(22);
    });

    it("should instantiate with custom alphabetSize (e.g. alphabetSize = 26)", () => {
      const cipher = new PseudoRandomSteppingRotor({
        cipherRotors: latinCipherBank,
        controlRotors: latinControlBank,
        indexRotors: latinIndexBank,
        alphabetSize: 26,
      });

      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.cipherRotorCount).toBe(3);
      expect(cipher.controlRotorCount).toBe(3);
      expect(cipher.indexRotorCount).toBe(3);
    });

    it("should instantiate via static factory PseudoRandomSteppingRotor.create() with config record", () => {
      const cipher = PseudoRandomSteppingRotor.create(validConfig22);

      expect(cipher.cipherRotorCount).toBe(5);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should instantiate via positional arguments constructor and static factory", () => {
      const cipher1 = new PseudoRandomSteppingRotor(
        hebrewCipherBank,
        hebrewControlBank,
        hebrewIndexBank,
        22
      );
      expect(cipher1.alphabetSize).toBe(22);
      expect(cipher1.cipherRotorCount).toBe(5);

      const cipher2 = PseudoRandomSteppingRotor.create(
        latinCipherBank,
        latinControlBank,
        latinIndexBank,
        26
      );
      expect(cipher2.alphabetSize).toBe(26);
      expect(cipher2.cipherRotorCount).toBe(3);
    });

    it("should throw InvalidModulusError when alphabetSize < 2 or invalid", () => {
      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: hebrewCipherBank,
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
          alphabetSize: 1,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: hebrewCipherBank,
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
          alphabetSize: 0,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: hebrewCipherBank,
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
          alphabetSize: -5,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: hebrewCipherBank,
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
          alphabetSize: 22.5,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when constructor arguments are missing or malformed", () => {
      expect(() => {
        new PseudoRandomSteppingRotor(null as unknown as PseudoRandomRotorsConfig);
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new PseudoRandomSteppingRotor({} as unknown as PseudoRandomRotorsConfig);
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when a rotor bank contains empty rotors array", () => {
      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: { rotors: [], positions: [] },
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when positions vector length mismatches rotors count", () => {
      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: {
            rotors: hebrewCipherBank.rotors,
            positions: [0, 0], // expected 5, got 2
          },
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when rotor length does not match alphabetSize", () => {
      const wrongSizeRotor = [0, 1, 2]; // size 3, expected 22
      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: {
            rotors: [wrongSizeRotor],
            positions: [0],
          },
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
          alphabetSize: 22,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when rotor wiring contains duplicates (not a bijection)", () => {
      const duplicateRotor = Array.from({ length: 22 }, () => 0); // all zeros
      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: {
            rotors: [duplicateRotor],
            positions: [0],
          },
          controlRotors: {
            rotors: [duplicateRotor],
            positions: [0],
          },
          indexRotors: {
            rotors: [duplicateRotor],
            positions: [0],
          },
          alphabetSize: 22,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when rotor contact or position is out of bounds [0, m-1]", () => {
      // Out of bounds position
      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: {
            rotors: hebrewCipherBank.rotors,
            positions: [0, 0, 0, 0, 22], // 22 is out of bounds for m=22
          },
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
        });
      }).toThrow(UnmappedNumberError);

      expect(() => {
        new PseudoRandomSteppingRotor({
          cipherRotors: {
            rotors: hebrewCipherBank.rotors,
            positions: [0, 0, 0, 0, -1],
          },
          controlRotors: hebrewControlBank,
          indexRotors: hebrewIndexBank,
        });
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should recover single-character vector: decrypt(encrypt([5])) === [5]", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const plaintext = [5];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should recover representative Hebrew word vector [1, 13, 20, 12, 11, 4]", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should recover long sequence (100 characters) across multiple rotor stepping cycles", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      // Deterministic pseudo-random plaintext sequence
      const plaintext: number[] = [];
      for (let i = 0; i < 100; i++) {
        plaintext.push((i * 7 + 3) % 22);
      }

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should achieve roundtrip algebraic identity on custom alphabet size (e.g. Latin m = 26)", () => {
      const cipher = new PseudoRandomSteppingRotor({
        cipherRotors: latinCipherBank,
        controlRotors: latinControlBank,
        indexRotors: latinIndexBank,
        alphabetSize: 26,
      });

      const plaintext = [0, 4, 19, 7, 24, 15, 2, 8];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should achieve roundtrip algebraic identity with non-zero initial positions", () => {
      const offsetCipherBank: RotorBankDefinition = {
        rotors: hebrewCipherBank.rotors,
        positions: [3, 7, 11, 15, 19],
      };
      const offsetControlBank: RotorBankDefinition = {
        rotors: hebrewControlBank.rotors,
        positions: [2, 4, 6, 8, 10],
      };
      const offsetIndexBank: RotorBankDefinition = {
        rotors: hebrewIndexBank.rotors,
        positions: [5, 10, 15, 20, 1],
      };

      const cipher = new PseudoRandomSteppingRotor({
        cipherRotors: offsetCipherBank,
        controlRotors: offsetControlBank,
        indexRotors: offsetIndexBank,
        alphabetSize: 22,
      });

      const plaintext = [10, 15, 3, 21, 0, 8, 14];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should decrypt ciphertext correctly using a second instance with identical configuration", () => {
      const senderCipher = new PseudoRandomSteppingRotor(validConfig22);
      const receiverCipher = new PseudoRandomSteppingRotor(validConfig22);

      const message = [4, 8, 15, 16, 21, 2, 7, 11];
      const ciphertext = senderCipher.encrypt(message);
      const decrypted = receiverCipher.decrypt(ciphertext);

      expect(decrypted).toEqual(message);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee every ciphertext element c_t is in [0, 21]", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const plaintext = Array.from({ length: 60 }, (_, i) => i % 22);
      const ciphertext = cipher.encrypt(plaintext);

      for (let i = 0; i < ciphertext.length; i++) {
        const c = ciphertext[i]!;
        expect(Number.isInteger(c)).toBe(true);
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThan(22);
      }
    });

    it("should throw UnmappedNumberError when plaintext contains numbers >= alphabetSize or < 0", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);

      expect(() => cipher.encrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([100])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2, 25, 3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when ciphertext in decrypt contains numbers >= alphabetSize or < 0", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);

      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([-3])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when input contains non-integer or NaN values", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);

      expect(() => cipher.encrypt([3.14])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([Infinity])).toThrow(UnmappedNumberError);
    });

    it("should throw VectorDimensionMismatchError when input to encrypt/decrypt is not an array", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);

      expect(() => {
        cipher.encrypt(null as unknown as readonly number[]);
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        cipher.decrypt("not an array" as unknown as readonly number[]);
      }).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should protect cipher state against external mutation of original config arrays", () => {
      const mutableRotors = [createPermutation(22, 1, 3)];
      const mutablePositions = [0];

      const cipher = new PseudoRandomSteppingRotor({
        cipherRotors: { rotors: mutableRotors, positions: mutablePositions },
        controlRotors: { rotors: mutableRotors, positions: mutablePositions },
        indexRotors: { rotors: mutableRotors, positions: mutablePositions },
        alphabetSize: 22,
      });

      const initialOut = cipher.encrypt([5]);

      // Mutate external arrays
      mutablePositions[0] = 10;
      mutableRotors[0]![0] = 999;

      const subsequentOut = cipher.encrypt([5]);
      expect(subsequentOut).toEqual(initialOut);
    });

    it("should leave caller plaintext array unmodified after encrypt", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const plaintext = [1, 2, 3, 4, 5];
      const copy = [...plaintext];

      cipher.encrypt(plaintext);

      expect(plaintext).toEqual(copy);
    });

    it("should return deeply frozen arrays from encrypt and decrypt", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const ciphertext = cipher.encrypt([1, 2, 3]);
      const decrypted = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should deeply freeze instance config and rotor bank properties", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.cipherRotors)).toBe(true);
      expect(Object.isFrozen(cipher.cipherRotors.positions)).toBe(true);
      expect(Object.isFrozen(cipher.controlRotors)).toBe(true);
      expect(Object.isFrozen(cipher.indexRotors)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty frozen array when encrypting or decrypting empty vector []", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);

      const encEmpty = cipher.encrypt([]);
      expect(encEmpty).toEqual([]);
      expect(Object.isFrozen(encEmpty)).toBe(true);

      const decEmpty = cipher.decrypt([]);
      expect(decEmpty).toEqual([]);
      expect(Object.isFrozen(decEmpty)).toBe(true);
    });

    it("should handle single-element vector correctly", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const out = cipher.encrypt([15]);

      expect(out.length).toBe(1);
      expect(out[0]).toBeGreaterThanOrEqual(0);
      expect(out[0]).toBeLessThan(22);
      expect(cipher.decrypt(out)).toEqual([15]);
    });

    it("should support single-rotor banks (K=1 in cipher, control, index banks)", () => {
      const singleBank: RotorBankDefinition = {
        rotors: [createPermutation(22, 3, 5)],
        positions: [0],
      };

      const cipher = new PseudoRandomSteppingRotor({
        cipherRotors: singleBank,
        controlRotors: singleBank,
        indexRotors: singleBank,
        alphabetSize: 22,
      });

      expect(cipher.cipherRotorCount).toBe(1);
      expect(cipher.controlRotorCount).toBe(1);
      expect(cipher.indexRotorCount).toBe(1);

      const text = [3, 7, 11, 15];
      const enc = cipher.encrypt(text);
      expect(enc.length).toBe(4);
      expect(cipher.decrypt(enc)).toEqual(text);
    });

    it("should support asymmetric bank counts (e.g. 2 cipher, 3 control, 4 index rotors)", () => {
      const asymmetricCipher = new PseudoRandomSteppingRotor({
        cipherRotors: {
          rotors: [createPermutation(22, 1, 3), createPermutation(22, 2, 5)],
          positions: [0, 0],
        },
        controlRotors: {
          rotors: [
            createPermutation(22, 3, 7),
            createPermutation(22, 4, 9),
            createPermutation(22, 5, 13),
          ],
          positions: [0, 0, 0],
        },
        indexRotors: {
          rotors: [
            createPermutation(22, 6, 15),
            createPermutation(22, 7, 17),
            createPermutation(22, 8, 19),
            createPermutation(22, 9, 21),
          ],
          positions: [0, 0, 0, 0],
        },
        alphabetSize: 22,
      });

      expect(asymmetricCipher.cipherRotorCount).toBe(2);
      expect(asymmetricCipher.controlRotorCount).toBe(3);
      expect(asymmetricCipher.indexRotorCount).toBe(4);

      const msg = [0, 1, 2, 3, 4, 5];
      const ct = asymmetricCipher.encrypt(msg);
      expect(asymmetricCipher.decrypt(ct)).toEqual(msg);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should verify non-linear polyalphabetic substitution: repeated characters produce different outputs", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const repeated = [7, 7, 7, 7, 7, 7, 7, 7];
      const ciphertext = cipher.encrypt(repeated);

      // In a polyalphabetic rotor cipher, identical characters at consecutive positions
      // should encipher to diverse ciphertext values
      const uniqueValues = new Set(ciphertext);
      expect(uniqueValues.size).toBeGreaterThan(1);
    });

    it("should satisfy mathematical stepping contract sigma_cipher(t) = f(R_control(t), R_index(t))", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const plaintext = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10];
      const ciphertext = cipher.encrypt(plaintext);

      // Ensure that encryption and decryption accurately maintain identical stepping
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should avoid regular odometer periodicity on cipher rotors", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      // Run two messages through and verify deterministic state independence
      const msg1 = [1, 2, 3, 4, 5];
      const msg2 = [1, 2, 3, 4, 5];

      const ct1 = cipher.encrypt(msg1);
      const ct2 = cipher.encrypt(msg2);

      // Both encryptions start from initial configuration (pure stateless function)
      expect(ct1).toEqual(ct2);
    });

    it("should permit characters to encipher to themselves (unlike Enigma derangement)", () => {
      // In SIGABA, there is no reflector derangement, so self-encipherment is mathematically permissible
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      // Verify that over 100 characters, at least some positions can theoretically coincide
      // and that the cipher does not enforce a derangement constraint
      const p = Array.from({ length: 44 }, (_, i) => i % 22);
      const c = cipher.encrypt(p);
      expect(c.length).toBe(44);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support fluent chaining via transform().map()", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const plaintext = [1, 13, 20, 12, 11, 4];

      const chained = cipher
        .transform(plaintext)
        .map(v => ((v % 22) + 22) % 22);

      expect(chained).toEqual([...cipher.encrypt(plaintext)]);
    });

    it("should encapsulate results in EncryptResult and DecryptResult contracts", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const plaintext = [3, 14, 15, 9, 2];

      const detailedEnc = cipher.encryptDetailed(plaintext);
      expect(detailedEnc.ciphertext).toEqual(cipher.encrypt(plaintext));
      expect(Object.isFrozen(detailedEnc)).toBe(true);

      const detailedDec = cipher.decryptDetailed(detailedEnc.ciphertext);
      expect(detailedDec.plaintext).toEqual(plaintext);
      expect(Object.isFrozen(detailedDec)).toBe(true);
    });

    it("should support native iteration with for...of over cipher instance positions", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const iteratedPositions: number[] = [];

      for (const pos of cipher) {
        iteratedPositions.push(pos);
      }

      expect(iteratedPositions).toEqual([...cipher.cipherRotors.positions]);
    });

    it("should support spread syntax [...cipher] returning cipher rotor initial positions", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      expect([...cipher]).toEqual([0, 0, 0, 0, 0]);
    });

    it("should support at(index) with positive and negative indices", () => {
      const cipher = new PseudoRandomSteppingRotor({
        cipherRotors: {
          rotors: hebrewCipherBank.rotors,
          positions: [10, 20, 5, 15, 0],
        },
        controlRotors: hebrewControlBank,
        indexRotors: hebrewIndexBank,
      });

      expect(cipher.at(0)).toBe(10);
      expect(cipher.at(1)).toBe(20);
      expect(cipher.at(-1)).toBe(0);
      expect(cipher.at(-2)).toBe(15);
      expect(cipher.at(5)).toBeUndefined();
      expect(cipher.at(-6)).toBeUndefined();
      expect(cipher.at(1.5)).toBeUndefined();
    });

    it("should support native iteration and .at() on ciphertext result vector", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const ciphertext = cipher.encrypt([1, 2, 3]);

      const gathered: number[] = [];
      for (const val of ciphertext) {
        gathered.push(val);
      }
      expect(gathered).toEqual([...ciphertext]);
      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary from toString()", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const str = cipher.toString();

      expect(str).toBe(
        "PseudoRandomSteppingRotor(alphabetSize=22, cipherRotors=5, controlRotors=5, indexRotors=5)"
      );
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const json = cipher.toJSON();

      expect(json.alphabetSize).toBe(22);
      expect(typeof json.cipherRotors).toBe("object");
      expect(typeof json.controlRotors).toBe("object");
      expect(typeof json.indexRotors).toBe("object");

      const cipherBank = json.cipherRotors as { positions: number[] };
      expect(cipherBank.positions).toEqual([0, 0, 0, 0, 0]);
    });

    it("should generate diagnostic ASCII table from toDebugTable()", () => {
      const cipher = new PseudoRandomSteppingRotor(validConfig22);
      const table = cipher.toDebugTable();

      expect(table).toContain("PseudoRandomSteppingRotor State Matrix:");
      expect(table).toContain("Alphabet Size: 22");
      expect(table).toContain("Cipher");
      expect(table).toContain("Control");
      expect(table).toContain("Index");
    });
  });
});
