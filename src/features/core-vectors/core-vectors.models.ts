/**
 * @file core-vectors.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for Core Domain Vectors in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 0-indexed Cartesian coordinate [row, col] on a 2D spatial grid.
 * Spatial row and col satisfy $0 \le \text{row} < \text{rows}$ and $0 \le \text{col} < \text{cols}$.
 */
export type Coordinate = readonly [row: number, col: number];

/**
 * Deep-frozen 2D numeric matrix data representation.
 */
export type GridData = readonly (readonly number[])[];

/**
 * Pure coordinate generator mapping Cartesian index $(r, c)$ to cell value.
 */
export type CoordinateGenerator = (row: number, col: number) => number;

/**
 * Target alphabet translation identifier.
 */
export type AlphabetTarget = "greek" | "hebrew" | "latin";

/**
 * Dimensional structure of a WordGroup collection.
 */
export interface WordGroupDimensions {
  readonly rows: number;
  readonly cols: readonly number[];
  readonly isRectangular: boolean;
  readonly maxCol: number;
  readonly minCol: number;
}

/**
 * Public contract for the 1D numerical CipherWord vector.
 */
export interface CipherWord extends Iterable<number> {
  readonly values: readonly number[];
  readonly length: number;
  readonly isEmpty: boolean;

  at(index: number): number | undefined;
  shift(delta: number, modulus?: number): CipherWord;
  reverse(): CipherWord;
  slice(start?: number, end?: number): CipherWord;
  map(fn: (val: number, index: number) => number): CipherWord;
  equals(other: CipherWord): boolean;
  toArray(): readonly number[];
  toString(): string;
  toJSON(): readonly number[];
  [Symbol.iterator](): Iterator<number>;
}

/**
 * Public contract for a WordGroup collection of CipherWords.
 */
export interface WordGroup extends Iterable<CipherWord> {
  readonly words: readonly (readonly number[])[];
  readonly wordCount: number;
  readonly totalLetterCount: number;
  readonly isEmpty: boolean;
  readonly dimensions: WordGroupDimensions;

  at(index: number): CipherWord | undefined;
  getWord(index: number): CipherWord | undefined;
  hasIndex(index: number): boolean;
  mapWords(fn: (word: CipherWord, index: number) => CipherWord): WordGroup;
  toArray(): readonly (readonly number[])[];
  toString(): string;
  toJSON(): readonly (readonly number[])[];
  [Symbol.iterator](): Iterator<CipherWord>;
}

/**
 * Public contract for a Phrase entity spanning multiple words in a 2D matrix.
 */
export interface Phrase extends Iterable<CipherWord> {
  readonly text: string;
  readonly matrix: readonly (readonly number[])[];
  readonly wordCount: number;
  readonly letterCount: number;
  readonly isEmpty: boolean;

  translateTo(target: AlphabetTarget): string;
  convertToHebrew(): string;
  toWordGroup(): WordGroup;
  toMatrix(): readonly (readonly number[])[];
  mapMatrix(fn: (val: number, row: number, col: number) => number): Phrase;
  toString(): string;
  toJSON(): {
    readonly text: string;
    readonly matrix: readonly (readonly number[])[];
  };
  [Symbol.iterator](): Iterator<CipherWord>;
}

/**
 * Public contract for a 2D Spatial Grid matrix.
 */
export interface Grid extends Iterable<readonly number[]> {
  readonly rows: number;
  readonly cols: number;
  readonly data: GridData;
  readonly isSquare: boolean;

  at(coord: Coordinate): number | undefined;
  row(r: number): readonly number[] | undefined;
  col(c: number): readonly number[] | undefined;
  toArray(): readonly (readonly number[])[];
  toString(): string;
  toJSON(): readonly (readonly number[])[];
  [Symbol.iterator](): Iterator<readonly number[]>;
}

/**
 * Dual grapheme cell representation pairing coordinate, glyph, and gematria.
 */
export interface DualGraphemeCell {
  readonly coord: Coordinate;
  readonly glyph: string;
  readonly ordinal: number;
  readonly gematria: number;
}

/**
 * Dual grapheme matrix structure for 2D terminal visualizer.
 */
export interface DualGraphemeMatrix {
  readonly rows: number;
  readonly cols: number;
  readonly cells: readonly (readonly DualGraphemeCell[])[];
}
