/**
 * @file Type Contracts for Final Quality Gate & Zero-Defect CI Audit
 * @module @geometry/matrix-sdk/ci/quality-gate.types
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (System Gatekeeper)
 *
 * Defines the contract types, configuration interfaces, and execution reporting structures
 * for the automated CI quality gate. Validates zero type evasion, zero suppression directives,
 * clean TypeScript compilation, and 100% test passage.
 *
 * ### Mathematical Invariants & Quotient Ring $\mathbb{Z}/22\mathbb{Z}$
 *
 * The quality gate certifies system invariants across all deciphering modules:
 * 1. **Grand Total Invariant:** $\sum M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$)
 * 2. **Corner Coupling:** $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$
 * 3. **Anti-Diagonal Trace:** $\sum_{i=0}^3 M_{i, 3-i} = 92$ ("נאם" / "מאן")
 * 4. **Safe Alphabet Modulo:** $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$
 *
 * @example
 * ```typescript
 * import type { QualityGateOptions, QualityGateReport } from "./quality-gate.types.ts";
 *
 * const options: QualityGateOptions = {
 *   targetDir: "./src",
 *   strictTypeCheck: true,
 *   runTests: true,
 *   haltOnViolation: true,
 * };
 * ```
 */

import { Schema } from "effect";

/**
 * Execution status of an individual CI gate step.
 */
export const GateStepStatusSchema = Schema.Literal("PASSED", "FAILED", "SKIPPED");
export type GateStepStatus = Schema.Schema.Type<typeof GateStepStatusSchema>;

/**
 * Result descriptor for an individual CI gate step.
 */
export interface StepResult {
  /**
   * Human-readable label for the audit step (e.g. "TypeScript Typecheck").
   */
  readonly name: string;

  /**
   * Terminal status outcome of the step.
   */
  readonly status: GateStepStatus;

  /**
   * Total wall time consumed by step execution in milliseconds.
   */
  readonly durationMs: number;

  /**
   * Diagnostic details, stdout, or stderr captured during execution.
   */
  readonly details?: string;
}

/**
 * Granular violation record discovered during static code analysis.
 */
export interface StaticViolation {
  /**
   * Absolute or workspace-relative path of the offending file.
   */
  readonly file: string;

  /**
   * One-indexed line number where the violation occurred.
   */
  readonly line: number;

  /**
   * Matched token or excerpt triggering the violation.
   */
  readonly match: string;
}

/**
 * Aggregated summary produced by static code quality scanning.
 */
export interface StaticAuditResult {
  /**
   * Total count of untyped type evasion references.
   */
  readonly anyCount: number;

  /**
   * Total count of directive suppressions.
   */
  readonly suppressionCount: number;

  /**
   * Immutable list of individual violation occurrences.
   */
  readonly violations: readonly StaticViolation[];
}

/**
 * Options configuring the programmatic Quality Gate runner.
 */
export interface QualityGateOptions {
  /**
   * Target directory or file path to analyze. Defaults to "./geometry/src".
   */
  readonly targetDir?: string;

  /**
   * Whether to execute strict TypeScript compiler check (`tsc --noEmit`).
   */
  readonly strictTypeCheck?: boolean;

  /**
   * Whether to execute monorepo test runner (`bun test`).
   */
  readonly runTests?: boolean;

  /**
   * Whether to halt subsequent steps immediately upon first defect.
   */
  readonly haltOnViolation?: boolean;
}

/**
 * Comprehensive quality audit report emitted upon gate completion.
 */
export interface QualityGateReport {
  /**
   * ISO 8601 UTC timestamp marking gate execution initiation.
   */
  readonly timestamp: string;

  /**
   * Overall certification status: "PASSED" if zero violations and all gates pass.
   */
  readonly overallStatus: GateStepStatus;

  /**
   * Ordered sequence of individual gate step outcomes.
   */
  readonly steps: readonly StepResult[];

  /**
   * Total wall clock duration across all steps in milliseconds.
   */
  readonly totalDurationMs: number;

  /**
   * Total cumulative count of detected static and runtime violations.
   */
  readonly violationCount: number;

  /**
   * Formats report as clean human-readable ASCII summary table.
   */
  toString(): string;

  /**
   * Serializes report to plain JSON-compatible dictionary.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Function signature executing the full quality gate pipeline.
 */
export type RunQualityGateFn = (options?: QualityGateOptions) => Promise<QualityGateReport>;

/**
 * Function signature performing recursive static scan for forbidden patterns.
 */
export type AuditStaticQualityFn = (targetDir: string) => StaticAuditResult;
