/**
 * @file quality-gate.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for the Quality Gate, Static Code Quality Auditor, and Mathematical Invariant Engine.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Execution status of an individual CI audit step.
 */
export type GateStepStatus = "PASSED" | "FAILED" | "SKIPPED";

/**
 * Audit record describing the outcome and duration of a single gate step.
 */
export interface StepAuditReport {
  /** Label describing the verification step (e.g. "Static Quality Audit"). */
  readonly name: string;
  /** Terminal execution status. */
  readonly status: GateStepStatus;
  /** Wall clock duration consumed by the step in milliseconds. */
  readonly durationMs: number;
  /** Diagnostic log or error excerpt, if any. */
  readonly details?: string;
}

/**
 * Detailed location and pattern of a static code quality violation.
 */
export interface StaticViolation {
  /** File path containing the forbidden pattern. */
  readonly file: string;
  /** 1-based line number where the violation occurred. */
  readonly line: number;
  /** Offending matched token or substring. */
  readonly match: string;
}

/**
 * Aggregated summary produced by the recursive static code auditor.
 */
export interface StaticAuditResult {
  /** Cumulative count of untyped type annotations detected. */
  readonly anyCount: number;
  /** Cumulative count of directive suppressions detected. */
  readonly suppressionCount: number;
  /** Immutable array of individual violations. */
  readonly violations: readonly StaticViolation[];
}

/**
 * Cryptographic invariant verification report certifying matrix sums and ring conservation.
 */
export interface InvariantAuditSummary {
  /** Grand total sum of all matrix elements ($\Sigma = 3916$). */
  readonly grandTotal: number;
  /** Sum of the four extreme corners ($C = 1690$). */
  readonly cornerSum: number;
  /** Anti-diagonal skew trace ($\text{AntiTr} = 92$). */
  readonly antiDiagonalSum: number;
  /** Main diagonal trace ($\text{Tr} = 1720$). */
  readonly mainDiagonalSum: number;
  /** Whether the grand total strictly matches 3916. */
  readonly isGrandTotalValid: boolean;
  /** Whether the corner sum strictly matches 1690. */
  readonly isCornerSumValid: boolean;
  /** Whether the anti-diagonal sum strictly matches 92. */
  readonly isAntiDiagonalValid: boolean;
  /** Whether all elements reduce to non-negative residues in $\mathbb{Z}/22\mathbb{Z}$. */
  readonly isModuloPreserved: boolean;
}

/**
 * Verification summary across all 60 ciphers, 50 lifecycle steps, and 5 advanced subsystems.
 */
export interface PublicSeamSummary {
  /** Total number of verified ciphers (expected: 60). */
  readonly totalCiphersTested: number;
  /** Total number of classical cipher paradigms covered (expected: 8). */
  readonly totalParadigmsCovered: number;
  /** Total number of lifecycle steps certified (expected: 50). */
  readonly lifecycleStepsValidated: number;
  /** Total number of operational advanced subsystems (expected: 5). */
  readonly advancedSystemsOperational: number;
  /** Whether all 4 core cryptographic invariants are preserved. */
  readonly invariantsSatisfied: boolean;
}

/**
 * Configuration options controlling the programmatic Quality Gate runner.
 */
export interface QualityGateOptions {
  /** Target directory or file path to audit (defaults to "./src"). */
  readonly targetDir?: string;
  /** Whether to execute strict TypeScript typecheck (`tsc --noEmit`). */
  readonly strictTypeCheck?: boolean;
  /** Whether to execute monorepo test runner (`bun test`). */
  readonly runTests?: boolean;
  /** Whether to audit mathematical ring and matrix invariants. */
  readonly auditInvariants?: boolean;
  /** Whether to verify all 60 ciphers, 50 steps, and 5 advanced subsystems. */
  readonly verifySeams?: boolean;
  /** Whether to halt subsequent checks immediately upon discovering a violation. */
  readonly haltOnViolation?: boolean;
}

/**
 * Immutable final report emitted by the complete Quality Gate pipeline.
 */
export interface QualityGateResult {
  /** ISO 8601 UTC timestamp of gate execution. */
  readonly timestamp: string;
  /** Overall outcome status ("PASSED" if 0 violations and all enabled steps passed). */
  readonly overallStatus: "PASSED" | "FAILED";
  /** Ordered list of individual step reports. */
  readonly steps: readonly StepAuditReport[];
  /** Total wall clock execution time in milliseconds. */
  readonly totalDurationMs: number;
  /** Cumulative count of detected violations. */
  readonly violationCount: number;
  /** Optional mathematical invariant audit summary. */
  readonly invariantSummary?: InvariantAuditSummary;
  /** Optional public seam integration summary. */
  readonly publicSeamsSummary?: PublicSeamSummary;

  /** Formats report as clean human-readable ASCII summary table. */
  toString(): string;
  /** Serializes report to a plain JSON-compatible dictionary. */
  toJSON(): Record<string, unknown>;
  /** Formats a tabular ASCII view of all executed gate steps. */
  toDebugTable(): string;
}

/** Functional type contract for auditing grand matrix invariants. */
export type AuditGrandInvariantsFn = (
  matrix?: readonly (readonly number[])[]
) => InvariantAuditSummary;

/** Functional type contract for recursive static code analysis. */
export type AuditStaticQualityFn = (targetDir: string) => StaticAuditResult;

/** Functional type contract for verifying public SDK seams. */
export type VerifyPublicSeamsFn = () => Promise<PublicSeamSummary>;

/** Functional type contract for running the multi-tier Quality Gate. */
export type RunQualityGateFn = (
  options?: QualityGateOptions
) => Promise<QualityGateResult>;
