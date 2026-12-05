import { Schema } from "effect";
import { InvalidModulusError } from "../../../domain/errors/index.ts";
import { CipherWord, type CipherWordInterface } from "../../../core/cipher-word/index.ts";
import {
  OverlappingPairError,
  UnmappedSymbolError,
  type PairwiseOptions,
  type PairwiseTransformOptions,
  type PairwisePartitionInvolutionCipherInterface,
} from "./pairwise-partition-involution.types.ts";

export { OverlappingPairError, UnmappedSymbolError };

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
 * Safe Euclidean modulo helper for arbitrary modulus m >= 2.
 * Evaluates `((n % m) + m) % m` to guarantee a non-negative residue in [0, m - 1].
 *
 * @param n Arbitrary integer.
 * @param m Order of the residue ring Z/mZ.
 * @returns Non-negative residue in [0, m - 1].
 */
function safeMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Pairwise Partition Involution Cipher (Kama Sutra / Ring Z/mZ).
 *
 * In the 50-step deciphering lifecycle (Step 36 of Paradigm 1: Monoalphabetic & Modular Involutions),
 * this component generalizes pairwise reciprocal substitutions originally documented in the 4th-century CE
 * Kama Sutra of Vatsyayana. Given an arbitrary disjoint partition of alphabet characters or ring ordinals
 * into pairs $\{(a_1, b_1), \dots, (a_k, b_k)\}$, it constructs an involutory permutation $\pi$ where:
 *
 * $$\pi(x) = \begin{cases} b_i & \text{if } x = a_i \\ a_i & \text{if } x = b_i \\ x & \text{otherwise} \end{cases}$$
 *
 * Involution Invariant:
 * Because every pair forms a disjoint 2-cycle $(a_i \; b_i)$, the mapping satisfies:
 * $$\pi(\pi(x)) = x \quad \forall x$$
 * Consequently, encryption and decryption are functionally identical operations.
 *
 * @example
 * ```typescript
 * const pairs = [["א", "ש"], ["ב", "ת"]] as const;
 * const cipher = new PairwisePartitionInvolutionCipher(pairs);
 * const ciphertext = cipher.transform("אב"); // "שת"
 * const recovered = cipher.transform(ciphertext); // "אב"
 * ```
 */
export class PairwisePartitionInvolutionCipher<T extends string | number = string | number>
  implements PairwisePartitionInvolutionCipherInterface<T>
{
  public readonly pairs: readonly (readonly [T, T])[];
  public readonly pairCount: number;
  public readonly isInvolution: boolean = true;
  public readonly modulus: number;
  public readonly unmappedFallback: "identity" | "throw";
  public readonly alphabet: readonly string[];

  private readonly strMap: Map<string, string> = new Map();
  private readonly numMap: Map<number, number> = new Map();

  /**
   * Initializes a new PairwisePartitionInvolutionCipher instance.
   *
   * Mathematical Algorithm:
   * 1. Validates modulus $m \ge 2$, ensuring it is an integer and finite.
   * 2. When `strictDisjointCheck` is enabled (default true):
   *    - Asserts $a \ne b$ for every pair $(a, b)$ (no self-loops).
   *    - Asserts $\{a_i, b_i\} \cap \{a_j, b_j\} = \emptyset$ for $i \ne j$ (disjoint subsets).
   * 3. Constructs bidirectional symmetric maps:
   *    - String mapping: $a \mapsto b$ and $b \mapsto a$.
   *    - Residue ring mapping: $a \pmod m \mapsto b \pmod m$ and vice-versa.
   *    - Automatic isomorphic cross-table linking between characters and numerical residues.
   * 4. Deeply freezes the pair configuration for immutable safety.
   *
   * @param pairs Immutable array of disjoint transposition pairs (strings or numbers).
   * @param options Optional configuration parameters (strictDisjointCheck, unmappedFallback, modulus, alphabet).
   * @throws {InvalidModulusError} If modulus is less than 2, non-integer, or non-finite.
   * @throws {OverlappingPairError} If strictDisjointCheck is true and symbols overlap or self-loop.
   */
  public constructor(
    pairs: readonly (readonly [T, T])[],
    options?: PairwiseOptions
  ) {
    const mod = options?.modulus ?? 22;
    if (!Number.isInteger(mod) || !Number.isFinite(mod) || mod < 2) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${mod}`,
        modulus: mod,
      });
    }

    this.modulus = mod;
    this.unmappedFallback = options?.unmappedFallback ?? "identity";
    this.alphabet = Object.freeze(
      options?.alphabet
        ? [...options.alphabet]
        : mod === 22
        ? [...STANDARD_HEBREW_ALPHABET_22]
        : []
    );

    const strictDisjointCheck = options?.strictDisjointCheck ?? true;
    const seenSymbols = new Set<string | number>();

    const frozenPairs: (readonly [T, T])[] = [];

    for (const pair of pairs) {
      const [a, b] = pair;

      if (strictDisjointCheck) {
        if (a === b) {
          throw new OverlappingPairError({
            message: `Symbol '${String(a)}' is paired with itself (self-loop violation)`,
            symbol: a,
            firstPair: pair,
          });
        }
        if (seenSymbols.has(a)) {
          throw new OverlappingPairError({
            message: `Symbol '${String(a)}' appears in multiple disjoint pairs`,
            symbol: a,
            conflictingPair: pair,
          });
        }
        if (seenSymbols.has(b)) {
          throw new OverlappingPairError({
            message: `Symbol '${String(b)}' appears in multiple disjoint pairs`,
            symbol: b,
            conflictingPair: pair,
          });
        }
        seenSymbols.add(a);
        seenSymbols.add(b);
      }

      frozenPairs.push(Object.freeze([a, b] as const));

      if (typeof a === "string" && typeof b === "string") {
        this.strMap.set(a, b);
        this.strMap.set(b, a);

        if (this.alphabet.length > 0) {
          const idxA = this.alphabet.indexOf(a);
          const idxB = this.alphabet.indexOf(b);
          if (idxA !== -1 && idxB !== -1) {
            const rA = safeMod(idxA, this.modulus);
            const rB = safeMod(idxB, this.modulus);
            this.numMap.set(rA, rB);
            this.numMap.set(rB, rA);
          }
        }
      } else if (typeof a === "number" && typeof b === "number") {
        const rA = safeMod(a, this.modulus);
        const rB = safeMod(b, this.modulus);
        this.numMap.set(rA, rB);
        this.numMap.set(rB, rA);

        if (this.alphabet.length > 0 && rA < this.alphabet.length && rB < this.alphabet.length) {
          const charA = this.alphabet[rA];
          const charB = this.alphabet[rB];
          if (charA !== undefined && charB !== undefined) {
            this.strMap.set(charA, charB);
            this.strMap.set(charB, charA);
          }
        }
      }
    }

    this.pairs = Object.freeze(frozenPairs);
    this.pairCount = this.pairs.length;
  }

  /**
   * Factory constructor initializing a PairwisePartitionInvolutionCipher from numerical residue pairs.
   *
   * Mathematical Guarantee:
   * Maps numerical tuples $[a, b] \in (\mathbb{Z}/m\mathbb{Z})^2$ into reciprocal 2-cycles.
   *
   * @param pairs Immutable array of numerical residue index pairs.
   * @param modulus Order of the residue ring Z/mZ (default 22).
   * @param options Optional configuration parameters.
   * @returns Configured PairwisePartitionInvolutionCipher instance.
   *
   * @example
   * ```typescript
   * const numPairs = [[0, 20], [1, 21]] as const;
   * const cipher = PairwisePartitionInvolutionCipher.fromNumericalPairs(numPairs, 22);
   * ```
   */
  public static fromNumericalPairs(
    pairs: readonly (readonly [number, number])[],
    modulus: number = 22,
    options?: PairwiseOptions
  ): PairwisePartitionInvolutionCipher<number> {
    return new PairwisePartitionInvolutionCipher<number>(pairs, {
      ...options,
      modulus,
    });
  }

  /**
   * Native iterator yielding each configured partition pair.
   * Enables fluent `for (const [a, b] of cipher)` iteration.
   *
   * Complexity:
   * - Time Complexity: O(K) where K is the number of pairs.
   * - Space Complexity: O(1) auxiliary.
   *
   * @returns Iterator over partition pair tuples.
   *
   * @example
   * ```typescript
   * for (const [a, b] of cipher) {
   *   console.log(`${a} <-> ${b}`);
   * }
   * ```
   */
  public [Symbol.iterator](): Iterator<readonly [T, T]> {
    return this.pairs[Symbol.iterator]();
  }

  /**
   * Transforms a text string under the pairwise partition involution.
   *
   * Algorithmic Steps:
   * 1. If `stripWhitespace` is set, removes all whitespace characters.
   * 2. Iterates across each grapheme character:
   *    - If `normalizeSofit` is active, maps Hebrew final forms to canonical base forms.
   *    - Consults the bidirectional reciprocal map:
   *      - If mapped, replaces with counterpart.
   *      - If unmapped:
   *        - Throws `UnmappedSymbolError` if `unmappedFallback === 'throw'`.
   *        - Keeps original character if `unmappedFallback === 'identity'`.
   *    - If `formatSofit` is active and character occupies a terminal word position, formats to sofit.
   *
   * Complexity:
   * - Time Complexity: O(N) where N is string length.
   * - Space Complexity: O(N) for the transformed output string.
   *
   * @param input Plaintext or ciphertext string.
   * @param options Optional orthographic flags (stripWhitespace, normalizeSofit, formatSofit).
   * @returns Involutively transformed output string.
   * @throws {UnmappedSymbolError} When an unmapped symbol is encountered under throw fallback mode.
   *
   * @example
   * ```typescript
   * cipher.transform("אב"); // "שת"
   * ```
   */
  public transform(input: string, options?: PairwiseTransformOptions): string {
    let text = input;
    if (options?.stripWhitespace) {
      text = text.replace(/\s+/g, "");
    }

    const chars = Array.from(text);
    const result: string[] = [];

    for (let i = 0; i < chars.length; i++) {
      let char = chars[i]!;

      if (options?.normalizeSofit && SOFIT_TO_BASE_MAP[char] !== undefined) {
        char = SOFIT_TO_BASE_MAP[char]!;
      }

      let transformed: string;
      if (this.strMap.has(char)) {
        transformed = this.strMap.get(char)!;
      } else {
        if (this.unmappedFallback === "throw") {
          throw new UnmappedSymbolError({
            message: `Symbol '${char}' has no pairwise partition mapping`,
            symbol: char,
          });
        }
        transformed = char;
      }

      if (options?.formatSofit) {
        const nextChar = chars[i + 1];
        const isTerminal = nextChar === undefined || /\s/.test(nextChar);
        if (isTerminal && BASE_TO_SOFIT_MAP[transformed] !== undefined) {
          transformed = BASE_TO_SOFIT_MAP[transformed]!;
        }
      }

      result.push(transformed);
    }

    return result.join("");
  }

  /**
   * Transforms a numerical residue vector under the pairwise partition involution.
   *
   * Algorithmic Steps:
   * 1. For each integer $n \in \mathbf{w}$:
   *    - Computes safe modular residue $r = ((n \pmod m) + m) \pmod m$.
   *    - Consults the numerical reciprocal map:
   *      - If mapped, replaces with paired counterpart.
   *      - If unmapped:
   *        - Throws `UnmappedSymbolError` if `unmappedFallback === 'throw'`.
   *        - Returns residue $r$ unaltered if `unmappedFallback === 'identity'`.
   * 2. Deeply freezes and returns the resulting vector.
   *
   * Complexity:
   * - Time Complexity: O(N) where N is vector length.
   * - Space Complexity: O(N) for the allocated frozen array.
   *
   * @param input Numerical residue array.
   * @returns Deeply frozen transformed numerical residue array.
   * @throws {UnmappedSymbolError} When an unmapped residue is encountered under throw mode.
   *
   * @example
   * ```typescript
   * cipher.transformVector([0, 1]); // [20, 21]
   * ```
   */
  public transformVector(input: readonly number[]): readonly number[] {
    const transformed: number[] = [];

    for (const val of input) {
      const residue = safeMod(val, this.modulus);

      if (this.numMap.has(residue)) {
        transformed.push(this.numMap.get(residue)!);
      } else {
        if (this.unmappedFallback === "throw") {
          throw new UnmappedSymbolError({
            message: `Residue ${residue} has no pairwise partition mapping in Ring Z/${this.modulus}Z`,
            symbol: residue,
          });
        }
        transformed.push(residue);
      }
    }

    return Object.freeze(transformed);
  }

  /**
   * Transforms a CipherWord domain entity by applying pairwise involution to its numerical vector.
   *
   * Complexity:
   * - Time Complexity: O(N) where N is word length.
   * - Space Complexity: O(N) for the new CipherWord instance.
   *
   * @param word Input CipherWord domain entity.
   * @returns Transformed CipherWord instance.
   *
   * @example
   * ```typescript
   * const word = new CipherWord([0, 1]);
   * const enc = cipher.transformWord(word); // CipherWord([20, 21])
   * ```
   */
  public transformWord<W extends CipherWordInterface>(word: W): W {
    const transformedValues = this.transformVector(word.values);
    return new CipherWord(transformedValues) as unknown as W;
  }

  /**
   * Encrypts plaintext string or numerical vector.
   * Synonymous with `transform` / `transformVector` due to the mathematical involution property ($f \equiv f^{-1}$).
   *
   * @param input Plaintext string.
   * @param options Optional orthographic transformation flags.
   * @returns Ciphertext string.
   */
  public encrypt(input: string, options?: PairwiseTransformOptions): string;
  /**
   * Encrypts numerical residue vector.
   * Synonymous with `transformVector` due to the mathematical involution property.
   *
   * @param input Numerical residue vector.
   * @returns Encrypted numerical residue vector.
   */
  public encrypt(input: readonly number[]): readonly number[];
  public encrypt(
    input: string | readonly number[],
    options?: PairwiseTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.transform(input, options);
    }
    return this.transformVector(input);
  }

  /**
   * Decrypts ciphertext string or numerical vector.
   * Synonymous with `transform` / `transformVector` due to the mathematical involution property ($f \equiv f^{-1}$).
   *
   * @param input Ciphertext string.
   * @param options Optional orthographic transformation flags.
   * @returns Restored plaintext string.
   */
  public decrypt(input: string, options?: PairwiseTransformOptions): string;
  /**
   * Decrypts numerical residue vector.
   * Synonymous with `transformVector` due to the mathematical involution property.
   *
   * @param input Numerical residue vector.
   * @returns Restored numerical residue vector.
   */
  public decrypt(input: readonly number[]): readonly number[];
  public decrypt(
    input: string | readonly number[],
    options?: PairwiseTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.transform(input, options);
    }
    return this.transformVector(input);
  }

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "PairwisePartitionInvolutionCipher(pairs=4, unmapped='identity', modulus=22)".
   *
   * @example
   * ```typescript
   * cipher.toString(); // "PairwisePartitionInvolutionCipher(pairs=2, unmapped='identity', modulus=22)"
   * ```
   */
  public toString(): string {
    return `PairwisePartitionInvolutionCipher(pairs=${this.pairCount}, unmapped='${this.unmappedFallback}', modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   *
   * @example
   * ```typescript
   * const json = cipher.toJSON();
   * console.log(json.pairCount); // 2
   * ```
   */
  public toJSON(): Record<string, unknown> {
    return Object.freeze({
      pairs: this.pairs,
      pairCount: this.pairCount,
      isInvolution: this.isInvolution,
      modulus: this.modulus,
      unmappedFallback: this.unmappedFallback,
    });
  }
}

/**
 * Functional helper executing pairwise partition involution transformation on string text,
 * numerical residue vectors, or CipherWord domain entities.
 *
 * Mathematical Invariant:
 * Evaluates the reciprocal substitution:
 * $$\pi(\pi(x)) \equiv x$$
 *
 * Complexity:
 * - Time Complexity: O(N) where N is input length.
 * - Space Complexity: O(N) for transformed output.
 *
 * @param input String text, numerical residue array, or CipherWord instance.
 * @param pairs Transposition pair tuples configuring the partition.
 * @param options Optional cipher options and transformation flags.
 * @returns Involutively transformed string, vector, or CipherWord.
 *
 * @example
 * ```typescript
 * pairwisePartitionInvolution("אב", [["א", "ש"], ["ב", "ת"]]); // "שת"
 * pairwisePartitionInvolution([0, 1], [[0, 20], [1, 21]]); // [20, 21]
 * ```
 */
export function pairwisePartitionInvolution(
  input: string,
  pairs: readonly (readonly [string, string])[],
  options?: PairwiseOptions & PairwiseTransformOptions
): string;
export function pairwisePartitionInvolution(
  input: readonly number[],
  pairs: readonly (readonly [number, number])[],
  options?: PairwiseOptions
): readonly number[];
export function pairwisePartitionInvolution<W extends CipherWordInterface>(
  input: W,
  pairs: readonly (readonly [number, number])[],
  options?: PairwiseOptions
): W;
export function pairwisePartitionInvolution(
  input: string | readonly number[] | CipherWordInterface,
  pairs: readonly (readonly [string, string])[] | readonly (readonly [number, number])[],
  options?: PairwiseOptions & PairwiseTransformOptions
): string | readonly number[] | CipherWordInterface {
  if (typeof input === "string") {
    const cipher = new PairwisePartitionInvolutionCipher<string>(
      pairs as readonly (readonly [string, string])[],
      options
    );
    return cipher.transform(input, options);
  }

  const numCipher = new PairwisePartitionInvolutionCipher<number>(
    pairs as readonly (readonly [number, number])[],
    options
  );

  if (Array.isArray(input)) {
    return numCipher.transformVector(input);
  }

  // CipherWordInterface branch
  return numCipher.transformWord(input as CipherWordInterface);
}

/**
 * Historical Kama Sutra alias for `pairwisePartitionInvolution`.
 * Documented in the 4th-century CE Kama Sutra of Vatsyayana (*mlecchita vikalpa*).
 */
export const kamaSutra = pairwisePartitionInvolution;
