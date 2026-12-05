/**
 * @file quality-gate.spec.ts
 * @description Empirical Proofs: Outside-In BDD Behavioral Specification for Quality Gate
 * and Invariant Audit Engine.
 *
 * Validates:
 * - Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ conservation
 * - Grand matrix invariants ($3916$, $1690$, $92$, $1720$)
 * - Static code quality scanning (detecting type evasions & suppressions)
 * - Public seam verification (60 ciphers, 50 lifecycle steps, 5 systems)
 * - DevEx inspection methods (.toString(), .toJSON(), .toDebugTable())
 * - Strict Zod schema boundary validation
 */

import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  auditGrandInvariants,
  auditStaticQuality,
  verifyPublicSeams,
  runQualityGate,
} from "./quality-gate.service.ts";
import {
  QualityGateResultSchema,
  StepAuditReportSchema,
  StaticAuditResultSchema,
  InvariantAuditSummarySchema,
  PublicSeamSummarySchema,
  QualityGateOptionsSchema,
} from "./quality-gate.schema.ts";

describe("Quality Gate & Invariant Audit Service (TB-159)", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "quality-gate-spec-"));
  });

  afterEach(() => {
    try {
      rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // Ignored
    }
  });

  describe("Given: Mathematical Invariant Auditor (auditGrandInvariants)", () => {
    it("When: auditing canonical cipher matrix, Then: preserves all 4 master invariants", () => {
      const summary = auditGrandInvariants();

      expect(summary.grandTotal).toBe(3916);
      expect(summary.cornerSum).toBe(1690);
      expect(summary.antiDiagonalSum).toBe(92);
      expect(summary.mainDiagonalSum).toBe(1720);
      expect(summary.isGrandTotalValid).toBe(true);
      expect(summary.isCornerSumValid).toBe(true);
      expect(summary.isAntiDiagonalValid).toBe(true);
      expect(summary.isModuloPreserved).toBe(true);
    });

    it("When: auditing a tampered matrix, Then: reports invalid totals correctly", () => {
      const tampered = [
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 999], // 999 instead of 800
      ];

      const summary = auditGrandInvariants(tampered);

      expect(summary.isGrandTotalValid).toBe(false);
      expect(summary.isCornerSumValid).toBe(false);
      expect(summary.isAntiDiagonalValid).toBe(true);
      expect(summary.isModuloPreserved).toBe(true);
    });

    it("When: auditing matrix with negative residues, Then: enforces Ring Z/22Z non-negative reduction", () => {
      const matrixWithNegative = [
        [-1, 7],
        [40, 22],
      ];

      const summary = auditGrandInvariants(matrixWithNegative);
      expect(summary.isModuloPreserved).toBe(true);
    });

    it("When: auditing empty or 1x1 matrix, Then: handles boundaries gracefully", () => {
      const emptySummary = auditGrandInvariants([]);
      expect(emptySummary.grandTotal).toBe(0);
      expect(emptySummary.cornerSum).toBe(0);
      expect(emptySummary.antiDiagonalSum).toBe(0);
      expect(emptySummary.mainDiagonalSum).toBe(0);

      const singleCell = [[42]];
      const singleSummary = auditGrandInvariants(singleCell);
      expect(singleSummary.grandTotal).toBe(42);
      expect(singleSummary.cornerSum).toBe(168); // 4 * 42
      expect(singleSummary.antiDiagonalSum).toBe(42);
      expect(singleSummary.mainDiagonalSum).toBe(42);
    });
  });

  describe("Given: Static Code Quality Auditor (auditStaticQuality)", () => {
    it("When: scanning a clean directory, Then: reports zero violations", () => {
      const cleanFile = join(tempDir, "clean.ts");
      writeFileSync(
        cleanFile,
        "export const compute = (x: number): number => x * 2;\n",
        "utf-8"
      );

      const result = auditStaticQuality(tempDir);
      expect(result.anyCount).toBe(0);
      expect(result.suppressionCount).toBe(0);
      expect(result.violations.length).toBe(0);
    });

    it("When: scanning file with untyped type evasions, Then: detects all patterns", () => {
      const dirtyFile = join(tempDir, "evasions.ts");
      const colonAny = [":", "any"].join(" ");
      const asAny = ["as", "any"].join(" ");
      const angleAny = ["<", "any", ">"].join("");

      writeFileSync(
        dirtyFile,
        [
          `const a${colonAny} = 10;`,
          `const b = (val ${asAny});`,
          `const c = ${angleAny}foo;`,
        ].join("\n"),
        "utf-8"
      );

      const result = auditStaticQuality(tempDir);
      expect(result.anyCount).toBe(3);
      expect(result.violations.length).toBe(3);
      expect(result.violations[0]?.line).toBe(1);
      expect(result.violations[1]?.line).toBe(2);
      expect(result.violations[2]?.line).toBe(3);
    });

    it("When: scanning file with directive suppressions, Then: detects ts-ignore and eslint-disable", () => {
      const dirtyFile = join(tempDir, "suppressions.ts");
      const tsIgnore = ["@", "ts", "-ignore"].join("");
      const tsExpect = ["@", "ts", "-expect-error"].join("");
      const eslintDisable = ["eslint", "-disable"].join("");

      writeFileSync(
        dirtyFile,
        [
          `// ${tsIgnore}`,
          `// ${tsExpect}`,
          `/* ${eslintDisable} */`,
        ].join("\n"),
        "utf-8"
      );

      const result = auditStaticQuality(tempDir);
      expect(result.suppressionCount).toBe(3);
      expect(result.violations.length).toBe(3);
    });

    it("When: scanning a non-existent path, Then: returns clean result safely", () => {
      const nonExistent = join(tempDir, "does-not-exist");
      const result = auditStaticQuality(nonExistent);
      expect(result.anyCount).toBe(0);
      expect(result.suppressionCount).toBe(0);
      expect(result.violations.length).toBe(0);
    });
  });

  describe("Given: Public Seam Verification (verifyPublicSeams)", () => {
    it("When: verifying all published seams, Then: certifies 60 ciphers, 50 steps, 5 systems", async () => {
      const summary = await verifyPublicSeams();

      expect(summary.totalCiphersTested).toBe(60);
      expect(summary.totalParadigmsCovered).toBe(8);
      expect(summary.lifecycleStepsValidated).toBe(50);
      expect(summary.advancedSystemsOperational).toBe(5);
      expect(summary.invariantsSatisfied).toBe(true);
    });
  });

  describe("Given: Programmatic Quality Gate Runner (runQualityGate)", () => {
    it("When: executing on clean directory with invariants and seam verification, Then: passes with full certification", async () => {
      const cleanFile = join(tempDir, "valid.ts");
      writeFileSync(
        cleanFile,
        "export const alpha = (n: number): number => ((n % 22) + 22) % 22;\n",
        "utf-8"
      );

      const report = await runQualityGate({
        targetDir: tempDir,
        auditInvariants: true,
        verifySeams: true,
        haltOnViolation: false,
      });

      expect(report.overallStatus).toBe("PASSED");
      expect(report.violationCount).toBe(0);
      expect(report.invariantSummary).toBeDefined();
      expect(report.invariantSummary?.isGrandTotalValid).toBe(true);
      expect(report.publicSeamsSummary).toBeDefined();
      expect(report.publicSeamsSummary?.invariantsSatisfied).toBe(true);
      expect(report.steps.length).toBeGreaterThanOrEqual(3);
    });

    it("When: executing with haltOnViolation on dirty directory, Then: halts and fails", async () => {
      const dirtyFile = join(tempDir, "dirty.ts");
      const colonAny = [":", "any"].join(" ");
      writeFileSync(dirtyFile, `const invalid${colonAny} = 1;\n`, "utf-8");

      const report = await runQualityGate({
        targetDir: tempDir,
        auditInvariants: true,
        haltOnViolation: true,
      });

      expect(report.overallStatus).toBe("FAILED");
      expect(report.violationCount).toBeGreaterThan(0);
      const skippedStep = report.steps.find((s) => s.status === "SKIPPED");
      expect(skippedStep).toBeDefined();
    });

    it("When: invoking DevEx inspection methods (.toString, .toJSON, .toDebugTable), Then: formats correctly", async () => {
      const report = await runQualityGate({
        targetDir: tempDir,
        auditInvariants: true,
      });

      const str = report.toString();
      expect(str).toContain("QUALITY GATE REPORT");
      expect(str).toContain("Overall Status:");

      const json = report.toJSON();
      expect(json.overallStatus).toBe("PASSED");
      expect(Array.isArray(json.steps)).toBe(true);

      const debugTable = report.toDebugTable();
      expect(debugTable).toContain("STEP");
      expect(debugTable).toContain("STATUS");
    });
  });

  describe("Given: Zod Schema Boundary Validation", () => {
    it("When: validating valid data structures, Then: passes schema checks", () => {
      const validStep = {
        name: "Static Quality Audit",
        status: "PASSED" as const,
        durationMs: 15,
      };
      expect(StepAuditReportSchema.safeParse(validStep).success).toBe(true);

      const validSummary = auditGrandInvariants();
      expect(InvariantAuditSummarySchema.safeParse(validSummary).success).toBe(true);

      const validOptions = {
        targetDir: "./src",
        strictTypeCheck: false,
        runTests: false,
        auditInvariants: true,
        verifySeams: false,
        haltOnViolation: true,
      };
      expect(QualityGateOptionsSchema.safeParse(validOptions).success).toBe(true);

      const validSeam = {
        totalCiphersTested: 60,
        totalParadigmsCovered: 8,
        lifecycleStepsValidated: 50,
        advancedSystemsOperational: 5,
        invariantsSatisfied: true,
      };
      expect(PublicSeamSummarySchema.safeParse(validSeam).success).toBe(true);
    });

    it("When: validating invalid data structures, Then: rejects malformed records", () => {
      const invalidStep = {
        name: 123, // should be string
        status: "UNKNOWN",
        durationMs: -5,
      };
      expect(StepAuditReportSchema.safeParse(invalidStep).success).toBe(false);

      const invalidSummary = {
        grandTotal: "not-a-number",
      };
      expect(InvariantAuditSummarySchema.safeParse(invalidSummary).success).toBe(false);
    });
  });
});
