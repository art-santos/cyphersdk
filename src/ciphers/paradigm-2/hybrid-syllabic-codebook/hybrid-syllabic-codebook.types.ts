import { Schema } from "effect";

/**
 * Two-tier codebook specification for hybrid diplomatic nomenclator systems.
 *
 * Mathematical Structure:
 * Partitions the cipher vocabulary into two disjoint tiers over a discrete token space T:
 * 1. Tier 1 (Words): Whole words or canonical phrases mapped to high-range code integers:
 *    C_words: Words -> T_words
 * 2. Tier 2 (Letters): Alphabet characters mapped to homophonic token pools:
 *    C_letters: Sigma -> P(T_letters)
 *
 * Mathematical Invariants:
 * - Disjoint Token Spaces: T_words ∩ T_letters = ∅.
 * - Intra-Tier Disjointness: For all distinct characters a !== b, C_letters(a) ∩ C_letters(b) = ∅.
 * - Unique Word Mapping: For all distinct words w1 !== w2, C_words(w1) !== C_words(w2).
 * - Semitic Alphabet Order: Character graphemes align with ring residues in Z/22Z: ((n % 22) + 22) % 22.
 *
 * @example
 * ```typescript
 * const codebook: NomenclatorCodebook = {
 *   words: {
 *     "מלך": 1001,
 *     "שלום": 1002,
 *     "ברית": 1003,
 *   },
 *   letters: {
 *     "א": [10, 11],
 *     "ב": [12],
 *     "ת": [13, 14],
 *   },
 * };
 * ```
 */
export interface NomenclatorCodebook {
  /**
   * Immutable mapping table from whole word/phrase strings to unique code integers.
   */
  readonly words: Readonly<Record<string, number>>;

  /**
   * Immutable mapping table from individual alphabet characters to pools of homophonic tokens.
   */
  readonly letters: Readonly<Record<string, readonly number[]>>;
}

/**
 * Configuration options governing hybrid syllabic codebook cipher execution,
 * pseudo-random number generator (PRNG) seeding, and whitespace encoding.
 */
export interface HybridCodebookOptions {
  /**
   * Seed value for deterministic pseudo-random homophone selection (Mulberry32 PRNG).
   * When provided, stochastic letter selection is 100% reproducible across invocations.
   */
  readonly seed?: number;

  /**
   * Optional dedicated token number for encoding whitespace characters (' ').
   * When specified, spaces in plaintext are converted to this token, and roundtrip
   * inversion preserves whitespace faithfully. Must not collide with any word or letter tokens.
   */
  readonly spaceToken?: number;
}

/**
 * Elementary codebook entry record yielded during native iteration over the cipher.
 *
 * Encapsulates either a whole-word code assignment or a character-homophone pool assignment.
 *
 * @example
 * ```typescript
 * const wordEntry: NomenclatorEntry = {
 *   type: "word",
 *   key: "מלך",
 *   tokens: [1001],
 * };
 * const letterEntry: NomenclatorEntry = {
 *   type: "letter",
 *   key: "א",
 *   tokens: [10, 11],
 * };
 * ```
 */
export interface NomenclatorEntry {
  /**
   * Discriminator identifying entry category: "word" for Tier 1 words or "letter" for Tier 2 characters.
   */
  readonly type: "word" | "letter";

  /**
   * The plaintext key (word string or character grapheme).
   */
  readonly key: string;

  /**
   * Immutable array of numerical token identifiers allocated to this key.
   */
  readonly tokens: readonly number[];
}

/**
 * Thrown when duplicate or overlapping token numbers are detected during codebook validation,
 * violating the fundamental disjoint partition invariant T_words ∩ T_letters = ∅.
 *
 * Mathematical Guarantee:
 * Unambiguous deterministic decryption requires an injective inversion map Dec: T -> Words ∪ Sigma.
 * Any collision Dec(t) = {k1, k2} with k1 !== k2 renders the cipher ill-posed.
 *
 * @example
 * ```typescript
 * throw new TokenCollisionError({
 *   message: "Token 1001 assigned to both word 'מלך' and letter 'א'",
 *   token: 1001,
 *   firstKey: "מלך",
 *   conflictingKey: "א",
 * });
 * ```
 */
export class TokenCollisionError extends Schema.TaggedError<TokenCollisionError>()(
  "TokenCollisionError",
  {
    message: Schema.String,
    token: Schema.optional(Schema.Number),
    firstKey: Schema.optional(Schema.String),
    conflictingKey: Schema.optional(Schema.String),
  }
) {}

/**
 * Public domain contract for the Diplomatic Nomenclator Cipher (Step 32: Hybrid Syllabic Codebook).
 *
 * Implements native Iterable<NomenclatorEntry> for ergonomic for...of iteration and spread unpacking.
 */
export interface DiplomaticNomenclatorCipherInterface extends Iterable<NomenclatorEntry> {
  /**
   * Total number of distinct word entries in Tier 1 of the codebook.
   */
  readonly wordsCount: number;

  /**
   * Total number of distinct character entries in Tier 2 of the codebook.
   */
  readonly lettersCount: number;

  /**
   * Total cardinality M = |T| of all token identifiers across words and letters in the codebook.
   */
  readonly totalTokens: number;

  /**
   * Encrypts plaintext string into an immutable sequence of numerical tokens using greedy longest-prefix matching.
   *
   * Algorithm:
   * At index i in plaintext:
   * 1. Search Tier 1 words for the longest word w starting at i.
   * 2. If matched, emit C_words(w) and advance i <- i + |w|.
   * 3. Else if spaceToken is configured and char is ' ', emit spaceToken and advance i <- i + 1.
   * 4. Else if ' ' in letters and char is ' ', sample t ~ U(C_letters(' ')), emit t, advance i <- i + 1.
   * 5. Else if char is ' ' without spaceToken, skip whitespace and advance i <- i + 1.
   * 6. Else if char c in letters, sample t ~ U(C_letters(c)), emit t, advance i <- i + 1.
   * 7. Else throw Error for unmapped character.
   *
   * Complexity:
   * - Time Complexity: O(N * W_max) where N is plaintext length and W_max is maximum word length.
   * - Space Complexity: O(N) auxiliary allocation for the output token sequence.
   *
   * @param plaintext Input plaintext string to encipher.
   * @param options Optional per-call options overriding seed or spaceToken.
   * @returns Deeply frozen array of ciphertext token integers.
   *
   * @example
   * ```typescript
   * const tokens = cipher.encrypt("מלך ברית");
   * ```
   */
  encrypt(plaintext: string, options?: HybridCodebookOptions): readonly number[];

  /**
   * Decrypts an array of numerical ciphertext tokens back into the original plaintext string.
   *
   * Mathematical Inversion:
   * For each token t in ciphertext:
   * Dec(t) = w if t in T_words
   * Dec(t) = c if t in T_letters
   * Dec(t) = ' ' if t === spaceToken
   *
   * Because pools and word tokens are mutually disjoint, Dec(t) is strictly well-defined:
   * decrypt(encrypt(x)) === x holds deterministically for all valid plaintext inputs x.
   *
   * Complexity:
   * - Time Complexity: O(K) where K is token count via O(1) hash table reverse lookups.
   * - Space Complexity: O(N) where N is reconstructed character length.
   *
   * @param ciphertext Sequence of numerical ciphertext tokens to invert.
   * @param options Optional per-call options overriding spaceToken.
   * @returns Reconstructed plaintext string.
   *
   * @example
   * ```typescript
   * const text = cipher.decrypt([1001, 1003]);
   * ```
   */
  decrypt(ciphertext: readonly number[], options?: HybridCodebookOptions): string;

  /**
   * Checks whether a specific word or phrase exists in Tier 1 of the codebook.
   *
   * @param word Plaintext word string to query.
   * @returns True if word is present in Tier 1 codebook.
   *
   * @example
   * ```typescript
   * if (cipher.hasWord("מלך")) { ... }
   * ```
   */
  hasWord(word: string): boolean;

  /**
   * Checks whether a specific alphabet character exists in Tier 2 of the codebook.
   *
   * @param char Character grapheme to query.
   * @returns True if character has an assigned homophone pool in Tier 2.
   *
   * @example
   * ```typescript
   * if (cipher.hasChar("א")) { ... }
   * ```
   */
  hasChar(char: string): boolean;

  /**
   * Formats the cipher instance into a concise diagnostic string representation.
   *
   * @returns Formatted summary string, e.g. "DiplomaticNomenclatorCipher(words=3, letters=3, totalTokens=8)".
   */
  toString(): string;

  /**
   * Serializes the cipher state and configuration into a plain JSON-compatible record.
   *
   * @returns Plain record containing wordsCount, lettersCount, totalTokens, codebook, and options.
   */
  toJSON(): Record<string, unknown>;
}
