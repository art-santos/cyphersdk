/**
 * @file polyalphabetic.models.ts
 * @description Axiomatic pure TypeScript domain models for Polyalphabetic & Stream Ciphers (Paradigm 4).
 *
 * Implements formal types for:
 * - Periodic Key Shift (Vigenère Cipher: $c_j \equiv (p_j + k_{j \bmod L}) \pmod m$)
 * - Progressive Index Shift (Trithemius Tabula Recta: $c_j \equiv (p_j + j + k_0) \pmod m$)
 * - Involutory Key Subtraction (Beaufort Cipher: $c_j \equiv (k_{j \bmod L} - p_j) \pmod m$)
 * - Modular One-Time Pad (Vernam Cipher / OTP: $c_j \equiv (p_j + K_j) \pmod m$)
 *
 * Under the Curry-Howard Isomorphism, these types define the propositional state space.
 * Zero runtime code. Zero runtime library imports. Zero external dependencies.
 */

/**
 * Supported polyalphabetic cipher identifiers.
 */
export type PolyalphabeticCipherKind =
  | "periodic-key-shift"
  | "progressive-index-shift"
  | "involutory-key-subtraction"
  | "modular-one-time-pad";

/**
 * Universal polyalphabetic input type: Unicode text string or numerical residue vector.
 */
export type PolyalphabeticInput = string | readonly number[];

/**
 * Universal key type: passphrase string or numerical residue vector.
 */
export type PolyalphabeticKey = string | readonly number[];

/**
 * Configuration options for Periodic Key Shift (Vigenère).
 */
export interface PeriodicKeyShiftOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22 (Hebrew).
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Configuration options for Progressive Index Shift (Trithemius).
 */
export interface ProgressiveIndexShiftOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22.
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];

  /**
   * Initial shift offset $k_0$ applied at index 0. Defaults to 0.
   */
  readonly initialShift?: number;
}

/**
 * Configuration options for Involutory Key Subtraction (Beaufort).
 */
export interface InvolutoryKeySubtractionOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22.
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Configuration options for Modular One-Time Pad (Vernam / OTP).
 */
export interface ModularOneTimePadOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22.
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];
}
