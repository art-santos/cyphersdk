import { CipherWord } from "../../../core/cipher-word/index.ts";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";
import type {
  DecimalComplementPair,
  AtbahOptions,
  AtbahTransformOptions,
  ComplementaryTensEquivalenceCipherInterface,
} from "./complementary-tens-equivalence.types.ts";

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
 * Standard Classical Hebrew integer gematria values corresponding to alphabet residues 0..21.
 */
export const HEBREW_GEMATRIA_VALUES: readonly number[] = Object.freeze([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400,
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
 * Canonical Classical Hebrew Atbah decimal complement pairs:
 * - Units (sum 10): (א 1, ט 9), (ב 2, ח 8), (ג 3, ז 7), (ד 4, ו 6)
 * - Tens (sum 100): (י 10, צ 90), (כ 20, פ 80), (ל 30, ע 70), (מ 40, ס 60)
 * - Hundreds (sum 500): (ק 100, ת 400), (ר 200, ש 300)
 */
export const CANONICAL_ATBAH_PAIRS: readonly DecimalComplementPair[] = Object.freeze([
  Object.freeze({
    indexA: 0,
    indexB: 8,
    charA: "א",
    charB: "ט",
    gematriaA: 1,
    gematriaB: 9,
    sum: 10 as const,
    tier: "units" as const,
  }),
  Object.freeze({
    indexA: 1,
    indexB: 7,
    charA: "ב",
    charB: "ח",
    gematriaA: 2,
    gematriaB: 8,
    sum: 10 as const,
    tier: "units" as const,
  }),
  Object.freeze({
    indexA: 2,
    indexB: 6,
    charA: "ג",
    charB: "ז",
    gematriaA: 3,
    gematriaB: 7,
    sum: 10 as const,
    tier: "units" as const,
  }),
  Object.freeze({
    indexA: 3,
    indexB: 5,
    charA: "ד",
    charB: "ו",
    gematriaA: 4,
    gematriaB: 6,
    sum: 10 as const,
    tier: "units" as const,
  }),
  Object.freeze({
    indexA: 9,
    indexB: 17,
    charA: "י",
    charB: "צ",
    gematriaA: 10,
    gematriaB: 90,
    sum: 100 as const,
    tier: "tens" as const,
  }),
  Object.freeze({
    indexA: 10,
    indexB: 16,
    charA: "כ",
    charB: "פ",
    gematriaA: 20,
    gematriaB: 80,
    sum: 100 as const,
    tier: "tens" as const,
  }),
  Object.freeze({
    indexA: 11,
    indexB: 15,
    charA: "ל",
    charB: "ע",
    gematriaA: 30,
    gematriaB: 70,
    sum: 100 as const,
    tier: "tens" as const,
  }),
  Object.freeze({
    indexA: 12,
    indexB: 14,
    charA: "מ",
    charB: "ס",
    gematriaA: 40,
    gematriaB: 60,
    sum: 100 as const,
    tier: "tens" as const,
  }),
  Object.freeze({
    indexA: 18,
    indexB: 21,
    charA: "ק",
    charB: "ת",
    gematriaA: 100,
    gematriaB: 400,
    sum: 500 as const,
    tier: "hundreds" as const,
  }),
  Object.freeze({
    indexA: 19,
    indexB: 20,
    charA: "ר",
    charB: "ש",
    gematriaA: 200,
    gematriaB: 300,
    sum: 500 as const,
    tier: "hundreds" as const,
  }),
]);

/**
 * Canonical Classical Hebrew Atbah invariant fixed points:
 * Index 4 (ה, gematria 5) and Index 13 (נ, gematria 50) map strictly to themselves.
 */
export const CANONICAL_ATBAH_FIXED_POINTS: readonly number[] = Object.freeze([4, 13]);

/**
 * Canonical permutation table mapping each residue 0..21 to its Atbah counterpart.
 */
export const CANONICAL_ATBAH_PERMUTATION_TABLE: readonly number[] = Object.freeze([
  8,  // 0: א -> ט
  7,  // 1: ב -> ח
  6,  // 2: ג -> ז
  5,  // 3: ד -> ו
  4,  // 4: ה -> ה (fixed)
  3,  // 5: ו -> ד
  2,  // 6: ז -> ג
  1,  // 7: ח -> ב
  0,  // 8: ט -> א
  17, // 9: י -> צ
  16, // 10: כ -> פ
  15, // 11: ל -> ע
  14, // 12: מ -> ס
  13, // 13: נ -> נ (fixed)
  12, // 14: ס -> מ
  11, // 15: ע -> ל
  10, // 16: פ -> כ
  9,  // 17: צ -> י
  21, // 18: ק -> ת
  20, // 19: ר -> ש
  19, // 20: ש -> ר
  18, // 21: ת -> ק
]);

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
 * Pure deterministic implementation of the Complementary Tens Equivalence cipher (Atbah / אטב״ח).
 *
 * Mathematical Foundations:
 * 1. Decimal Base-10 Equivalence System:
 *    The 22 letters of the Semitic alphabet are partitioned into three decimal gematria tiers:
 *    - Units ($V \in [1, 9]$, Sum = 10): א $\leftrightarrow$ ט, ב $\leftrightarrow$ ח, ג $\leftrightarrow$ ז, ד $\leftrightarrow$ ו, leaving ה (5) fixed.
 *    - Tens ($V \in [10, 90]$, Sum = 100): י $\leftrightarrow$ צ, כ $\leftrightarrow$ פ, ל $\leftrightarrow$ ע, מ $\leftrightarrow$ ס, leaving נ (50) fixed.
 *    - Hundreds ($V \in [100, 400]$, Sum = 500): ק $\leftrightarrow$ ת, ר $\leftrightarrow$ ש.
 *
 * 2. Involution Theorem Proof:
 *    Because all pairs $(x, y)$ satisfy $V(x) + V(y) = S$, swapping is symmetric:
 *    $$f(f(x)) = x \quad \forall x \in \mathbb{Z}/22\mathbb{Z}$$
 *    Consequently, encryption and decryption are identical self-reciprocal operations.
 *
 * Complexity:
 * - Time Complexity: O(N) where N is input length.
 * - Space Complexity: O(N) for allocating frozen results.
 *
 * @example
 * ```typescript
 * import { ComplementaryTensEquivalenceCipher } from "./complementary-tens-equivalence.ts";
 *
 * const atbah = new ComplementaryTensEquivalenceCipher();
 * const ciphertext = atbah.transform("אטבח"); // "טאחב"
 * const recovered = atbah.transform(ciphertext); // "אטבח"
 * ```
 */
export class ComplementaryTensEquivalenceCipher
  implements ComplementaryTensEquivalenceCipherInterface
{
  /**
   * Immutable array of all 10 disjoint decimal complement pairs formed across the 22-letter alphabet.
   */
  readonly pairs: readonly DecimalComplementPair[] = CANONICAL_ATBAH_PAIRS;

  /**
   * Immutable array of all invariant fixed point indices that map strictly to themselves.
   */
  readonly fixedPoints: readonly number[] = CANONICAL_ATBAH_FIXED_POINTS;

  /**
   * Mathematical involution invariant guarantee flag. Always true for ComplementaryTensEquivalenceCipher.
   */
  readonly isInvolution: boolean = true;

  /**
   * Active alphabet table mapping ring residues 0..21 to Hebrew consonantal graphemes.
   */
  readonly alphabet: readonly string[] = STANDARD_HEBREW_ALPHABET_22;

  /**
   * Whether fixed points map to null in isolated complement queries.
   */
  readonly mapFixedPointsToNull: boolean;

  /**
   * Internal permutation lookup table mapping residue x to permuted residue pi(x).
   */
  private readonly permutationMap: readonly number[] = CANONICAL_ATBAH_PERMUTATION_TABLE;

  /**
   * Instantiates a new ComplementaryTensEquivalenceCipher instance.
   *
   * @param options Configuration options specifying fixed point behavior.
   */
  constructor(options?: AtbahOptions) {
    this.mapFixedPointsToNull = options?.mapFixedPointsToNull ?? false;
  }

  /**
   * Native iterator protocol implementation.
   * Enables `for (const pair of cipher)` and `[...cipher]` syntax yielding all 10 DecimalComplementPair objects.
   *
   * @returns Iterator over all DecimalComplementPair elements.
   *
   * @example
   * ```typescript
   * for (const pair of cipher) {
   *   console.log(`${pair.charA} <-> ${pair.charB} (sum=${pair.sum})`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<DecimalComplementPair> {
    return this.pairs[Symbol.iterator]();
  }

  /**
   * Computes the permuted complement residue index for an arbitrary integer in Ring Z/22Z.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$\pi(n) = \pi(((n \pmod{22}) + 22) \pmod{22})$$
   *
   * Mathematical Invariants:
   * - Involutory: `getPermutedIndex(getPermutedIndex(n)) === safeMod22(n)`
   * - Fixed points: `getPermutedIndex(4) === 4` (ה), `getPermutedIndex(13) === 13` (נ)
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative permuted residue in [0, 21].
   *
   * @example
   * ```typescript
   * cipher.getPermutedIndex(0);  // 8 (א -> ט)
   * cipher.getPermutedIndex(8);  // 0 (ט -> א)
   * cipher.getPermutedIndex(4);  // 4 (ה -> ה fixed point)
   * cipher.getPermutedIndex(-1); // 18 (safeMod22(-1) = 21 -> 18)
   * ```
   */
  getPermutedIndex(index: number): number {
    const normalized = safeMod22(index);
    return this.permutationMap[normalized] ?? normalized;
  }

  /**
   * Alias for `getPermutedIndex` providing decimal complement terminology.
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative complement residue in [0, 21].
   */
  getComplementIndex(index: number): number {
    return this.getPermutedIndex(index);
  }

  /**
   * Queries the complement index for an integer residue, respecting the `mapFixedPointsToNull` option.
   * If `mapFixedPointsToNull` is true and index corresponds to a fixed point (4 or 13), returns `null`.
   *
   * @param index Arbitrary integer index.
   * @returns Complement residue in [0, 21], or null if fixed point and mapFixedPointsToNull is true.
   *
   * @example
   * ```typescript
   * cipher.getComplementOrNull(4); // 4 (or null if mapFixedPointsToNull: true)
   * cipher.getComplementOrNull(0); // 8
   * ```
   */
  getComplementOrNull(index: number): number | null {
    const normalized = safeMod22(index);
    if (this.mapFixedPointsToNull && this.fixedPoints.includes(normalized)) {
      return null;
    }
    return this.getPermutedIndex(normalized);
  }

  /**
   * Transforms a text string under the decimal complement involution.
   *
   * Algorithmic Logic:
   * 1. If `stripWhitespace` is true, strips all whitespace characters from input.
   * 2. For each character:
   *    - Normalizes Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters (כ, מ, נ, פ, צ).
   *    - Locates the character index in the active alphabet.
   *    - If present, looks up permuted index via `getPermutedIndex` and maps to alphabet grapheme.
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
   * cipher.transform("אטבח"); // "טאחב"
   * cipher.transform("טאחב"); // "אטבח"
   * ```
   */
  transform(input: string, options?: AtbahTransformOptions): string {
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
      const idx = this.alphabet.indexOf(baseChar);

      if (idx === -1) {
        transformed += rawChar;
      } else {
        const permutedIdx = this.getPermutedIndex(idx);
        transformed += this.alphabet[permutedIdx] ?? rawChar;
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
   * Transforms a numerical residue vector under the decimal complement involution.
   * Negative values are safely reduced via Ring Z/22Z Euclidean modulo.
   *
   * @param input Numerical residue vector.
   * @returns Deeply frozen transformed numerical residue vector.
   *
   * @example
   * ```typescript
   * cipher.transformVector([0, 8]); // [8, 0]
   * cipher.transformVector([4, 13]); // [4, 13] (fixed points)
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
      result[i] = this.getPermutedIndex(val);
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
   * const word = new CipherWord([0, 8]);
   * const transformed = cipher.transformWord(word); // CipherWord([8, 0])
   * ```
   */
  transformWord(word: CipherWord): CipherWord;
  transformWord<T extends CipherWordInterface>(word: T): T;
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
  encrypt(input: string, options?: AtbahTransformOptions): string;
  encrypt(input: readonly number[]): readonly number[];
  encrypt(
    input: string | readonly number[],
    options?: AtbahTransformOptions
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
  decrypt(input: string, options?: AtbahTransformOptions): string;
  decrypt(input: readonly number[]): readonly number[];
  decrypt(
    input: string | readonly number[],
    options?: AtbahTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.transform(input, options);
    }
    return this.transformVector(input);
  }

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Diagnostic summary string e.g. "ComplementaryTensEquivalenceCipher(pairs=10, fixed=[4, 13], name='Atbah')".
   */
  toString(): string {
    return `ComplementaryTensEquivalenceCipher(pairs=${this.pairs.length}, fixed=[${this.fixedPoints.join(", ")}], name='Atbah')`;
  }

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      name: "Atbah",
      modulus: 22,
      isInvolution: this.isInvolution,
      pairsCount: this.pairs.length,
      pairs: this.pairs,
      fixedPoints: this.fixedPoints,
      mapFixedPointsToNull: this.mapFixedPointsToNull,
    });
  }
}

/**
 * Historical and cryptanalytic alias for `ComplementaryTensEquivalenceCipher`.
 */
export const AtbahCipher = ComplementaryTensEquivalenceCipher;

/**
 * Type alias for `ComplementaryTensEquivalenceCipher`.
 */
export type AtbahCipher = ComplementaryTensEquivalenceCipher;

/**
 * Standalone pure functional helper executing complementary tens equivalence (Atbah / אטב״ח).
 *
 * @param input Text string or numerical residue vector.
 * @param options Optional configuration specifying fixed points and transformation flags.
 * @returns Transformed text string or deeply frozen numerical residue vector.
 *
 * @example
 * ```typescript
 * complementaryTensEquivalence("אטבח"); // "טאחב"
 * complementaryTensEquivalence([0, 8]); // [8, 0]
 * ```
 */
export function complementaryTensEquivalence(
  input: string,
  options?: AtbahOptions & AtbahTransformOptions
): string;
export function complementaryTensEquivalence(
  input: readonly number[],
  options?: AtbahOptions
): readonly number[];
export function complementaryTensEquivalence(
  input: string | readonly number[],
  options?: AtbahOptions & AtbahTransformOptions
): string | readonly number[];
export function complementaryTensEquivalence(
  input: string | readonly number[],
  options?: AtbahOptions & AtbahTransformOptions
): string | readonly number[] {
  const cipher = new ComplementaryTensEquivalenceCipher(options);
  if (typeof input === "string") {
    return cipher.transform(input, options);
  }
  return cipher.transformVector(input);
}

/**
 * Historical shorthand alias for `complementaryTensEquivalence`.
 */
export const atbah = complementaryTensEquivalence;
