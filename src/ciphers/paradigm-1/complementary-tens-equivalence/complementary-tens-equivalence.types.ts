import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";

/**
 * Representation of an individual decimal complementary transposition pair.
 *
 * In the classical Hebrew Atbah system (אטב״ח), the 22-letter alphabet is partitioned
 * into three decimal gematria tiers:
 * - Units ($V \in [1, 9]$): letters summing to 10 ($1+9, 2+8, 3+7, 4+6$), with 5 (ה) fixed.
 * - Tens ($V \in [10, 90]$): letters summing to 100 ($10+90, 20+80, 30+70, 40+60$), with 50 (נ) fixed.
 * - Hundreds ($V \in [100, 400]$): letters summing to 500 ($100+400, 200+300$).
 *
 * Mathematical Invariant:
 * For each pair $(a, b)$:
 * $V(a) + V(b) = S \in \{10, 100, 500\}$
 * $\pi(a) = b \quad \text{and} \quad \pi(b) = a$
 */
export interface DecimalComplementPair {
  /**
   * Primary residue index of the paired grapheme in Ring Z/22Z ($0 \dots 21$).
   */
  readonly indexA: number;

  /**
   * Counterpart residue index of the paired grapheme in Ring Z/22Z ($0 \dots 21$).
   */
  readonly indexB: number;

  /**
   * Canonical Hebrew grapheme symbol corresponding to indexA.
   */
  readonly charA: string;

  /**
   * Canonical Hebrew grapheme symbol corresponding to indexB.
   */
  readonly charB: string;

  /**
   * Standard integer gematria value of charA.
   */
  readonly gematriaA: number;

  /**
   * Standard integer gematria value of charB.
   */
  readonly gematriaB: number;

  /**
   * Constant decimal target sum for this pair's tier (10, 100, or 500).
   */
  readonly sum: 10 | 100 | 500;

  /**
   * Decimal classification tier of this pair.
   */
  readonly tier: "units" | "tens" | "hundreds";
}

/**
 * Configuration options for initializing a ComplementaryTensEquivalenceCipher instance.
 */
export interface AtbahOptions {
  /**
   * Whether fixed points (ה / 5 and נ / 50) map to null in isolated complement queries.
   * When false (default), fixed points map strictly to themselves preserving the involution theorem.
   *
   * @default false
   */
  readonly mapFixedPointsToNull?: boolean;
}

/**
 * Optional transformation flags for fine-grained orthographic control during text transformation.
 */
export interface AtbahTransformOptions {
  /**
   * Whether to format terminal Hebrew consonants into their sofit (final) variants (ך, ם, ן, ף, ץ).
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
 * Public domain interface defining the complete functional contract of ComplementaryTensEquivalenceCipher.
 *
 * In the 50-step deciphering lifecycle (Step 35 of Paradigm 1: Monoalphabetic & Modular Involutions),
 * this component executes the ancient Semitic Atbah cipher:
 * pairing letters whose base-10 gematria values sum to 10 (units), 100 (tens), or 500 (hundreds).
 *
 * Because all pairs are disjoint 2-cycles and fixed points are 1-cycles, Atbah is a strict
 * mathematical involution:
 * $$\pi(\pi(x)) = x \quad \forall x \in \mathbb{Z}/22\mathbb{Z}$$
 */
export interface ComplementaryTensEquivalenceCipherInterface
  extends Iterable<DecimalComplementPair> {
  /**
   * Immutable array of all 10 disjoint decimal complement pairs formed across the 22-letter alphabet.
   */
  readonly pairs: readonly DecimalComplementPair[];

  /**
   * Immutable array of all invariant fixed point indices that map strictly to themselves ($\pi(c) = c$).
   * For canonical Hebrew Atbah, fixed points are 4 (ה, gematria 5) and 13 (נ, gematria 50).
   */
  readonly fixedPoints: readonly number[];

  /**
   * Mathematical involution invariant guarantee flag. Always true for ComplementaryTensEquivalenceCipher.
   */
  readonly isInvolution: boolean;

  /**
   * Immutable ordered alphabet table mapping residues 0..21 to Hebrew consonantal graphemes.
   */
  readonly alphabet: readonly string[];

  /**
   * Whether fixed points map to null in isolated complement queries.
   */
  readonly mapFixedPointsToNull: boolean;

  /**
   * Transforms a text string under the decimal complement involution.
   *
   * @param input Text string containing Hebrew alphabet graphemes.
   * @param options Optional orthographic transformation flags (sofit formatting, whitespace stripping).
   * @returns Involutively transformed text string.
   */
  transform(input: string, options?: AtbahTransformOptions): string;

  /**
   * Transforms a numerical residue vector under the decimal complement involution.
   * Negative values are safely reduced into Ring Z/22Z via Euclidean modulo:
   * $$((n \pmod{22}) + 22) \pmod{22}$$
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
   * Computes the permuted complement residue index for an arbitrary integer in Ring Z/22Z.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$\pi(n) = \pi(((n \pmod{22}) + 22) \pmod{22})$$
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative permuted residue in [0, 21].
   */
  getPermutedIndex(index: number): number;

  /**
   * Alias for getPermutedIndex for decimal complement semantics.
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative complement residue in [0, 21].
   */
  getComplementIndex(index: number): number;

  /**
   * Encrypts plaintext string or numerical vector. Synonymous with transform due to involution property.
   *
   * @param input Plaintext string.
   * @param options Optional orthographic transformation flags.
   * @returns Transformed ciphertext string.
   */
  encrypt(input: string, options?: AtbahTransformOptions): string;

  /**
   * Encrypts numerical residue vector. Synonymous with transformVector due to involution property.
   *
   * @param input Numerical residue vector.
   * @returns Encrypted numerical residue vector.
   */
  encrypt(input: readonly number[]): readonly number[];

  /**
   * Decrypts ciphertext string or numerical vector. Synonymous with transform due to involution property.
   *
   * @param input Ciphertext string.
   * @param options Optional orthographic transformation flags.
   * @returns Restored plaintext string.
   */
  decrypt(input: string, options?: AtbahTransformOptions): string;

  /**
   * Decrypts numerical residue vector. Synonymous with transformVector due to involution property.
   *
   * @param input Numerical residue vector.
   * @returns Decrypted numerical residue vector.
   */
  decrypt(input: readonly number[]): readonly number[];

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "ComplementaryTensEquivalenceCipher(pairs=10, fixed=[4, 13], name='Atbah')".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
