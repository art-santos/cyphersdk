/**
 * @file polyalphabetic.spec.ts
 * @description Empirical verification test suite for Polyalphabetic & Stream Ciphers (Paradigm 4).
 */

import { describe, expect, it } from "bun:test";
import {
  beaufort,
  decryptModularOneTimePad,
  decryptPeriodicKeyShift,
  decryptProgressiveIndexShift,
  involutoryKeySubtraction,
  modularOneTimePad,
  periodicKeyShift,
  progressiveIndexShift,
  trithemius,
  vigenere,
} from "./polyalphabetic.service.ts";
import {
  involutoryKeySubtractionOptionsSchema,
  modularOneTimePadOptionsSchema,
  periodicKeyShiftOptionsSchema,
  progressiveIndexShiftOptionsSchema,
} from "./polyalphabetic.schema.ts";

describe("Polyalphabetic Substitution & Stream Ciphers (Paradigm 4)", () => {
  describe("Periodic Key Shift (Vigenère)", () => {
    it("should encrypt numerical residue vector matching p4-02 invariant", () => {
      // p = [2, 4, 6], key = [1, 2]
      // enc[0] = (2 + 1) % 22 = 3
      // enc[1] = (4 + 2) % 22 = 6
      // enc[2] = (6 + 1) % 22 = 7
      const text = [2, 4, 6] as const;
      const key = [1, 2] as const;
      const enc = periodicKeyShift(text, key);
      expect(enc).toEqual([3, 6, 7]);
    });

    it("should decrypt back to original vector", () => {
      const text = [5, 10, 15, 20] as const;
      const key = [3, 7] as const;
      const enc = vigenere(text, key);
      const dec = decryptPeriodicKeyShift(enc, key);
      expect(dec).toEqual(text);
    });

    it("should encrypt and decrypt Hebrew string with passphrase", () => {
      const plaintext = "בראשית";
      const key = "אב"; // [0, 1]
      const enc = periodicKeyShift(plaintext, key);
      const dec = decryptPeriodicKeyShift(enc, key);
      expect(dec).toBe(plaintext);
    });
  });

  describe("Progressive Index Shift (Trithemius Tabula Recta)", () => {
    it("should apply progressive shift matching p4-01 invariant", () => {
      // stream = [10, 10, 10]
      // progressive = [10, 11, 12]
      const stream = [10, 10, 10] as const;
      const result = progressiveIndexShift(stream);
      expect(result).toEqual([10, 11, 12]);
    });

    it("should decrypt progressive stream back to original values", () => {
      const original = [0, 5, 10, 15, 20] as const;
      const enc = trithemius(original, { initialShift: 2 });
      const dec = decryptProgressiveIndexShift(enc, { initialShift: 2 });
      expect(dec).toEqual(original);
    });

    it("should support text strings with progressive shift", () => {
      const plaintext = "אאא"; // [0, 0, 0] -> [0, 1, 2] -> "אבג"
      const enc = progressiveIndexShift(plaintext);
      expect(enc).toBe("אבג");
      expect(decryptProgressiveIndexShift(enc)).toBe(plaintext);
    });
  });

  describe("Involutory Key Subtraction (Beaufort)", () => {
    it("should verify Beaufort calculation matching p4-03 invariant", () => {
      // beaufort = (p, k) => (k - p) % 22
      // p = 6, k = 15 -> (15 - 6) % 22 = 9
      // (15 - 9) % 22 = 6
      const p = [6] as const;
      const k = [15] as const;
      const c = involutoryKeySubtraction(p, k);
      expect(c).toEqual([9]);
      const restored = involutoryKeySubtraction(c, k);
      expect(restored).toEqual([6]);
    });

    it("should satisfy the involution invariant f(f(x)) === x on vectors and text", () => {
      const vector = [1, 2, 3, 4, 5] as const;
      const key = [10, 12] as const;
      const enc = beaufort(vector, key);
      const dec = beaufort(enc, key);
      expect(dec).toEqual(vector);

      const text = "חכמה";
      const keyStr = "תורה";
      const encText = beaufort(text, keyStr);
      const decText = beaufort(encText, keyStr);
      expect(decText).toBe(text);
    });
  });

  describe("Modular One-Time Pad (Vernam / OTP)", () => {
    it("should encrypt and decrypt matching p4-08 invariant", () => {
      const p = [4, 9, 15] as const;
      const otpKey = [18, 13, 7] as const;
      // c0 = (4 + 18) % 22 = 0
      // c1 = (9 + 13) % 22 = 0
      // c2 = (15 + 7) % 22 = 0
      const c = modularOneTimePad(p, otpKey);
      expect(c).toEqual([0, 0, 0]);

      const dec = decryptModularOneTimePad(c, otpKey);
      expect(dec).toEqual(p);
    });

    it("should throw RangeError when key length is less than input length", () => {
      const p = [1, 2, 3, 4];
      const shortKey = [1, 2];
      expect(() => modularOneTimePad(p, shortKey)).toThrow(RangeError);
      expect(() => decryptModularOneTimePad(p, shortKey)).toThrow(RangeError);
    });

    it("should encrypt and decrypt text with one-time pad", () => {
      const plaintext = "בראשית";
      const key = [3, 5, 7, 9, 11, 13] as const;
      const enc = modularOneTimePad(plaintext, key);
      const dec = decryptModularOneTimePad(enc, key);
      expect(dec).toBe(plaintext);
    });
  });

  describe("Schema Validation Props", () => {
    it("should validate periodicKeyShiftOptionsSchema", () => {
      const valid = { modulus: 22 };
      expect(periodicKeyShiftOptionsSchema.parse(valid)).toEqual(valid);
    });

    it("should validate progressiveIndexShiftOptionsSchema", () => {
      const valid = { modulus: 22, initialShift: 5 };
      expect(progressiveIndexShiftOptionsSchema.parse(valid)).toEqual(valid);
    });

    it("should validate involutoryKeySubtractionOptionsSchema", () => {
      const valid = { modulus: 22 };
      expect(involutoryKeySubtractionOptionsSchema.parse(valid)).toEqual(valid);
    });

    it("should validate modularOneTimePadOptionsSchema", () => {
      const valid = { modulus: 22 };
      expect(modularOneTimePadOptionsSchema.parse(valid)).toEqual(valid);
    });
  });
});
