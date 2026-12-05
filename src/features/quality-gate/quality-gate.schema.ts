/**
 * @file quality-gate.schema.ts
 * @description The I/O Propositions: Strict Zod validation schemas defining data entering
 * and exiting the Quality Gate boundary layer.
 *
 * Exports inferred TypeScript types. Zero business logic.
 */

import { z } from "zod";

/**
 * Validates gate step execution status enum.
 */
export const GateStepStatusSchema = z.enum(["PASSED", "FAILED", "SKIPPED"]);
export type GateStepStatusInput = z.infer<typeof GateStepStatusSchema>;

/**
 * Validates an individual audit step report.
 */
export const StepAuditReportSchema = z.object({
  name: z.string().min(1),
  status: GateStepStatusSchema,
  durationMs: z.number().nonnegative(),
  details: z.string().optional(),
});
export type StepAuditReportInput = z.infer<typeof StepAuditReportSchema>;

/**
 * Validates a static code violation occurrence.
 */
export const StaticViolationSchema = z.object({
  file: z.string().min(1),
  line: z.number().int().positive(),
  match: z.string(),
});
export type StaticViolationInput = z.infer<typeof StaticViolationSchema>;

/**
 * Validates static code analysis result aggregation.
 */
export const StaticAuditResultSchema = z.object({
  anyCount: z.number().int().nonnegative(),
  suppressionCount: z.number().int().nonnegative(),
  violations: z.array(StaticViolationSchema),
});
export type StaticAuditResultInput = z.infer<typeof StaticAuditResultSchema>;

/**
 * Validates mathematical invariant audit summary.
 */
export const InvariantAuditSummarySchema = z.object({
  grandTotal: z.number(),
  cornerSum: z.number(),
  antiDiagonalSum: z.number(),
  mainDiagonalSum: z.number(),
  isGrandTotalValid: z.boolean(),
  isCornerSumValid: z.boolean(),
  isAntiDiagonalValid: z.boolean(),
  isModuloPreserved: z.boolean(),
});
export type InvariantAuditSummaryInput = z.infer<typeof InvariantAuditSummarySchema>;

/**
 * Validates public seam integration verification summary.
 */
export const PublicSeamSummarySchema = z.object({
  totalCiphersTested: z.number().int().nonnegative(),
  totalParadigmsCovered: z.number().int().nonnegative(),
  lifecycleStepsValidated: z.number().int().nonnegative(),
  advancedSystemsOperational: z.number().int().nonnegative(),
  invariantsSatisfied: z.boolean(),
});
export type PublicSeamSummaryInput = z.infer<typeof PublicSeamSummarySchema>;

/**
 * Validates Quality Gate runtime configuration options.
 */
export const QualityGateOptionsSchema = z.object({
  targetDir: z.string().optional(),
  strictTypeCheck: z.boolean().optional(),
  runTests: z.boolean().optional(),
  auditInvariants: z.boolean().optional(),
  verifySeams: z.boolean().optional(),
  haltOnViolation: z.boolean().optional(),
});
export type QualityGateOptionsInput = z.infer<typeof QualityGateOptionsSchema>;

/**
 * Validates complete Quality Gate final report shape.
 */
export const QualityGateResultSchema = z.object({
  timestamp: z.string().min(1),
  overallStatus: z.enum(["PASSED", "FAILED"]),
  steps: z.array(StepAuditReportSchema),
  totalDurationMs: z.number().nonnegative(),
  violationCount: z.number().int().nonnegative(),
  invariantSummary: InvariantAuditSummarySchema.optional(),
  publicSeamsSummary: PublicSeamSummarySchema.optional(),
});
export type QualityGateResultInput = z.infer<typeof QualityGateResultSchema>;
