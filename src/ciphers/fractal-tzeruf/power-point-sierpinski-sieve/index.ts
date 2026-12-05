/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/power-point-sierpinski-sieve
 * @description
 * Public entrypoint barrel for the Rule-of-Thirds Power Point & Sierpinski 72-Sieve Quad
 * (Step 38l of the 50-step deciphering lifecycle).
 */

export {
  applySierpinski72Sieve,
  powerPointSierpinskiSieve,
  isPowerPoint,
  intersectsPowerPoint,
  isSanctuary,
  getQuadrantIndex,
  POWER_POINTS,
  REQUIRED_MATRIX_SIZE,
} from "./power-point-sierpinski-sieve.ts";

export type {
  PowerPointCoord,
  SierpinskiCell,
  Sierpinski72Result,
  ApplySierpinski72SieveFn,
  PowerPointSierpinskiSieveFn,
} from "./power-point-sierpinski-sieve.types.ts";
