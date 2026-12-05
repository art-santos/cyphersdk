/**
 * @file monoalphabetic.models.ts
 * @description Axiomatic pure TypeScript domain models for Monoalphabetic Ciphers (Paradigm 1).
 *
 * Implements formal types for:
 * - Single Step Shift (Caesar / Avgad: $c \equiv p + k \pmod m$)
 * - Reciprocal Affine Reflection (Atbash: $c \equiv m - 1 - p \pmod m$)
 * - Bipartite Block Shift (Albam: $c \equiv p + m/2 \pmod m$)
 * - Complementary Tens Equivalence (Atbah: units to 10, tens to 100, hundreds to 500)
 * - General Modular Affine Mapping ($c \equiv a \cdot p + b \pmod m$)
 *
 * Under the Curry-Howard Isomorphism, these types define the propositional state space.
 * Zero runtime code. Zero runtime library imports. Zero external dependencies.
 */

/**
 * Supported monoalphabetic cipher identifiers.
 */
export type MonoalphabeticCipherKind =
  | "single-step-shift"
  | "reciprocal-affine-reflection"
  | "bipartite-block-shift"
  | "complementary-tens-equivalence"
  | "modular-affine-mapping";

/**
 * Universal monoalphabetic input type: Unicode text string or numerical residue vector.
 */
export type MonoalphabeticInput = string | readonly number[];

/**
 * Universal monoalphabetic output type: transformed text string or numerical residue vector.
 */
export type MonoalphabeticOutput = string | readonly number[];

/**
 * Configuration options for Single Step Shift (Caesar / Avgad).
 */
export interface SingleStepShiftOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22 (Hebrew).
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];

  /**
   * Whether to format word-terminal consonants to Hebrew final forms (ך, ם, ן, ף, ץ).
   */
  readonly formatSofit?: boolean;
}

/**
 * Configuration options for Reciprocal Affine Reflection (Atbash).
 */
export interface AtbashOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22.
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];

  /**
   * Whether to format word-terminal consonants to Hebrew final forms (ך, ם, ן, ף, ץ).
   */
  readonly formatSofit?: boolean;
}

/**
 * Configuration options for Bipartite Block Shift (Albam).
 */
export interface AlbamOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Must be even. Defaults to 22.
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];

  /**
   * Whether to format word-terminal consonants to Hebrew final forms (ך, ם, ן, ף, ץ).
   */
  readonly formatSofit?: boolean;
}

/**
 * Configuration options for Complementary Tens Equivalence (Atbah).
 */
export interface AtbahOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22.
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];

  /**
   * Custom fixed point indices that map to themselves invariant. Defaults to [4, 13] (ה, נ).
   */
  readonly fixedPoints?: readonly number[];

  /**
   * Whether to format word-terminal consonants to Hebrew final forms (ך, ם, ן, ף, ץ).
   */
  readonly formatSofit?: boolean;
}

/**
 * Affine key consisting of multiplier scalar $a$ and shift scalar $b$.
 * Requires $\gcd(a, m) = 1$.
 */
export interface AffineKey {
  /**
   * Multiplier scalar coprime with modulus $m$.
   */
  readonly a: number;

  /**
   * Additive shift scalar.
   */
  readonly b: number;
}

/**
 * Configuration options for General Modular Affine Mapping.
 */
export interface ModularAffineOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22.
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];

  /**
   * Whether to format word-terminal consonants to Hebrew final forms (ך, ם, ן, ף, ץ).
   */
  readonly formatSofit?: boolean;
}

/**
 * Candidate decipherment generated during exhaustive affine cryptanalysis.
 */
export interface AffineCandidateResult {
  /**
   * The candidate key pair $(a, b)$.
   */
  readonly key: AffineKey;

  /**
   * The decrypted plaintext string.
   */
  readonly text: string;

  /**
   * Decrypted numerical residue vector.
   */
  readonly vector: readonly number[];
}

/**
 * Formal diagnostic summary record for monoalphabetic cipher inspections.
 */
export interface MonoalphabeticSummary {
  readonly kind: MonoalphabeticCipherKind;
  readonly modulus: number;
  readonly isInvolution: boolean;
  readonly alphabetSize: number;
}
