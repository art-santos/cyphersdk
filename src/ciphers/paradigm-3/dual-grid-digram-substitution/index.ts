/**
 * @file Public Entrypoint Barrel for TB-41 Dual Grid Digram Substitution Quad (Two-Square)
 * @module @geometry/matrix-sdk/ciphers/paradigm-3/dual-grid-digram-substitution
 *
 * ## 50-Step Deciphering Lifecycle: Step 32 (Two-Square Dual-Grid Block Cipher)
 *
 * Re-exports the TwoSquareCipher domain entity class, standalone pure functional substitution helpers,
 * tagged domain errors, and complete type contracts.
 */

export {
  TwoSquareCipher,
  dualGridDigramSubstitution,
  decryptDualGridDigramSubstitution,
} from "./dual-grid-digram-substitution.ts";

export { InvalidGridError } from "./dual-grid-digram-substitution.types.ts";

export type {
  GridMatrix,
  TwoSquareOrientation,
  TwoSquareOptions,
  TwoSquareCipherInterface,
} from "./dual-grid-digram-substitution.types.ts";
