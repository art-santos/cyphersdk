import { CipherWord } from "../cipher-word/index.ts";
import type {
  WordGroupDimensions,
  WordGroupInput,
  WordGroupInterface
} from "./word-group.types.ts";

/**
 * Foundational 2D batch collection entity representing a group or matrix of cipher words.
 * Encapsulates ragged or rectangular word rows with deep immutability and fluent transformations.
 *
 * Mathematical Properties:
 * - 2D Matrix of Words: $W = [\mathbf{w}_0, \mathbf{w}_1, \dots, \mathbf{w}_{m-1}]$ where $\mathbf{w}_i \in \mathbb{Z}^{k_i}$
 * - Dimensions: $m$ rows, $k_i = |\mathbf{w}_i|$ columns per row. Rectangular iff $\forall i, j: k_i = k_j$.
 *
 * Complexity:
 * - Time: $O(\sum k_i)$ for batch mappings, filtering, flattening, and padding.
 * - Space: $O(\sum k_i)$ for immutable array allocation.
 *
 * @example
 * ```typescript
 * import { WordGroup } from "./word-group.ts";
 *
 * const group = new WordGroup([[1, 13, 20], [12, 11, 4]]);
 * const matrix = group.toMatrix();
 * console.log(group.dimensions.isRectangular); // true
 * ```
 */
export class WordGroup implements WordGroupInterface {
  readonly words: readonly (readonly number[])[];
  private readonly _wordInstances: readonly CipherWord[];

  constructor(input: WordGroupInput = []) {
    const rawMatrix: (readonly number[])[] = [];
    const wordList: CipherWord[] = [];

    if (Array.isArray(input)) {
      for (const item of input) {
        if (item instanceof CipherWord) {
          wordList.push(item);
          rawMatrix.push(item.values);
        } else if (Array.isArray(item)) {
          const frozenRow = Object.freeze(item.slice());
          rawMatrix.push(frozenRow);
          wordList.push(new CipherWord(frozenRow));
        }
      }
    }

    this.words = Object.freeze(rawMatrix);
    this._wordInstances = Object.freeze(wordList);
  }

  /**
   * Constructs a WordGroup from an array of CipherWord instances.
   */
  static fromWords(words: readonly CipherWord[]): WordGroup {
    return new WordGroup(words);
  }

  /**
   * Constructs a WordGroup from a 2D matrix of numbers.
   */
  static fromMatrix(matrix: readonly (readonly number[])[]): WordGroup {
    return new WordGroup(matrix);
  }

  get wordCount(): number {
    return this.words.length;
  }

  get totalLetterCount(): number {
    return this.words.reduce((sum, row) => sum + row.length, 0);
  }

  get isEmpty(): boolean {
    return this.words.length === 0;
  }

  get dimensions(): WordGroupDimensions {
    const rows = this.words.length;
    if (rows === 0) {
      return {
        rows: 0,
        cols: Object.freeze([]),
        isRectangular: true,
        maxCol: 0,
        minCol: 0,
      };
    }

    const cols = this.words.map(r => r.length);
    const maxCol = Math.max(...cols);
    const minCol = Math.min(...cols);
    const isRectangular = maxCol === minCol;

    return {
      rows,
      cols: Object.freeze(cols),
      isRectangular,
      maxCol,
      minCol,
    };
  }

  at(index: number): CipherWord | undefined {
    const len = this._wordInstances.length;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this._wordInstances[resolvedIndex];
  }

  getWord(index: number): CipherWord | undefined {
    return this.at(index);
  }

  hasIndex(index: number): boolean {
    return this.at(index) !== undefined;
  }

  mapWords(fn: (word: CipherWord, index: number) => CipherWord): WordGroup {
    const mapped = this._wordInstances.map((word, idx) => fn(word, idx));
    return new WordGroup(mapped);
  }

  filterWords(predicate: (word: CipherWord, index: number) => boolean): WordGroup {
    const filtered = this._wordInstances.filter((word, idx) => predicate(word, idx));
    return new WordGroup(filtered);
  }

  slice(start?: number, end?: number): WordGroup {
    const sliced = this._wordInstances.slice(start, end);
    return new WordGroup(sliced);
  }

  flatten(): readonly number[] {
    const result: number[] = [];
    for (const row of this.words) {
      result.push(...row);
    }
    return Object.freeze(result);
  }

  toMatrix(): readonly (readonly number[])[] {
    return this.words;
  }

  toWords(): readonly CipherWord[] {
    return this._wordInstances;
  }

  padToRectangular(padValue = 22): WordGroup {
    if (this.isEmpty || this.dimensions.isRectangular) {
      return this;
    }

    const maxLen = this.dimensions.maxCol;
    const paddedRows: number[][] = [];

    for (const row of this.words) {
      const copy = row.slice();
      while (copy.length < maxLen) {
        copy.push(padValue);
      }
      paddedRows.push(copy);
    }

    return new WordGroup(paddedRows);
  }

  toString(): string {
    const formattedWords = this.words.map(r => `[${r.join(", ")}]`).join(", ");
    return `WordGroup(${this.wordCount} words: ${formattedWords})`;
  }

  toJSON(): readonly (readonly number[])[] {
    return this.words;
  }

  [Symbol.iterator](): Iterator<CipherWord> {
    return this._wordInstances[Symbol.iterator]();
  }
}
