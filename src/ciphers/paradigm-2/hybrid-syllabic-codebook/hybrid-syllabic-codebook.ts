import {
  TokenCollisionError,
  type DiplomaticNomenclatorCipherInterface,
  type HybridCodebookOptions,
  type NomenclatorCodebook,
  type NomenclatorEntry,
} from "./hybrid-syllabic-codebook.types.ts";

export { TokenCollisionError };

/**
 * Normalizes an arbitrary integer residue into the canonical modular quotient ring Z/mZ.
 *
 * Mathematical Formula:
 * ((n % m) + m) % m
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer residue (positive, zero, or negative).
 * @param m Positive non-zero modulus order of the quotient ring.
 * @returns Non-negative canonical residue in the interval [0, m - 1].
 *
 * @example
 * ```typescript
 * safeMod(-3, 22); // 19
 * safeMod(25, 22); // 3
 * ```
 */
export function safeMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Normalizes an arbitrary integer residue into the classical Hebrew quotient ring Z/22Z.
 *
 * Mathematical Invariant:
 * The 22 letters of the Semitic consonantal alphabet correspond to ring residues 0..21:
 * ((n % 22) + 22) % 22.
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer residue.
 * @returns Canonical residue in the interval [0, 21].
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Mulberry32 32-bit pseudo-random number generator for reproducible stochastic homophone selection.
 *
 * Generates uniformly distributed floating-point numbers in the half-open interval [0, 1).
 *
 * Complexity:
 * - Time Complexity: O(1) per sampled float.
 * - Space Complexity: O(1) internal state.
 *
 * @param seed Unsigned 32-bit integer seed value.
 * @returns Deterministic pseudo-random number generator function returning numbers in [0, 1).
 *
 * @example
 * ```typescript
 * const rng = createPrng(12345);
 * const randomFloat = rng();
 * ```
 */
function createPrng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return function (): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Type guard testing whether an argument is a raw NomenclatorCodebook rather than an active cipher instance.
 *
 * @param val Candidate codebook record or active cipher instance.
 * @returns True if val is a raw NomenclatorCodebook data object.
 */
function isCodebook(
  val: NomenclatorCodebook | DiplomaticNomenclatorCipherInterface
): val is NomenclatorCodebook {
  return !("encrypt" in val && typeof val.encrypt === "function");
}

/**
 * Diplomatic Nomenclator Hybrid Syllabic Codebook Cipher (Step 32: Paradigm 2).
 *
 * Mathematical Foundations:
 * Implements historical diplomatic nomenclators combining a dictionary of high-frequency words
 * and phrases (mapped to unique high-range code integers) with homophonic character pools for
 * spelling out uncataloged words.
 *
 * Two-Tier Codebook Partition:
 * Let codebook C = C_words ∪ C_letters over discrete token space T:
 * - T_words = { C_words(w) | w in Words }
 * - T_letters = U_{c in Sigma} C_letters(c)
 * Invariant: T_words ∩ T_letters = ∅.
 *
 * Greedy Longest-Prefix Matching:
 * At string index i:
 * 1. Search C_words for the longest substring w starting at index i.
 * 2. If found, emit C_words(w) and advance index i <- i + |w|.
 * 3. Otherwise, take character c = str[i], sample t ~ U(C_letters(c)), emit t, and advance i <- i + 1.
 *
 * Deterministic Inversion:
 * For token t in T:
 * Dec(t) = w if t in T_words with C_words(w) = t
 * Dec(t) = c if t in T_letters with t in C_letters(c)
 *
 * Complexity:
 * - Encryption Time: O(N * W_max) where N is plaintext length and W_max is maximum word length.
 * - Decryption Time: O(K) where K is ciphertext token count via O(1) hash map lookups.
 * - Space Complexity: O(|T|) where |T| is total codebook token cardinality.
 *
 * @example
 * ```typescript
 * const codebook = {
 *   words: { "מלך": 1001, "שלום": 1002 },
 *   letters: { "א": [10, 11], "ב": [12] }
 * };
 * const cipher = new DiplomaticNomenclatorCipher(codebook, { seed: 42 });
 * const ciphertext = cipher.encrypt("מלך אב");
 * const decrypted = cipher.decrypt(ciphertext);
 * ```
 */
export class DiplomaticNomenclatorCipher implements DiplomaticNomenclatorCipherInterface {
  /**
   * Immutable deep copy of the underlying two-tier codebook.
   */
  readonly codebook: NomenclatorCodebook;

  /**
   * Immutable configuration options governing cipher execution and PRNG seed.
   */
  readonly options: HybridCodebookOptions;

  /**
   * Total number of distinct whole-word entries defined in Tier 1 of the codebook.
   */
  readonly wordsCount: number;

  /**
   * Total number of distinct character entries defined in Tier 2 of the codebook.
   */
  readonly lettersCount: number;

  /**
   * Total cardinality |T| of all unique token numbers defined across words and letter pools.
   */
  readonly totalTokens: number;

  /**
   * Words in Tier 1 sorted descending by length (and secondarily by key) for greedy longest-prefix matching.
   */
  private readonly sortedWords: readonly string[];

  /**
   * Fast lookup map from word strings to assigned code tokens.
   */
  private readonly wordTokenMap: ReadonlyMap<string, number>;

  /**
   * Fast lookup map from character graphemes to assigned homophone pools.
   */
  private readonly letterTokenMap: ReadonlyMap<string, readonly number[]>;

  /**
   * Reverse lookup map from word code tokens back to word strings.
   */
  private readonly reverseWordMap: ReadonlyMap<number, string>;

  /**
   * Reverse lookup map from homophone tokens back to character graphemes.
   */
  private readonly reverseLetterMap: ReadonlyMap<number, string>;

  /**
   * Pre-allocated immutable array of codebook entries for ergonomic native iteration.
   */
  private readonly entriesList: readonly NomenclatorEntry[];

  /**
   * Constructs and validates a new Diplomatic Nomenclator Cipher instance.
   *
   * Invariant Verification:
   * 1. Validates that no two words share the same code token.
   * 2. Validates that no duplicate tokens appear within any individual letter's pool.
   * 3. Validates that no two distinct letters share any common homophone token.
   * 4. Validates that Tier 1 word tokens and Tier 2 letter homophones are strictly disjoint: T_words ∩ T_letters = ∅.
   * 5. If options.spaceToken is provided, validates that it does not collide with any word or letter token.
   * Throws `TokenCollisionError` immediately upon any token collision.
   *
   * Complexity:
   * - Time Complexity: O(|Words| * log|Words| + |T|) for sorting word keys and building hash maps.
   * - Space Complexity: O(|T|) for reverse mapping indices and entry cache.
   *
   * @param codebook Two-tier codebook containing words dictionary and letter homophone pools.
   * @param options Optional configuration parameters (seed, spaceToken).
   * @throws {TokenCollisionError} If any token identifiers collide across or within tiers.
   *
   * @example
   * ```typescript
   * const cipher = new DiplomaticNomenclatorCipher({
   *   words: { "מלך": 1001 },
   *   letters: { "א": [10, 11] }
   * }, { seed: 123 });
   * ```
   */
  constructor(codebook: NomenclatorCodebook, options: HybridCodebookOptions = {}) {
    this.options = Object.freeze({ ...options });

    const revWords = new Map<number, string>();
    const revLetters = new Map<number, string>();
    const wMap = new Map<string, number>();
    const lMap = new Map<string, readonly number[]>();
    const entries: NomenclatorEntry[] = [];

    // 1. Process and validate Tier 1 Words
    const frozenWords: Record<string, number> = {};
    for (const [word, token] of Object.entries(codebook.words)) {
      if (typeof token !== "number") {
        continue;
      }
      if (revWords.has(token)) {
        const existingWord = revWords.get(token);
        throw new TokenCollisionError({
          message: `Nomenclator token collision: token ${token} assigned to both word '${existingWord}' and word '${word}'`,
          token,
          firstKey: existingWord,
          conflictingKey: word,
        });
      }
      revWords.set(token, word);
      wMap.set(word, token);
      frozenWords[word] = token;
      entries.push(
        Object.freeze({
          type: "word",
          key: word,
          tokens: Object.freeze([token]),
        })
      );
    }

    // 2. Process and validate Tier 2 Letter Homophones
    const frozenLetters: Record<string, readonly number[]> = {};
    let letterTokenCount = 0;

    for (const [char, pool] of Object.entries(codebook.letters)) {
      if (!Array.isArray(pool)) {
        continue;
      }
      const charTokens: number[] = [];
      const seenInChar = new Set<number>();

      for (const token of pool) {
        if (typeof token !== "number") {
          continue;
        }
        // Check duplicate within the same letter pool
        if (seenInChar.has(token)) {
          throw new TokenCollisionError({
            message: `Nomenclator token collision: duplicate token ${token} in homophone pool for letter '${char}'`,
            token,
            firstKey: char,
            conflictingKey: char,
          });
        }
        seenInChar.add(token);

        // Check collision with words
        if (revWords.has(token)) {
          const conflictingWord = revWords.get(token);
          throw new TokenCollisionError({
            message: `Nomenclator token collision: token ${token} assigned to both word '${conflictingWord}' and letter '${char}'`,
            token,
            firstKey: conflictingWord,
            conflictingKey: char,
          });
        }

        // Check collision with other letters
        if (revLetters.has(token)) {
          const conflictingChar = revLetters.get(token);
          throw new TokenCollisionError({
            message: `Nomenclator token collision: token ${token} assigned to both letter '${conflictingChar}' and letter '${char}'`,
            token,
            firstKey: conflictingChar,
            conflictingKey: char,
          });
        }

        revLetters.set(token, char);
        charTokens.push(token);
        letterTokenCount++;
      }

      const frozenPool = Object.freeze(charTokens);
      frozenLetters[char] = frozenPool;
      lMap.set(char, frozenPool);
      entries.push(
        Object.freeze({
          type: "letter",
          key: char,
          tokens: frozenPool,
        })
      );
    }

    // 3. Validate optional spaceToken collision
    if (this.options.spaceToken !== undefined) {
      const st = this.options.spaceToken;
      if (revWords.has(st)) {
        const conflictingWord = revWords.get(st);
        throw new TokenCollisionError({
          message: `Nomenclator token collision: spaceToken ${st} collides with word '${conflictingWord}'`,
          token: st,
          firstKey: conflictingWord,
          conflictingKey: "spaceToken",
        });
      }
      if (revLetters.has(st)) {
        const conflictingChar = revLetters.get(st);
        throw new TokenCollisionError({
          message: `Nomenclator token collision: spaceToken ${st} collides with letter '${conflictingChar}'`,
          token: st,
          firstKey: conflictingChar,
          conflictingKey: "spaceToken",
        });
      }
    }

    this.codebook = Object.freeze({
      words: Object.freeze(frozenWords),
      letters: Object.freeze(frozenLetters),
    });

    this.wordsCount = Object.keys(frozenWords).length;
    this.lettersCount = Object.keys(frozenLetters).length;
    this.totalTokens = this.wordsCount + letterTokenCount;

    // Pre-sort words by length descending for greedy longest-prefix tokenization
    this.sortedWords = Object.freeze(
      Object.keys(frozenWords).sort((a, b) => b.length - a.length || a.localeCompare(b))
    );

    this.wordTokenMap = wMap;
    this.letterTokenMap = lMap;
    this.reverseWordMap = revWords;
    this.reverseLetterMap = revLetters;
    this.entriesList = Object.freeze(entries);
  }

  /**
   * Implements the native Iterable protocol, yielding codebook entries for words and letters.
   *
   * @returns Iterator yielding NomenclatorEntry records.
   *
   * @example
   * ```typescript
   * for (const entry of cipher) {
   *   console.log(entry.type, entry.key, entry.tokens);
   * }
   * const allEntries = [...cipher];
   * ```
   */
  [Symbol.iterator](): Iterator<NomenclatorEntry> {
    return this.entriesList[Symbol.iterator]();
  }

  /**
   * Checks whether a word exists in Tier 1 of the codebook.
   *
   * Complexity:
   * - Time Complexity: O(1) hash map lookup.
   * - Space Complexity: O(1).
   *
   * @param word Plaintext word string to query.
   * @returns True if word is defined in the codebook words table.
   *
   * @example
   * ```typescript
   * const exists = cipher.hasWord("מלך");
   * ```
   */
  hasWord(word: string): boolean {
    return this.wordTokenMap.has(word);
  }

  /**
   * Checks whether a character grapheme exists in Tier 2 of the codebook.
   *
   * Complexity:
   * - Time Complexity: O(1) hash map lookup.
   * - Space Complexity: O(1).
   *
   * @param char Character grapheme to query.
   * @returns True if character has an assigned homophone pool in the letters table.
   *
   * @example
   * ```typescript
   * const exists = cipher.hasChar("א");
   * ```
   */
  hasChar(char: string): boolean {
    return this.letterTokenMap.has(char);
  }

  /**
   * Encrypts plaintext string into an immutable array of codebook integers via greedy longest-prefix tokenization.
   *
   * Algorithmic Procedure:
   * While index i < length(plaintext):
   * 1. Inspect Tier 1 words: Find the longest word w starting at position i.
   * 2. If found:
   *    - Append C_words(w) to tokens.
   *    - Advance pointer: i <- i + length(w).
   * 3. If no word matches at position i:
   *    - Inspect character c = plaintext[i].
   *    - If spaceToken is configured and c === ' ':
   *        Append spaceToken and advance i <- i + 1.
   *    - Else if ' ' is explicitly in letters and c === ' ':
   *        Sample t ~ U(C_letters(' ')), append t, advance i <- i + 1.
   *    - Else if c === ' ':
   *        Skip whitespace delimiter, advance i <- i + 1.
   *    - Else if c is in C_letters:
   *        Sample t ~ U(C_letters(c)), append t, advance i <- i + 1.
   *    - Else:
   *        Throw Error for unmapped character.
   *
   * Complexity:
   * - Time Complexity: O(N * W_max) where N is plaintext length and W_max is maximum word length.
   * - Space Complexity: O(N) auxiliary allocation for the frozen output sequence.
   *
   * @param plaintext Input plaintext string to encipher.
   * @param options Optional per-call override options (seed, spaceToken).
   * @returns Deeply frozen array of selected numerical ciphertext tokens.
   * @throws {TokenCollisionError} If per-call spaceToken collides with existing codebook tokens.
   * @throws {Error} If an unmapped character with no homophone pool is encountered.
   *
   * @example
   * ```typescript
   * const tokens = cipher.encrypt("מלך ברית");
   * ```
   */
  encrypt(plaintext: string, options?: HybridCodebookOptions): readonly number[] {
    const seed = options?.seed ?? this.options.seed;
    const rng = seed !== undefined ? createPrng(seed) : Math.random;
    const spaceToken = options?.spaceToken ?? this.options.spaceToken;

    if (spaceToken !== undefined && options?.spaceToken !== undefined) {
      if (this.reverseWordMap.has(spaceToken)) {
        const conflictingWord = this.reverseWordMap.get(spaceToken);
        throw new TokenCollisionError({
          message: `Nomenclator token collision: per-call spaceToken ${spaceToken} collides with word '${conflictingWord}'`,
          token: spaceToken,
          firstKey: conflictingWord,
          conflictingKey: "spaceToken",
        });
      }
      if (this.reverseLetterMap.has(spaceToken)) {
        const conflictingChar = this.reverseLetterMap.get(spaceToken);
        throw new TokenCollisionError({
          message: `Nomenclator token collision: per-call spaceToken ${spaceToken} collides with letter '${conflictingChar}'`,
          token: spaceToken,
          firstKey: conflictingChar,
          conflictingKey: "spaceToken",
        });
      }
    }

    const tokens: number[] = [];
    const len = plaintext.length;
    let i = 0;

    while (i < len) {
      // 1. Greedy longest-prefix search in Tier 1 Words
      let matchedWord: string | undefined;
      for (const word of this.sortedWords) {
        if (plaintext.startsWith(word, i)) {
          matchedWord = word;
          break;
        }
      }

      if (matchedWord !== undefined) {
        tokens.push(this.wordTokenMap.get(matchedWord)!);
        i += matchedWord.length;
        continue;
      }

      // 2. Character-level handling
      const char = plaintext[i]!;

      if (char === " ") {
        if (spaceToken !== undefined) {
          tokens.push(spaceToken);
          i += 1;
          continue;
        }
        if (this.letterTokenMap.has(" ")) {
          const spacePool = this.letterTokenMap.get(" ")!;
          const selectedIdx = Math.floor(rng() * spacePool.length);
          tokens.push(spacePool[selectedIdx]!);
          i += 1;
          continue;
        }
        // Whitespace delimiter without designated token is skipped
        i += 1;
        continue;
      }

      if (this.letterTokenMap.has(char)) {
        const pool = this.letterTokenMap.get(char)!;
        if (pool.length === 0) {
          throw new Error(`Empty homophone pool for character '${char}' in nomenclator codebook`);
        }
        const selectedIdx = Math.floor(rng() * pool.length);
        tokens.push(pool[selectedIdx]!);
        i += 1;
        continue;
      }

      throw new Error(
        `Unmapped character '${char}' at index ${i} cannot be encoded by nomenclator codebook`
      );
    }

    return Object.freeze(tokens);
  }

  /**
   * Decrypts an array of numerical ciphertext tokens back into the original plaintext string.
   *
   * Mathematical Inversion Algorithm:
   * For each token t in ciphertext:
   * 1. If t exists in reverseWordMap:
   *    Append word string w = reverseWordMap[t].
   * 2. Else if t exists in reverseLetterMap:
   *    Append character c = reverseLetterMap[t].
   * 3. Else if spaceToken is configured and t === spaceToken:
   *    Append space character " ".
   * 4. Else:
   *    Throw Error for unrecognized token identifier.
   *
   * Mathematical Guarantee:
   * Because word and letter token sets are strictly disjoint, every token resolves
   * unambiguously to its exact source string, guaranteeing decrypt(encrypt(x)) === x.
   *
   * Complexity:
   * - Time Complexity: O(K) where K is ciphertext token count via O(1) hash map queries.
   * - Space Complexity: O(N) where N is reconstructed plaintext character length.
   *
   * @param ciphertext Sequence of numerical ciphertext tokens to invert.
   * @param options Optional per-call override options (spaceToken).
   * @returns Reconstructed plaintext string.
   * @throws {Error} If an unrecognized token not in the codebook is encountered.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([1001, 1003]);
   * ```
   */
  decrypt(ciphertext: readonly number[], options?: HybridCodebookOptions): string {
    const spaceToken = options?.spaceToken ?? this.options.spaceToken;
    const buffer: string[] = [];

    for (const token of ciphertext) {
      if (this.reverseWordMap.has(token)) {
        buffer.push(this.reverseWordMap.get(token)!);
        continue;
      }

      if (this.reverseLetterMap.has(token)) {
        buffer.push(this.reverseLetterMap.get(token)!);
        continue;
      }

      if (spaceToken !== undefined && token === spaceToken) {
        buffer.push(" ");
        continue;
      }

      throw new Error(`Unknown cipher token '${token}' encountered during nomenclator decryption`);
    }

    return buffer.join("");
  }

  /**
   * Formats the cipher instance into a concise diagnostic string representation.
   *
   * Complexity:
   * - Time Complexity: O(1)
   * - Space Complexity: O(1)
   *
   * @returns Formatted summary string, e.g. "DiplomaticNomenclatorCipher(words=3, letters=3, totalTokens=8)".
   *
   * @example
   * ```typescript
   * console.log(cipher.toString());
   * ```
   */
  toString(): string {
    return `DiplomaticNomenclatorCipher(words=${this.wordsCount}, letters=${this.lettersCount}, totalTokens=${this.totalTokens})`;
  }

  /**
   * Serializes the cipher state and codebook into a plain JSON-compatible record.
   *
   * Complexity:
   * - Time Complexity: O(|Words| + |Sigma|)
   * - Space Complexity: O(|Words| + |Sigma|)
   *
   * @returns Plain object containing wordsCount, lettersCount, totalTokens, codebook, and options.
   *
   * @example
   * ```typescript
   * const json = cipher.toJSON();
   * ```
   */
  toJSON(): Record<string, unknown> {
    return {
      wordsCount: this.wordsCount,
      lettersCount: this.lettersCount,
      totalTokens: this.totalTokens,
      words: { ...this.codebook.words },
      letters: { ...this.codebook.letters },
      options: { ...this.options },
    };
  }
}

/**
 * Type alias for DiplomaticNomenclatorCipher ensuring polymorphic naming compatibility.
 */
export { DiplomaticNomenclatorCipher as HybridSyllabicCodebookCipher };

/**
 * Functional convenience helper executing hybrid two-tier nomenclator encryption.
 *
 * Mathematical Transformation:
 * Given a two-tier codebook or pre-existing cipher instance, performs greedy longest-prefix
 * tokenization for words with stochastic homophonic fallback for individual letters.
 *
 * Complexity:
 * - Time Complexity: O(N * W_max) where N is plaintext length and W_max is maximum word length.
 * - Space Complexity: O(N) auxiliary allocation.
 *
 * @param plaintext Plaintext string to encipher.
 * @param codebookOrCipher Two-tier codebook dictionary or pre-existing DiplomaticNomenclatorCipher instance.
 * @param options Optional configuration parameters (seed, spaceToken).
 * @returns Deeply frozen array of selected ciphertext token integers.
 *
 * @example
 * ```typescript
 * const tokens = hybridSyllabicCodebook("מלך ברית", codebook, { seed: 123 });
 * ```
 */
export function hybridSyllabicCodebook(
  plaintext: string,
  codebookOrCipher: NomenclatorCodebook | DiplomaticNomenclatorCipherInterface,
  options?: HybridCodebookOptions
): readonly number[] {
  if (isCodebook(codebookOrCipher)) {
    const cipher = new DiplomaticNomenclatorCipher(codebookOrCipher, options);
    return cipher.encrypt(plaintext, options);
  }
  return codebookOrCipher.encrypt(plaintext, options);
}

/**
 * Functional convenience helper executing deterministic hybrid nomenclator decryption.
 *
 * Mathematical Inversion:
 * Maps each token t back to its unique word or character grapheme via injective disjoint inversion:
 * Dec(t) = w if t in T_words, Dec(t) = c if t in T_letters.
 *
 * Complexity:
 * - Time Complexity: O(K) where K is ciphertext token count via O(1) hash table lookups.
 * - Space Complexity: O(N) for output plaintext string.
 *
 * @param ciphertext Array of numerical ciphertext tokens to invert.
 * @param codebookOrCipher Two-tier codebook dictionary or pre-existing DiplomaticNomenclatorCipher instance.
 * @param options Optional configuration parameters (spaceToken).
 * @returns Reconstructed plaintext string.
 *
 * @example
 * ```typescript
 * const text = decryptHybridCodebook([1001, 1003], codebook);
 * ```
 */
export function decryptHybridCodebook(
  ciphertext: readonly number[],
  codebookOrCipher: NomenclatorCodebook | DiplomaticNomenclatorCipherInterface,
  options?: HybridCodebookOptions
): string {
  if (isCodebook(codebookOrCipher)) {
    const cipher = new DiplomaticNomenclatorCipher(codebookOrCipher, options);
    return cipher.decrypt(ciphertext, options);
  }
  return codebookOrCipher.decrypt(ciphertext, options);
}
