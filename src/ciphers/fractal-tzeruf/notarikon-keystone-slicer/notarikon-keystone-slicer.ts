/**
 * @file notarikon-keystone-slicer.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/notarikon-keystone-slicer
 * @description
 * Pure functional, deterministic implementation of the Notarikon Keystone Slicer Quad,
 * operating at Step 38j of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Implements classical Hebrew Notarikon (נוטריקון) acronymic extraction across
 * multi-word sequences in Ring $\mathbb{Z}/22\mathbb{Z}$. Slices word boundaries into:
 * - Rashei Tevot (ראשי תיבות): Initial letter of each word.
 * - Sofei Tevot (סופי תיבות): Terminal letter of each word.
 * - Tocho (תוכו / אמצע תיבות): Medial letters between initial and terminal boundaries.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(W \cdot L)$ linear time, where $W$ is word count and $L$ is word length.
 * - Space Complexity: $O(W)$ deeply frozen acrostic vector allocation in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Invariant Constraints:
 * - Zero-any mandate: Strictly typed without escape hatches.
 * - Deep freezing: All returned results, vectors, and word lists deeply frozen with Object.freeze.
 * - Empty word-list rejection: Throws VectorDimensionMismatchError when input word list is empty.
 */

import {
  VectorDimensionMismatchError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import type {
  NotarikonMode,
  NotarikonResult,
  ExtractNotarikonFn,
} from "./notarikon-keystone-slicer.types.ts";

/**
 * Standard 22-character consonantal Hebrew alphabet ordered $0 \dots 21$.
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Coordinate final letter (sofit) consolidation map to base alphabet ordinals.
 */
export const SOFIT_TO_BASE_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "ך": 10, // final Kaf -> Kaf (10)
  "ם": 12, // final Mem -> Mem (12)
  "ן": 13, // final Nun -> Nun (13)
  "ף": 16, // final Pe -> Pe (16)
  "ץ": 17, // final Tsadi -> Tsadi (17)
});

/**
 * Standard Mispar Hechrachi gematria values for Hebrew letter ordinals $0 \dots 21$.
 */
export const STANDARD_GEMATRIA_VALUES: Readonly<Record<number, number>> = Object.freeze({
  0: 1,    // א
  1: 2,    // ב
  2: 3,    // ג
  3: 4,    // ד
  4: 5,    // ה
  5: 6,    // ו
  6: 7,    // ז
  7: 8,    // ח
  8: 9,    // ט
  9: 10,   // י
  10: 20,  // כ / ך
  11: 30,  // ל
  12: 40,  // מ / ם
  13: 50,  // נ / ן
  14: 60,  // ס
  15: 70,  // ע
  16: 80,  // פ / ף
  17: 90,  // צ / ץ
  18: 100, // ק
  19: 200, // ר
  20: 300, // ש
  21: 400, // ת
});

/**
 * Maps a single Hebrew glyph to its 0-indexed ordinal in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @param char Hebrew glyph string.
 * @returns 0-indexed consonant ordinal $0 \dots 21$.
 * @throws {UnmappedNumberError} If character cannot be mapped.
 */
export function charToHebrewOrdinal(char: string): number {
  const stdIdx = STANDARD_HEBREW_ALPHABET_22.indexOf(char);
  if (stdIdx >= 0) {
    return stdIdx;
  }
  const sofitIdx = SOFIT_TO_BASE_ORDINAL_MAP[char];
  if (sofitIdx !== undefined) {
    return sofitIdx;
  }
  throw new UnmappedNumberError({
    message: `Unmapped character "${char}" not found in Hebrew alphabet`,
    value: -1,
    alphabetName: "Hebrew",
  });
}

/**
 * Computes the Mispar Hechrachi gematria value of a single Hebrew glyph.
 *
 * @param char Hebrew glyph string.
 * @returns Positive gematria value.
 */
export function charToHebrewGematria(char: string): number {
  const ord = charToHebrewOrdinal(char);
  return STANDARD_GEMATRIA_VALUES[ord] ?? 0;
}

/**
 * Immutable implementation of the NotarikonResult interface.
 */
class NotarikonResultImpl implements NotarikonResult {
  readonly mode: NotarikonMode;
  readonly sourceWords: readonly string[];
  readonly letters: readonly string[];
  readonly word: string;
  readonly vector: readonly number[];
  readonly gematria: number;

  constructor(
    mode: NotarikonMode,
    sourceWords: readonly string[],
    letters: readonly string[],
    word: string,
    vector: readonly number[],
    gematria: number
  ) {
    this.mode = mode;
    this.sourceWords = sourceWords;
    this.letters = letters;
    this.word = word;
    this.vector = vector;
    this.gematria = gematria;
    Object.freeze(this);
  }

  toString(): string {
    return `NotarikonResult(mode=${this.mode}, word=${this.word}, gematria=${this.gematria})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      mode: this.mode,
      sourceWords: [...this.sourceWords],
      letters: [...this.letters],
      word: this.word,
      vector: [...this.vector],
      gematria: this.gematria,
    };
  }
}

/**
 * Extracts Notarikon acrostic letters from a sequence of words.
 *
 * @param words Non-empty array of Hebrew words.
 * @param mode Extraction mode ("rashei-tevot", "sofei-tevot", or "tocho"). Defaults to "rashei-tevot".
 * @returns Deeply frozen NotarikonResult.
 * @throws {VectorDimensionMismatchError} If words array is empty or contains only empty words.
 * @throws {UnmappedNumberError} If an unmapped character is encountered.
 * @throws {RangeError} If mode is not a valid NotarikonMode.
 *
 * @example
 * ```typescript
 * import { extractNotarikon } from "@geometry/matrix-sdk";
 *
 * const sofei = extractNotarikon(["בראשית", "ברא", "אלהים"], "sofei-tevot");
 * console.log(sofei.letters);  // ["ת", "א", "ם"]
 * console.log(sofei.word);     // "תאם"
 * console.log(sofei.gematria); // 441
 * ```
 */
export const extractNotarikon: ExtractNotarikonFn = (
  words: readonly string[],
  mode: NotarikonMode = "rashei-tevot"
): NotarikonResult => {
  if (
    mode !== "rashei-tevot" &&
    mode !== "sofei-tevot" &&
    mode !== "tocho"
  ) {
    throw new RangeError(`Unsupported NotarikonMode: ${String(mode)}`);
  }

  if (!words || words.length === 0) {
    throw new VectorDimensionMismatchError({
      message: "Word list must contain at least 1 word, received 0",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  const validWords = words.filter((w) => typeof w === "string" && w.length > 0);
  if (validWords.length === 0) {
    throw new VectorDimensionMismatchError({
      message: "Word list must contain at least 1 non-empty word, received 0",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  const letters: string[] = [];
  const vector: number[] = [];
  let gematriaSum = 0;

  for (const word of validWords) {
    if (mode === "rashei-tevot") {
      const char = word[0] ?? "";
      letters.push(char);
      const ord = charToHebrewOrdinal(char);
      vector.push(ord);
      gematriaSum += STANDARD_GEMATRIA_VALUES[ord] ?? 0;
    } else if (mode === "sofei-tevot") {
      const char = word[word.length - 1] ?? "";
      letters.push(char);
      const ord = charToHebrewOrdinal(char);
      vector.push(ord);
      gematriaSum += STANDARD_GEMATRIA_VALUES[ord] ?? 0;
    } else if (mode === "tocho") {
      if (word.length > 2) {
        const medial = word.slice(1, -1);
        for (let i = 0; i < medial.length; i++) {
          const char = medial[i] ?? "";
          letters.push(char);
          const ord = charToHebrewOrdinal(char);
          vector.push(ord);
          gematriaSum += STANDARD_GEMATRIA_VALUES[ord] ?? 0;
        }
      }
    }
  }

  return new NotarikonResultImpl(
    mode,
    Object.freeze([...words]),
    Object.freeze(letters),
    letters.join(""),
    Object.freeze(vector),
    gematriaSum
  );
};

/**
 * Functional component alias for `extractNotarikon`.
 */
export const notarikonKeystoneSlicer = extractNotarikon;
