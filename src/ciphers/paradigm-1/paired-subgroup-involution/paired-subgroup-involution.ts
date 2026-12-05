import {
  InvalidModulusError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";
import type {
  SubgroupPair,
  AchbiOptions,
  AchbiTransformOptions,
  PairedSubgroupInvolutionCipherInterface,
} from "./paired-subgroup-involution.types.ts";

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
 * Canonical Classical Hebrew Achbi transposition pairs:
 * Subgroup 1 ($G_1$): [0, 7] (א <-> ח), [1, 8] (ב <-> ט), [2, 9] (ג <-> י), [3, 10] (ד <-> כ), [4, 6] (ה <-> ז)
 * Subgroup 2 ($G_2$): [11, 18] (ל <-> ק), [12, 19] (מ <-> ר), [13, 20] (נ <-> ש), [14, 21] (ס <-> ת), [15, 17] (ע <-> צ)
 */
export const CANONICAL_ACHBI_PAIRS: readonly (readonly [number, number])[] = Object.freeze([
  Object.freeze([0, 7] as const),
  Object.freeze([1, 8] as const),
  Object.freeze([2, 9] as const),
  Object.freeze([3, 10] as const),
  Object.freeze([4, 6] as const),
  Object.freeze([11, 18] as const),
  Object.freeze([12, 19] as const),
  Object.freeze([13, 20] as const),
  Object.freeze([14, 21] as const),
  Object.freeze([15, 17] as const),
]);

/**
 * Canonical Classical Hebrew Achbi invariant fixed points:
 * Index 5 (ו) and Index 16 (פ) remain strictly fixed ($\pi(c) = c$).
 */
export const CANONICAL_ACHBI_FIXED_POINTS: readonly number[] = Object.freeze([5, 16]);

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
 * Pure deterministic implementation of the Paired Subgroup Involution cipher (Achbi / אחב״ט / אחבי).
 *
 * Mathematical Foundations:
 * 1. Paired Subgroup Partition:
 *    The alphabet of size $m = 22$ is partitioned into two 11-letter halves:
 *    $G_1 = \{0 \dots 10\}$ and $G_2 = \{11 \dots 21\}$.
 *    Within each subgroup, letters are paired in symmetric transpositions with the median element fixed:
 *    - In $G_1$: $0 \leftrightarrow 7, 1 \leftrightarrow 8, 2 \leftrightarrow 9, 3 \leftrightarrow 10, 4 \leftrightarrow 6$, with $5$ fixed.
 *    - In $G_2$: $11 \leftrightarrow 18, 12 \leftrightarrow 19, 13 \leftrightarrow 20, 14 \leftrightarrow 21, 15 \leftrightarrow 17$, with $16$ fixed.
 *
 * 2. Involution Theorem Proof:
 *    Every mapping consists of disjoint 2-cycles $(a_i, b_i)$ and 1-cycles $(c_j)$:
 *    $$\pi = \prod_{i} (a_i \, b_i) \prod_{j} (c_j)$$
 *    Because disjoint transpositions commute and satisfy $(a \, b)^2 = \text{id}$:
 *    $$\pi(\pi(x)) = x \quad \forall x \in \mathbb{Z}/m\mathbb{Z}$$
 *    Consequently, encryption and decryption are identical operations.
 *
 * Complexity:
 * - Time Complexity: O(N) where N is input length.
 * - Space Complexity: O(N) for allocating frozen results.
 *
 * @example
 * ```typescript
 * import { PairedSubgroupInvolutionCipher } from "./paired-subgroup-involution.ts";
 *
 * const achbi = new PairedSubgroupInvolutionCipher();
 * const ciphertext = achbi.transform("אחבי"); // "חאטג"
 * const recovered = achbi.transform(ciphertext); // "אחבי"
 * ```
 */
export class PairedSubgroupInvolutionCipher
  implements PairedSubgroupInvolutionCipherInterface
{
  /**
   * Modulus m of the alphabet quotient ring Z/mZ.
   */
  readonly modulus: number;

  /**
   * Immutable array of all disjoint subgroup transposition pairs formed across the alphabet.
   */
  readonly pairs: readonly SubgroupPair[];

  /**
   * Immutable array of all invariant fixed point indices that map strictly to themselves.
   */
  readonly fixedPoints: readonly number[];

  /**
   * Mathematical involution invariant guarantee flag. Always true for PairedSubgroupInvolutionCipher.
   */
  readonly isInvolution: boolean = true;

  /**
   * Active alphabet table mapping ring residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Internal permutation lookup table mapping residue x to permuted residue pi(x).
   */
  private readonly permutationMap: readonly number[];

  /**
   * Flag indicating whether this instance uses canonical Hebrew Achbi pairings.
   */
  private readonly isCanonicalHebrew: boolean;

  /**
   * Instantiates a new PairedSubgroupInvolutionCipher from an optional modulus.
   *
   * @param modulus Alphabet ring modulus m (defaults to 22 for canonical Hebrew Achbi).
   * @throws {InvalidModulusError} If modulus is less than 2, non-integer, or non-finite.
   */
  constructor(modulus?: number);

  /**
   * Instantiates a new PairedSubgroupInvolutionCipher from a configuration options object.
   *
   * @param options Configuration options specifying modulus, custom pairs, and alphabet.
   * @throws {InvalidModulusError} If modulus is less than 2, non-integer, or non-finite.
   * @throws {VectorDimensionMismatchError} If custom pairs have invalid dimensions, self-loops, or duplicate conflicts.
   * @throws {UnmappedNumberError} If custom pair indices are out of bounds for the modulus.
   */
  constructor(options?: AchbiOptions);

  /**
   * Internal constructor implementation.
   *
   * @param modulusOrOptions Numerical modulus or options configuration record.
   */
  constructor(modulusOrOptions?: number | AchbiOptions) {
    let resolvedModulus: number;
    let customAlphabet: readonly string[] | undefined;
    let customPairs: readonly (readonly [number, number])[] | undefined;

    if (typeof modulusOrOptions === "object" && modulusOrOptions !== null) {
      resolvedModulus = modulusOrOptions.modulus ?? 22;
      customAlphabet = modulusOrOptions.alphabet;
      customPairs = modulusOrOptions.customPairs;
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
        message: `Modulus must be an integer >= 2, received ${String(resolvedModulus)}`,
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

    const perm = new Array<number>(resolvedModulus);
    for (let i = 0; i < resolvedModulus; i++) {
      perm[i] = i;
    }

    const computedPairs: SubgroupPair[] = [];
    const half = Math.ceil(resolvedModulus / 2);

    if (customPairs !== undefined) {
      this.isCanonicalHebrew = false;

      if (!Array.isArray(customPairs)) {
        throw new VectorDimensionMismatchError({
          message: "customPairs must be an array of pair tuples [indexA, indexB]",
          expectedLength: 1,
          actualLength: 0,
        });
      }

      const seen = new Set<number>();

      for (let p = 0; p < customPairs.length; p++) {
        const pair = customPairs[p];
        if (!Array.isArray(pair) || pair.length !== 2) {
          throw new VectorDimensionMismatchError({
            message: `Each pair in customPairs must be a tuple of 2 indices [indexA, indexB], received index ${p}`,
            expectedLength: 2,
            actualLength: Array.isArray(pair) ? pair.length : 0,
          });
        }

        const a = pair[0];
        const b = pair[1];

        if (
          typeof a !== "number" ||
          !Number.isInteger(a) ||
          a < 0 ||
          a >= resolvedModulus
        ) {
          throw new UnmappedNumberError({
            message: `Pair index ${String(a)} is out of bounds for modulus ${resolvedModulus}`,
            value: typeof a === "number" ? a : NaN,
          });
        }

        if (
          typeof b !== "number" ||
          !Number.isInteger(b) ||
          b < 0 ||
          b >= resolvedModulus
        ) {
          throw new UnmappedNumberError({
            message: `Pair index ${String(b)} is out of bounds for modulus ${resolvedModulus}`,
            value: typeof b === "number" ? b : NaN,
          });
        }

        if (a === b) {
          throw new VectorDimensionMismatchError({
            message: `Self-loop pair [${a}, ${b}] is invalid; fixed points must not be specified as transposition pairs`,
            expectedLength: 2,
            actualLength: 1,
          });
        }

        if (seen.has(a) || seen.has(b)) {
          throw new VectorDimensionMismatchError({
            message: `Conflicting mapping in customPairs for index ${a} or ${b}`,
            expectedLength: 1,
            actualLength: 2,
          });
        }

        seen.add(a);
        seen.add(b);

        perm[a] = b;
        perm[b] = a;

        const subgroup: 1 | 2 =
          a < half && b < half ? 1 : a >= half && b >= half ? 2 : a < half ? 1 : 2;

        computedPairs.push(
          Object.freeze({
            indexA: a,
            indexB: b,
            charA: this.alphabet[a] ?? String(a),
            charB: this.alphabet[b] ?? String(b),
            subgroup,
          })
        );
      }
    } else if (resolvedModulus === 22) {
      this.isCanonicalHebrew = true;

      for (const [a, b] of CANONICAL_ACHBI_PAIRS) {
        perm[a] = b;
        perm[b] = a;

        const subgroup: 1 | 2 = a < half ? 1 : 2;
        computedPairs.push(
          Object.freeze({
            indexA: a,
            indexB: b,
            charA: this.alphabet[a] ?? String(a),
            charB: this.alphabet[b] ?? String(b),
            subgroup,
          })
        );
      }
    } else {
      this.isCanonicalHebrew = false;
      // Default even partition transposition if modulus is not 22
      const subgroupSize = Math.floor(resolvedModulus / 2);
      for (let i = 0; i < subgroupSize; i += 2) {
        if (i + 1 < subgroupSize) {
          const a = i;
          const b = i + 1;
          perm[a] = b;
          perm[b] = a;
          computedPairs.push(
            Object.freeze({
              indexA: a,
              indexB: b,
              charA: this.alphabet[a] ?? String(a),
              charB: this.alphabet[b] ?? String(b),
              subgroup: 1,
            })
          );
        }
      }
      for (let i = subgroupSize; i < resolvedModulus; i += 2) {
        if (i + 1 < resolvedModulus) {
          const a = i;
          const b = i + 1;
          perm[a] = b;
          perm[b] = a;
          computedPairs.push(
            Object.freeze({
              indexA: a,
              indexB: b,
              charA: this.alphabet[a] ?? String(a),
              charB: this.alphabet[b] ?? String(b),
              subgroup: 2,
            })
          );
        }
      }
    }

    this.permutationMap = Object.freeze(perm);
    this.pairs = Object.freeze(computedPairs);

    const computedFixedPoints: number[] = [];
    for (let i = 0; i < resolvedModulus; i++) {
      if (this.permutationMap[i] === i) {
        computedFixedPoints.push(i);
      }
    }
    this.fixedPoints = Object.freeze(computedFixedPoints);
  }

  /**
   * Static factory method creating a PairedSubgroupInvolutionCipher from custom subgroup pairs.
   *
   * @param pairs Array of paired index tuples [indexA, indexB].
   * @param modulus Optional modulus (defaults to 22).
   * @param alphabet Optional custom alphabet character array.
   * @returns Configured PairedSubgroupInvolutionCipher instance.
   *
   * @example
   * ```typescript
   * const cipher = PairedSubgroupInvolutionCipher.fromSubgroupPairs([
   *   [0, 7], [1, 8], [2, 9], [3, 10], [4, 6]
   * ]);
   * ```
   */
  static fromSubgroupPairs(
    pairs: readonly (readonly [number, number])[],
    modulus = 22,
    alphabet?: readonly string[]
  ): PairedSubgroupInvolutionCipher {
    return new PairedSubgroupInvolutionCipher({
      customPairs: pairs,
      modulus,
      alphabet,
    });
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
   * Enables `for (const pair of cipher)` and `[...cipher]` syntax yielding all SubgroupPair objects.
   *
   * @returns Iterator over all SubgroupPair elements.
   *
   * @example
   * ```typescript
   * for (const pair of cipher) {
   *   console.log(`${pair.charA} <-> ${pair.charB}`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<SubgroupPair> {
    return this.pairs[Symbol.iterator]();
  }

  /**
   * Computes the permuted residue index for an arbitrary integer in Ring Z/mZ.
   * Adheres strictly to safe ring modulo arithmetic:
   * $$\pi(n) = \pi(((n \pmod m) + m) \pmod m)$$
   *
   * Mathematical Invariants:
   * - Involutory: `getPermutedIndex(getPermutedIndex(n)) === safeMod(n)`
   * - Fixed points: `getPermutedIndex(5) === 5` (for canonical Achbi)
   *
   * @param index Arbitrary integer index.
   * @returns Non-negative permuted residue in [0, modulus - 1].
   *
   * @example
   * ```typescript
   * cipher.getPermutedIndex(0);  // 7 (א -> ח)
   * cipher.getPermutedIndex(7);  // 0 (ח -> א)
   * cipher.getPermutedIndex(5);  // 5 (ו -> ו fixed point)
   * cipher.getPermutedIndex(-1); // 14 (safeMod(-1) = 21 -> 14)
   * ```
   */
  getPermutedIndex(index: number): number {
    const normalized = this.safeMod(index);
    return this.permutationMap[normalized] ?? normalized;
  }

  /**
   * Transforms a text string under the paired subgroup involution.
   *
   * Algorithmic Logic:
   * 1. If `stripWhitespace` is true, removes all whitespace characters from input.
   * 2. For each character:
   *    - Normalizes Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters (כ, מ, נ, פ, צ).
   *    - Locates the character index in the active alphabet (case-preserving for Latin alphabets).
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
   * cipher.transform("אחבי"); // "חאטג"
   * cipher.transform("חאטג"); // "אחבי"
   * ```
   */
  transform(input: string, options?: AchbiTransformOptions): string {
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
        const permutedIdx = this.getPermutedIndex(idx);
        let mappedChar = this.alphabet[permutedIdx] ?? rawChar;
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
   * Transforms a numerical residue vector under the paired subgroup involution.
   * Negative values are safely reduced via Ring Z/mZ Euclidean modulo.
   *
   * @param input Numerical residue vector.
   * @returns Deeply frozen transformed numerical residue vector.
   *
   * @example
   * ```typescript
   * cipher.transformVector([0, 7]); // [7, 0]
   * cipher.transformVector([5, 16]); // [5, 16] (fixed points)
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
   * const word = new CipherWord([0, 7]);
   * const transformed = cipher.transformWord(word); // CipherWord([7, 0])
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
  encrypt(input: string, options?: AchbiTransformOptions): string;
  encrypt(input: readonly number[]): readonly number[];
  encrypt(
    input: string | readonly number[],
    options?: AchbiTransformOptions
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
  decrypt(input: string, options?: AchbiTransformOptions): string;
  decrypt(input: readonly number[]): readonly number[];
  decrypt(
    input: string | readonly number[],
    options?: AchbiTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.transform(input, options);
    }
    return this.transformVector(input);
  }

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Diagnostic summary string e.g. "PairedSubgroupInvolutionCipher(pairs=10, fixedPoints=[5, 16], name='Achbi')".
   */
  toString(): string {
    const name = this.isCanonicalHebrew ? "Achbi" : "PairedSubgroupInvolution";
    return `PairedSubgroupInvolutionCipher(pairs=${this.pairs.length}, fixedPoints=[${this.fixedPoints.join(", ")}], name='${name}')`;
  }

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      modulus: this.modulus,
      isInvolution: this.isInvolution,
      pairsCount: this.pairs.length,
      pairs: this.pairs,
      fixedPoints: this.fixedPoints,
    });
  }
}

/**
 * Historical and cryptanalytic alias for `PairedSubgroupInvolutionCipher`.
 */
export const AchbiCipher = PairedSubgroupInvolutionCipher;

/**
 * Type alias for `PairedSubgroupInvolutionCipher`.
 */
export type AchbiCipher = PairedSubgroupInvolutionCipher;

/**
 * Standalone pure functional helper executing paired subgroup involution (Achbi / אחב״ט / אחבי).
 *
 * @param input Text string or numerical residue vector.
 * @param options Optional configuration specifying modulus, custom pairs, and transformation flags.
 * @returns Transformed text string or deeply frozen numerical residue vector.
 *
 * @example
 * ```typescript
 * pairedSubgroupInvolution("אחבי"); // "חאטג"
 * pairedSubgroupInvolution([0, 7]); // [7, 0]
 * ```
 */
export function pairedSubgroupInvolution(
  input: string,
  options?: AchbiOptions & AchbiTransformOptions
): string;
export function pairedSubgroupInvolution(
  input: readonly number[],
  options?: AchbiOptions
): readonly number[];
export function pairedSubgroupInvolution(
  input: string | readonly number[],
  options?: AchbiOptions & AchbiTransformOptions
): string | readonly number[];
export function pairedSubgroupInvolution(
  input: string | readonly number[],
  options?: AchbiOptions & AchbiTransformOptions
): string | readonly number[] {
  const cipher = new PairedSubgroupInvolutionCipher(options);
  if (typeof input === "string") {
    return cipher.transform(input, options);
  }
  return cipher.transformVector(input);
}

/**
 * Historical shorthand alias for `pairedSubgroupInvolution`.
 */
export const achbi = pairedSubgroupInvolution;
