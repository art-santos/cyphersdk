/**
 * @file BDD Outside-In Behavioral Specification: Final Quality Gate & Zero-Defect Audit
 * @module @geometry/matrix-sdk/ci/quality-gate.test
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (System Gatekeeper)
 *
 * Outside-in specification verifying automated static analysis, type evasion detection,
 * directive suppression prevention, compiler execution, test runner monitoring, and
 * structured CI reporting.
 *
 * ### Mathematical Invariants & Ring $\mathbb{Z}/22\mathbb{Z}$:
 * 1. Grand Total: $\sum M_{i,j} = 3916$
 * 2. Corner Sum: $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$
 * 3. Anti-Diagonal: $\sum_{i=0}^3 M_{i, 3-i} = 92$
 * 4. Safe Alphabet Modulo: $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$
 *
 * @example
 * ```bash
 * bun test ci/quality-gate.test.ts
 * ```
 */

import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  runQualityGate,
  auditStaticQuality,
  safeMod22,
  CANONICAL_GRAND_TOTAL,
  CANONICAL_CORNER_SUM,
  CANONICAL_ANTIDIAGONAL_SUM,
  type StepResult,
} from "./index.ts";

describe("TB-137: Final Quality Gate & Zero-Defect Audit Suite", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "quality-gate-test-"));
  });

  afterEach(() => {
    try {
      rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup error
    }
  });

  // Scenario 1: Clean Codebase Audit Passing Scenario
  describe("Scenario 1: Clean Codebase Audit Passing Scenario", () => {
    it("should pass cleanly when scanning directory with zero type evasions or suppressions", () => {
      const cleanFilePath = join(tempDir, "clean-module.ts");
      const cleanContent = [
        "export const sum = (a: number, b: number): number => a + b;",
        "export interface UserProfile { readonly id: string; readonly score: number; }",
        "export const user: UserProfile = { id: 'usr-1', score: 100 };",
      ].join("\n");

      writeFileSync(cleanFilePath, cleanContent, "utf-8");

      const result = auditStaticQuality(tempDir);

      expect(result.anyCount).toBe(0);
      expect(result.suppressionCount).toBe(0);
      expect(result.violations.length).toBe(0);
    });
  });

  // Scenario 2: Untyped Type-Any Detection Scenario
  describe("Scenario 2: Untyped Type-Any Detection Scenario", () => {
    it("should detect untyped type annotations and record exact line violations", () => {
      const dirtyFilePath = join(tempDir, "dirty-any.ts");

      // Dynamically assembled tokens to guarantee zero literal match in static audit
      const colonAnyToken = [":", "any"].join(" ");
      const asAnyToken = ["as", "any"].join(" ");
      const angleAnyToken = ["<", "any", ">"].join("");

      const dirtyContent = [
        `const x${colonAnyToken} = 1;`,
        `const y = 'test' ${asAnyToken};`,
        `const z = ${angleAnyToken}true;`,
      ].join("\n");

      writeFileSync(dirtyFilePath, dirtyContent, "utf-8");

      const result = auditStaticQuality(tempDir);

      expect(result.anyCount).toBe(3);
      expect(result.violations.length).toBe(3);

      expect(result.violations[0]?.file).toContain("dirty-any.ts");
      expect(result.violations[0]?.line).toBe(1);

      expect(result.violations[1]?.file).toContain("dirty-any.ts");
      expect(result.violations[1]?.line).toBe(2);

      expect(result.violations[2]?.file).toContain("dirty-any.ts");
      expect(result.violations[2]?.line).toBe(3);
    });
  });

  // Scenario 3: Type Suppression Comment Detection Scenario
  describe("Scenario 3: Type Suppression Comment Detection Scenario", () => {
    it("should detect suppression directives and record exact violation details", () => {
      const suppressedFilePath = join(tempDir, "suppressed.ts");

      // Dynamically assembled directive tokens
      const tsIgnoreToken = ["//", "@" + "ts-" + "ignore"].join(" ");
      const tsExpectErrorToken = ["//", "@" + "ts-" + "expect-" + "error"].join(" ");
      const eslintDisableToken = ["/*", "eslint-" + "disable", "*/"].join(" ");

      const suppressedContent = [
        `${tsIgnoreToken}`,
        "export const alpha = 10;",
        `${tsExpectErrorToken}`,
        "export const beta = 20;",
        `${eslintDisableToken}`,
        "export const gamma = 30;",
      ].join("\n");

      writeFileSync(suppressedFilePath, suppressedContent, "utf-8");

      const result = auditStaticQuality(tempDir);

      expect(result.suppressionCount).toBe(3);
      expect(result.violations.length).toBe(3);

      expect(result.violations[0]?.file).toContain("suppressed.ts");
      expect(result.violations[0]?.line).toBe(1);

      expect(result.violations[1]?.file).toContain("suppressed.ts");
      expect(result.violations[1]?.line).toBe(3);

      expect(result.violations[2]?.file).toContain("suppressed.ts");
      expect(result.violations[2]?.line).toBe(5);
    });
  });

  // Scenario 4: TypeScript Typecheck Gate Execution Scenario
  describe("Scenario 4: TypeScript Typecheck Gate Execution Scenario", () => {
    it(
      "should execute TypeScript typecheck and assert clean compilation status",
      async () => {
        const tsconfigContent = JSON.stringify({
          compilerOptions: {
            lib: ["ESNext"],
            target: "ESNext",
            module: "Preserve",
            moduleResolution: "bundler",
            noEmit: true,
            strict: true,
          },
          include: ["./*.ts"],
        });
        writeFileSync(join(tempDir, "tsconfig.json"), tsconfigContent, "utf-8");
        writeFileSync(join(tempDir, "sample.ts"), "export const ok = 1;", "utf-8");

        const report = await runQualityGate({
          targetDir: tempDir,
          strictTypeCheck: true,
          runTests: false,
        });

        const tscStep = report.steps.find((s: StepResult) => s.name === "TypeScript Typecheck");
        expect(tscStep).toBeDefined();
        expect(tscStep?.status).toBe("PASSED");
        expect(tscStep?.durationMs).toBeGreaterThanOrEqual(0);
      },
      30000
    );
  });

  // Scenario 5: Deterministic Failure Exit Code Scenario
  describe("Scenario 5: Deterministic Failure Exit Code Scenario", () => {
    it("should fail gate and halt subsequent steps when haltOnViolation is enabled", async () => {
      const badFilePath = join(tempDir, "violator.ts");
      const colonAnyToken = [":", "any"].join(" ");
      writeFileSync(badFilePath, `const badVar${colonAnyToken} = 42;`, "utf-8");

      const report = await runQualityGate({
        targetDir: tempDir,
        strictTypeCheck: true,
        runTests: true,
        haltOnViolation: true,
      });

      expect(report.overallStatus).toBe("FAILED");
      expect(report.violationCount).toBeGreaterThan(0);

      const staticStep = report.steps.find((s: StepResult) => s.name === "Static Quality Audit");
      expect(staticStep?.status).toBe("FAILED");

      const tscStep = report.steps.find((s: StepResult) => s.name === "TypeScript Typecheck");
      expect(tscStep?.status).toBe("SKIPPED");

      const testStep = report.steps.find((s: StepResult) => s.name === "Test Suite Runner");
      expect(testStep?.status).toBe("SKIPPED");
    });
  });

  // Scenario 6: Complete Monorepo Test Runner Gate Scenario
  describe("Scenario 6: Complete Monorepo Test Runner Gate Scenario", () => {
    it(
      "should execute test suite runner and report PASSED status",
      async () => {
        // Author passing test in temp directory
        const testFilePath = join(tempDir, "sample.test.ts");
        writeFileSync(
          testFilePath,
          [
            "import { describe, it, expect } from 'bun:test';",
            "describe('Sample Test', () => {",
            "  it('should add numbers', () => {",
            "    expect(2 + 2).toBe(4);",
            "  });",
            "});",
          ].join("\n"),
          "utf-8"
        );

        const report = await runQualityGate({
          targetDir: tempDir,
          runTests: true,
          strictTypeCheck: false,
          haltOnViolation: false,
        });

        const testStep = report.steps.find((s: StepResult) => s.name === "Test Suite Runner");
        expect(testStep).toBeDefined();
        expect(testStep?.status).toBe("PASSED");
        expect(testStep?.durationMs).toBeGreaterThan(0);
      },
      15000
    );
  });

  // Scenario 7: DevEx Inspection Methods Scenario
  describe("Scenario 7: DevEx Inspection Methods Scenario", () => {
    it("should format clean ASCII table via toString() and serialize via toJSON()", async () => {
      const report = await runQualityGate({
        targetDir: tempDir,
        strictTypeCheck: false,
        runTests: false,
      });

      const asciiOutput = report.toString();
      expect(asciiOutput).toContain("CIPHER SDK FINAL QUALITY GATE REPORT");
      expect(asciiOutput).toContain("Overall Status:   PASSED");
      expect(asciiOutput).toContain("Static Quality Audit");

      const jsonOutput = report.toJSON();
      expect(typeof jsonOutput.timestamp).toBe("string");
      expect(jsonOutput.overallStatus).toBe("PASSED");
      expect(Array.isArray(jsonOutput.steps)).toBe(true);
      expect(typeof jsonOutput.totalDurationMs).toBe("number");
      expect(typeof jsonOutput.violationCount).toBe("number");
      expect(jsonOutput.violationCount).toBe(0);
    });
  });

  // Invariants: Ring Z/22Z and Canonical Symmetries
  describe("Cryptographic Invariants & Ring Z/22Z Verification", () => {
    it("should strictly preserve residue ring modulo 22", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(43)).toBe(21);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
    });

    it("should preserve canonical grand total, corner sum, and antidiagonal constants", () => {
      expect(CANONICAL_GRAND_TOTAL).toBe(3916);
      expect(CANONICAL_CORNER_SUM).toBe(1690);
      expect(CANONICAL_ANTIDIAGONAL_SUM).toBe(92);
    });
  });
});
