import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";

/**
 * Representation of an individual paired subgroup transposition pair in Ring Z/mZ.
 *
 * In the classical Hebrew Achbi system (אחב״ט or אחבי), the 22-letter alphabet is bisected
 * into two 11-letter subgroups ($G_1 = \{0 \dots 10\}$ and $G_2 = \{11 \dots 21\}$).
 * Reciprocal transpositions are established symmetrically within each subgroup.
 *
 * Mathematical Invariant:
 * For each pair $(a, b)$:
 * $\pi(a) = b \quad \text{and} \quad \pi(b) = a$
 */
export interface SubgroupPair {
  /**
   * Primary index of the paired grapheme in Ring Z/mZ.
   */
  readonly indexA: number;

  /**
   * Counterpart index of the paired grapheme in Ring Z/mZ.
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
   * Identifier of the subgroup partition partition containing this pair (1 for $G_1$, 2 for $G_2$).
   */
  readonly subgroup: 1 | 2;
}

/**
 * Configuration options for initializing a PairedSubgroupInvolutionCipher instance.
 */
export interface AchbiOptions {
  /**
   * Optional custom subgroup pair permutations as integer tuples [indexA, indexB].
   * When omitted, defaults to the canonical Hebrew Achbi pairs:
   * $G_1: [0, 7], [1, 8], [2, 9], [3, 10], [4, 6]$ (with 5 fixed)
   * $G_2: [11, 18], [12, 19], [13, 20], [14, 21], [15, 17]$ (with 16 fixed)
   */
  readonly customPairs?: readonly (readonly [number, number])[];

  /**
   * Order m of the alphabet quotient ring Z/mZ.
   *
   * @default 22
   */
  readonly modulus?: number;

  /**
   * Custom alphabet character array mapping ring residues 0..m-1.
   * When omitted and modulus is 22, defaults to the canonical 22-letter Hebrew alphabet.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Transformation options for fine-grained orthographic control during text processing.
 */
export interface AchbiTransformOptions {
  /**
   * Whether to format terminal Hebrew consonants into their sofit (final) forms (ך, ם, ן, ף, ץ).
   *
   * @default false
   */
  readonly formatSofit?: boolean;

  /**
   * Whether to strip all whitespace characters from the input string prior to transformation.
   *
   * @default false
   */
  readonly stripWhitespace?: boolean;
}

/**
 * Public domain interface defining the complete functional contract of PairedSubgroupInvolutionCipher.
 *
 * In the 50-step deciphering lifecycle (Step 34 of Paradigm 1: Monoalphabetic & Modular Involutions),
 * this component executes the ancient Semitic Achbi cipher:
 * bisecting the alphabet into two 11-letter halves with reciprocal transpositions within each partition.
 *
 * Because every mapping consists of disjoint transpositions and fixed points, Achbi is a strict
 * mathematical involution:
 * $$\pi(\pi(x)) = x \quad \forall x \in \mathbb{Z}/m\mathbb{Z}$$
 */
export interface PairedSubgroupInvolutionCipherInterface extends Iterable<SubgroupPair> {
  /**
   * Modulus m of the alphabet quotient ring Z/mZ (default 22 for classical Hebrew).
   */
  readonly modulus: number;

  /**
   * Immutable array of all disjoint subgroup transposition pairs formed across the alphabet.
   */
  readonly pairs: readonly SubgroupPair[];

  /**
   * Immutable array of all invariant fixed point indices that map strictly to themselves ($\pi(c) = c$).
   * For canonical Hebrew Achbi, fixed points are 5 (ו) and 16 (פ).
   */
  readonly fixedPoints: readonly number[];

  /**
   * Mathematical involution invariant guarantee flag. Always true for PairedSubgroupInvolutionCipher.
   */
  readonly isInvolution: boolean;

  /**
   * Immutable ordered alphabet table mapping residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Transforms a text string under the paired subgroup involution.
   *
   * @param input Text string containing alphabet graphemes.
   * @param options Optional orthographic transformation flags (sofit formatting, whitespace stripping).
   * @returns Involutively transformed text string.
   */
  transform(input: string, options?: AchbiTransformOptions): string;

  /**
   * Transforms a numerical residue vector under the paired subgroup involution.
   * Negative indices are safely normalized into Ring Z/mZ via Euclidean reduction:
   * $$((n \pmod m) + m) \pmod m$$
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
  transformWord<T extends CipherWordInterface>(word: T): T;

  /**
   * Computes the permuted residue index for an arbitrary integer in Ring Z/mZ.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$\pi(n) = \pi(((n \pmod m) + m) \pmod m)$$
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative permuted residue in [0, m - 1].
   */
  getPermutedIndex(index: number): number;

  /**
   * Encrypts plaintext string or numerical vector. Synonymous with transform due to the involution property.
   *
   * @param input Plaintext string.
   * @param options Optional orthographic transformation flags.
   * @returns Transformed ciphertext string.
   */
  encrypt(input: string, options?: AchbiTransformOptions): string;

  /**
   * Encrypts numerical residue vector. Synonymous with transformVector due to the involution property.
   *
   * @param input Numerical residue vector.
   * @returns Encrypted numerical residue vector.
   */
  encrypt(input: readonly number[]): readonly number[];

  /**
   * Decrypts ciphertext string or numerical vector. Synonymous with transform due to the involution property.
   *
   * @param input Ciphertext string.
   * @param options Optional orthographic transformation flags.
   * @returns Restored plaintext string.
   */
  decrypt(input: string, options?: AchbiTransformOptions): string;

  /**
   * Decrypts numerical residue vector. Synonymous with transformVector due to the involution property.
   *
   * @param input Numerical residue vector.
   * @returns Decrypted numerical residue vector.
   */
  decrypt(input: readonly number[]): readonly number[];

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "PairedSubgroupInvolutionCipher(pairs=10, fixedPoints=[5, 16], name='Achbi')".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
