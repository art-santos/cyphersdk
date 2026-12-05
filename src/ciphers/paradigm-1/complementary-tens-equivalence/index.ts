/**
 * @file Public barrel export for Complementary Tens Equivalence (Atbah) Cipher Quad (TB-34).
 * @module @geometry/matrix-sdk/ciphers/paradigm-1/complementary-tens-equivalence
 */

export {
  ComplementaryTensEquivalenceCipher,
  AtbahCipher,
  complementaryTensEquivalence,
  atbah,
  STANDARD_HEBREW_ALPHABET_22,
  HEBREW_GEMATRIA_VALUES,
  SOFIT_TO_BASE_MAP,
  BASE_TO_SOFIT_MAP,
  CANONICAL_ATBAH_PAIRS,
  CANONICAL_ATBAH_FIXED_POINTS,
  CANONICAL_ATBAH_PERMUTATION_TABLE,
  safeMod22,
} from "./complementary-tens-equivalence.ts";

export type {
  DecimalComplementPair,
  AtbahOptions,
  AtbahTransformOptions,
  ComplementaryTensEquivalenceCipherInterface,
} from "./complementary-tens-equivalence.types.ts";

