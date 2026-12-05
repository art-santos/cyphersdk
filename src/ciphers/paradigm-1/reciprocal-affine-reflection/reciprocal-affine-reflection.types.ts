import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";

/**
 * Representation of a single reciprocal reflection pair in Ring Z/mZ.
 * Pairs two letters whose zero-based indices sum to m - 1.
 *
 * Mathematical Invariant:
 * `indexA + indexB === modulus - 1`
 */
export interface AtbashPair {
  /**
   * Primary index in the lower partition [0, floor(m/2) - 1].
   */
  readonly indexA: number;

  /**
   * Reflected counterpart index in the upper partition [ceil(m/2), m - 1].
   */
  readonly indexB: number;

  /**
   * Grapheme symbol corresponding to indexA in the active alphabet.
   */
  readonly charA: string;

  /**
   * Grapheme symbol corresponding to indexB in the active alphabet.
   */
  readonly charB: string;
}

/**
 * Configuration options for initializing a ReciprocalAffineReflectionCipher instance.
 */
export interface AtbashOptions {
  /**
   * Order m of the modular quotient ring Z/mZ.
   * Classical Hebrew uses m = 22; standard Latin uses m = 26.
   *
   * @default 22
   */
  readonly modulus?: number;

  /**
   * Custom alphabet character array mapping ring residues 0..m-1.
   * When omitted and modulus is 22, defaults to STANDARD_HEBREW_ALPHABET_22.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Optional transformation flags for fine-grained orthographic control during text reflection.
 */
export interface AtbashTransformOptions {
  /**
   * Whether to format terminal Hebrew consonants into their sofit (final) variants (ך, ם, ן, ף, ץ).
   *
   * @default false
   */
  readonly formatSofit?: boolean;

  /**
   * Whether to strip all whitespace from the string during reflection.
   *
   * @default false
   */
  readonly stripWhitespace?: boolean;
}

/**
 * Public domain interface defining the complete functional contract of ReciprocalAffineReflectionCipher.
 *
 * In the 50-step deciphering lifecycle (Step 32 of Paradigm 1: Monoalphabetic & Modular Involutions),
 * this component executes the ancient Semitic Atbash cipher:
 * $$c_j \equiv ((m - 1) - w_j) \pmod m$$
 *
 * Because it is a strict mathematical involution ($f(f(x)) = x$), encryption and decryption are identical.
 */
export interface ReciprocalAffineReflectionCipherInterface extends Iterable<AtbashPair> {
  /**
   * Modulus m of the alphabet ring Z/mZ (e.g. 22 for classical Hebrew).
   */
  readonly modulus: number;

  /**
   * Immutable array of all disjoint reflection pairs formed across the alphabet.
   */
  readonly pairs: readonly AtbashPair[];

  /**
   * Involutory invariant guarantee flag. Always true for affine reflection.
   */
  readonly isInvolution: boolean;

  /**
   * Immutable ordered alphabet table mapping residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Reflects a text string under the reciprocal affine involution.
   *
   * @param input Text string containing Hebrew or alphabet graphemes.
   * @param options Optional orthographic transformation flags (sofit formatting, whitespace stripping).
   * @returns Involutively reflected text string.
   */
  transform(input: string, options?: AtbashTransformOptions): string;

  /**
   * Reflects a numerical residue vector under the modular involution $c_j \equiv ((m - 1) - w_j) \pmod m$.
   *
   * @param input Immutable array of numerical residue values.
   * @returns Deeply frozen transformed numerical residue vector.
   */
  transformVector(input: readonly number[]): readonly number[];

  /**
   * Transforms a CipherWord domain entity by applying the cipher's involution to its internal vector.
   *
   * @param word Input CipherWord domain entity.
   * @returns Transformed CipherWord instance.
   */
  transformWord(word: CipherWordInterface): CipherWordInterface;

  /**
   * Computes the reflected index for an arbitrary integer in Ring Z/mZ.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$f(n) = (( (m - 1) - n ) \pmod m + m) \pmod m$$
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative reflected residue in [0, m - 1].
   */
  getReflectedIndex(index: number): number;

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Diagnostic summary string e.g. "ReciprocalAffineReflectionCipher(modulus=22, pairs=11, involution=true)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
