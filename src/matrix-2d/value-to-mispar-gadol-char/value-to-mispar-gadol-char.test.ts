/**
 * Universal Linguistic Matrix Model (ULMM) - Value to Mispar Gadol Character Test Suite
 *
 * Mathematical & Cryptographic Specifications:
 * - The Mispar Gadol ("Great Value") system establishes an exact bijection between the 27 canonical
 *   alphabet characters and discrete scalar values:
 *   * 9 Units:   1=א, 2=ב, 3=ג, 4=ד, 5=ה, 6=ו, 7=ז, 8=ח, 9=ט
 *   * 9 Tens:    10=י, 20=כ, 30=ל, 40=מ, 50=נ, 60=ס, 70=ע, 80=פ, 90=צ
 *   * 9 Hundreds: 100=ק, 200=ר, 300=ש, 400=ת, 500=ך, 600=ם, 700=ן, 800=ף, 900=ץ
 * - Sofiot forms: 500=ך (Kaph Sofit), 600=ם (Mem Sofit), 700=ן (Nun Sofit), 800=ף (Pe Sofit), 900=ץ (Tsadi Sofit).
 * - Total Alphabet Cardinality: |Σ_27| = 27.
 * - Invariant Sum of All 27 Characters: \sum_{i=1}^{9} (i + 10i + 100i) = 45 + 450 + 4500 = 4995.
 * - Keystone Invariant: Value 400 bijectively maps to "ת" (Keystone Coordinate (0, 2)).
 */

import { describe, it, expect } from "bun:test";
import {
  valueToMisparGadolChar,
  VALUE_TO_HEBREW_MISPAR_GADOL,
  HEBREW_MISPAR_GADOL_TO_VALUE,
} from "./value-to-mispar-gadol-char.ts";
import type {
  ValueToMisparGadolCharParams,
  ValueToMisparGadolCharResult,
} from "./value-to-mispar-gadol-char.types.ts";

describe("valueToMisparGadolChar component (Universal Linguistic Matrix Model)", () => {
  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct scalar number signature: valueToMisparGadolChar(val)", () => {
      const char: ValueToMisparGadolCharResult = valueToMisparGadolChar(1);
      expect(char).toBe("א");
    });

    it("supports parameter object signature: valueToMisparGadolChar({ val })", () => {
      const params: ValueToMisparGadolCharParams = { val: 1 };
      const char: ValueToMisparGadolCharResult = valueToMisparGadolChar(params);
      expect(char).toBe("א");
    });

    it("yields identical results across both signatures for all 27 canonical values", () => {
      const canonicalValues = [
        1, 2, 3, 4, 5, 6, 7, 8, 9,
        10, 20, 30, 40, 50, 60, 70, 80, 90,
        100, 200, 300, 400, 500, 600, 700, 800, 900,
      ];
      for (const val of canonicalValues) {
        const fromScalar = valueToMisparGadolChar(val);
        const fromObject = valueToMisparGadolChar({ val });
        expect(fromScalar).toBe(fromObject);
      }
    });
  });

  // ============================================================================
  // 2. ALL 27 CANONICAL HEBREW MISPAR GADOL VALUES
  // ============================================================================
  describe("Canonical Units (1-9)", () => {
    const units: [number, string][] = [
      [1, "א"],
      [2, "ב"],
      [3, "ג"],
      [4, "ד"],
      [5, "ה"],
      [6, "ו"],
      [7, "ז"],
      [8, "ח"],
      [9, "ט"],
    ];

    for (const [val, expectedChar] of units) {
      it(`maps unit value ${val} to "${expectedChar}"`, () => {
        expect(valueToMisparGadolChar(val)).toBe(expectedChar);
        expect(valueToMisparGadolChar({ val })).toBe(expectedChar);
      });
    }
  });

  describe("Canonical Tens (10-90)", () => {
    const tens: [number, string][] = [
      [10, "י"],
      [20, "כ"],
      [30, "ל"],
      [40, "מ"],
      [50, "נ"],
      [60, "ס"],
      [70, "ע"],
      [80, "פ"],
      [90, "צ"],
    ];

    for (const [val, expectedChar] of tens) {
      it(`maps tens value ${val} to "${expectedChar}"`, () => {
        expect(valueToMisparGadolChar(val)).toBe(expectedChar);
        expect(valueToMisparGadolChar({ val })).toBe(expectedChar);
      });
    }
  });

  describe("Canonical Hundreds & Final Sofiot (100-900)", () => {
    const hundreds: [number, string, string][] = [
      [100, "ק", "Qof"],
      [200, "ר", "Resh"],
      [300, "ש", "Shin"],
      [400, "ת", "Tav (Keystone)"],
      [500, "ך", "Final Kaph (Khaf Sofit)"],
      [600, "ם", "Final Mem (Mem Sofit)"],
      [700, "ן", "Final Nun (Nun Sofit)"],
      [800, "ף", "Final Pe (Pe Sofit)"],
      [900, "ץ", "Final Tsadi (Tsadi Sofit)"],
    ];

    for (const [val, expectedChar, desc] of hundreds) {
      it(`maps hundreds value ${val} to "${expectedChar}" (${desc})`, () => {
        expect(valueToMisparGadolChar(val)).toBe(expectedChar);
        expect(valueToMisparGadolChar({ val })).toBe(expectedChar);
      });
    }
  });

  // ============================================================================
  // 3. BIJECTIVE INVERSION & ALGEBRAIC PROPERTIES
  // ============================================================================
  describe("Bijective Inversion & Map Integrity", () => {
    it("has exactly 27 entries in VALUE_TO_HEBREW_MISPAR_GADOL", () => {
      expect(Object.keys(VALUE_TO_HEBREW_MISPAR_GADOL).length).toBe(27);
    });

    it("has exactly 27 entries in HEBREW_MISPAR_GADOL_TO_VALUE", () => {
      expect(Object.keys(HEBREW_MISPAR_GADOL_TO_VALUE).length).toBe(27);
    });

    it("ensures VALUE_TO_HEBREW_MISPAR_GADOL is frozen and immutable", () => {
      expect(Object.isFrozen(VALUE_TO_HEBREW_MISPAR_GADOL)).toBe(true);
    });

    it("ensures HEBREW_MISPAR_GADOL_TO_VALUE is frozen and immutable", () => {
      expect(Object.isFrozen(HEBREW_MISPAR_GADOL_TO_VALUE)).toBe(true);
    });

    it("guarantees an exact two-way bijective inverse for all 27 values", () => {
      for (const [valStr, char] of Object.entries(VALUE_TO_HEBREW_MISPAR_GADOL)) {
        const val = Number(valStr);
        expect(HEBREW_MISPAR_GADOL_TO_VALUE[char]).toBe(val);
        expect(valueToMisparGadolChar(val)).toBe(char);
      }
    });

    it("guarantees an exact two-way bijective inverse for all 27 characters", () => {
      for (const [char, val] of Object.entries(HEBREW_MISPAR_GADOL_TO_VALUE)) {
        expect(VALUE_TO_HEBREW_MISPAR_GADOL[val]).toBe(char);
        expect(valueToMisparGadolChar(val)).toBe(char);
      }
    });

    it("satisfies the 27-letter grand total sum invariant: 4995", () => {
      const sum = Object.values(HEBREW_MISPAR_GADOL_TO_VALUE).reduce((acc, v) => acc + v, 0);
      expect(sum).toBe(4995);
    });
  });

  // ============================================================================
  // 4. KEYSTONE & CANONICAL GRID SPECIFIC MAPPINGS
  // ============================================================================
  describe("Keystone & Canonical Grid Values", () => {
    it("correctly maps the Keystone value 400 to 'ת'", () => {
      expect(valueToMisparGadolChar(400)).toBe("ת");
    });

    it("correctly maps all unique numerical values present in CANONICAL_KEYSTONE_NUMERICAL_GRID", () => {
      const keystoneUniqueVals: [number, string][] = [
        [1, "א"],
        [7, "ז"],
        [40, "מ"],
        [50, "נ"],
        [80, "פ"],
        [200, "ר"],
        [400, "ת"],
        [600, "ם"],
        [800, "ף"],
      ];

      for (const [val, expectedChar] of keystoneUniqueVals) {
        expect(valueToMisparGadolChar(val)).toBe(expectedChar);
      }
    });
  });

  // ============================================================================
  // 5. ERROR CASES & UNMAPPED VALUES
  // ============================================================================
  describe("Error Cases & Unmapped Values", () => {
    it("throws expected error for zero (0)", () => {
      expect(() => valueToMisparGadolChar(0)).toThrow(
        "Value 0 has no direct single Hebrew Mispar Gadol character representation."
      );
      expect(() => valueToMisparGadolChar({ val: 0 })).toThrow(
        "Value 0 has no direct single Hebrew Mispar Gadol character representation."
      );
    });

    it("throws expected error for non-canonical composite numbers", () => {
      const composites = [11, 15, 25, 45, 99, 101, 3916];
      for (const val of composites) {
        expect(() => valueToMisparGadolChar(val)).toThrow(
          `Value ${val} has no direct single Hebrew Mispar Gadol character representation.`
        );
        expect(() => valueToMisparGadolChar({ val })).toThrow(
          `Value ${val} has no direct single Hebrew Mispar Gadol character representation.`
        );
      }
    });

    it("throws expected error for values exceeding 900", () => {
      const largeVals = [901, 1000, 1500, 2000, 10000];
      for (const val of largeVals) {
        expect(() => valueToMisparGadolChar(val)).toThrow(
          `Value ${val} has no direct single Hebrew Mispar Gadol character representation.`
        );
      }
    });

    it("throws expected error for negative numbers", () => {
      const negatives = [-1, -7, -40, -400, -800];
      for (const val of negatives) {
        expect(() => valueToMisparGadolChar(val)).toThrow(
          `Value ${val} has no direct single Hebrew Mispar Gadol character representation.`
        );
      }
    });

    it("throws expected error for floating point numbers", () => {
      const floats = [1.5, 7.2, 400.1];
      for (const val of floats) {
        expect(() => valueToMisparGadolChar(val)).toThrow(
          `Value ${val} has no direct single Hebrew Mispar Gadol character representation.`
        );
      }
    });
  });
});
