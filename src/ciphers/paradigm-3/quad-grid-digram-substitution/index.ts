/**
 * @file Public Entrypoint Barrel for TB-42 Quad Grid Digram Substitution Quad (Four-Square)
 * @module @geometry/matrix-sdk/ciphers/paradigm-3/quad-grid-digram-substitution
 *
 * ## 50-Step Deciphering Lifecycle: Step 33 (Four-Square Quad-Grid Block Cipher)
 *
 * Re-exports the FourSquareCipher domain entity class, standalone pure functional substitution helpers,
 * tagged domain errors, and complete type contracts.
 */

export {
  FourSquareCipher,
  quadGridDigramSubstitution,
  decryptQuadGridDigramSubstitution,
} from "./quad-grid-digram-substitution.ts";

export {
  InvalidGridError,
  InvalidGridDimensionsError,
} from "./quad-grid-digram-substitution.types.ts";

export type {
  GridMatrix,
  FourSquareGrids,
  FourSquareOptions,
  FourSquareRowQuad,
  FourSquareCipherInterface,
} from "./quad-grid-digram-substitution.types.ts";
