/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/turning-grille-mask-rotation
 * @description
 * Public barrel export for the Turning Grille Mask Rotation Quad (Cardan Grille),
 * operating at Step 37 of the 50-step deciphering lifecycle (Paradigm 7:
 * Transposition & Geometric Matrix Rearrangements).
 */

export { TurningGrilleMaskRotation } from "./turning-grille-mask-rotation.ts";
export type {
  TurningGrilleMaskConfig,
  EncryptResult,
  DecryptResult,
  TurningGrilleMaskRotationInterface,
} from "./turning-grille-mask-rotation.types.ts";
