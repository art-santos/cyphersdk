/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/to-modulo-9-chambers
 * @description
 * Barrel export for the Modulo-9 Chamber Equivalence Quad (Aiq Beker / Cipher of the Nine Chambers),
 * operating at Step 38 of the 50-step deciphering lifecycle.
 */

export { ToModulo9Chambers } from "./to-modulo-9-chambers.ts";
export type {
  ChamberResult,
  ToModulo9ChambersConfig,
  EncryptResult,
  DecryptResult,
  ToModulo9ChambersInterface,
} from "./to-modulo-9-chambers.types.ts";
