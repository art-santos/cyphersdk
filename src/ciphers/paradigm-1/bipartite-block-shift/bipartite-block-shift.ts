import { InvalidModulusError } from "../../../domain/errors/index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";
import type {
  AlbamPair,
  AlbamOptions,
  AlbamTransformOptions,
  BipartiteBlockShiftCipherInterface,
} from "./bipartite-block-shift.types.ts";

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet mapping ring residues 0..21.
 * Canonical Semitic order: א (0) through ת (21).
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Standard Latin 26-letter uppercase alphabet mapping ring residues 0..25.
 * Standard Latin order: A (0) through Z (25).
 */
export const STANDARD_LATIN_ALPHABET_26: readonly string[] = Object.freeze([
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
  "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
  "U", "V", "W", "X", "Y", "Z",
]);

/**
 * Mapping table from Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to canonical base letters (כ, מ, נ, פ, צ).
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * Mapping table from Hebrew canonical base letters (כ, מ, נ, פ, צ) to final forms (ך, ם, ן, ף, ץ).
 */
export const BASE_TO_SOFIT_MAP: Readonly<Record<string, string>> = Object.freeze({
  "כ": "ך",
  "מ": "ם",
  "נ": "ן",
  "פ": "ף",
  "צ": "ץ",
});

/**
 * Safe Hebrew modulo Ring Z/22Z helper.
 * Evaluates `((n % 22) + 22) % 22` to guarantee a non-negative residue in [0, 21].
 *
 * Mathematical Properties:
 * - Periodicity: `safeMod22(n + 22) === safeMod22(n)`
 * - Non-negativity: `0 <= safeMod22(n) <= 21`
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer.
 * @returns Non-negative residue in [0, 21].
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * safeMod22(45); // 1
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Pure deterministic implementation of the Bipartite Block Shift cipher (Albam / ROT11 / ROT13).
 * Operates over modular quotient Ring Z/mZ with even modulus $m$ (default m = 22 for classical Hebrew).
 *
 * Mathematical Foundations:
 * 1. Bipartite Block Shift Formula:
 *    For even modulus $m$ with half-block partition size $h = m / 2$:
 *    $$c_j \equiv (w_j + h) \pmod m = ((w_j + h) \pmod m + m) \pmod m$$
 *    For classical Hebrew ($m = 22, h = 11$):
 *    $$c_j \equiv (w_j + 11) \pmod{22}$$
 *
 * 2. Involution Theorem Proof:
 *    $$f(f(x)) \equiv ((x + h) + h) \equiv (x + 2h) \equiv (x + m) \equiv x \pmod m$$
 *    Because $2h = m \equiv 0 \pmod m$, bipartite block shift is a strict mathematical involution ($f \equiv f^{-1}$).
 *    Encryption and decryption are identical self-reciprocal operations.
 *
 * 3. Disjoint Partitioning:
 *    Partitions the alphabet into exactly $m / 2$ disjoint reciprocal pairs:
 *    - Hebrew (m=22): א $\leftrightarrow$ ל, ב $\leftrightarrow$ מ, ג $\leftrightarrow$ נ, ד $\leftrightarrow$ ס,
 *      ה $\leftrightarrow$ ע, ו $\leftrightarrow$ פ, ז $\leftrightarrow$ צ, ח $\leftrightarrow$ ק,
 *      ט $\leftrightarrow$ ר, י $\leftrightarrow$ ש, כ $\leftrightarrow$ ת.
 *
 * Complexity:
 * - Time Complexity: O(N) where N is input length.
 * - Space Complexity: O(N) for allocating frozen results.
 *
 * @example
 * ```typescript
 * import { BipartiteBlockShiftCipher } from "./bipartite-block-shift.ts";
 *
 * const albam = new BipartiteBlockShiftCipher(22);
 * const ciphertext = albam.transform("אל"); // "לא"
 * const recovered = albam.transform(ciphertext); // "אל"
 * ```
 */
export class BipartiteBlockShiftCipher implements BipartiteBlockShiftCipherInterface {
  /**
   * Modulus m of the alphabet quotient ring Z/mZ.
   */
  readonly modulus: number;

  /**
   * Half-block partition size h = m / 2.
   */
  readonly halfBlock: number;

  /**
   * Active alphabet table mapping ring residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Immutable array of all disjoint bipartite shift pairs formed across the alphabet.
   */
  readonly pairs: readonly AlbamPair[];

  /**
   * Involutory invariant guarantee flag. Always true for bipartite block shift.
   */
  readonly isInvolution: boolean = true;

  /**
   * Instantiates a new BipartiteBlockShiftCipher from an optional modulus.
   *
   * @param modulus Alphabet ring modulus m (defaults to 22 for classical Hebrew Albam). Must be an even integer >= 2.
   * @throws {InvalidModulusError} If modulus is odd, less than 2, non-integer, or non-finite.
   */
  constructor(modulus?: number);

  /**
   * Instantiates a new BipartiteBlockShiftCipher from a configuration options object.
   *
   * @param options Configuration options specifying modulus and optional custom alphabet.
   * @throws {InvalidModulusError} If modulus is odd, less than 2, non-integer, or non-finite.
   */
  constructor(options?: AlbamOptions);

  /**
   * Internal constructor implementation.
   *
   * @param modulusOrOptions Numerical modulus or options configuration record.
   * @throws {InvalidModulusError} If modulus is odd, less than 2, non-integer, or non-finite.
   */
  constructor(modulusOrOptions?: number | AlbamOptions) {
    let resolvedModulus: number;
    let customAlphabet: readonly string[] | undefined;

    if (typeof modulusOrOptions === "object" && modulusOrOptions !== null) {
      resolvedModulus = modulusOrOptions.modulus ?? 22;
      customAlphabet = modulusOrOptions.alphabet;
    } else {
      resolvedModulus = modulusOrOptions ?? 22;
    }

    if (
      typeof resolvedModulus !== "number" ||
      !Number.isFinite(resolvedModulus) ||
      !Number.isInteger(resolvedModulus) ||
      resolvedModulus < 2 ||
      resolvedModulus % 2 !== 0
    ) {
      throw new InvalidModulusError({
        message: `Alphabet size (modulus) must be an even integer >= 2, received ${String(resolvedModulus)}`,
        modulus:
          typeof resolvedModulus === "number" && Number.isFinite(resolvedModulus)
            ? resolvedModulus
            : 0,
      });
    }

    this.modulus = resolvedModulus;
    this.halfBlock = Math.floor(resolvedModulus / 2);

    if (customAlphabet) {
      this.alphabet = Object.freeze([...customAlphabet]);
    } else if (resolvedModulus === 22) {
      this.alphabet = STANDARD_HEBREW_ALPHABET_22;
    } else if (resolvedModulus === 26) {
      this.alphabet = STANDARD_LATIN_ALPHABET_26;
    } else {
      const generated: string[] = [];
      for (let i = 0; i < resolvedModulus; i++) {
        generated.push(
          STANDARD_HEBREW_ALPHABET_22[i] ?? String.fromCharCode(65 + (i % 26))
        );
      }
      this.alphabet = Object.freeze(generated);
    }

    const computedPairs: AlbamPair[] = [];
    for (let i = 0; i < this.halfBlock; i++) {
      const j = i + this.halfBlock;
      const pair: AlbamPair = Object.freeze({
        indexA: i,
        indexB: j,
        charA: this.alphabet[i] ?? String(i),
        charB: this.alphabet[j] ?? String(j),
        offset: this.halfBlock,
      });
      computedPairs.push(pair);
    }

    this.pairs = Object.freeze(computedPairs);
  }

  /**
   * Computes the Euclidean safe modulo over this cipher's modulus.
   *
   * @param n Arbitrary integer.
   * @returns Non-negative residue in [0, modulus - 1].
   */
  private safeMod(n: number): number {
    return ((n % this.modulus) + this.modulus) % this.modulus;
  }

  /**
   * Native iterator protocol implementation.
   * Enables `for (const pair of cipher)` and `[...cipher]` syntax yielding all bipartite pairs.
   *
   * @returns Iterator over all disjoint AlbamPair elements.
   *
   * @example
   * ```typescript
   * for (const pair of cipher) {
   *   console.log(`${pair.charA} <-> ${pair.charB}`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<AlbamPair> {
    return this.pairs[Symbol.iterator]();
  }

  /**
   * Computes the shifted index for an arbitrary integer in Ring Z/mZ.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$f(n) = ((n + h) \pmod m + m) \pmod m$$
   *
   * Mathematical Invariants:
   * - Involutory: `getShiftedIndex(getShiftedIndex(n)) === safeMod(n)`
   * - Half-shift symmetry: `getShiftedIndex(0) === halfBlock`
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative shifted residue in [0, modulus - 1].
   *
   * @example
   * ```typescript
   * cipher.getShiftedIndex(0);  // 11 (א -> ל)
   * cipher.getShiftedIndex(11); // 0  (ל -> א)
   * cipher.getShiftedIndex(-1); // 10
   * ```
   */
  getShiftedIndex(index: number): number {
    return this.safeMod(index + this.halfBlock);
  }

  /**
   * Transforms a text string under the bipartite block shift involution.
   *
   * Algorithmic Logic:
   * 1. If `stripWhitespace` is true, removes all whitespace characters from input.
   * 2. For each character:
   *    - Normalizes Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters (כ, מ, נ, פ, צ).
   *    - Locates the character index in the active alphabet (case-preserving for Latin alphabets).
   *    - If present, shifts index by `halfBlock` and looks up shifted character.
   *    - If absent, preserves character untouched (whitespace, punctuation, numbers).
   * 3. If `formatSofit` is true, converts terminal base letters (כ, מ, נ, פ, צ)
   *    at word boundaries to their proper final forms (ך, ם, ן, ף, ץ).
   *
   * @param input Plaintext or ciphertext string.
   * @param options Optional orthographic transformation flags (sofit formatting, whitespace stripping).
   * @returns Involutively transformed string.
   *
   * @example
   * ```typescript
   * cipher.transform("אל"); // "לא"
   * cipher.transform("אלבם"); // "לאמב"
   * ```
   */
  transform(input: string, options?: AlbamTransformOptions): string {
    if (typeof input !== "string" || input.length === 0) {
      return "";
    }

    const workingInput = options?.stripWhitespace
      ? input.replace(/\s+/g, "")
      : input;

    let transformed = "";
    for (let i = 0; i < workingInput.length; i++) {
      const rawChar = workingInput[i];
      if (!rawChar) continue;

      const baseChar = SOFIT_TO_BASE_MAP[rawChar] ?? rawChar;
      let idx = this.alphabet.indexOf(baseChar);
      let isLower = false;

      if (idx === -1 && this.modulus === 26) {
        const upper = baseChar.toUpperCase();
        idx = this.alphabet.indexOf(upper);
        if (idx !== -1) {
          isLower = baseChar !== upper;
        }
      }

      if (idx === -1) {
        transformed += rawChar;
      } else {
        const shiftedIdx = this.getShiftedIndex(idx);
        let mappedChar = this.alphabet[shiftedIdx] ?? rawChar;
        if (isLower) {
          mappedChar = mappedChar.toLowerCase();
        }
        transformed += mappedChar;
      }
    }

    if (options?.formatSofit) {
      const chars = transformed.split("");
      for (let i = 0; i < chars.length; i++) {
        const currentChar = chars[i];
        if (!currentChar) continue;

        const nextChar = chars[i + 1];
        const isWordEnd =
          i === chars.length - 1 ||
          nextChar === undefined ||
          /\s|[^\u0590-\u05FF]/.test(nextChar);

        if (isWordEnd && currentChar in BASE_TO_SOFIT_MAP) {
          chars[i] = BASE_TO_SOFIT_MAP[currentChar] ?? currentChar;
        }
      }
      return chars.join("");
    }

    return transformed;
  }

  /**
   * Transforms a numerical residue vector under the modular involution.
   * Formula: $c_j = ((w_j + h) \pmod m + m) \pmod m$.
   *
   * @param input Numerical residue vector.
   * @returns Deeply frozen transformed numerical residue vector.
   *
   * @example
   * ```typescript
   * cipher.transformVector([0, 11]); // [11, 0]
   * ```
   */
  transformVector(input: readonly number[]): readonly number[] {
    const len = input.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result = new Array<number>(len);
    for (let i = 0; i < len; i++) {
      const val = input[i] ?? 0;
      result[i] = this.getShiftedIndex(val);
    }

    return Object.freeze(result);
  }

  /**
   * Transforms a CipherWord domain entity by applying the cipher's involution to its internal vector.
   *
   * @param word Input CipherWord domain entity.
   * @returns Transformed CipherWord instance.
   *
   * @example
   * ```typescript
   * const word = new CipherWord([0, 11]);
   * const transformed = cipher.transformWord(word); // CipherWord([11, 0])
   * ```
   */
  transformWord(word: CipherWord): CipherWord;
  transformWord(word: CipherWordInterface): CipherWordInterface;
  transformWord(word: CipherWordInterface): CipherWord {
    const transformed = this.transformVector(word.values);
    return new CipherWord(transformed);
  }

  /**
   * Encrypts input text or numerical vector. Synonymous with `transform` due to involution property.
   *
   * @param input Text string or numerical residue vector.
   * @param options Optional orthographic transformation flags (for string inputs).
   * @returns Involutively transformed string or vector.
   */
  encrypt(input: string, options?: AlbamTransformOptions): string;
  encrypt(input: readonly number[]): readonly number[];
  encrypt(
    input: string | readonly number[],
    options?: AlbamTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.transform(input, options);
    }
    return this.transformVector(input);
  }

  /**
   * Decrypts input text or numerical vector. Synonymous with `transform` due to involution property.
   *
   * @param input Text string or numerical residue vector.
   * @param options Optional orthographic transformation flags (for string inputs).
   * @returns Involutively restored string or vector.
   */
  decrypt(input: string, options?: AlbamTransformOptions): string;
  decrypt(input: readonly number[]): readonly number[];
  decrypt(
    input: string | readonly number[],
    options?: AlbamTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.transform(input, options);
    }
    return this.transformVector(input);
  }

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Diagnostic summary string e.g. "BipartiteBlockShiftCipher(modulus=22, half=11, name='Albam')".
   */
  toString(): string {
    const name =
      this.modulus === 22
        ? "Albam"
        : this.modulus === 26
        ? "ROT13"
        : "BipartiteBlockShift";
    return `BipartiteBlockShiftCipher(modulus=${this.modulus}, half=${this.halfBlock}, name='${name}')`;
  }

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      modulus: this.modulus,
      halfBlock: this.halfBlock,
      isInvolution: this.isInvolution,
      pairsCount: this.pairs.length,
      pairs: this.pairs,
    });
  }
}

/**
 * Historical and cryptanalytic alias for `BipartiteBlockShiftCipher`.
 */
export const AlbamCipher = BipartiteBlockShiftCipher;

/**
 * Type alias for `BipartiteBlockShiftCipher`.
 */
export type AlbamCipher = BipartiteBlockShiftCipher;

/**
 * Standalone pure functional helper executing bipartite block shift (Albam / ROT11 / ROT13).
 *
 * @param input Text string or numerical residue vector.
 * @param options Optional configuration specifying modulus and custom alphabet.
 * @returns Transformed text string or deeply frozen numerical residue vector.
 *
 * @example
 * ```typescript
 * bipartiteBlockShift("אל"); // "לא"
 * bipartiteBlockShift([0, 11]); // [11, 0]
 * ```
 */
export function bipartiteBlockShift(
  input: string,
  options?: AlbamOptions
): string;
export function bipartiteBlockShift(
  input: readonly number[],
  options?: AlbamOptions
): readonly number[];
export function bipartiteBlockShift(
  input: string | readonly number[],
  options?: AlbamOptions
): string | readonly number[];
export function bipartiteBlockShift(
  input: string | readonly number[],
  options?: AlbamOptions
): string | readonly number[] {
  const cipher = new BipartiteBlockShiftCipher(options);
  if (typeof input === "string") {
    return cipher.transform(input);
  }
  return cipher.transformVector(input);
}

/**
 * Historical shorthand alias for `bipartiteBlockShift`.
 */
export const albam = bipartiteBlockShift;
