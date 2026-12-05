/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/inner-product
 * @description
 * Barrel export for the Inner Product Quad (Haka'ah Dot Product / Bilinear Dot Product),
 * operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 */

export { InnerProduct } from "./inner-product.ts";
export type {
  InnerProductConfig,
  InnerProductInterface,
  EncryptResult,
  DecryptResult,
} from "./inner-product.types.ts";
