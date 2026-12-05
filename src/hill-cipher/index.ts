/**
 * Universal Linguistic Matrix Model (ULMM) - Hill Cipher Cryptanalysis Subsystem
 *
 * Exports pure functional implementations for Hill cipher key invertibility,
 * modular matrix inversion, key recovery, and affine transformation.
 */

export {
  testHillInvertibility,
  CANONICAL_G_ORD,
  CANONICAL_H_ORD,
} from "./test-hill-invertibility/index.ts";
export type * from "./test-hill-invertibility/index.ts";

export { computeModularMatrixInverse } from "./compute-modular-matrix-inverse/index.ts";
export type * from "./compute-modular-matrix-inverse/index.ts";

export { recoverHillKey } from "./recover-hill-key/index.ts";
export type * from "./recover-hill-key/index.ts";

export { applyAffineHillCipher } from "./apply-affine-hill-cipher/index.ts";
export type * from "./apply-affine-hill-cipher/index.ts";

export {
  verifyAffineHillEquivalence,
  AFFINE_HILL_FORMULA,
  CANONICAL_GREEK_MATRIX,
  CANONICAL_HEBREW_MATRIX,
  CANONICAL_GREEK_ORDINAL_MATRIX,
  CANONICAL_HEBREW_ORDINAL_MATRIX,
} from "./verify-affine-hill-equivalence/index.ts";
export type * from "./verify-affine-hill-equivalence/index.ts";

export {
  measureAvalancheDiffusion,
  CANONICAL_HILL_DIFFUSION,
  CANONICAL_GEOMETRIC_TIER_COVERAGE,
  CANONICAL_PATH_DIVERSITY_COUNT,
  CANONICAL_COORDINATE_TRANSPARENCY,
  CANONICAL_HILL_KEY_MOD23,
} from "./measure-avalanche-diffusion/index.ts";
export type * from "./measure-avalanche-diffusion/index.ts";
