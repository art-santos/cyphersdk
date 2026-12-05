import type { CipherWord } from "../cipher-word/index.ts";
import type { WordGroup } from "../word-group/index.ts";

/**
 * Supported alphabet translation targets.
 */
export type AlphabetTarget = "greek" | "hebrew" | "latin";

/**
 * Public interface defining the complete contract of the Phrase domain entity.
 */
export interface PhraseInterface extends Iterable<CipherWord> {
  /** The normalized textual representation of the phrase. */
  readonly text: string;
  /** Internal raw 2D numerical matrix (deep frozen). */
  readonly matrix: readonly (readonly number[])[];
  /** Total number of words in the phrase. */
  readonly wordCount: number;
  /** Total character count across all words. */
  readonly letterCount: number;
  /** True if the phrase contains zero words. */
  readonly isEmpty: boolean;

  /**
   * Translates the numerical matrix to the target alphabet string.
   * Greek applies direct Cartesian ordering; Hebrew applies Semitic reversal.
   */
  translateTo(target: AlphabetTarget): string;

  /**
   * Inverts row order ([1, 2] -> [2, 1]) and maps ordinals to Hebrew characters.
   */
  convertToHebrew(): string;

  /**
   * Converts the internal matrix into a high-ergonomics WordGroup collection.
   */
  toWordGroup(): WordGroup;

  /**
   * Returns a deeply frozen copy of the 2D numerical matrix.
   */
  toMatrix(): readonly (readonly number[])[];

  /**
   * Applies a pure mapping function over all matrix cell values.
   * Resulting residues satisfy Ring Z/22Z: ((n % 22) + 22) % 22.
   */
  mapMatrix(fn: (val: number, row: number, col: number) => number): PhraseInterface;

  /**
   * Diagnostic string representation.
   */
  toString(): string;

  /**
   * JSON serialization format.
   */
  toJSON(): {
    readonly text: string;
    readonly matrix: readonly (readonly number[])[];
  };
}
