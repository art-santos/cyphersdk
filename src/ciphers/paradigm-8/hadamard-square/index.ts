/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/hadamard-square
 * @description
 * Barrel export for the Hadamard Square Quad (Haka'ah Self-Multiplication),
 * operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 */

export { HadamardSquare } from "./hadamard-square.ts";
export type {
  HadamardSquareConfig,
  HadamardSquareInterface,
  EncryptResult,
  DecryptResult,
} from "./hadamard-square.types.ts";
