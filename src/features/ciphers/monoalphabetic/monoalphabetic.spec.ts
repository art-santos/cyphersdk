/**
 * @file monoalphabetic.spec.ts
 * @description Empirical verification test suite for Monoalphabetic Ciphers (Paradigm 1).
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  albam,
  atbah,
  atbash,
  decryptModularAffineMapping,
  modularAffineMapping,
  reciprocalAffineReflection,
  singleStepShift,
} from "./monoalphabetic.service.ts";
import {
  affineKeySchema,
  albamOptionsSchema,
  singleStepShiftOptionsSchema,
} from "./monoalphabetic.schema.ts";

describe("Monoalphabetic Ciphers (Paradigm 1)", () => {
  describe("Single Step Shift (Caesar / Avgad)", () => {
    it("should encrypt classical Hebrew text with shift 1 (Avgad)", () => {
      // Given plaintext "בראשית"
      const plaintext = "בראשית";
      // When shifted by 1
      const ciphertext = singleStepShift(plaintext, 1);
      // Then characters map to next letters (ב->ג, ר->ש, א->ב, ש->ת, י->כ, ת->א)
      expect(ciphertext).toBe("גשבתכא");
    });

    it("should encrypt numerical residue vectors in Ring Z/22Z", () => {
      // Given vector [1, 19, 0, 21] (ב, ר, א, ת)
      const vector = [1, 19, 0, 21] as const;
      // When shifted by 1
      const result = singleStepShift(vector, 1);
      // Then residues increment with modular wrapping
      expect(result).toEqual([2, 20, 1, 0]);
    });

    it("should decrypt when shifting by negative offset", () => {
      const plaintext = "בראשית";
      const encrypted = singleStepShift(plaintext, 3);
      const decrypted = singleStepShift(encrypted, -3);
      expect(decrypted).toBe(plaintext);
    });

    it("should support formatSofit option for terminal Hebrew letters", () => {
      const encrypted = singleStepShift("שלום", 0, { formatSofit: true });
      expect(encrypted).toBe("שלום");
    });

    it("should handle large shift offsets preserving modular periodicity", () => {
      const v = [0, 5, 10];
      const resA = singleStepShift(v, 1);
      const resB = singleStepShift(v, 23); // 23 % 22 === 1
      expect(resA).toEqual(resB);
    });

    it("should normalize sofit letters to base consonants", () => {
      // Sofit ך (final Kaf) normalizes to כ, which shifts by 1 to ל
      expect(singleStepShift("ך", 1)).toBe("ל");
    });
  });

  describe("Reciprocal Affine Reflection (Atbash / אתב״ש)", () => {
    it("should verify biblical Jeremiah 25:26 Sheshach to Babel reflection", () => {
      // Given Sheshach "ששך"
      const sheshach = "ששך";
      // When Atbash reflected
      const babel = reciprocalAffineReflection(sheshach);
      // Then returns Babel "בבל"
      expect(babel).toBe("בבל");
    });

    it("should reflect numerical residue vectors", () => {
      const vector = [20, 20, 10] as const;
      const reflected = reciprocalAffineReflection(vector);
      expect(reflected).toEqual([1, 1, 11]);
    });

    it("should satisfy the involution invariant f(f(x)) === x", () => {
      const original = "בראשיתברא";
      const reflectedOnce = atbash(original);
      const reflectedTwice = atbash(reflectedOnce);
      expect(reflectedTwice).toBe(original);
    });

    it("should restore terminal sofit with formatSofit option", () => {
      const sheshach = "ששך";
      const babel = atbash(sheshach);
      expect(babel).toBe("בבל");
      expect(atbash(babel, { formatSofit: true })).toBe("ששך");
    });

    it("should correctly map boundary letters א (0) and ת (21)", () => {
      expect(atbash("א")).toBe("ת");
      expect(atbash("ת")).toBe("א");
      expect(atbash([0])).toEqual([21]);
      expect(atbash([21])).toEqual([0]);
    });
  });

  describe("Bipartite Block Shift (Albam / אלב״ם)", () => {
    it("should execute canonical Albam transformation (shift by 11)", () => {
      // א (0) <-> ל (11)
      expect(albam("אל")).toBe("לא");
      expect(albam([0, 11])).toEqual([11, 0]);
    });

    it("should satisfy the involution invariant f(f(x)) === x", () => {
      const text = "חכמהותבונה";
      const once = albam(text);
      const twice = albam(once);
      expect(twice).toBe(text);
    });

    it("should reject odd modulus with RangeError", () => {
      expect(() => albam("A", { modulus: 21 })).toThrow(RangeError);
    });
  });

  describe("Complementary Tens Equivalence (Atbah / אטב״ח)", () => {
    it("should execute canonical Atbah transformation", () => {
      // א (0) <-> ט (8), ב (1) <-> ח (7)
      expect(atbah("אטבח")).toBe("טאחב");
      expect(atbah([0, 8, 1, 7])).toEqual([8, 0, 7, 1]);
    });

    it("should preserve fixed points ה (4) and נ (13)", () => {
      expect(atbah("ה")).toBe("ה");
      expect(atbah("נ")).toBe("נ");
      expect(atbah([4, 13])).toEqual([4, 13]);
    });

    it("should satisfy the involution invariant f(f(x)) === x", () => {
      const text = "אמתוישר";
      const once = atbah(text);
      const twice = atbah(once);
      expect(twice).toBe(text);
    });
  });

  describe("General Modular Affine Mapping", () => {
    const key = { a: 3, b: 7 }; // gcd(3, 22) = 1

    it("should encrypt and decrypt text consistently", () => {
      const plaintext = "בראשית";
      const encrypted = modularAffineMapping(plaintext, key);
      const decrypted = decryptModularAffineMapping(encrypted, key);
      expect(decrypted).toBe(plaintext);
    });

    it("should encrypt and decrypt numerical residue vectors", () => {
      const vector = [1, 19, 0, 21] as const;
      const encrypted = modularAffineMapping(vector, key);
      const decrypted = decryptModularAffineMapping(encrypted, key);
      expect(decrypted).toEqual(vector);
    });

    it("should throw RangeError when multiplier a is not coprime with modulus", () => {
      const nonCoprimeKey = { a: 2, b: 5 }; // gcd(2, 22) = 2 !== 1
      expect(() => modularAffineMapping("שלום", nonCoprimeKey)).toThrow(RangeError);
      expect(() => decryptModularAffineMapping("שלום", nonCoprimeKey)).toThrow(RangeError);
    });
  });

  describe("Schema Validation Props", () => {
    it("should validate valid single step options", () => {
      const valid = { modulus: 22, alphabet: ["A", "B"] };
      expect(Schema.decodeUnknownSync(singleStepShiftOptionsSchema)(valid)).toEqual(valid);
    });

    it("should reject Albam with odd modulus in schema", () => {
      expect(() => Schema.decodeUnknownSync(albamOptionsSchema)({ modulus: 23 })).toThrow();
    });

    it("should reject Affine key with a === 0", () => {
      expect(() => Schema.decodeUnknownSync(affineKeySchema)({ a: 0, b: 5 })).toThrow();
    });
  });
});
