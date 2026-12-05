/**
 * @file Unit Test Suite for Public Seam Verification Quad
 * @module @geometry/matrix-sdk/seams/public-seams.test
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (System Certification)
 */

import { describe, it, expect } from "bun:test";
import {
  safeMod22,
  CANONICAL_CIPHER_MATRIX,
  calculateGrandTotal,
  calculateCornerSum,
  calculateAntiDiagonal,
  calculateMainDiagonal,
  auditGrandInvariants,
  build60CipherCatalog,
  build50LifecycleStepsCatalog,
  build5AdvancedSystemsCatalog,
  verifyPublicSeams,
} from "./index.ts";

describe("TB-136: Seams Subsystem Unit Suite", () => {
  it("should preserve safeMod22 in Ring Z/22Z", () => {
    expect(safeMod22(0)).toBe(0);
    expect(safeMod22(21)).toBe(21);
    expect(safeMod22(22)).toBe(0);
    expect(safeMod22(-1)).toBe(21);
    expect(safeMod22(-22)).toBe(0);
    expect(safeMod22(-23)).toBe(21);
  });

  it("should calculate canonical matrix invariants correctly", () => {
    const total = calculateGrandTotal(CANONICAL_CIPHER_MATRIX);
    expect(total).toBe(3916);

    const corner = calculateCornerSum(CANONICAL_CIPHER_MATRIX);
    expect(corner).toBe(1690);

    const antiDiag = calculateAntiDiagonal(CANONICAL_CIPHER_MATRIX);
    expect(antiDiag).toBe(92);

    const mainDiag = calculateMainDiagonal(CANONICAL_CIPHER_MATRIX);
    expect(mainDiag).toBe(1720);
  });

  it("should audit invariants successfully on canonical matrix", () => {
    const report = auditGrandInvariants(CANONICAL_CIPHER_MATRIX);
    expect(report.isGrandTotalValid).toBe(true);
    expect(report.isCornerSumValid).toBe(true);
    expect(report.isAntiDiagonalValid).toBe(true);
    expect(report.isModuloPreserved).toBe(true);
  });

  it("should build 60 cipher descriptors covering 8 paradigms", () => {
    const catalog = build60CipherCatalog();
    expect(catalog.length).toBe(60);

    const paradigms = new Set(catalog.map((c) => c.paradigm));
    expect(paradigms.size).toBe(8);
    for (let p = 1; p <= 8; p++) {
      expect(paradigms.has(p)).toBe(true);
    }
  });

  it("should build 50 lifecycle steps", () => {
    const steps = build50LifecycleStepsCatalog();
    expect(steps.length).toBe(50);
    expect(steps[0]?.stepNumber).toBe(1);
    expect(steps[49]?.stepNumber).toBe(50);
  });

  it("should build 5 advanced systems", () => {
    const systems = build5AdvancedSystemsCatalog();
    expect(systems.length).toBe(5);
  });

  it("should verify public seams end-to-end", async () => {
    const summary = await verifyPublicSeams();
    expect(summary.totalCiphersTested).toBe(60);
    expect(summary.totalParadigmsCovered).toBe(8);
    expect(summary.lifecycleStepsValidated).toBe(50);
    expect(summary.advancedSystemsOperational).toBe(5);
    expect(summary.invariantsSatisfied).toBe(true);
  });
});
