/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/vowel-permutation-resolver
 * @description
 * Barrel export for Step 38p: Vocalized Branch Permutation & Coherence Resolver Quad.
 */

export {
  resolveVocalizedBranch,
  vowelPermutationResolver,
  calculateVocalizedGematria,
  getNiqqudGematria,
  NIQQUD_GEMATRIA_VALUES,
  VocalizedBranchResultRecord,
} from "./vowel-permutation-resolver.ts";

export type {
  VocalizedWordCandidate,
  CoherentPhraseReading,
  VocalizedBranchResult,
  VocalizeBranchOptions,
  ResolveVocalizedBranchFn,
  VowelPermutationResolverFn,
} from "./vowel-permutation-resolver.types.ts";
