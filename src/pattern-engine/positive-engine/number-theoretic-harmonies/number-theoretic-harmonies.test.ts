import { describe, expect, it } from "bun:test";
import {
  analyzeNumberTheoreticHarmonies,
  type NumberTheoreticHarmoniesReport,
} from "./index.ts";

describe("TB-111: Number Theoretic Harmonies Quad", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Canonical 3916 Triangular Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Canonical 3916 Triangular Verification", () => {
    it("identifies 3916 as the 88th triangular number (T_88 = 88 * 89 / 2 = 3916)", () => {
      const report: NumberTheoreticHarmoniesReport =
        analyzeNumberTheoreticHarmonies(3916);

      expect(report.value).toBe(3916);
      expect(report.isTriangular).toBe(true);
      expect(report.triangularIndex).toBe(88);
    });

    it("verifies small canonical triangular numbers (T_1=1, T_2=3, T_3=6, T_4=10)", () => {
      const t1 = analyzeNumberTheoreticHarmonies(1);
      expect(t1.isTriangular).toBe(true);
      expect(t1.triangularIndex).toBe(1);

      const t2 = analyzeNumberTheoreticHarmonies(3);
      expect(t2.isTriangular).toBe(true);
      expect(t2.triangularIndex).toBe(2);

      const t3 = analyzeNumberTheoreticHarmonies(6);
      expect(t3.isTriangular).toBe(true);
      expect(t3.triangularIndex).toBe(3);

      const t4 = analyzeNumberTheoreticHarmonies(10);
      expect(t4.isTriangular).toBe(true);
      expect(t4.triangularIndex).toBe(4);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Non-Triangular Identification
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Non-Triangular Identification", () => {
    it("flags non-triangular integer 3915 as non-triangular with undefined triangularIndex", () => {
      const report = analyzeNumberTheoreticHarmonies(3915);

      expect(report.value).toBe(3915);
      expect(report.isTriangular).toBe(false);
      expect(report.triangularIndex).toBeUndefined();
    });

    it("correctly rejects neighboring non-triangular numbers around 3916", () => {
      const reportPrev = analyzeNumberTheoreticHarmonies(3915);
      expect(reportPrev.isTriangular).toBe(false);
      expect(reportPrev.triangularIndex).toBeUndefined();

      const reportNext = analyzeNumberTheoreticHarmonies(3917);
      expect(reportNext.isTriangular).toBe(false);
      expect(reportNext.triangularIndex).toBeUndefined();
    });

    it("rejects non-positive integers as triangular", () => {
      const reportZero = analyzeNumberTheoreticHarmonies(0);
      expect(reportZero.isTriangular).toBe(false);
      expect(reportZero.triangularIndex).toBeUndefined();

      const reportNeg = analyzeNumberTheoreticHarmonies(-10);
      expect(reportNeg.isTriangular).toBe(false);
      expect(reportNeg.triangularIndex).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Fibonacci Factorization
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Fibonacci Factorization", () => {
    it("detects Fibonacci factor F_11 = 89 with multiplier 44 for 3916 (3916 = 44 * 89)", () => {
      const report = analyzeNumberTheoreticHarmonies(3916);

      expect(report.fibonacciFactor).toBeDefined();
      expect(report.fibonacciFactor?.index).toBe(11);
      expect(report.fibonacciFactor?.fibonacciNumber).toBe(89);
      expect(report.fibonacciFactor?.multiplier).toBe(44);

      // Verify DevEx ergonomic aliases
      expect(report.fibonacciFactor?.n).toBe(11);
      expect(report.fibonacciFactor?.value).toBe(89);

      // Invariant mathematical check: multiplier * fibonacciNumber === value
      if (report.fibonacciFactor) {
        expect(
          report.fibonacciFactor.multiplier *
            report.fibonacciFactor.fibonacciNumber
        ).toBe(3916);
      }
    });

    it("detects exact Fibonacci numbers when input is itself a Fibonacci number", () => {
      const report89 = analyzeNumberTheoreticHarmonies(89);
      expect(report89.fibonacciFactor).toBeDefined();
      expect(report89.fibonacciFactor?.fibonacciNumber).toBe(89);
      expect(report89.fibonacciFactor?.index).toBe(11);
      expect(report89.fibonacciFactor?.multiplier).toBe(1);

      const report144 = analyzeNumberTheoreticHarmonies(144);
      expect(report144.fibonacciFactor).toBeDefined();
      expect(report144.fibonacciFactor?.fibonacciNumber).toBe(144);
      expect(report144.fibonacciFactor?.index).toBe(12);
      expect(report144.fibonacciFactor?.multiplier).toBe(1);
    });

    it("returns undefined fibonacciFactor for integers with no non-trivial Fibonacci divisor", () => {
      // 7 is prime, Fibonacci numbers <= 7 are 1, 2, 3, 5; none divide 7
      const report7 = analyzeNumberTheoreticHarmonies(7);
      expect(report7.fibonacciFactor).toBeUndefined();

      // Negative numbers or zero have no non-trivial Fibonacci factor
      const report0 = analyzeNumberTheoreticHarmonies(0);
      expect(report0.fibonacciFactor).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Digital Root Modulo 9
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Digital Root Modulo 9", () => {
    it("computes digital root modulo 9 for 3916 as 1 (3+9+1+6=19 -> 1+9=10 -> 1)", () => {
      const report = analyzeNumberTheoreticHarmonies(3916);
      expect(report.digitalRoot).toBe(1);
    });

    it("computes digital roots across diverse integers", () => {
      expect(analyzeNumberTheoreticHarmonies(9).digitalRoot).toBe(9);
      expect(analyzeNumberTheoreticHarmonies(18).digitalRoot).toBe(9);
      expect(analyzeNumberTheoreticHarmonies(2459).digitalRoot).toBe(2); // 2+4+5+9=20 -> 2+0=2
      expect(analyzeNumberTheoreticHarmonies(100).digitalRoot).toBe(1);
      expect(analyzeNumberTheoreticHarmonies(45).digitalRoot).toBe(9);
    });

    it("handles 0 and negative numbers safely", () => {
      expect(analyzeNumberTheoreticHarmonies(0).digitalRoot).toBe(0);
      expect(analyzeNumberTheoreticHarmonies(-9).digitalRoot).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Sophie Germain / Safe Prime Pair
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Sophie Germain / Safe Prime Pair", () => {
    it("verifies 2459 is a Sophie Germain prime with safe prime 4919 (2 * 2459 + 1 = 4919)", () => {
      const report = analyzeNumberTheoreticHarmonies(2459);

      expect(report.isSophieGermainPrime).toBe(true);
      expect(report.sophieGermainSafePrime).toBe(4919);
    });

    it("verifies small canonical Sophie Germain primes (2 -> 5, 3 -> 7, 5 -> 11, 11 -> 23)", () => {
      const p2 = analyzeNumberTheoreticHarmonies(2);
      expect(p2.isSophieGermainPrime).toBe(true);
      expect(p2.sophieGermainSafePrime).toBe(5);

      const p3 = analyzeNumberTheoreticHarmonies(3);
      expect(p3.isSophieGermainPrime).toBe(true);
      expect(p3.sophieGermainSafePrime).toBe(7);

      const p5 = analyzeNumberTheoreticHarmonies(5);
      expect(p5.isSophieGermainPrime).toBe(true);
      expect(p5.sophieGermainSafePrime).toBe(11);

      const p11 = analyzeNumberTheoreticHarmonies(11);
      expect(p11.isSophieGermainPrime).toBe(true);
      expect(p11.sophieGermainSafePrime).toBe(23);
    });

    it("rejects primes that are NOT Sophie Germain primes (e.g. 7 where 2*7+1 = 15)", () => {
      const p7 = analyzeNumberTheoreticHarmonies(7);
      expect(p7.isSophieGermainPrime).toBe(false);
      expect(p7.sophieGermainSafePrime).toBeUndefined();

      const p13 = analyzeNumberTheoreticHarmonies(13); // 2*13+1 = 27 (composite)
      expect(p13.isSophieGermainPrime).toBe(false);
      expect(p13.sophieGermainSafePrime).toBeUndefined();
    });

    it("rejects composite numbers from Sophie Germain status", () => {
      const report = analyzeNumberTheoreticHarmonies(3916);
      expect(report.isSophieGermainPrime).toBe(false);
      expect(report.sophieGermainSafePrime).toBeUndefined();

      const report4 = analyzeNumberTheoreticHarmonies(4);
      expect(report4.isSophieGermainPrime).toBe(false);
      expect(report4.sophieGermainSafePrime).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Prime Factor Decomposition
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Prime Factor Decomposition", () => {
    it("decomposes 3916 into [2, 2, 11, 89]", () => {
      const report = analyzeNumberTheoreticHarmonies(3916);
      expect(report.primeFactors).toEqual([2, 2, 11, 89]);
    });

    it("decomposes prime 2459 into [2459]", () => {
      const report = analyzeNumberTheoreticHarmonies(2459);
      expect(report.primeFactors).toEqual([2459]);
    });

    it("returns empty array for 1 and numbers <= 1", () => {
      expect(analyzeNumberTheoreticHarmonies(1).primeFactors).toEqual([]);
      expect(analyzeNumberTheoreticHarmonies(0).primeFactors).toEqual([]);
      expect(analyzeNumberTheoreticHarmonies(-10).primeFactors).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Report Deep Immutability & DevEx
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Report Deep Immutability & DevEx", () => {
    it("deeply freezes the report object, arrays, and nested structures", () => {
      const report = analyzeNumberTheoreticHarmonies(3916);

      expect(Object.isFrozen(report)).toBe(true);
      expect(Object.isFrozen(report.primeFactors)).toBe(true);
      expect(Object.isFrozen(report.fibonacciFactor)).toBe(true);

      // Attempting mutation throws in strict mode
      expect(() => {
        Object.assign(report, { value: 9999 });
      }).toThrow();
    });
  });
});
