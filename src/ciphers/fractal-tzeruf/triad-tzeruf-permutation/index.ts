/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/triad-tzeruf-permutation
 * @description
 * Barrel exports for the Triad Tzeruf Permutation Engine Quad (Step 38e).
 */

export {
  permuteTriad,
  triadTzerufPermutation,
} from "./triad-tzeruf-permutation.ts";

export type {
  TriadPermutationRecord,
  PermuteTriadResult,
  PermuteTriadFn,
  TriadTzerufPermutationFn,
} from "./triad-tzeruf-permutation.types.ts";
