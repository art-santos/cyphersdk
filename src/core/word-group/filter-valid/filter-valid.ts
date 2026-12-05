/**
 * @file WordGroup Linguistic Filtration Effect Pipeline Integration Implementation
 * @module @geometry/matrix-sdk/core/word-group/filter-valid
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration & Core Domain Matrix Integration)
 *
 * In historical cryptanalysis and paleographic matrix decryption, combinatorial
 * ray-tracing, permutation extraction, and anagram rearrangement generate 2D collections
 * of numerical candidate rows. This module bridges the core domain {@link WordGroup} entity
 * with the Step 42 linguistic filtration cascade:
 *
 * 1. **Numerical Vector Projection ($1 \dots 22$):**
 *    Each 1D {@link CipherWord} vector within the {@link WordGroup} is converted into
 *    its corresponding consonantal Hebrew grapheme string via modular mapping in $\mathbb{Z}/22\mathbb{Z}$.
 * 2. **Multi-Tier Cascade Delegation:**
 *    Passes mapped candidate strings to {@link filterValidWords}, executing Tier 1 (Exact Lexicon),
 *    Tier 2 (Phonetic Soundex), and Tier 3 (AI Evaluation) with short-circuit optimizations.
 * 3. **Immutable Re-composition:**
 *    Surviving words are correlated back to their original {@link CipherWord} representations
 *    and encapsulated into a fresh, deeply immutable {@link WordGroup} instance.
 *
 * ### Architectural Invariants & Guarantees:
 * - **Immutability Invariant:** Original {@link WordGroup} is never mutated; returns a fresh instance.
 * - **Defensive Conversion:** Translates internal numeric letter codes ($1 \dots 22$) to Hebrew graphemes accurately.
 * - **Algorithmic Complexity:** $O(R \times C)$ where $R$ is word count and $C$ is average word length.
 * - **Zero-Any Mandate:** Zero untyped variables or wildcard types.
 * - **Zero-Suppression Mandate:** Zero compiler suppression annotations or linter bypasses.
 */

import { Effect } from "effect";
import { WordGroup } from "../word-group.ts";
import { filterValidWords } from "../../../linguistics/filter-valid-words/index.ts";
import type { CipherWord } from "../../cipher-word/index.ts";
import type { CipherWordInterface } from "../../cipher-word/cipher-word.types.ts";
import type { WordGroupInterface } from "../word-group.types.ts";
import type { HebrewDictionaryService } from "../../../linguistics/lexical-dictionary/lexical-dictionary.types.ts";
import type { AIEvaluatorService, AIEvaluationError } from "../../../linguistics/ai-evaluator/ai-evaluator.types.ts";
import type {
  FilterValidWordGroupFn,
  WordGroupFilterValidOptions,
  SafeModuloRing22Fn,
} from "./filter-valid.types.ts";

/**
 * Standard 22-letter Semitic Hebrew Alphabet ordered from Alef (1) to Tav (22).
 * Index 0 corresponds to Alef ("א"), index 21 corresponds to Tav ("ת").
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Computes canonical non-negative residue in the ring Z/22Z.
 *
 * Mathematical Formula:
 * $$r = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Maps any arbitrary integer coordinate or modular difference onto the 22-letter
 * Hebrew consonant ring $\mathbb{Z}/22\mathbb{Z} = \{0, 1, \dots, 21\}$.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param n Arbitrary integer value (positive, zero, or negative).
 * @returns Canonical non-negative residue in the closed interval $[0, 21]$.
 *
 * @example
 * ```typescript
 * import { safeModuloRing22 } from "./filter-valid.ts";
 *
 * const residue = safeModuloRing22(-1); // 21 (Tav)
 * const wrapped = safeModuloRing22(22); // 0 (Alef)
 * ```
 */
export const safeModuloRing22: SafeModuloRing22Fn = function safeModuloRing22(
  n: number
): number {
  return ((n % 22) + 22) % 22;
};

/**
 * Translates a single 1-based letter code into a Hebrew grapheme character.
 * Uses safe modular arithmetic in Ring Z/22Z for out-of-range values.
 *
 * Mathematical Formula:
 * $$\text{idx} = (((n - 1) \pmod{22} + 22) \pmod{22})$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param code Numeric letter code (1..22).
 * @returns Hebrew grapheme character string.
 *
 * @example
 * ```typescript
 * import { letterCodeToHebrew } from "./filter-valid.ts";
 *
 * const charAlef = letterCodeToHebrew(1);  // "א"
 * const charBet = letterCodeToHebrew(2);   // "ב"
 * const charTav = letterCodeToHebrew(22);  // "ת"
 * const wrapped = letterCodeToHebrew(24);  // "ב"
 * ```
 */
export function letterCodeToHebrew(code: number): string {
  const normalizedIndex = ((Math.trunc(code) - 1) % 22 + 22) % 22;
  return STANDARD_HEBREW_ALPHABET_22[normalizedIndex] ?? "";
}

/**
 * Translates a CipherWord into a Hebrew grapheme string.
 *
 * Iterates through the internal numerical array, projecting each ordinal
 * to its corresponding Hebrew letter in canonical consonantal order.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(L)$ where $L$ is word length.
 * - Space Complexity: $O(L)$ for the constructed string.
 *
 * @param word CipherWord instance to convert.
 * @returns Concatenated Hebrew grapheme string.
 *
 * @example
 * ```typescript
 * import { CipherWord } from "../../cipher-word/index.ts";
 * import { cipherWordToHebrew } from "./filter-valid.ts";
 *
 * const word = new CipherWord([2, 20, 1]);
 * console.log(cipherWordToHebrew(word)); // "ברא"
 * ```
 */
export function cipherWordToHebrew(word: CipherWordInterface): string {
  let str = "";
  for (const val of word.values) {
    if (typeof val === "number" && !Number.isNaN(val)) {
      str += letterCodeToHebrew(val);
    }
  }
  return str;
}

/**
 * Filters a 2D WordGroup entity through the multi-tier linguistic filtration cascade.
 *
 * Step-by-Step Logic:
 * 1. Converts each CipherWord vector in the WordGroup into a Hebrew grapheme string.
 * 2. Passes translated candidate strings to {@link filterValidWords}.
 * 3. Aligns surviving strings with original CipherWord instances preserving input ordering.
 * 4. Encapsulates surviving CipherWords into a fresh, immutable {@link WordGroup}.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(R \times C)$ where $R$ is row count and $C$ is column count.
 * - Space Complexity: $O(R \times C)$ auxiliary allocations for surviving words.
 *
 * @param group Source WordGroup instance containing candidate cipher words.
 * @param options Optional configuration parameters for phonetic and AI tiers.
 * @returns Effect yielding a new immutable WordGroup containing only valid surviving words.
 *
 * @example
 * ```typescript
 * import { WordGroup } from "../word-group.ts";
 * import { filterValidWordGroup } from "./filter-valid.ts";
 * import { HebrewDictionaryLive } from "../../../linguistics/lexical-dictionary/index.ts";
 * import { AIEvaluatorLive } from "../../../linguistics/ai-evaluator/index.ts";
 * import { Effect, Layer } from "effect";
 *
 * const rawGroup = new WordGroup([
 *   [2, 20, 1],    // "ברא" (valid)
 *   [24, 4, 3, 11] // "בדגכ" (nonsense)
 * ]);
 *
 * const program = filterValidWordGroup(rawGroup).pipe(
 *   Effect.provide(Layer.merge(HebrewDictionaryLive, AIEvaluatorLive))
 * );
 *
 * const cleaned = await Effect.runPromise(program);
 * console.log(cleaned.wordCount); // 1
 * console.log(cleaned.toMatrix()); // [[2, 20, 1]]
 * ```
 */
export const filterValidWordGroup: FilterValidWordGroupFn = function filterValidWordGroup(
  group: WordGroupInterface,
  options?: WordGroupFilterValidOptions
): Effect.Effect<
  WordGroupInterface,
  AIEvaluationError,
  HebrewDictionaryService | AIEvaluatorService
> {
  return Effect.gen(function* () {
    const words = group.toWords();
    const candidateStrings = words.map(cipherWordToHebrew);

    // Filter candidate strings through the linguistic cascade
    const survivingStrings = yield* filterValidWords(candidateStrings, options);

    if (survivingStrings.length === 0) {
      return new WordGroup([]);
    }

    // Align surviving strings back with the original CipherWord instances preserving order
    const survivingCipherWords: CipherWord[] = [];
    let survivorIdx = 0;
    for (let i = 0; i < words.length; i++) {
      const originalWord = words[i];
      if (
        originalWord !== undefined &&
        survivorIdx < survivingStrings.length &&
        candidateStrings[i] === survivingStrings[survivorIdx]
      ) {
        survivingCipherWords.push(originalWord);
        survivorIdx++;
      }
    }

    return new WordGroup(survivingCipherWords);
  });
};
