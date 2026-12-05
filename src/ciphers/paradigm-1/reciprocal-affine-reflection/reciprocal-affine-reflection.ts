import { InvalidModulusError } from "../../../domain/errors/index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";
import type {
  AtbashPair,
  AtbashOptions,
  AtbashTransformOptions,
  ReciprocalAffineReflectionCipherInterface,
} from "./reciprocal-affine-reflection.types.ts";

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
 * Pure deterministic implementation of the Reciprocal Affine Reflection cipher (Atbash).
 * Operates over modular quotient Ring Z/mZ (default m = 22 for classical Hebrew).
 *
 * Mathematical Foundations:
 * 1. Involutory Affine Reflection:
 *    For symbol ordinal $w_j \in \mathbb{Z}/m\mathbb{Z}$ ($0 \dots m - 1$):
 *    $$c_j \equiv ((m - 1) - w_j) \pmod m$$
 *    For classical Hebrew ($m = 22$):
 *    $$c_j \equiv (21 - w_j) \pmod{22}$$
 *
 * 2. Involution Theorem Proof:
 *    $$f(f(x)) = (m - 1) - ((m - 1) - x) = x \quad \forall x \in [0, m - 1]$$
 *    Thus, encryption and decryption are identical self-reciprocal operations ($f \equiv f^{-1}$).
 *
 * 3. Disjoint Partitioning:
 *    Partitions the alphabet of even length $m$ into exactly $m / 2$ disjoint reciprocal pairs
 *    (e.g. א $\leftrightarrow$ ת, ב $\leftrightarrow$ ש, etc. for $m = 22$).
 *
 * Complexity:
 * - Time Complexity: O(N) where N is input length.
 * - Space Complexity: O(N) for allocating frozen results.
 *
 * @example
 * ```typescript
 * import { ReciprocalAffineReflectionCipher } from "./reciprocal-affine-reflection.ts";
 *
 * const atbash = new ReciprocalAffineReflectionCipher();
 * const ciphertext = atbash.transform("ששך"); // "בבל" (Jeremiah 25:26)
 * const decrypted = atbash.transform(ciphertext); // "ששכ"
 * ```
 */
export class ReciprocalAffineReflectionCipher
  implements ReciprocalAffineReflectionCipherInterface
{
  /**
   * Modulus m of the alphabet quotient ring Z/mZ.
   */
  readonly modulus: number;

  /**
   * Active alphabet table mapping ring residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Immutable array of all disjoint reflection pairs formed across the alphabet.
   */
  readonly pairs: readonly AtbashPair[];

  /**
   * Involutory invariant guarantee flag. Always true for affine reflection.
   */
  readonly isInvolution: boolean = true;

  /**
   * Instantiates a new ReciprocalAffineReflectionCipher from an optional modulus.
   *
   * @param modulus Alphabet ring modulus m (defaults to 22 for classical Hebrew).
   */
  constructor(modulus?: number);

  /**
   * Instantiates a new ReciprocalAffineReflectionCipher from a configuration options object.
   *
   * @param options Configuration options specifying modulus and custom alphabet.
   */
  constructor(options?: AtbashOptions);

  /**
   * Internal constructor implementation.
   *
   * @param modulusOrOptions Numerical modulus or options configuration record.
   * @throws {InvalidModulusError} If modulus is less than 2, non-integer, or non-finite.
   */
  constructor(modulusOrOptions?: number | AtbashOptions) {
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
      resolvedModulus < 2
    ) {
      throw new InvalidModulusError({
        message: `Alphabet size (modulus) must be an integer >= 2, received ${String(resolvedModulus)}`,
        modulus:
          typeof resolvedModulus === "number" && Number.isFinite(resolvedModulus)
            ? resolvedModulus
            : 0,
      });
    }

    this.modulus = resolvedModulus;

    if (customAlphabet) {
      this.alphabet = Object.freeze([...customAlphabet]);
    } else if (resolvedModulus === 22) {
      this.alphabet = STANDARD_HEBREW_ALPHABET_22;
    } else {
      const generated: string[] = [];
      for (let i = 0; i < resolvedModulus; i++) {
        generated.push(
          STANDARD_HEBREW_ALPHABET_22[i] ?? String.fromCharCode(65 + (i % 26))
        );
      }
      this.alphabet = Object.freeze(generated);
    }

    const pairCount = Math.floor(this.modulus / 2);
    const computedPairs: AtbashPair[] = [];

    for (let i = 0; i < pairCount; i++) {
      const j = this.modulus - 1 - i;
      const pair: AtbashPair = Object.freeze({
        indexA: i,
        indexB: j,
        charA: this.alphabet[i] ?? String(i),
        charB: this.alphabet[j] ?? String(j),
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
   * Enables `for (const pair of cipher)` and `[...cipher]` syntax yielding all reflection pairs.
   *
   * @returns Iterator over all disjoint AtbashPair elements.
   *
   * @example
   * ```typescript
   * for (const pair of cipher) {
   *   console.log(`${pair.charA} <-> ${pair.charB}`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<AtbashPair> {
    return this.pairs[Symbol.iterator]();
  }

  /**
   * Computes the reflected index for an arbitrary integer in Ring Z/mZ.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$f(n) = (( (m - 1) - n ) \pmod m + m) \pmod m$$
   *
   * Mathematical Invariants:
   * - Involutory: `getReflectedIndex(getReflectedIndex(n)) === safeMod(n)`
   * - Symmetry: `getReflectedIndex(0) === modulus - 1`
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative reflected residue in [0, modulus - 1].
   *
   * @example
   * ```typescript
   * cipher.getReflectedIndex(0);  // 21 (א -> ת)
   * cipher.getReflectedIndex(21); // 0  (ת -> א)
   * cipher.getReflectedIndex(-1); // 0
   * ```
   */
  getReflectedIndex(index: number): number {
    return this.safeMod((this.modulus - 1) - index);
  }

  /**
   * Reflects a text string under the reciprocal affine involution.
   *
   * Algorithmic Logic:
   * 1. If `stripWhitespace` is true, removes all whitespace characters from input.
   * 2. For each character:
   *    - Normalizes Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters (כ, מ, נ, פ, צ).
   *    - Locates the character index in the active alphabet.
   *    - If present, reflects index via `(m - 1) - index` and looks up reflected character.
   *    - If absent, preserves character untouched (whitespace, punctuation, numbers).
   * 3. If `formatSofit` is true, converts terminal base letters (כ, מ, נ, פ, צ)
   *    at word boundaries to their proper final forms (ך, ם, ן, ף, ץ).
   *
   * @param input Plaintext or ciphertext string.
   * @param options Optional orthographic transformation flags (sofit formatting, whitespace stripping).
   * @returns Involutively reflected string.
   *
   * @example
   * ```typescript
   * cipher.transform("ששך"); // "בבל" (Jeremiah 25:26)
   * cipher.transform("לב קמי", { stripWhitespace: true, formatSofit: true }); // "כשדים" (Jeremiah 51:1)
   * ```
   */
  transform(input: string, options?: AtbashTransformOptions): string {
    if (typeof input !== "string" || input.length === 0) {
      return "";
    }

    const workingInput = options?.stripWhitespace
      ? input.replace(/\s+/g, "")
      : input;

    let reflected = "";
    for (let i = 0; i < workingInput.length; i++) {
      const rawChar = workingInput[i];
      if (!rawChar) continue;

      const baseChar = SOFIT_TO_BASE_MAP[rawChar] ?? rawChar;
      const idx = this.alphabet.indexOf(baseChar);

      if (idx === -1) {
        reflected += rawChar;
      } else {
        const reflectedIdx = this.getReflectedIndex(idx);
        reflected += this.alphabet[reflectedIdx] ?? rawChar;
      }
    }

    if (options?.formatSofit) {
      const chars = reflected.split("");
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

    return reflected;
  }

  /**
   * Reflects a numerical residue vector under the modular involution.
   * Formula: $c_j = ((m - 1) - w_j \pmod m + m) \pmod m$.
   *
   * @param input Numerical residue vector.
   * @returns Deeply frozen transformed numerical residue vector.
   *
   * @example
   * ```typescript
   * cipher.transformVector([0, 1, 2]); // [21, 20, 19]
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
      result[i] = this.getReflectedIndex(val);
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
   * const word = new CipherWord([20, 20, 10]);
   * const reflected = cipher.transformWord(word); // CipherWord([1, 1, 11])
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
  encrypt(input: string, options?: AtbashTransformOptions): string;
  encrypt(input: readonly number[]): readonly number[];
  encrypt(
    input: string | readonly number[],
    options?: AtbashTransformOptions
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
  decrypt(input: string, options?: AtbashTransformOptions): string;
  decrypt(input: readonly number[]): readonly number[];
  decrypt(
    input: string | readonly number[],
    options?: AtbashTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.transform(input, options);
    }
    return this.transformVector(input);
  }

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Summary string e.g. "ReciprocalAffineReflectionCipher(modulus=22, pairs=11, involution=true)".
   */
  toString(): string {
    return `ReciprocalAffineReflectionCipher(modulus=${this.modulus}, pairs=${this.pairs.length}, involution=true)`;
  }

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      modulus: this.modulus,
      pairsCount: this.pairs.length,
      isInvolution: this.isInvolution,
      pairs: this.pairs,
    });
  }
}

/**
 * Historical and cryptanalytic alias for `ReciprocalAffineReflectionCipher`.
 */
export const AtbashCipher = ReciprocalAffineReflectionCipher;

/**
 * Type alias for `ReciprocalAffineReflectionCipher`.
 */
export type AtbashCipher = ReciprocalAffineReflectionCipher;

/**
 * Standalone pure functional helper executing reciprocal affine reflection (Atbash).
 *
 * @param input Text string or numerical residue vector.
 * @param options Optional configuration specifying modulus and custom alphabet.
 * @returns Reflected text string or deeply frozen numerical residue vector.
 *
 * @example
 * ```typescript
 * reciprocalAffineReflection("ששך"); // "בבל"
 * reciprocalAffineReflection([20, 20, 10]); // [1, 1, 11]
 * ```
 */
export function reciprocalAffineReflection(
  input: string,
  options?: AtbashOptions
): string;
export function reciprocalAffineReflection(
  input: readonly number[],
  options?: AtbashOptions
): readonly number[];
export function reciprocalAffineReflection(
  input: string | readonly number[],
  options?: AtbashOptions
): string | readonly number[];
export function reciprocalAffineReflection(
  input: string | readonly number[],
  options?: AtbashOptions
): string | readonly number[] {
  const cipher = new ReciprocalAffineReflectionCipher(options);
  if (typeof input === "string") {
    return cipher.transform(input);
  }
  return cipher.transformVector(input);
}

/**
 * Historical shorthand alias for `reciprocalAffineReflection`.
 */
export const atbash = reciprocalAffineReflection;
