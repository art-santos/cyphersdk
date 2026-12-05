/**
 * @file samaritan.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for the Samaritan Alphabet (Paleo-Hebrew Script Lineage) and Ring Z/22Z Character Mapping.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Representation of an individual Samaritan letter in the 22-letter consonantal abjad.
 */
export interface SamaritanLetter {
  /**
   * Zero-indexed ordinal in the Quotient Ring Z/22Z: [0, 21].
   */
  readonly ordinal: number;

  /**
   * Canonical square Hebrew letter counterpart (base or sofit).
   */
  readonly hebrewLetter: string;

  /**
   * Canonical Unicode Samaritan character in range U+0800..U+0815.
   */
  readonly samaritanChar: string;

  /**
   * Unicode scalar code point in hex representation (e.g. "U+0800").
   */
  readonly unicodePoint: string;

  /**
   * Traditional Samaritan liturgical name (Alaf, Bit, Gaman, etc.).
   */
  readonly name: string;

  /**
   * Standard academic Latin transliteration.
   */
  readonly transliteration: string;

  /**
   * Standard Mispar Hechrei / absolute gematria value [1..400].
   */
  readonly gematria: number;
}

/**
 * Result of converting Hebrew text to Samaritan script.
 */
export interface SamaritanConversionResult {
  /**
   * The raw input string passed to the converter.
   */
  readonly rawInput: string;

  /**
   * Cleaned Hebrew string stripped of Niqqud diacritics.
   */
  readonly normalizedHebrew: string;

  /**
   * Transliterated Samaritan string in native Unicode glyphs.
   */
  readonly samaritan: string;

  /**
   * Detailed breakdown of each mapped letter.
   */
  readonly letters: readonly SamaritanLetter[];

  /**
   * Total Mispar Hechrei gematria sum of the constituent letters.
   */
  readonly gematriaSum: number;
}

/**
 * Word pairing containing Hebrew, Samaritan, and pronunciation gloss.
 */
export interface SamaritanWordPair {
  readonly hebrew: string;
  readonly samaritan: string;
  readonly transliteration: string;
  readonly gematria: number;
  readonly meaning?: string;
}

/**
 * 2D Samaritan Matrix representing transformed Hebrew grids.
 */
export interface SamaritanMatrix {
  /**
   * 2D grid containing native Samaritan Unicode characters.
   */
  readonly matrix: readonly (readonly string[])[];

  /**
   * Dimension N of the N x N square matrix.
   */
  readonly dimension: number;

  /**
   * Original Hebrew matrix before transliteration.
   */
  readonly hebrewMatrix: readonly (readonly string[])[];
}
