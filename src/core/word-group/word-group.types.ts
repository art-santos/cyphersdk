import type { CipherWord } from "../cipher-word/index.ts";

/**
 * Dimensional profile of a WordGroup instance.
 */
export interface WordGroupDimensions {
  /** Total number of word rows. */
  readonly rows: number;
  /** Length of each individual word row. */
  readonly cols: readonly number[];
  /** True if all word rows have identical length. */
  readonly isRectangular: boolean;
  /** Maximum row length in the group. */
  readonly maxCol: number;
  /** Minimum row length in the group. */
  readonly minCol: number;
}

/**
 * Input accepted by the WordGroup constructor.
 */
export type WordGroupInput =
  | readonly (readonly number[])[]
  | readonly CipherWord[];

/**
 * Public interface defining the complete contract of the WordGroup domain entity.
 */
export interface WordGroupInterface extends Iterable<CipherWord> {
  /** Internal raw 2D numerical array (deep frozen). */
  readonly words: readonly (readonly number[])[];
  /** Total number of words in the group. */
  readonly wordCount: number;
  /** Total number of letters/numbers across all words. */
  readonly totalLetterCount: number;
  /** True if the group contains zero words. */
  readonly isEmpty: boolean;
  /** Dimensional characteristics of the word group. */
  readonly dimensions: WordGroupDimensions;

  /**
   * Retrieves the CipherWord at the specified index.
   * Supports negative indices (e.g. -1 for the last word).
   */
  at(index: number): CipherWord | undefined;

  /**
   * Retrieves the CipherWord at the specified index.
   */
  getWord(index: number): CipherWord | undefined;

  /**
   * Returns true if a word exists at the given index.
   */
  hasIndex(index: number): boolean;

  /**
   * Transforms each CipherWord using a mapping function and returns a new WordGroup.
   */
  mapWords(fn: (word: CipherWord, index: number) => CipherWord): WordGroupInterface;

  /**
   * Filters words according to a predicate and returns a new WordGroup.
   */
  filterWords(predicate: (word: CipherWord, index: number) => boolean): WordGroupInterface;

  /**
   * Returns a shallow slice of words wrapped in a new WordGroup.
   */
  slice(start?: number, end?: number): WordGroupInterface;

  /**
   * Flattens all word vectors into a single continuous 1D array of numbers.
   */
  flatten(): readonly number[];

  /**
   * Exports the raw 2D numerical matrix: readonly (readonly number[])[].
   */
  toMatrix(): readonly (readonly number[])[];

  /**
   * Exports the words as an array of CipherWord instances.
   */
  toWords(): readonly CipherWord[];

  /**
   * Pads all rows to the maximum row length using the specified pad value (default 22 / Tav).
   * Ensures the resulting WordGroup is strictly rectangular.
   */
  padToRectangular(padValue?: number): WordGroupInterface;

  /**
   * Formats the WordGroup as a clean diagnostic string.
   */
  toString(): string;

  /**
   * Formats the WordGroup as a JSON-serializable 2D array.
   */
  toJSON(): readonly (readonly number[])[];
}
