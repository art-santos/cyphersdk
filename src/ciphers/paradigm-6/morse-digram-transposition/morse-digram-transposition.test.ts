import { describe, it, expect } from "bun:test";
import { MorseDigramTransposition } from "./morse-digram-transposition.ts";
import {
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("MorseDigramTransposition (Morbit Cipher Quad)", () => {
  // Canonical permutation of the 9 Morse digram pairs to digits 1..9:
  // "..": 1, ".-": 2, "./": 3 (or ".x": 3), "-.": 4, "--": 5, "-/": 6 (or "-x": 6),
  // "/.": 7 (or "x.": 7), "/-": 8 (or "x-": 8), "//": 9 (or "xx": 9)
  const sampleDigramMapping: Readonly<Record<string, number>> = Object.freeze({
    "..": 1,
    ".-": 2,
    "./": 3,
    "-.": 4,
    "--": 5,
    "-/": 6,
    "/.": 7,
    "/-": 8,
    "//": 9,
  });

  const sampleDigramMappingWithX: Readonly<Record<string, number>> = Object.freeze({
    "..": 1,
    ".-": 2,
    ".x": 3,
    "-.": 4,
    "--": 5,
    "-x": 6,
    "x.": 7,
    "x-": 8,
    "xx": 9,
  });

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
      });

      expect(cipher.digramMapping[".."]).toBe(1);
      expect(cipher.digramMapping[".-"]).toBe(2);
      expect(cipher.digramMapping["./"]).toBe(3);
      expect(cipher.digramMapping["-."]).toBe(4);
      expect(cipher.digramMapping["--"]).toBe(5);
      expect(cipher.digramMapping["-/"]).toBe(6);
      expect(cipher.digramMapping["/."]).toBe(7);
      expect(cipher.digramMapping["/-"]).toBe(8);
      expect(cipher.digramMapping["//"]).toBe(9);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.digramMapping).toBeDefined();
    });

    it("should instantiate via static factory create() method", () => {
      const cipher = MorseDigramTransposition.create({
        digramMapping: sampleDigramMapping,
      });

      expect(cipher.digramMapping[".."]).toBe(1);
      expect(cipher.digramMapping["//"]).toBe(9);
      expect(cipher.modulus).toBe(22);
    });

    it("should accept digram mappings using 'x' as separator alias", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMappingWithX,
      });

      expect(cipher.digramToDigit(".x")).toBe(3);
      expect(cipher.digramToDigit("./")).toBe(3);
      expect(cipher.digramToDigit("-x")).toBe(6);
      expect(cipher.digramToDigit("-/")).toBe(6);
      expect(cipher.digramToDigit("x.")).toBe(7);
      expect(cipher.digramToDigit("/.")).toBe(7);
      expect(cipher.digramToDigit("x-")).toBe(8);
      expect(cipher.digramToDigit("/-")).toBe(8);
      expect(cipher.digramToDigit("xx")).toBe(9);
      expect(cipher.digramToDigit("//")).toBe(9);
    });

    it("should instantiate with default canonical mapping when called without configuration", () => {
      const cipher = new MorseDigramTransposition();

      expect(cipher.modulus).toBe(22);
      expect(cipher.digramToDigit("..")).toBe(1);
      expect(cipher.digramToDigit(".-")).toBe(2);
      expect(cipher.digramToDigit("./")).toBe(3);
      expect(cipher.digramToDigit("-.")).toBe(4);
      expect(cipher.digramToDigit("--")).toBe(5);
      expect(cipher.digramToDigit("-/")).toBe(6);
      expect(cipher.digramToDigit("/.")).toBe(7);
      expect(cipher.digramToDigit("/-")).toBe(8);
      expect(cipher.digramToDigit("//")).toBe(9);
    });

    it("should throw VectorDimensionMismatchError on empty digramMapping", () => {
      expect(() => {
        new MorseDigramTransposition({
          digramMapping: {},
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when digramMapping has fewer than 9 pairs", () => {
      expect(() => {
        new MorseDigramTransposition({
          digramMapping: {
            "..": 1,
            ".-": 2,
            "./": 3,
          },
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError when digits do not form a permutation of 1..9", () => {
      expect(() => {
        new MorseDigramTransposition({
          digramMapping: {
            "..": 1,
            ".-": 1, // Duplicate 1, missing 9
            "./": 2,
            "-.": 3,
            "--": 4,
            "-/": 5,
            "/.": 6,
            "/-": 7,
            "//": 8,
          },
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError if any mapped digit is out of bounds [1..9]", () => {
      expect(() => {
        new MorseDigramTransposition({
          digramMapping: {
            "..": 0, // 0 is out of bounds for Morbit digits 1..9
            ".-": 2,
            "./": 3,
            "-.": 4,
            "--": 5,
            "-/": 6,
            "/.": 7,
            "/-": 8,
            "//": 9,
          },
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError if any mapped digit is non-integer", () => {
      expect(() => {
        new MorseDigramTransposition({
          digramMapping: {
            "..": 1.5,
            ".-": 2,
            "./": 3,
            "-.": 4,
            "--": 5,
            "-/": 6,
            "/.": 7,
            "/-": 8,
            "//": 9,
          },
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError on invalid digram key characters", () => {
      expect(() => {
        new MorseDigramTransposition({
          digramMapping: {
            ".A": 1, // Invalid symbol 'A'
            ".-": 2,
            "./": 3,
            "-.": 4,
            "--": 5,
            "-/": 6,
            "/.": 7,
            "/-": 8,
            "//": 9,
          },
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw InvalidModulusError on modulus < 2", () => {
      expect(() => {
        new MorseDigramTransposition({
          digramMapping: sampleDigramMapping,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy algebraic identity decrypt(encrypt(P)) === P for representative vectors in Z/22Z", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
      });

      const representativePlaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(representativePlaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(representativePlaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P for all single alphabet elements [0..21]", () => {
      const cipher = new MorseDigramTransposition();

      for (let i = 0; i < 22; i++) {
        const pt = [i];
        const ct = cipher.encrypt(pt);
        const dt = cipher.decrypt(ct);
        expect(dt).toEqual(pt);
      }
    });

    it("should satisfy decrypt(encrypt(P)) === P across the entire 22-letter alphabet sequence", () => {
      const cipher = new MorseDigramTransposition();
      const allLetters = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(allLetters);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(allLetters);
    });

    it("should satisfy detailed result contracts encryptDetailed and decryptDetailed", () => {
      const cipher = new MorseDigramTransposition();
      const plaintext = [0, 5, 10, 15, 20];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all ciphertext elements are within valid residue boundaries [0..21] and digits 1..9", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
      });

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(1);
        expect(val).toBeLessThanOrEqual(9);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative input values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new MorseDigramTransposition();

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(MorseDigramTransposition.safeMod(-1, 22)).toBe(21);
      expect(MorseDigramTransposition.safeMod(-7, 22)).toBe(15);
    });

    it("should automatically normalize negative plaintext elements in encrypt()", () => {
      const cipher = new MorseDigramTransposition();
      // -1 in Z/22Z is 21 (Tav, Morse '-')
      const ciphertext = cipher.encrypt([-1]);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual([21]);
    });

    it("should normalize multiple shifted plaintext elements", () => {
      const cipher = new MorseDigramTransposition();
      const shifted = [-22, -21, -1, 22, 23];
      const expected = [0, 1, 21, 0, 1];

      const ciphertext = cipher.encrypt(shifted);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(expected);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively copy and freeze digram configuration mapping", () => {
      const mutableMapping: Record<string, number> = {
        "..": 1,
        ".-": 2,
        "./": 3,
        "-.": 4,
        "--": 5,
        "-/": 6,
        "/.": 7,
        "/-": 8,
        "//": 9,
      };

      const cipher = new MorseDigramTransposition({
        digramMapping: mutableMapping,
      });

      mutableMapping[".."] = 99;
      expect(cipher.digramMapping[".."]).toBe(1);
      expect(Object.isFrozen(cipher.digramMapping)).toBe(true);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new MorseDigramTransposition();
      const plaintext = [1, 13, 20];

      const ciphertext = cipher.encrypt(plaintext);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform(plaintext);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new MorseDigramTransposition();
      const input = [1, 13, 20, 12];
      const inputCopy = [...input];

      cipher.encrypt(input);
      expect(input).toEqual(inputCopy);

      const ciphertext = cipher.encrypt(input);
      const ciphertextCopy = [...ciphertext];

      cipher.decrypt(ciphertext);
      expect(ciphertext).toEqual(ciphertextCopy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty plaintext array [] gracefully returning empty []", () => {
      const cipher = new MorseDigramTransposition();

      const encResult = cipher.encrypt([]);
      expect(encResult).toEqual([]);
      expect(Object.isFrozen(encResult)).toBe(true);

      const decResult = cipher.decrypt([]);
      expect(decResult).toEqual([]);
      expect(Object.isFrozen(decResult)).toBe(true);
    });

    it("should handle single character vector [5] (Vav, Morse '.') with odd-length padding", () => {
      const cipher = new MorseDigramTransposition();

      // Vav = '.' (length 1, odd). Padded with 'x' (or '/') -> '.x' (or './').
      // './' maps to 3 in canonical mapping.
      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext.length).toBe(1);
      expect(ciphertext[0]).toBe(3);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5]);
    });

    it("should handle single character vector [21] (Tav, Morse '-') with odd-length padding", () => {
      const cipher = new MorseDigramTransposition();

      // Tav = '-' (length 1, odd). Padded with 'x' -> '-x' (or '-/').
      // '-/' maps to 6 in canonical mapping.
      const ciphertext = cipher.encrypt([21]);
      expect(ciphertext.length).toBe(1);
      expect(ciphertext[0]).toBe(6);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([21]);
    });

    it("should handle single character vector [9] (Yod, Morse '..') without padding", () => {
      const cipher = new MorseDigramTransposition();

      // Yod = '..' (length 2, even). '..' maps to 1.
      const ciphertext = cipher.encrypt([9]);
      expect(ciphertext.length).toBe(1);
      expect(ciphertext[0]).toBe(1);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([9]);
    });

    it("should throw UnmappedNumberError on non-integer plaintext elements", () => {
      const cipher = new MorseDigramTransposition();

      expect(() => {
        cipher.encrypt([1.5]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError during decryption on unmapped ciphertext digits", () => {
      const cipher = new MorseDigramTransposition();

      expect(() => {
        cipher.decrypt([15]); // 15 is not in 1..9
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.decrypt([0]); // 0 is not in 1..9
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError on malformed Morse sequence during decryption", () => {
      const cipher = new MorseDigramTransposition();

      // Digram 5 is '--'. If we have digits [5, 5, 5], reconstructed Morse is '------' (six dashes),
      // which does not map to any letter in canonical 22-letter Hebrew Morse table.
      const malformedCiphertext = [5, 5, 5];
      expect(() => {
        cipher.decrypt(malformedCiphertext);
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy mathematical bijection (s_{2i}, s_{2i+1}) <-> d in {1..9}", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
      });

      const digrams = ["..", ".-", "./", "-.", "--", "-/", "/.", "/-", "//"];
      for (let i = 0; i < digrams.length; i++) {
        const digram = digrams[i]!;
        const digit = i + 1;
        expect(cipher.digramToDigit(digram)).toBe(digit);
        expect(cipher.digitToDigram(digit)).toBe(digram);
      }
    });

    it("should correctly group Morse string padded to even length into digram pairs and map to digits", () => {
      const cipher = new MorseDigramTransposition();

      // Morse string: ".-" (length 2, already even) -> digram ".-" -> digit 2
      const digitsEven = cipher.morseToDigits(".-");
      expect(digitsEven).toEqual([2]);

      // Morse string: "..." (length 3, odd) -> padded to "...x" -> digrams "..", ".x" -> digits [1, 3]
      const digitsOdd = cipher.morseToDigits("...");
      expect(digitsOdd).toEqual([1, 3]);

      // Inverse digitsToMorse
      expect(cipher.digitsToMorse([1, 3])).toBe("...x");
    });

    it("should transform text to Morse code with letter separator x and word separator xx", () => {
      const cipher = new MorseDigramTransposition();

      const morse = cipher.textToMorse("א ב");
      // א = .-, word sep = xx, ב = -... => .-xx-...
      expect(morse).toBe(".-xx-...");

      const recoveredText = cipher.morseToText(morse);
      expect(recoveredText).toBe("א ב");
    });

    it("should encrypt and decrypt string text preserving word boundaries", () => {
      const cipher = new MorseDigramTransposition();
      const text = "שלום עולם";
      const ciphertext = cipher.encryptText(text);
      const decryptedText = cipher.decryptText(ciphertext);

      expect(decryptedText).toBe(text);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext to be iterated with native for...of and spread syntax", () => {
      const cipher = new MorseDigramTransposition();
      const plaintext = [1, 13, 20];
      const ciphertext = cipher.encrypt(plaintext);

      const iterated: number[] = [];
      for (const val of ciphertext) {
        iterated.push(val);
      }
      expect(iterated).toEqual([...ciphertext]);
    });

    it("should support native .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new MorseDigramTransposition();
      const ciphertext = cipher.encrypt([1, 13, 20]);

      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[ciphertext.length - 1]);
      expect(ciphertext.at(9999)).toBeUndefined();
    });

    it("should allow cipher instance itself to be iterated yielding digram-digit pairs", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
      });

      const pairs = [...cipher];
      expect(pairs.length).toBe(9);
      expect(pairs[0]).toEqual(["..", 1]);
      expect(pairs[8]).toEqual(["//", 9]);
    });

    it("should support cipher.at() with positive and negative indices", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
      });

      expect(cipher.at(0)).toEqual(["..", 1]);
      expect(cipher.at(1)).toEqual([".-", 2]);
      expect(cipher.at(-1)).toEqual(["//", 9]);
      expect(cipher.at(-2)).toEqual(["/-", 8]);
      expect(cipher.at(99)).toBeUndefined();
    });

    it("should support fluent transformation pipeline chaining", () => {
      const cipher = new MorseDigramTransposition();
      const plaintext = [1, 13, 20, 12, 11, 4];

      const transformed: readonly number[] = cipher
        .transform(plaintext)
        .map((v: number) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual(cipher.encrypt(plaintext));
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format clean diagnostic summary with toString()", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
        modulus: 22,
      });

      const str = cipher.toString();
      expect(str).toContain("MorseDigramTransposition");
      expect(str).toContain("modulus=22");
      expect(str).toContain("digramMapping");
    });

    it("should serialize cipher configuration state into a JSON-compatible record", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
        modulus: 22,
      });

      const json = cipher.toJSON();
      expect(json.modulus).toBe(22);
      expect(json.digramMapping).toBeDefined();
    });

    it("should format multi-line ASCII diagnostic table with toDebugTable()", () => {
      const cipher = new MorseDigramTransposition({
        digramMapping: sampleDigramMapping,
        modulus: 22,
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("MorseDigramTransposition");
      expect(table).toContain("Digram | Digit");
      expect(table).toContain("..     | 1");
      expect(table).toContain("//     | 9");
    });
  });
});
