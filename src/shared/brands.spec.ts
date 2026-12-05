/**
 * @file brands.spec.ts
 * @description The Empirical Proofs: Outside-in BDD behavioral test suite for
 * Branded Nominal Types for Domain Integers (RingOrdinal, GematriaValue, MatrixDimension).
 *
 * Asserts:
 * - Nominal type branding contracts preventing cross-type assignment
 * - Safe Euclidean reduction in Ring Z/22Z: ((n % 22) + 22) % 22 in [0, 21]
 * - Gematria non-negative integer invariant conservation
 * - Arithmetic operations preserving branded types
 * - Grand matrix invariant arithmetic in Ring Z/22Z
 * - Effect Schema validation and decode/encode invariants
 * - DevEx inspection protocols (.toString(), .toJSON(), .toDebugTable())
 * - Adversarial error boundaries and invalid input rejection
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import type {
  Brand,
  BrandType,
  DomainIntegerInspection,
  GematriaValue,
  MatrixDimension,
  RingOrdinal,
} from "./brands.models.ts";
import {
  DomainIntegerInspectionSchema,
  GematriaValueSchema,
  MatrixDimensionSchema,
  RingOrdinalSchema,
} from "./brands.schema.ts";
import {
  addGematriaValues,
  addRingOrdinals,
  gematriaToRingOrdinal,
  inspectDomainInteger,
  inspectGematriaValue,
  inspectRingOrdinal,
  invRingOrdinal,
  isGematriaValue,
  isMatrixDimension,
  isRingOrdinal,
  makeGematriaValue,
  makeMatrixDimension,
  makeRingOrdinal,
  mulRingOrdinals,
  negateRingOrdinal,
  powRingOrdinal,
  subRingOrdinals,
  toGematriaValue,
  toMatrixDimension,
  toRingOrdinal,
} from "./brands.service.ts";

describe("Branded Nominal Types for Domain Integers - Behavioral Specification", () => {
  describe("1. RingOrdinal Construction & Ring Z/22Z Normalization", () => {
    it("Given: valid integer in [0, 21], When: makeRingOrdinal called, Then: returns branded RingOrdinal identical to value", () => {
      const r0 = makeRingOrdinal(0);
      const r7 = makeRingOrdinal(7);
      const r21 = makeRingOrdinal(21);

      expect(r0).toBe(0 as RingOrdinal);
      expect(r7).toBe(7 as RingOrdinal);
      expect(r21).toBe(21 as RingOrdinal);
      expect(isRingOrdinal(r0)).toBe(true);
      expect(isRingOrdinal(r7)).toBe(true);
      expect(isRingOrdinal(r21)).toBe(true);
    });

    it("Given: out-of-range integer, When: makeRingOrdinal called, Then: throws RangeError", () => {
      expect(() => makeRingOrdinal(-1)).toThrow(RangeError);
      expect(() => makeRingOrdinal(22)).toThrow(RangeError);
      expect(() => makeRingOrdinal(100)).toThrow(RangeError);
      expect(() => makeRingOrdinal(-22)).toThrow(RangeError);
    });

    it("Given: non-integer or non-finite numbers, When: makeRingOrdinal called, Then: throws TypeError", () => {
      expect(() => makeRingOrdinal(3.14)).toThrow(TypeError);
      expect(() => makeRingOrdinal(NaN)).toThrow(TypeError);
      expect(() => makeRingOrdinal(Infinity)).toThrow(TypeError);
      expect(() => makeRingOrdinal(-Infinity)).toThrow(TypeError);
    });

    it("Given: arbitrary integer (positive/negative), When: toRingOrdinal called, Then: applies Euclidean modulo ((n % 22) + 22) % 22", () => {
      expect(toRingOrdinal(0)).toBe(0 as RingOrdinal);
      expect(toRingOrdinal(21)).toBe(21 as RingOrdinal);
      expect(toRingOrdinal(22)).toBe(0 as RingOrdinal);
      expect(toRingOrdinal(23)).toBe(1 as RingOrdinal);
      expect(toRingOrdinal(44)).toBe(0 as RingOrdinal);
      expect(toRingOrdinal(-1)).toBe(21 as RingOrdinal);
      expect(toRingOrdinal(-22)).toBe(0 as RingOrdinal);
      expect(toRingOrdinal(-23)).toBe(21 as RingOrdinal);
      expect(toRingOrdinal(100)).toBe(12 as RingOrdinal); // 100 = 4*22 + 12
      expect(toRingOrdinal(-100)).toBe(10 as RingOrdinal); // -100 = -5*22 + 10
    });

    it("Given: non-finite input, When: toRingOrdinal called, Then: throws TypeError", () => {
      expect(() => toRingOrdinal(NaN)).toThrow(TypeError);
      expect(() => toRingOrdinal(Infinity)).toThrow(TypeError);
      expect(() => toRingOrdinal(-Infinity)).toThrow(TypeError);
    });

    it("Given: floating point value, When: toRingOrdinal called, Then: truncates to integer before modular reduction", () => {
      expect(toRingOrdinal(5.9)).toBe(5 as RingOrdinal);
      expect(toRingOrdinal(-1.2)).toBe(21 as RingOrdinal);
    });
  });

  describe("2. GematriaValue Construction & Invariants", () => {
    it("Given: non-negative integer, When: makeGematriaValue called, Then: returns branded GematriaValue", () => {
      const g0 = makeGematriaValue(0);
      const g10 = makeGematriaValue(10);
      const g3916 = makeGematriaValue(3916);

      expect(g0).toBe(0 as GematriaValue);
      expect(g10).toBe(10 as GematriaValue);
      expect(g3916).toBe(3916 as GematriaValue);
      expect(isGematriaValue(g0)).toBe(true);
      expect(isGematriaValue(g10)).toBe(true);
      expect(isGematriaValue(g3916)).toBe(true);
    });

    it("Given: negative integer, When: makeGematriaValue called, Then: throws RangeError", () => {
      expect(() => makeGematriaValue(-1)).toThrow(RangeError);
      expect(() => makeGematriaValue(-100)).toThrow(RangeError);
    });

    it("Given: non-integer or non-finite numbers, When: makeGematriaValue called, Then: throws TypeError", () => {
      expect(() => makeGematriaValue(42.5)).toThrow(TypeError);
      expect(() => makeGematriaValue(NaN)).toThrow(TypeError);
      expect(() => makeGematriaValue(Infinity)).toThrow(TypeError);
    });

    it("Given: non-negative integer, When: toGematriaValue called, Then: returns GematriaValue", () => {
      expect(toGematriaValue(0)).toBe(0 as GematriaValue);
      expect(toGematriaValue(1690)).toBe(1690 as GematriaValue);
      expect(toGematriaValue(92)).toBe(92 as GematriaValue);
    });

    it("Given: negative value, When: toGematriaValue called, Then: throws RangeError", () => {
      expect(() => toGematriaValue(-5)).toThrow(RangeError);
    });
  });

  describe("3. MatrixDimension Construction & Invariants", () => {
    it("Given: positive integer >= 1, When: makeMatrixDimension called, Then: returns branded MatrixDimension", () => {
      const d1 = makeMatrixDimension(1);
      const d4 = makeMatrixDimension(4);

      expect(d1).toBe(1 as MatrixDimension);
      expect(d4).toBe(4 as MatrixDimension);
      expect(isMatrixDimension(d1)).toBe(true);
      expect(isMatrixDimension(d4)).toBe(true);
    });

    it("Given: zero or negative number, When: makeMatrixDimension called, Then: throws RangeError", () => {
      expect(() => makeMatrixDimension(0)).toThrow(RangeError);
      expect(() => makeMatrixDimension(-1)).toThrow(RangeError);
    });

    it("Given: non-integer number, When: makeMatrixDimension called, Then: throws TypeError", () => {
      expect(() => makeMatrixDimension(2.5)).toThrow(TypeError);
      expect(() => makeMatrixDimension(NaN)).toThrow(TypeError);
    });

    it("Given: valid integer, When: toMatrixDimension called, Then: returns MatrixDimension", () => {
      expect(toMatrixDimension(4)).toBe(4 as MatrixDimension);
    });
  });

  describe("4. Ring Z/22Z Arithmetic Operations on RingOrdinal", () => {
    it("Given: two RingOrdinals, When: addRingOrdinals called, Then: returns sum reduced modulo 22", () => {
      const a = makeRingOrdinal(15);
      const b = makeRingOrdinal(10);
      const sum = addRingOrdinals(a, b); // (15 + 10) % 22 = 3

      expect(sum).toBe(3 as RingOrdinal);
      expect(isRingOrdinal(sum)).toBe(true);
    });

    it("Given: two RingOrdinals, When: subRingOrdinals called, Then: returns difference safely reduced modulo 22", () => {
      const a = makeRingOrdinal(5);
      const b = makeRingOrdinal(10);
      const diff = subRingOrdinals(a, b); // (5 - 10) mod 22 = -5 mod 22 = 17

      expect(diff).toBe(17 as RingOrdinal);
      expect(isRingOrdinal(diff)).toBe(true);
    });

    it("Given: two RingOrdinals, When: mulRingOrdinals called, Then: returns product reduced modulo 22", () => {
      const a = makeRingOrdinal(7);
      const b = makeRingOrdinal(5);
      const prod = mulRingOrdinals(a, b); // (7 * 5) % 22 = 35 % 22 = 13

      expect(prod).toBe(13 as RingOrdinal);
      expect(isRingOrdinal(prod)).toBe(true);
    });

    it("Given: a RingOrdinal, When: negateRingOrdinal called, Then: returns additive inverse in Z/22Z", () => {
      const zero = makeRingOrdinal(0);
      const five = makeRingOrdinal(5);
      const negZero = negateRingOrdinal(zero);
      const negFive = negateRingOrdinal(five);

      expect(negZero).toBe(0 as RingOrdinal);
      expect(negFive).toBe(17 as RingOrdinal); // (22 - 5) % 22 = 17
      expect(addRingOrdinals(five, negFive)).toBe(0 as RingOrdinal);
    });

    it("Given: a RingOrdinal coprime to 22, When: invRingOrdinal called, Then: returns modular multiplicative inverse", () => {
      // Units in Z/22Z are numbers coprime to 22 (coprime to 2 and 11): 1, 3, 5, 7, 9, 13, 15, 17, 19, 21
      const coprimes = [1, 3, 5, 7, 9, 13, 15, 17, 19, 21] as const;

      for (const val of coprimes) {
        const ro = makeRingOrdinal(val);
        const inv = invRingOrdinal(ro);
        expect(isRingOrdinal(inv)).toBe(true);
        expect(mulRingOrdinals(ro, inv)).toBe(1 as RingOrdinal);
      }
    });

    it("Given: a RingOrdinal not coprime to 22, When: invRingOrdinal called, Then: throws RangeError", () => {
      // 0, 2, 4, 6, 8, 10, 11, 12, 14, 16, 18, 20 are non-invertible
      const nonUnits = [0, 2, 4, 6, 8, 10, 11, 12, 14, 16, 18, 20] as const;

      for (const val of nonUnits) {
        const ro = makeRingOrdinal(val);
        expect(() => invRingOrdinal(ro)).toThrow(RangeError);
      }
    });

    it("Given: a RingOrdinal and exponent, When: powRingOrdinal called, Then: computes modular exponentiation", () => {
      const ro = makeRingOrdinal(3);
      // 3^0 = 1, 3^1 = 3, 3^2 = 9, 3^3 = 27 % 22 = 5, 3^4 = 15, 3^5 = 45 % 22 = 1
      expect(powRingOrdinal(ro, 0)).toBe(1 as RingOrdinal);
      expect(powRingOrdinal(ro, 1)).toBe(3 as RingOrdinal);
      expect(powRingOrdinal(ro, 2)).toBe(9 as RingOrdinal);
      expect(powRingOrdinal(ro, 3)).toBe(5 as RingOrdinal);
      expect(powRingOrdinal(ro, 4)).toBe(15 as RingOrdinal);
      expect(powRingOrdinal(ro, 5)).toBe(1 as RingOrdinal);
    });

    it("Given: negative exponent, When: powRingOrdinal called on unit, Then: computes modular inverse raised to positive power", () => {
      const ro = makeRingOrdinal(3);
      // inv(3) = 15 since (3 * 15) % 22 = 45 % 22 = 1
      // 3^-1 = 15
      expect(powRingOrdinal(ro, -1)).toBe(15 as RingOrdinal);
    });
  });

  describe("5. Gematria Operations & Interoperability", () => {
    it("Given: two GematriaValues, When: addGematriaValues called, Then: returns branded GematriaValue sum", () => {
      const g1 = makeGematriaValue(1690); // Corner sum
      const g2 = makeGematriaValue(2226); // Remaining sum to 3916
      const total = addGematriaValues(g1, g2);

      expect(total).toBe(3916 as GematriaValue);
      expect(isGematriaValue(total)).toBe(true);
    });

    it("Given: GematriaValue, When: gematriaToRingOrdinal called, Then: projects into Ring Z/22Z", () => {
      const grandTotal = makeGematriaValue(3916);
      const cornerSum = makeGematriaValue(1690);
      const antiDiagSum = makeGematriaValue(92);
      const mainDiagSum = makeGematriaValue(1720);

      // 3916 % 22 = 0 (3916 = 22 * 178)
      expect(gematriaToRingOrdinal(grandTotal)).toBe(0 as RingOrdinal);
      // 1690 % 22 = 18 (1690 = 22 * 76 + 18)
      expect(gematriaToRingOrdinal(cornerSum)).toBe(18 as RingOrdinal);
      // 92 % 22 = 4 (92 = 22 * 4 + 4)
      expect(gematriaToRingOrdinal(antiDiagSum)).toBe(4 as RingOrdinal);
      // 1720 % 22 = 4 (1720 = 22 * 78 + 4)
      expect(gematriaToRingOrdinal(mainDiagSum)).toBe(4 as RingOrdinal);
    });
  });

  describe("6. Type Guards & Domain Discriminators", () => {
    it("Given: varied values, When: isRingOrdinal evaluated, Then: discriminates accurately", () => {
      expect(isRingOrdinal(0)).toBe(true);
      expect(isRingOrdinal(21)).toBe(true);
      expect(isRingOrdinal(10)).toBe(true);
      expect(isRingOrdinal(-1)).toBe(false);
      expect(isRingOrdinal(22)).toBe(false);
      expect(isRingOrdinal(5.5)).toBe(false);
      expect(isRingOrdinal("10")).toBe(false);
      expect(isRingOrdinal(null)).toBe(false);
      expect(isRingOrdinal(undefined)).toBe(false);
      expect(isRingOrdinal({})).toBe(false);
    });

    it("Given: varied values, When: isGematriaValue evaluated, Then: discriminates accurately", () => {
      expect(isGematriaValue(0)).toBe(true);
      expect(isGematriaValue(100)).toBe(true);
      expect(isGematriaValue(3916)).toBe(true);
      expect(isGematriaValue(-1)).toBe(false);
      expect(isGematriaValue(2.5)).toBe(false);
      expect(isGematriaValue("3916")).toBe(false);
      expect(isGematriaValue(null)).toBe(false);
    });

    it("Given: varied values, When: isMatrixDimension evaluated, Then: discriminates accurately", () => {
      expect(isMatrixDimension(1)).toBe(true);
      expect(isMatrixDimension(4)).toBe(true);
      expect(isMatrixDimension(0)).toBe(false);
      expect(isMatrixDimension(-1)).toBe(false);
      expect(isMatrixDimension(1.5)).toBe(false);
    });
  });

  describe("7. Effect Schema Validation & Decoding", () => {
    it("Given: valid integer in [0, 21], When: RingOrdinalSchema decoded, Then: succeeds synchronously", () => {
      const decoded0 = Schema.decodeSync(RingOrdinalSchema)(0);
      const decoded21 = Schema.decodeSync(RingOrdinalSchema)(21);

      expect(decoded0).toBe(0 as RingOrdinal);
      expect(decoded21).toBe(21 as RingOrdinal);
    });

    it("Given: out-of-range or non-integer, When: RingOrdinalSchema decoded, Then: throws schema error", () => {
      expect(() => Schema.decodeUnknownSync(RingOrdinalSchema)(-1)).toThrow();
      expect(() => Schema.decodeUnknownSync(RingOrdinalSchema)(22)).toThrow();
      expect(() => Schema.decodeUnknownSync(RingOrdinalSchema)(3.5)).toThrow();
      expect(() => Schema.decodeUnknownSync(RingOrdinalSchema)("5")).toThrow();
    });

    it("Given: non-negative integer, When: GematriaValueSchema decoded, Then: succeeds synchronously", () => {
      const decoded = Schema.decodeSync(GematriaValueSchema)(3916);
      expect(decoded).toBe(3916 as GematriaValue);
    });

    it("Given: negative number, When: GematriaValueSchema decoded, Then: throws schema error", () => {
      expect(() => Schema.decodeUnknownSync(GematriaValueSchema)(-1)).toThrow();
    });

    it("Given: positive integer >= 1, When: MatrixDimensionSchema decoded, Then: succeeds synchronously", () => {
      const decoded = Schema.decodeSync(MatrixDimensionSchema)(4);
      expect(decoded).toBe(4 as MatrixDimension);
    });

    it("Given: zero or negative, When: MatrixDimensionSchema decoded, Then: throws schema error", () => {
      expect(() => Schema.decodeUnknownSync(MatrixDimensionSchema)(0)).toThrow();
      expect(() => Schema.decodeUnknownSync(MatrixDimensionSchema)(-2)).toThrow();
    });
  });

  describe("8. DevEx Inspection Protocol (.toString, .toJSON, .toDebugTable)", () => {
    it("Given: RingOrdinal, When: inspectRingOrdinal called, Then: returns inspection report with DevEx methods", () => {
      const ro = makeRingOrdinal(15);
      const inspection = inspectRingOrdinal(ro);

      expect(inspection.value).toBe(15);
      expect(inspection.brand).toBe("RingOrdinal");
      expect(inspection.isValid).toBe(true);
      expect(inspection.ringResidue).toBe(15);
      expect(inspection.binary).toBe("0b1111");
      expect(inspection.hex).toBe("0x0F");

      // toString protocol
      const str = inspection.toString();
      expect(str).toContain("RingOrdinal(15)");
      expect(str).toContain("Z/22Z: 15");

      // toJSON protocol
      const json = inspection.toJSON();
      expect(json.value).toBe(15);
      expect(json.brand).toBe("RingOrdinal");
      expect(json.isValid).toBe(true);
      expect(json.ringResidue).toBe(15);

      // toDebugTable protocol
      const table = inspection.toDebugTable();
      expect(table).toContain("RingOrdinal");
      expect(table).toContain("15");
      expect(table).toContain("+");
    });

    it("Given: GematriaValue, When: inspectGematriaValue called, Then: returns inspection report with DevEx methods", () => {
      const g = makeGematriaValue(3916);
      const inspection = inspectGematriaValue(g);

      expect(inspection.value).toBe(3916);
      expect(inspection.brand).toBe("GematriaValue");
      expect(inspection.isValid).toBe(true);
      expect(inspection.ringResidue).toBe(0); // 3916 % 22 = 0

      // toString protocol
      expect(inspection.toString()).toContain("GematriaValue(3916)");

      // toJSON protocol
      expect(inspection.toJSON().value).toBe(3916);

      // toDebugTable protocol
      expect(inspection.toDebugTable()).toContain("3916");
    });

    it("Given: arbitrary domain integer, When: inspectDomainInteger called, Then: formats inspection structure", () => {
      const inspection = inspectDomainInteger(4, "MatrixDimension");
      expect(inspection.brand).toBe("MatrixDimension");
      expect(inspection.value).toBe(4);
      expect(inspection.isValid).toBe(true);
      expect(inspection.toDebugTable()).toContain("MatrixDimension");
    });

    it("Given: inspection report, When: DomainIntegerInspectionSchema decoded, Then: validates successfully", () => {
      const ro = makeRingOrdinal(7);
      const inspection = inspectRingOrdinal(ro);
      const validated = Schema.decodeSync(DomainIntegerInspectionSchema)(inspection.toJSON());

      expect(validated.value).toBe(7);
      expect(validated.brand).toBe("RingOrdinal");
      expect(validated.isValid).toBe(true);
      expect(validated.ringResidue).toBe(7);
    });
  });

  describe("9. Grand Matrix Mathematical Invariant Conservation in Ring Z/22Z", () => {
    it("Grand Total Sum 3916 preserves zero residue in Z/22Z (3916 = 44 * F11)", () => {
      const total = makeGematriaValue(3916);
      const residue = gematriaToRingOrdinal(total);
      expect(residue).toBe(0 as RingOrdinal);
    });

    it("Corner Sum 1690 couples to Greek plaintext diagonal residue 18 in Z/22Z", () => {
      const cornerSum = makeGematriaValue(1690);
      const residue = gematriaToRingOrdinal(cornerSum);
      expect(residue).toBe(18 as RingOrdinal);
    });

    it("Anti-Diagonal Sum 92 couples with Main Diagonal Trace 1720 (both residue 4 in Z/22Z)", () => {
      const antiDiag = makeGematriaValue(92);
      const mainDiag = makeGematriaValue(1720);

      const rAnti = gematriaToRingOrdinal(antiDiag);
      const rMain = gematriaToRingOrdinal(mainDiag);

      expect(rAnti).toBe(4 as RingOrdinal);
      expect(rMain).toBe(4 as RingOrdinal);
      expect(rAnti).toBe(rMain);
    });
  });
});
