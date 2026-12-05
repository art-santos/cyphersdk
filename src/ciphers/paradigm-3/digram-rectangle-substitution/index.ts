/**
 * @file Public Entrypoint Barrel for TB-40 Digram Rectangle Substitution Quad (Playfair)
 * @module @geometry/matrix-sdk/ciphers/paradigm-3/digram-rectangle-substitution
 *
 * ## 50-Step Deciphering Lifecycle: Step 31 (Playfair 5x5 Block Cipher)
 *
 * Re-exports the PlayfairCipher class, standalone pure substitution functions,
 * tagged domain errors, and complete type contracts.
 */

export {
  PlayfairCipher,
  digramRectangleSubstitution,
  decryptDigramRectangleSubstitution,
} from "./digram-rectangle-substitution.ts";

export { InvalidGridError } from "./digram-rectangle-substitution.types.ts";

export type {
  PlayfairGrid,
  PlayfairOptions,
  PlayfairCipherInterface,
} from "./digram-rectangle-substitution.types.ts";
