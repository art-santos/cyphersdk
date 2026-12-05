/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/generate-fractal-until
 * @description
 * Barrel export for Step 38n: Target Sequence Convergence Generator Quad.
 */

export {
  generateFractalUntil,
  GenerateUntilResultRecord,
  evaluateVoidParityCantorSieve,
  isVoidParitySterile,
  computeCantorAddress,
} from "./generate-fractal-until.ts";

export type {
  SieveEvaluationResult,
} from "./generate-fractal-until.ts";

export type {
  GenerateUntilOptions,
  MatchedRaySummary,
  GenerateUntilResult,
  GenerateFractalUntilFn,
} from "./generate-fractal-until.types.ts";
