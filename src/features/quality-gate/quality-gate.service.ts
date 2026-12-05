/**
 * @file quality-gate.service.ts
 * @description Constructive Proof: Deterministic implementation of the Quality Gate,
 * Static Code Quality Auditor, Public Seams Verifier, and Ring $\mathbb{Z}/22\mathbb{Z}$
 * Invariant Checker.
 *
 * Preserves the four core cryptographic invariants:
 * 1. Grand Total Sum: $\Sigma = \sum_{i,j} M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$)
 * 2. Corner Diagonal Coupling: $M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$
 * 3. Anti-Diagonal Trace: $\text{AntiTr}(M) = \sum_{i=0}^{N-1} M_{i, N-1-i} = 92$
 * 4. Main Diagonal Trace: $\text{Tr}(M) = \sum_{i=0}^{N-1} M_{i,i} = 1720$
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { verifyPublicSeams as verifySdkSeams } from "../../seams/public-seams.ts";
import type {
  GateStepStatus,
  InvariantAuditSummary,
  PublicSeamSummary,
  QualityGateOptions,
  QualityGateResult,
  StaticAuditResult,
  StaticViolation,
  StepAuditReport,
  AuditGrandInvariantsFn,
  AuditStaticQualityFn,
  VerifyPublicSeamsFn,
  RunQualityGateFn,
} from "./quality-gate.models.ts";

/**
 * Expected grand total sum of canonical cipher matrix:
 * $$\Sigma = 3916$$
 */
export const CANONICAL_GRAND_TOTAL = 3916 as const;

/**
 * Expected corner diagonal sum of canonical cipher matrix:
 * $$C = 1690$$
 */
export const CANONICAL_CORNER_SUM = 1690 as const;

/**
 * Expected anti-diagonal trace of canonical cipher matrix:
 * $$\text{AntiTr} = 92$$
 */
export const CANONICAL_ANTI_DIAGONAL_SUM = 92 as const;

/**
 * Expected main diagonal trace of canonical cipher matrix:
 * $$\text{Tr} = 1720$$
 */
export const CANONICAL_MAIN_DIAGONAL_SUM = 1720 as const;

/**
 * Canonical 4x4 Decrypted Atbash Matrix (Revelation 22:21).
 */
export const CANONICAL_CIPHER_MATRIX: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([800, 7, 400, 50]),
  Object.freeze([800, 40, 1, 7]),
  Object.freeze([40, 1, 80, 600]),
  Object.freeze([40, 200, 50, 800]),
]);

/**
 * Safe Euclidean modular reduction over Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Raw integer value
 * @returns Non-negative residue in $[0, 21]$
 * @complexity $O(1)$
 *
 * @example
 * ```typescript
 * import { safeMod22 } from "./quality-gate.service.ts";
 * console.log(safeMod22(-1)); // 21
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

// Regex patterns dynamically assembled to avoid triggering static audit on self
const COLON_ANY_PATTERN = new RegExp("[:]" + "\\s*any\\b");
const AS_ANY_PATTERN = new RegExp("\\b" + "as" + "\\s+any\\b");
const ANGLE_ANY_PATTERN = new RegExp("[<]" + "any" + "[>]");
const TS_IGNORE_PATTERN = new RegExp("[@]" + "ts[-]ignore\\b");
const TS_EXPECT_PATTERN = new RegExp("[@]" + "ts[-]expect[-]error\\b");
const TS_NOCHECK_PATTERN = new RegExp("[@]" + "ts[-]nocheck\\b");
const ESLINT_DISABLE_PATTERN = new RegExp("eslint[-]disable\\b");

/**
 * Recursively locates all TypeScript source files in a target directory.
 */
function collectTypeScriptFiles(dirOrFile: string): string[] {
  if (!existsSync(dirOrFile)) return [];

  const stat = statSync(dirOrFile);
  if (stat.isFile()) {
    return /\.(ts|tsx|mts|cts)$/.test(dirOrFile) ? [resolve(dirOrFile)] : [];
  }
  if (!stat.isDirectory()) return [];

  const results: string[] = [];
  const entries = readdirSync(dirOrFile, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dirOrFile, entry.name);
    if (entry.isDirectory()) {
      if (
        entry.name === "node_modules" ||
        entry.name === ".git" ||
        entry.name === "dist" ||
        entry.name === ".opencode" ||
        entry.name === ".caveman"
      ) {
        continue;
      }
      results.push(...collectTypeScriptFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx|mts|cts)$/.test(entry.name)) {
      results.push(resolve(fullPath));
    }
  }

  return results;
}

/**
 * Audits a candidate matrix against the four fundamental cryptographic invariants.
 *
 * @param matrix 2D numerical matrix (defaults to CANONICAL_CIPHER_MATRIX)
 * @returns Immutable invariant audit summary
 * @complexity $O(R \times C)$ where $R$ is rows and $C$ is columns
 *
 * @example
 * ```typescript
 * import { auditGrandInvariants } from "./quality-gate.service.ts";
 * const summary = auditGrandInvariants();
 * console.log(summary.isGrandTotalValid); // true
 * ```
 */
export const auditGrandInvariants: AuditGrandInvariantsFn = (
  matrix = CANONICAL_CIPHER_MATRIX
): InvariantAuditSummary => {
  const rowCount = matrix.length;
  if (rowCount === 0) {
    return Object.freeze({
      grandTotal: 0,
      cornerSum: 0,
      antiDiagonalSum: 0,
      mainDiagonalSum: 0,
      isGrandTotalValid: false,
      isCornerSumValid: false,
      isAntiDiagonalValid: false,
      isModuloPreserved: true,
    });
  }

  let grandTotal = 0;
  let moduloPreserved = true;

  for (let r = 0; r < rowCount; r++) {
    const row = matrix[r];
    if (!row) continue;
    for (let c = 0; c < row.length; c++) {
      const val = row[c] ?? 0;
      grandTotal += val;
      const residue = safeMod22(val);
      if (residue < 0 || residue >= 22 || !Number.isInteger(residue)) {
        moduloPreserved = false;
      }
    }
  }

  const firstRow = matrix[0] ?? [];
  const lastRow = matrix[rowCount - 1] ?? [];
  const colCountFirst = firstRow.length;
  const colCountLast = lastRow.length;

  let cornerSum = 0;
  if (rowCount === 1 && colCountFirst === 1) {
    cornerSum = (firstRow[0] ?? 0) * 4;
  } else if (colCountFirst > 0 && colCountLast > 0) {
    const topLeft = firstRow[0] ?? 0;
    const topRight = firstRow[colCountFirst - 1] ?? 0;
    const bottomLeft = lastRow[0] ?? 0;
    const bottomRight = lastRow[colCountLast - 1] ?? 0;
    cornerSum = topLeft + topRight + bottomLeft + bottomRight;
  }

  let antiDiagonalSum = 0;
  let mainDiagonalSum = 0;
  for (let i = 0; i < rowCount; i++) {
    const row = matrix[i];
    if (!row || row.length === 0) continue;
    const antiIdx = row.length - 1 - i;
    if (antiIdx >= 0 && antiIdx < row.length) {
      antiDiagonalSum += row[antiIdx] ?? 0;
    }
    if (i < row.length) {
      mainDiagonalSum += row[i] ?? 0;
    }
  }

  return Object.freeze({
    grandTotal,
    cornerSum,
    antiDiagonalSum,
    mainDiagonalSum,
    isGrandTotalValid: grandTotal === CANONICAL_GRAND_TOTAL,
    isCornerSumValid: cornerSum === CANONICAL_CORNER_SUM,
    isAntiDiagonalValid: antiDiagonalSum === CANONICAL_ANTI_DIAGONAL_SUM,
    isModuloPreserved: moduloPreserved,
  });
};

/**
 * Scans a target directory recursively for forbidden type evasions and suppressions.
 *
 * @param targetDir Root directory to audit
 * @returns Immutable static audit summary
 * @complexity $O(F \times L)$ where $F$ is files and $L$ is lines
 *
 * @example
 * ```typescript
 * import { auditStaticQuality } from "./quality-gate.service.ts";
 * const res = auditStaticQuality("./src");
 * console.log(res.anyCount);
 * ```
 */
export const auditStaticQuality: AuditStaticQualityFn = (
  targetDir: string
): StaticAuditResult => {
  const files = collectTypeScriptFiles(targetDir);
  let anyCount = 0;
  let suppressionCount = 0;
  const violations: StaticViolation[] = [];

  for (const file of files) {
    let content: string;
    try {
      content = readFileSync(file, "utf-8");
    } catch {
      continue;
    }

    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line === undefined) continue;
      const lineNumber = i + 1;

      const hasColonAny = COLON_ANY_PATTERN.test(line);
      const hasAsAny = AS_ANY_PATTERN.test(line);
      const hasAngleAny = ANGLE_ANY_PATTERN.test(line);

      if (hasColonAny || hasAsAny || hasAngleAny) {
        anyCount++;
        const match = hasColonAny
          ? (line.match(COLON_ANY_PATTERN)?.[0] ?? "colon-any")
          : hasAsAny
            ? (line.match(AS_ANY_PATTERN)?.[0] ?? "as-any")
            : (line.match(ANGLE_ANY_PATTERN)?.[0] ?? "angle-any");
        violations.push(Object.freeze({ file, line: lineNumber, match }));
      }

      const hasTsIgnore = TS_IGNORE_PATTERN.test(line);
      const hasTsExpect = TS_EXPECT_PATTERN.test(line);
      const hasTsNocheck = TS_NOCHECK_PATTERN.test(line);
      const hasEslint = ESLINT_DISABLE_PATTERN.test(line);

      if (hasTsIgnore || hasTsExpect || hasTsNocheck || hasEslint) {
        suppressionCount++;
        const match = hasTsIgnore
          ? (line.match(TS_IGNORE_PATTERN)?.[0] ?? "ts-ignore")
          : hasTsExpect
            ? (line.match(TS_EXPECT_PATTERN)?.[0] ?? "ts-expect-error")
            : hasTsNocheck
              ? (line.match(TS_NOCHECK_PATTERN)?.[0] ?? "ts-nocheck")
              : (line.match(ESLINT_DISABLE_PATTERN)?.[0] ?? "eslint-disable");
        violations.push(Object.freeze({ file, line: lineNumber, match }));
      }
    }
  }

  return Object.freeze({
    anyCount,
    suppressionCount,
    violations: Object.freeze(violations),
  });
};

/**
 * Executes verification across all 60 ciphers, 50 lifecycle steps, and 5 advanced subsystems.
 *
 * @returns Promise resolving to public seam summary
 * @complexity $O(N)$ across registered cipher catalog
 *
 * @example
 * ```typescript
 * import { verifyPublicSeams } from "./quality-gate.service.ts";
 * const summary = await verifyPublicSeams();
 * console.log(summary.totalCiphersTested); // 60
 * ```
 */
export const verifyPublicSeams: VerifyPublicSeamsFn = async (): Promise<PublicSeamSummary> => {
  const sdkSummary = await verifySdkSeams();
  return Object.freeze({
    totalCiphersTested: sdkSummary.totalCiphersTested,
    totalParadigmsCovered: sdkSummary.totalParadigmsCovered,
    lifecycleStepsValidated: sdkSummary.lifecycleStepsValidated,
    advancedSystemsOperational: sdkSummary.advancedSystemsOperational,
    invariantsSatisfied: sdkSummary.invariantsSatisfied,
  });
};

/**
 * Programmatic execution runner for the complete multi-tier CI Quality Gate.
 *
 * @param options Configuration options specifying targets and gate activation flags
 * @returns Promise resolving to QualityGateResult with inspection formatters
 *
 * @example
 * ```typescript
 * import { runQualityGate } from "./quality-gate.service.ts";
 * const report = await runQualityGate({ auditInvariants: true });
 * console.log(report.overallStatus);
 * ```
 */
export const runQualityGate: RunQualityGateFn = async (
  options?: QualityGateOptions
): Promise<QualityGateResult> => {
  const startTime = performance.now();
  const targetDir = options?.targetDir ?? "./src";
  const haltOnViolation = options?.haltOnViolation ?? false;
  const steps: StepAuditReport[] = [];
  let violationCount = 0;

  // Step 1: Static Quality Audit
  const staticStart = performance.now();
  const staticResult = auditStaticQuality(targetDir);
  const staticDuration = Math.round(performance.now() - staticStart);
  const staticViolations = staticResult.violations.length;
  violationCount += staticViolations;

  const staticStatus: GateStepStatus = staticViolations === 0 ? "PASSED" : "FAILED";
  steps.push(
    Object.freeze({
      name: "Static Quality Audit",
      status: staticStatus,
      durationMs: staticDuration,
      ...(staticViolations > 0
        ? {
            details: `Found ${staticViolations} violation(s): ${staticResult.anyCount} type evasions, ${staticResult.suppressionCount} suppressions`,
          }
        : {}),
    })
  );

  const shouldHalt = haltOnViolation && staticViolations > 0;

  // Step 2: Invariant Audit
  let invariantSummary: InvariantAuditSummary | undefined;
  if (options?.auditInvariants) {
    if (shouldHalt) {
      steps.push(
        Object.freeze({
          name: "Mathematical Invariant Audit",
          status: "SKIPPED",
          durationMs: 0,
          details: "Skipped due to static violations with haltOnViolation enabled",
        })
      );
    } else {
      const invStart = performance.now();
      invariantSummary = auditGrandInvariants();
      const invDuration = Math.round(performance.now() - invStart);
      const invPass =
        invariantSummary.isGrandTotalValid &&
        invariantSummary.isCornerSumValid &&
        invariantSummary.isAntiDiagonalValid &&
        invariantSummary.isModuloPreserved;

      if (!invPass) violationCount++;
      steps.push(
        Object.freeze({
          name: "Mathematical Invariant Audit",
          status: invPass ? "PASSED" : "FAILED",
          durationMs: invDuration,
          ...(!invPass ? { details: "Mathematical invariants not conserved" } : {}),
        })
      );
    }
  }

  // Step 3: Public Seams Verification
  let publicSeamsSummary: PublicSeamSummary | undefined;
  if (options?.verifySeams) {
    if (shouldHalt) {
      steps.push(
        Object.freeze({
          name: "Public Seams Verification",
          status: "SKIPPED",
          durationMs: 0,
          details: "Skipped due to prior violations with haltOnViolation enabled",
        })
      );
    } else {
      const seamStart = performance.now();
      publicSeamsSummary = await verifyPublicSeams();
      const seamDuration = Math.round(performance.now() - seamStart);
      const seamPass =
        publicSeamsSummary.totalCiphersTested === 60 &&
        publicSeamsSummary.lifecycleStepsValidated === 50 &&
        publicSeamsSummary.advancedSystemsOperational === 5 &&
        publicSeamsSummary.invariantsSatisfied;

      if (!seamPass) violationCount++;
      steps.push(
        Object.freeze({
          name: "Public Seams Verification",
          status: seamPass ? "PASSED" : "FAILED",
          durationMs: seamDuration,
          ...(!seamPass ? { details: "Public seam verification failed" } : {}),
        })
      );
    }
  }

  // Step 4: Strict TypeScript Typecheck
  if (options?.strictTypeCheck) {
    if (shouldHalt) {
      steps.push(
        Object.freeze({
          name: "TypeScript Typecheck",
          status: "SKIPPED",
          durationMs: 0,
          details: "Skipped due to prior violations with haltOnViolation enabled",
        })
      );
    } else {
      const tscStart = performance.now();
      const tscProc = spawnSync(
        "bun",
        ["x", "tsc", "-p", "./geometry/tsconfig.json", "--noEmit"],
        { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }
      );
      const tscDuration = Math.round(performance.now() - tscStart);
      const tscSuccess = tscProc.status === 0;
      if (!tscSuccess) violationCount++;
      steps.push(
        Object.freeze({
          name: "TypeScript Typecheck",
          status: tscSuccess ? "PASSED" : "FAILED",
          durationMs: tscDuration,
          ...(!tscSuccess
            ? { details: (tscProc.stderr || tscProc.stdout || "Typecheck error").trim() }
            : {}),
        })
      );
    }
  }

  // Step 5: Test Runner
  if (options?.runTests) {
    if (shouldHalt) {
      steps.push(
        Object.freeze({
          name: "Test Suite Runner",
          status: "SKIPPED",
          durationMs: 0,
          details: "Skipped due to prior violations with haltOnViolation enabled",
        })
      );
    } else {
      const testStart = performance.now();
      const testProc = spawnSync("bun", ["test", targetDir], {
        encoding: "utf-8",
        stdio: ["ignore", "pipe", "pipe"],
      });
      const testDuration = Math.round(performance.now() - testStart);
      const testSuccess = testProc.status === 0;
      if (!testSuccess) violationCount++;
      steps.push(
        Object.freeze({
          name: "Test Suite Runner",
          status: testSuccess ? "PASSED" : "FAILED",
          durationMs: testDuration,
          ...(!testSuccess
            ? { details: (testProc.stderr || testProc.stdout || "Tests failed").trim() }
            : {}),
        })
      );
    }
  }

  const totalDurationMs = Math.round(performance.now() - startTime);
  const anyFailed = steps.some((s) => s.status === "FAILED");
  const overallStatus: "PASSED" | "FAILED" = anyFailed || violationCount > 0 ? "FAILED" : "PASSED";

  const result: QualityGateResult = {
    timestamp: new Date().toISOString(),
    overallStatus,
    steps: Object.freeze(steps),
    totalDurationMs,
    violationCount,
    ...(invariantSummary ? { invariantSummary } : {}),
    ...(publicSeamsSummary ? { publicSeamsSummary } : {}),

    toString(): string {
      const lines = [
        "================================================================================",
        "                   CIPHER SDK FINAL QUALITY GATE REPORT                         ",
        "================================================================================",
        `Timestamp:        ${this.timestamp}`,
        `Overall Status:   ${this.overallStatus}`,
        `Total Violations: ${this.violationCount}`,
        `Total Duration:   ${this.totalDurationMs} ms`,
        "--------------------------------------------------------------------------------",
        "Gate Steps:",
      ];
      for (const step of this.steps) {
        lines.push(`  - [${step.status}] ${step.name} (${step.durationMs} ms)`);
        if (step.details) {
          lines.push(`      Details: ${step.details.split("\n")[0]}`);
        }
      }
      lines.push("================================================================================");
      return lines.join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        timestamp: this.timestamp,
        overallStatus: this.overallStatus,
        steps: this.steps.map((s) => ({
          name: s.name,
          status: s.status,
          durationMs: s.durationMs,
          ...(s.details ? { details: s.details } : {}),
        })),
        totalDurationMs: this.totalDurationMs,
        violationCount: this.violationCount,
        ...(this.invariantSummary ? { invariantSummary: this.invariantSummary } : {}),
        ...(this.publicSeamsSummary ? { publicSeamsSummary: this.publicSeamsSummary } : {}),
      };
    },

    toDebugTable(): string {
      const colWidths = { step: 34, status: 10, dur: 10 };
      const header = `| ${"STEP".padEnd(colWidths.step)} | ${"STATUS".padEnd(colWidths.status)} | ${"DURATION".padEnd(colWidths.dur)} |`;
      const separator = `|${"-".repeat(colWidths.step + 2)}|${"-".repeat(colWidths.status + 2)}|${"-".repeat(colWidths.dur + 2)}|`;
      const rows = this.steps.map(
        (s) =>
          `| ${s.name.padEnd(colWidths.step)} | ${s.status.padEnd(colWidths.status)} | ${`${s.durationMs} ms`.padEnd(colWidths.dur)} |`
      );
      return [separator, header, separator, ...rows, separator].join("\n");
    },
  };

  return Object.freeze(result);
};
