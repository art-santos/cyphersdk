/**
 * @file Public Entrypoint Barrel for TB-43 Modular Matrix Multiplication Block Cipher Quad (Hill Cipher)
 * @module @geometry/matrix-sdk/ciphers/paradigm-3/modular-matrix-multiplication
 *
 * ## 50-Step Deciphering Lifecycle: Step 34 (Hill Cipher Linear Block Transformation)
 *
 * Re-exports the HillCipher domain entity class, standalone pure functional matrix multiplication helpers,
 * tagged domain errors, standard Hebrew constants, and complete type contracts.
 */

export {
  HillCipher,
  modularMatrixMultiplication,
  decryptModularMatrixMultiplication,
  safeMod,
  extendedGCD,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
} from "./modular-matrix-multiplication.ts";

export {
  MatrixDimensionError,
  SingularMatrixError,
} from "./modular-matrix-multiplication.types.ts";

export type {
  Matrix2D,
  HillCipherOptions,
  HillCipherInterface,
} from "./modular-matrix-multiplication.types.ts";
