/**
 * @file Public Barrel Export for CI Quality Gate Subsystem
 * @module @geometry/matrix-sdk/ci
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (System Gatekeeper)
 *
 * Re-exports the automated CI quality gate runner, static quality auditor,
 * mathematical invariant validators, and related type definitions.
 */

export {
  runQualityGate,
  auditStaticQuality,
  safeMod22,
  CANONICAL_GRAND_TOTAL,
  CANONICAL_CORNER_SUM,
  CANONICAL_ANTIDIAGONAL_SUM,
} from "./quality-gate.ts";

export {
  GateStepStatusSchema,
  type GateStepStatus,
  type StepResult,
  type StaticViolation,
  type StaticAuditResult,
  type QualityGateOptions,
  type QualityGateReport,
  type RunQualityGateFn,
  type AuditStaticQualityFn,
} from "./quality-gate.types.ts";
