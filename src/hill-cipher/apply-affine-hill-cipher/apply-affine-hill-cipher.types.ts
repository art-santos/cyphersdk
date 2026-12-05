/**
 * Universal Linguistic Matrix Model (ULMM) - Affine Hill Cipher Types
 *
 * Models parameter and result contracts for the Affine Hill Cipher:
 * - Encryption: C = (K · P + B) mod m
 * - Decryption: P = K^{-1} · (C - B) mod m
 */

/**
 * Parameter contract for applying Affine Hill Cipher transformation.
 */
export interface ApplyAffineHillCipherParams {
  readonly matrix: readonly (readonly number[])[];
  readonly key: readonly (readonly number[])[];
  readonly bias?: readonly (readonly number[])[] | readonly number[];
  readonly modulus?: number;
  readonly direction?: "encrypt" | "decrypt";
}

/**
 * Result contract for Affine Hill Cipher transformation.
 */
export interface ApplyAffineHillCipherResult {
  readonly result: readonly (readonly number[])[];
  readonly modulus?: number;
}
