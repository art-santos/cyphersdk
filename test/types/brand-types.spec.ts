/**
 * @file BDD Type-Level Regression Tests Specification
 * @module @geometry/matrix-sdk/test/types/brand-types.spec
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Type-Level Verification)
 *
 * Outside-in behavioral test suite validating type-level regression testing,
 * nominal brand isolation (`RingOrdinal`, `GematriaValue`, `MatrixDimension`, `GridCoord`, `DeterminantResidue`),
 * type assertion contracts (`expectTypeOf`), Effect schema decoding, and Ring Z/22Z invariant conservation.
 *
 * ### Mathematical Foundations: Ring Z/22Z Invariants
 * All modular operations preserve the canonical Hebrew alphabet quotient ring:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * Invariant conservation:
 * - Grand Total Sum: $\Sigma = 3916 \equiv 0 \pmod{22}$
 * - Corner Diagonal Coupling: $1690 \equiv 18 \pmod{22}$
 * - Anti-Diagonal Trace: $92 \equiv 4 \pmod{22}$
 * - Main Diagonal Trace: $1720 \equiv 4 \pmod{22}$
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import type {
  BrandKind,
  DeterminantResidue,
  GridCoord,
  TypeAssertionRecord,
  TypeCheckGateReport,
  TypeLevelRingInvariants,
} from "./brand-types.models.ts";
import {
  TypeAssertionRecordSchema,
  TypeCheckGateReportSchema,
  TypecheckGateConfigSchema,
  TypeLevelRingInvariantsSchema,
} from "./brand-types.schema.ts";
import {
  expectTypeOf,
  isDeterminantResidue,
  isGridCoord,
  makeDeterminantResidue,
  makeGridCoord,
  runTypeLevelRegressionAudit,
  safeMod22,
  toDeterminantResidue,
  toGridCoord,
  verifyRingInvariants,
} from "./brand-types.service.ts";
import type {
  GematriaValue,
  MatrixDimension,
  RingOrdinal,
} from "../../src/shared/brands.models.ts";
import {
  makeGematriaValue,
  makeMatrixDimension,
  makeRingOrdinal,
  toRingOrdinal,
} from "../../src/shared/brands.service.ts";

describe("TB-191: Type-Level Regression Tests & Nominal Brand Isolation BDD Suite", () => {
  describe("Scenario 1: Nominal Brand Isolation with expectTypeOf", () => {
    it("Given: a branded RingOrdinal, When: inspected via expectTypeOf, Then: matches RingOrdinal type and rejects GematriaValue and MatrixDimension", () => {
      const ro = makeRingOrdinal(7);

      // Positive type equality
      expectTypeOf(ro).toEqualTypeOf<RingOrdinal>();
      expectTypeOf(ro).toBeAssignableTo<RingOrdinal>();
      expectTypeOf(ro).toBeAssignableTo<number>();
      expectTypeOf(ro).toBeNumber();

      // Negative nominal isolation proofs
      expectTypeOf(ro).not.toEqualTypeOf<GematriaValue>();
      expectTypeOf(ro).not.toEqualTypeOf<MatrixDimension>();
      expectTypeOf(ro).not.toEqualTypeOf<string>();
    });

    it("Given: a branded GematriaValue, When: inspected via expectTypeOf, Then: matches GematriaValue and rejects RingOrdinal", () => {
      const gv = makeGematriaValue(3916);

      expectTypeOf(gv).toEqualTypeOf<GematriaValue>();
      expectTypeOf(gv).toBeAssignableTo<GematriaValue>();
      expectTypeOf(gv).toBeAssignableTo<number>();
      expectTypeOf(gv).toBeNumber();

      expectTypeOf(gv).not.toEqualTypeOf<RingOrdinal>();
      expectTypeOf(gv).not.toEqualTypeOf<MatrixDimension>();
    });

    it("Given: a branded MatrixDimension, When: inspected via expectTypeOf, Then: matches MatrixDimension and rejects RingOrdinal and GematriaValue", () => {
      const dim = makeMatrixDimension(4);

      expectTypeOf(dim).toEqualTypeOf<MatrixDimension>();
      expectTypeOf(dim).toBeAssignableTo<MatrixDimension>();
      expectTypeOf(dim).toBeAssignableTo<number>();
      expectTypeOf(dim).toBeNumber();

      expectTypeOf(dim).not.toEqualTypeOf<RingOrdinal>();
      expectTypeOf(dim).not.toEqualTypeOf<GematriaValue>();
    });
  });

  describe("Scenario 2: Extended Nominal Domain Brands (GridCoord & DeterminantResidue)", () => {
    it("Given: valid row/column integer in [0, 3], When: makeGridCoord called, Then: returns branded GridCoord", () => {
      const c0 = makeGridCoord(0);
      const c2 = makeGridCoord(2);
      const c3 = makeGridCoord(3);

      expect(c0).toBe(0 as GridCoord);
      expect(c2).toBe(2 as GridCoord);
      expect(c3).toBe(3 as GridCoord);
      expect(isGridCoord(c0)).toBe(true);
      expect(isGridCoord(c2)).toBe(true);
      expect(isGridCoord(c3)).toBe(true);

      expectTypeOf(c0).toEqualTypeOf<GridCoord>();
      expectTypeOf(c0).not.toEqualTypeOf<RingOrdinal>();
      expectTypeOf(c0).not.toEqualTypeOf<GematriaValue>();
    });

    it("Given: out-of-range integer, When: makeGridCoord called, Then: throws RangeError", () => {
      expect(() => makeGridCoord(-1)).toThrow(RangeError);
      expect(() => makeGridCoord(4)).toThrow(RangeError);
      expect(() => makeGridCoord(10)).toThrow(RangeError);
    });

    it("Given: non-finite or fractional number, When: makeGridCoord called, Then: throws TypeError", () => {
      expect(() => makeGridCoord(1.5)).toThrow(TypeError);
      expect(() => makeGridCoord(NaN)).toThrow(TypeError);
      expect(() => makeGridCoord(Infinity)).toThrow(TypeError);
    });

    it("Given: arbitrary integer, When: toGridCoord called, Then: reduces modulo 4 into [0, 3]", () => {
      expect(toGridCoord(0)).toBe(0 as GridCoord);
      expect(toGridCoord(3)).toBe(3 as GridCoord);
      expect(toGridCoord(4)).toBe(0 as GridCoord);
      expect(toGridCoord(7)).toBe(3 as GridCoord);
      expect(toGridCoord(-1)).toBe(3 as GridCoord);
      expect(toGridCoord(-4)).toBe(0 as GridCoord);
    });

    it("Given: valid integer in [0, 21], When: makeDeterminantResidue called, Then: returns branded DeterminantResidue", () => {
      const det0 = makeDeterminantResidue(0);
      const det18 = makeDeterminantResidue(18);
      const det21 = makeDeterminantResidue(21);

      expect(det0).toBe(0 as DeterminantResidue);
      expect(det18).toBe(18 as DeterminantResidue);
      expect(det21).toBe(21 as DeterminantResidue);
      expect(isDeterminantResidue(det0)).toBe(true);
      expect(isDeterminantResidue(det18)).toBe(true);
      expect(isDeterminantResidue(det21)).toBe(true);

      expectTypeOf(det0).toEqualTypeOf<DeterminantResidue>();
      expectTypeOf(det0).not.toEqualTypeOf<GridCoord>();
    });

    it("Given: out-of-range integer, When: makeDeterminantResidue called, Then: throws RangeError", () => {
      expect(() => makeDeterminantResidue(-1)).toThrow(RangeError);
      expect(() => makeDeterminantResidue(22)).toThrow(RangeError);
      expect(() => makeDeterminantResidue(100)).toThrow(RangeError);
    });

    it("Given: arbitrary integer, When: toDeterminantResidue called, Then: applies Euclidean mod 22 into [0, 21]", () => {
      expect(toDeterminantResidue(0)).toBe(0 as DeterminantResidue);
      expect(toDeterminantResidue(22)).toBe(0 as DeterminantResidue);
      expect(toDeterminantResidue(23)).toBe(1 as DeterminantResidue);
      expect(toDeterminantResidue(-1)).toBe(21 as DeterminantResidue);
      expect(toDeterminantResidue(3916)).toBe(0 as DeterminantResidue);
    });
  });

  describe("Scenario 3: Quotient Ring Z/22Z Modulo Safety & Edge Cases", () => {
    it("Given: non-negative integers, When: safeMod22 called, Then: returns correct residue in [0, 21]", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(11)).toBe(11);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(44)).toBe(0);
      expect(safeMod22(100)).toBe(12);
    });

    it("Given: negative integers, When: safeMod22 called, Then: yields strictly positive Euclidean residue in [0, 21]", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-2)).toBe(20);
      expect(safeMod22(-21)).toBe(1);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-100)).toBe(10);
    });

    it("Given: large integers, When: safeMod22 called, Then: handles large values correctly without overflow", () => {
      expect(safeMod22(22000000)).toBe(0);
      expect(safeMod22(22000005)).toBe(5);
      expect(safeMod22(-22000001)).toBe(21);
    });

    it("Given: non-finite inputs, When: safeMod22 called, Then: throws TypeError", () => {
      expect(() => safeMod22(NaN)).toThrow(TypeError);
      expect(() => safeMod22(Infinity)).toThrow(TypeError);
      expect(() => safeMod22(-Infinity)).toThrow(TypeError);
    });
  });

  describe("Scenario 4: Grand Matrix Invariants Conservation", () => {
    it("Given: verifyRingInvariants service, When: executed, Then: verifies all 4 algebraic invariants in Ring Z/22Z", () => {
      const inv: TypeLevelRingInvariants = verifyRingInvariants();

      expect(inv.grandTotal).toBe(3916);
      expect(inv.cornerSum).toBe(1690);
      expect(inv.antiDiagonalSum).toBe(92);
      expect(inv.mainDiagonalTrace).toBe(1720);
      expect(inv.ringModulus).toBe(22);

      // Ring Z/22Z reductions
      expect(inv.grandTotalMod22).toBe(0);
      expect(safeMod22(inv.grandTotal)).toBe(0);
      expect(safeMod22(inv.cornerSum)).toBe(18);
      expect(safeMod22(inv.antiDiagonalSum)).toBe(4);
      expect(safeMod22(inv.mainDiagonalTrace)).toBe(4);
    });
  });

  describe("Scenario 5: Effect Schema Type Parity & Validation", () => {
    it("Given: a valid TypeAssertionRecord, When: decoded by TypeAssertionRecordSchema, Then: decodes successfully", () => {
      const validRecord = {
        label: "RingOrdinal nominal isolation",
        category: "nominal-brand" as const,
        passed: true,
        expectedType: "RingOrdinal",
        actualType: "RingOrdinal",
      };

      const decoded = Schema.decodeUnknownSync(TypeAssertionRecordSchema)(validRecord);
      expect(decoded.label).toBe("RingOrdinal nominal isolation");
      expect(decoded.category).toBe("nominal-brand");
      expect(decoded.passed).toBe(true);
    });

    it("Given: an invalid TypeAssertionRecord with invalid category, When: decoded, Then: throws schema error", () => {
      const invalidRecord = {
        label: "Bad Category Record",
        category: "unknown-category",
        passed: true,
        expectedType: "A",
        actualType: "B",
      };

      expect(() =>
        Schema.decodeUnknownSync(TypeAssertionRecordSchema)(invalidRecord)
      ).toThrow();
    });

    it("Given: a valid TypeLevelRingInvariants object, When: decoded by TypeLevelRingInvariantsSchema, Then: passes validation", () => {
      const rawInvariants = {
        grandTotal: 3916,
        cornerSum: 1690,
        antiDiagonalSum: 92,
        mainDiagonalTrace: 1720,
        grandTotalMod22: 0,
        ringModulus: 22,
      };

      const decoded = Schema.decodeUnknownSync(TypeLevelRingInvariantsSchema)(rawInvariants);
      expect(decoded.grandTotal).toBe(3916);
      expect(decoded.ringModulus).toBe(22);
    });

    it("Given: an invalid ringModulus not equal to 22, When: decoded by TypeLevelRingInvariantsSchema, Then: throws schema error", () => {
      const invalidInvariants = {
        grandTotal: 3916,
        cornerSum: 1690,
        antiDiagonalSum: 92,
        mainDiagonalTrace: 1720,
        grandTotalMod22: 0,
        ringModulus: 23,
      };

      expect(() =>
        Schema.decodeUnknownSync(TypeLevelRingInvariantsSchema)(invalidInvariants)
      ).toThrow();
    });

    it("Given: a valid TypecheckGateConfig, When: decoded by TypecheckGateConfigSchema, Then: decodes successfully", () => {
      const validConfig = {
        strictBrands: true,
        verifyRingInvariants: true,
        verbose: false,
      };

      const decoded = Schema.decodeUnknownSync(TypecheckGateConfigSchema)(validConfig);
      expect(decoded.strictBrands).toBe(true);
      expect(decoded.verifyRingInvariants).toBe(true);
    });
  });

  describe("Scenario 6: Type-Level Regression Audit Service & DevEx Protocol", () => {
    it("Given: runTypeLevelRegressionAudit, When: executed, Then: returns 100% passing audit with all assertions verified", () => {
      const report: TypeCheckGateReport = runTypeLevelRegressionAudit();

      expect(report.status).toBe("pass");
      expect(report.testsRun).toBeGreaterThanOrEqual(10);
      expect(report.passedAssertions).toBe(report.testsRun);
      expect(report.failedAssertions).toBe(0);
      expect(report.ringModuloInvariantsValid).toBe(true);
      expect(report.details.length).toBe(report.testsRun);

      // DevEx: .toString()
      const str = report.toString();
      expect(typeof str).toBe("string");
      expect(str.includes("TB-191")).toBe(true);
      expect(str.includes("PASS")).toBe(true);
      expect(str.includes("testsRun")).toBe(true);

      // DevEx: .toJSON()
      const json = report.toJSON();
      expect(json.status).toBe("pass");
      expect(json.testsRun).toBe(report.testsRun);
      const validatedJson = Schema.decodeUnknownSync(TypeCheckGateReportSchema)(json);
      expect(validatedJson.status).toBe("pass");

      // DevEx: .toDebugTable()
      const table = report.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table.includes("+---")).toBe(true);
      expect(table.includes("CATEGORY")).toBe(true);
      expect(table.includes("STATUS")).toBe(true);
    });

    it("Given: runTypeLevelRegressionAudit with custom configuration, When: executed, Then: respects options", () => {
      const report = runTypeLevelRegressionAudit({
        strictBrands: true,
        verifyRingInvariants: true,
      });

      expect(report.status).toBe("pass");
      expect(report.ringModuloInvariantsValid).toBe(true);
    });
  });

  describe("Scenario 7: expectTypeOf Fluent Assertion Methods", () => {
    it("Given: expectTypeOf on primitive types, When: type guards executed, Then: assertions return true", () => {
      expect(expectTypeOf(42).toBeNumber()).toBe(true);
      expect(expectTypeOf("hebrew").toBeString()).toBe(true);
      expect(expectTypeOf(true).toBeBoolean()).toBe(true);
      expect(expectTypeOf(() => {}).toBeFunction()).toBe(true);
      expect(expectTypeOf({ a: 1 }).toBeObject()).toBe(true);
    });

    it("Given: expectTypeOf toEqualTypeOf, When: matched types tested, Then: passes without error", () => {
      expect(expectTypeOf<number>(10).toEqualTypeOf<number>()).toBe(true);
      expect(expectTypeOf<string>("alpha").toEqualTypeOf<string>()).toBe(true);
    });

    it("Given: expectTypeOf not.toEqualTypeOf, When: mismatched types tested, Then: passes without error", () => {
      expect(expectTypeOf<number>(10).not.toEqualTypeOf<string>()).toBe(true);
      expect(expectTypeOf<boolean>(true).not.toEqualTypeOf<number>()).toBe(true);
    });

    it("Given: expectTypeOf toBeAssignableTo, When: subtype checked, Then: returns true", () => {
      type Subtype = { a: number; b: string };
      type Supertype = { a: number };

      expect(expectTypeOf<Subtype>({ a: 1, b: "x" }).toBeAssignableTo<Supertype>()).toBe(true);
      expect(expectTypeOf<Supertype>({ a: 1 }).not.toBeAssignableTo<Subtype>()).toBe(true);
    });
  });

  describe("Scenario 8: Adversarial Edge Cases", () => {
    it("Given: invalid inputs to toGridCoord, When: non-finite passed, Then: throws TypeError", () => {
      expect(() => toGridCoord(NaN)).toThrow(TypeError);
      expect(() => toGridCoord(Infinity)).toThrow(TypeError);
    });

    it("Given: invalid inputs to toDeterminantResidue, When: non-finite passed, Then: throws TypeError", () => {
      expect(() => toDeterminantResidue(NaN)).toThrow(TypeError);
      expect(() => toDeterminantResidue(Infinity)).toThrow(TypeError);
    });
  });
});
