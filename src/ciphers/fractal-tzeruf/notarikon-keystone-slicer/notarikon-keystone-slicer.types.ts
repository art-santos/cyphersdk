/**
 * @file notarikon-keystone-slicer.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/notarikon-keystone-slicer
 * @description
 * Strict TypeScript type definitions and contracts for the Notarikon Keystone Slicer Quad,
 * operating at Step 38j of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Implements classical Hebrew Notarikon (נוטריקון) acronymic extraction across
 * multi-word sequences in Ring $\mathbb{Z}/22\mathbb{Z}$. Acrostic boundary slicing extracts:
 * - Rashei Tevot (ראשי תיבות): Initial letter $w_i[0]$ of each word $w_i$.
 * - Sofei Tevot (סופי תיבות): Terminal letter $w_i[|w_i|-1]$ of each word $w_i$.
 * - Tocho (תוכו / אמצע תיבות): Medial consonant sequence $w_i[1 \dots |w_i|-2]$ between boundaries.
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

/**
 * Classical Notarikon extraction modes:
 * - `"rashei-tevot"`: Heads of words (initial letters).
 * - `"sofei-tevot"`: Ends of words (terminal letters).
 * - `"tocho"`: Medial / interior letters between initial and terminal boundaries.
 */
export type NotarikonMode = "rashei-tevot" | "sofei-tevot" | "tocho";

/**
 * Deeply immutable result package returned by Notarikon acrostic extraction.
 *
 * @example
 * ```typescript
 * import { extractNotarikon, type NotarikonResult } from "@geometry/matrix-sdk";
 *
 * const sofei: NotarikonResult = extractNotarikon(["בראשית", "ברא", "אלהים"], "sofei-tevot");
 * console.log(sofei.letters);  // ["ת", "א", "ם"]
 * console.log(sofei.word);     // "תאם"
 * console.log(sofei.gematria); // 441
 * console.log(sofei.toString()); // "NotarikonResult(mode=sofei-tevot, word=תאם, gematria=441)"
 * ```
 */
export interface NotarikonResult {
  /**
   * Acrostic extraction mode applied ("rashei-tevot", "sofei-tevot", or "tocho").
   */
  readonly mode: NotarikonMode;

  /**
   * Deeply frozen sequence of source words provided to the slicer.
   */
  readonly sourceWords: readonly string[];

  /**
   * Extracted individual consonant glyphs in sequential order.
   */
  readonly letters: readonly string[];

  /**
   * Concatenated Hebrew surface text formed by the extracted acrostic letters.
   */
  readonly word: string;

  /**
   * 0-indexed consonant ordinal vector in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0 \dots 21$).
   */
  readonly vector: readonly number[];

  /**
   * Total Mispar Hechrachi gematria sum across all extracted letters.
   */
  readonly gematria: number;

  /**
   * Formats the result into a human-readable DevEx inspection string.
   *
   * @example
   * ```typescript
   * result.toString(); // "NotarikonResult(mode=sofei-tevot, word=תאם, gematria=441)"
   * ```
   */
  toString(): string;

  /**
   * Serializes the result into a plain JSON-compatible dictionary.
   *
   * @example
   * ```typescript
   * result.toJSON();
   * // { mode: "sofei-tevot", sourceWords: [...], letters: [...], word: "תאם", vector: [...], gematria: 441 }
   * ```
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Pure function signature for extracting Notarikon acrostic letters from a sequence of words.
 *
 * @param words Non-empty array of Hebrew words.
 * @param mode Extraction mode ("rashei-tevot", "sofei-tevot", or "tocho"). Defaults to "rashei-tevot".
 * @returns Deeply frozen NotarikonResult.
 * @throws {VectorDimensionMismatchError} If words array is empty.
 * @throws {UnmappedNumberError} If an unmapped non-Hebrew character is encountered.
 * @throws {RangeError} If an unsupported mode string is passed.
 */
export type ExtractNotarikonFn = (
  words: readonly string[],
  mode?: NotarikonMode
) => NotarikonResult;

/**
 * Functional component alias for `ExtractNotarikonFn`.
 */
export type NotarikonKeystoneSlicerFn = ExtractNotarikonFn;
