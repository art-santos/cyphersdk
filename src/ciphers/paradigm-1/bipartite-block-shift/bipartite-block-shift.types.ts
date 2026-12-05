import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";

/**
 * Representation of a single bipartite block shift pair in Ring Z/mZ.
 * Pairs two letters whose zero-based indices differ by half the modulus: h = m / 2.
 *
 * Mathematical Invariant:
 * `(indexA + offset) % modulus === indexB`
 * `(indexB + offset) % modulus === indexA`
 */
export interface AlbamPair {
  /**
   * Primary index in the lower partition [0, (m/2) - 1].
   */
  readonly indexA: number;

  /**
   * Shifted counterpart index in the upper partition [m/2, m - 1].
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

  /**
   * Modular offset delta between partition blocks (halfBlock = m / 2).
   */
  readonly offset: number;
}

/**
 * Configuration options for initializing a BipartiteBlockShiftCipher instance.
 */
export interface AlbamOptions {
  /**
   * Order m of the modular quotient ring Z/mZ. Must be an even positive integer >= 2.
   * Classical Hebrew uses m = 22 (ROT11); standard Latin uses m = 26 (ROT13).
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
 * Optional transformation flags for fine-grained orthographic control during text shift.
 */
export interface AlbamTransformOptions {
  /**
   * Whether to format terminal Hebrew consonants into their sofit (final) variants (ך, ם, ן, ף, ץ).
   *
   * @default false
   */
  readonly formatSofit?: boolean;

  /**
   * Whether to strip all whitespace from the string during transformation.
   *
   * @default false
   */
  readonly stripWhitespace?: boolean;
}

/**
 * Public domain interface defining the complete functional contract of BipartiteBlockShiftCipher.
 *
 * In the 50-step deciphering lifecycle (Step 33 of Paradigm 1: Monoalphabetic & Modular Involutions),
 * this component executes the ancient Semitic Albam cipher:
 * $$c_j \equiv (w_j + m/2) \pmod m$$
 *
 * Because it is a strict mathematical involution ($f(f(x)) = x$), encryption and decryption are identical.
 */
export interface BipartiteBlockShiftCipherInterface extends Iterable<AlbamPair> {
  /**
   * Modulus m of the alphabet quotient ring Z/mZ (e.g. 22 for classical Hebrew).
   */
  readonly modulus: number;

  /**
   * Half-block partition size h = m / 2 (e.g. 11 for classical Hebrew).
   */
  readonly halfBlock: number;

  /**
   * Immutable array of all disjoint bipartite shift pairs formed across the alphabet.
   */
  readonly pairs: readonly AlbamPair[];

  /**
   * Involutory invariant guarantee flag. Always true for bipartite block shift.
   */
  readonly isInvolution: boolean;

  /**
   * Immutable ordered alphabet table mapping residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Transforms a text string under the bipartite block shift involution.
   *
   * @param input Text string containing Hebrew or alphabet graphemes.
   * @param options Optional orthographic transformation flags (sofit formatting, whitespace stripping).
   * @returns Involutively transformed text string.
   */
  transform(input: string, options?: AlbamTransformOptions): string;

  /**
   * Transforms a numerical residue vector under the modular involution $c_j \equiv (w_j + h) \pmod m$.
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
   * Computes the shifted index for an arbitrary integer in Ring Z/mZ.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$f(n) = ((n + h) \pmod m + m) \pmod m$$
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative shifted residue in [0, m - 1].
   */
  getShiftedIndex(index: number): number;

  /**
   * Encrypts plaintext string or numerical vector. Synonymous with transform.
   *
   * @param input Plaintext string.
   * @param options Optional orthographic transformation flags.
   * @returns Transformed ciphertext string.
   */
  encrypt(input: string, options?: AlbamTransformOptions): string;

  /**
   * Encrypts numerical residue vector. Synonymous with transformVector.
   *
   * @param input Numerical residue vector.
   * @returns Encrypted numerical residue vector.
   */
  encrypt(input: readonly number[]): readonly number[];

  /**
   * Decrypts ciphertext string or numerical vector. Synonymous with transform.
   *
   * @param input Ciphertext string.
   * @param options Optional orthographic transformation flags.
   * @returns Transformed plaintext string.
   */
  decrypt(input: string, options?: AlbamTransformOptions): string;

  /**
   * Decrypts numerical residue vector. Synonymous with transformVector.
   *
   * @param input Numerical residue vector.
   * @returns Decrypted numerical residue vector.
   */
  decrypt(input: readonly number[]): readonly number[];

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "BipartiteBlockShiftCipher(modulus=22, half=11, name='Albam')".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
