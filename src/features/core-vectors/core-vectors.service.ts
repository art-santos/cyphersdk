/**
 * @file core-vectors.service.ts
 * @description Constructive Proof: Core domain vector services, transformations,
 * and visualizers operating over Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Enforces Euclidean reduction:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 */

import type {
  AlphabetTarget,
  CipherWord,
  Coordinate,
  CoordinateGenerator,
  Grid,
  GridData,
  Phrase,
  WordGroup,
  WordGroupDimensions,
} from "./core-vectors.models.ts";

const HEBREW_GLYPHS: readonly string[] = [
  "", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
];

const HEBREW_CHAR_TO_ORDINAL: Readonly<Record<string, number>> = Object.freeze({
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10,
  "כ": 11, "ך": 11, "ל": 12, "מ": 13, "ם": 13, "נ": 14, "ן": 14, "ס": 15, "ע": 16,
  "פ": 17, "ף": 17, "צ": 18, "ץ": 18, "ק": 19, "ר": 20, "ש": 21, "ת": 22,
});

const GREEK_ISOPSEPHY_MAP: Readonly<Record<number, string>> = Object.freeze({
  1: "Α", 2: "Β", 3: "Γ", 4: "Δ", 5: "Ε", 6: "Ϛ", 7: "Ζ", 8: "Η", 9: "Θ",
  10: "Ι", 20: "Κ", 30: "Λ", 40: "Μ", 50: "Ν", 60: "Ξ", 70: "Ο", 80: "Π", 90: "Ϙ",
  100: "Ρ", 200: "Σ", 300: "Τ", 400: "Υ", 500: "Φ", 600: "Χ", 700: "Ψ", 800: "Ω", 900: "ϡ",
});

/**
 * Computes safe Euclidean modulo residue in Ring $\mathbb{Z}/22\mathbb{Z}$.
 * Formula: $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$.
 *
 * @param n Arbitrary integer.
 * @returns Non-negative residue in $[0, 21]$.
 * @complexity $O(1)$
 * @example safeMod22(-1); // 21
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Normalizes an ordinal into canonical Ring $\mathbb{Z}/22\mathbb{Z}$ residue.
 *
 * @param n Arbitrary integer.
 * @returns Bounded residue $[0, 21]$.
 * @complexity $O(1)$
 * @example normalizeRingOrdinal(23); // 1
 */
export function normalizeRingOrdinal(n: number): number {
  return safeMod22(n);
}

class ImmutableCipherWord implements CipherWord {
  readonly values: readonly number[];
  constructor(input: readonly number[]) {
    this.values = Object.freeze([...input]);
  }
  get length(): number { return this.values.length; }
  get isEmpty(): boolean { return this.values.length === 0; }
  at(index: number): number | undefined {
    const len = this.values.length;
    const resolved = index < 0 ? len + index : index;
    return (resolved < 0 || resolved >= len) ? undefined : this.values[resolved];
  }
  shift(delta: number, modulus = 22): CipherWord {
    return new ImmutableCipherWord(this.values.map((v) => ((v + delta) % modulus + modulus) % modulus));
  }
  reverse(): CipherWord { return new ImmutableCipherWord([...this.values].reverse()); }
  slice(start?: number, end?: number): CipherWord { return new ImmutableCipherWord(this.values.slice(start, end)); }
  map(fn: (val: number, index: number) => number): CipherWord { return new ImmutableCipherWord(this.values.map(fn)); }
  equals(other: CipherWord): boolean {
    if (this.length !== other.length) return false;
    for (let i = 0; i < this.length; i++) {
      if (this.values[i] !== other.values[i]) return false;
    }
    return true;
  }
  toArray(): readonly number[] { return [...this.values]; }
  toString(): string { return `CipherWord([${this.values.join(", ")}])`; }
  toJSON(): readonly number[] { return this.values; }
  [Symbol.iterator](): Iterator<number> { return this.values[Symbol.iterator](); }
}

/**
 * Creates an immutable 1D CipherWord domain vector.
 *
 * @param values Readonly array of numerical residues.
 * @returns An immutable {@link CipherWord} instance.
 * @complexity $O(N)$
 * @example createCipherWord([1, 13, 20]);
 */
export function createCipherWord(values: readonly number[]): CipherWord {
  return new ImmutableCipherWord(values);
}

class ImmutableWordGroup implements WordGroup {
  readonly words: readonly (readonly number[])[];
  readonly dimensions: WordGroupDimensions;
  private readonly _cipherWords: readonly CipherWord[];

  constructor(input: readonly (readonly number[] | CipherWord)[]) {
    const wordsList: (readonly number[])[] = [];
    const cipherWordList: CipherWord[] = [];
    const colLengths: number[] = [];
    for (const item of input) {
      const rawVals = Array.isArray(item) ? item : item.values;
      const vals = typeof rawVals === "function" ? Array.from(rawVals()) : rawVals;
      const frozenRow = Object.freeze([...vals]);
      wordsList.push(frozenRow);
      cipherWordList.push(new ImmutableCipherWord(frozenRow));
      colLengths.push(frozenRow.length);
    }
    this.words = Object.freeze(wordsList);
    this._cipherWords = Object.freeze(cipherWordList);
    const rows = wordsList.length;
    const minCol = colLengths.length > 0 ? Math.min(...colLengths) : 0;
    const maxCol = colLengths.length > 0 ? Math.max(...colLengths) : 0;
    this.dimensions = Object.freeze({
      rows,
      cols: Object.freeze(colLengths),
      isRectangular: rows === 0 || minCol === maxCol,
      maxCol,
      minCol,
    });
  }
  get wordCount(): number { return this.words.length; }
  get totalLetterCount(): number { return this.words.reduce((sum, row) => sum + row.length, 0); }
  get isEmpty(): boolean { return this.words.length === 0; }
  at(index: number): CipherWord | undefined {
    const len = this._cipherWords.length;
    const resolved = index < 0 ? len + index : index;
    return (resolved < 0 || resolved >= len) ? undefined : this._cipherWords[resolved];
  }
  getWord(index: number): CipherWord | undefined { return this.at(index); }
  hasIndex(index: number): boolean { return index >= 0 && index < this.words.length; }
  mapWords(fn: (word: CipherWord, index: number) => CipherWord): WordGroup {
    return new ImmutableWordGroup(this._cipherWords.map(fn));
  }
  toArray(): readonly (readonly number[])[] { return this.words.map((w) => [...w]); }
  toString(): string { return `WordGroup(${this.wordCount} words)`; }
  toJSON(): readonly (readonly number[])[] { return this.words; }
  [Symbol.iterator](): Iterator<CipherWord> { return this._cipherWords[Symbol.iterator](); }
}

/**
 * Creates an immutable WordGroup collection from numeric rows or CipherWords.
 *
 * @param words Array of numeric rows or CipherWords.
 * @returns An immutable {@link WordGroup}.
 * @complexity $O(M \times N)$
 */
export function createWordGroup(words: readonly (readonly number[] | CipherWord)[]): WordGroup {
  return new ImmutableWordGroup(words);
}

class ImmutablePhrase implements Phrase {
  readonly text: string;
  readonly matrix: readonly (readonly number[])[];
  private readonly _words: readonly CipherWord[];

  constructor(text: string, matrix: readonly (readonly number[])[]) {
    this.text = text;
    const frozenRows: (readonly number[])[] = [];
    const wordList: CipherWord[] = [];
    for (const row of matrix) {
      const frozen = Object.freeze([...row]);
      frozenRows.push(frozen);
      wordList.push(new ImmutableCipherWord(frozen));
    }
    this.matrix = Object.freeze(frozenRows);
    this._words = Object.freeze(wordList);
  }
  get wordCount(): number { return this.matrix.length; }
  get letterCount(): number { return this.matrix.reduce((sum, row) => sum + row.length, 0); }
  get isEmpty(): boolean { return this.matrix.length === 0; }
  translateTo(target: AlphabetTarget): string {
    if (this.isEmpty) return "";
    if (target === "hebrew") return this.convertToHebrew();
    if (target === "greek") {
      return this.matrix.map((row) =>
        row.map((num) => GREEK_ISOPSEPHY_MAP[num] ?? String.fromCharCode(64 + (((num - 1) % 24) + 1))).join("")
      ).join(" ");
    }
    return this.matrix.map((row) =>
      row.map((num) => String.fromCharCode(65 + (((num - 1) % 26 + 26) % 26))).join("")
    ).join(" ");
  }
  convertToHebrew(): string {
    if (this.isEmpty) return "";
    return this.matrix.map((row) =>
      [...row].reverse().map((num) => HEBREW_GLYPHS[((num - 1) % 22 + 22) % 22 + 1] ?? "").join("")
    ).join(" ");
  }
  toWordGroup(): WordGroup { return new ImmutableWordGroup(this.matrix); }
  toMatrix(): readonly (readonly number[])[] { return this.matrix; }
  mapMatrix(fn: (val: number, row: number, col: number) => number): Phrase {
    return new ImmutablePhrase(this.text, this.matrix.map((row, r) => row.map((val, c) => safeMod22(fn(val, r, c)))));
  }
  toString(): string { return `Phrase("${this.text}", ${this.wordCount} words)`; }
  toJSON(): { readonly text: string; readonly matrix: readonly (readonly number[])[] } {
    return { text: this.text, matrix: this.matrix };
  }
  [Symbol.iterator](): Iterator<CipherWord> { return this._words[Symbol.iterator](); }
}

/**
 * Creates an immutable Phrase instance bridging text and 2D matrix representations.
 *
 * @param input Text string or structured object with text and matrix.
 * @returns An immutable {@link Phrase}.
 * @complexity $O(M \times N)$
 */
export function createPhrase(
  input: string | { readonly text: string; readonly matrix: readonly (readonly number[])[] }
): Phrase {
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return new ImmutablePhrase("", []);
    const matrix = trimmed.split(/\s+/).map((tok) => [...tok].map((ch) => HEBREW_CHAR_TO_ORDINAL[ch] ?? 1));
    return new ImmutablePhrase(input, matrix);
  }
  return new ImmutablePhrase(input.text, input.matrix);
}

class ImmutableGrid implements Grid {
  readonly rows: number;
  readonly cols: number;
  readonly data: GridData;
  constructor(data: GridData) {
    this.rows = data.length;
    this.cols = data[0]?.length ?? 0;
    this.data = Object.freeze(data.map((row) => Object.freeze([...row])));
  }
  get isSquare(): boolean { return this.rows === this.cols; }
  at(coord: Coordinate): number | undefined { return this.data[coord[0]]?.[coord[1]]; }
  row(r: number): readonly number[] | undefined {
    const rData = this.data[r];
    return rData ? [...rData] : undefined;
  }
  col(c: number): readonly number[] | undefined {
    if (c < 0 || c >= this.cols) return undefined;
    return this.data.map((row) => row[c] ?? 0);
  }
  toArray(): readonly (readonly number[])[] { return this.data.map((row) => [...row]); }
  toString(): string { return `Grid(${this.rows}x${this.cols})`; }
  toJSON(): readonly (readonly number[])[] { return this.data; }
  [Symbol.iterator](): Iterator<readonly number[]> { return this.data[Symbol.iterator](); }
}

/**
 * Creates an immutable 2D Spatial Grid matrix.
 *
 * @param dataOrRows 2D numerical array or row count.
 * @param cols Column count if first parameter is row count.
 * @param generator Pure generator mapping (r, c) to cell value.
 * @returns An immutable {@link Grid}.
 */
export function createGrid(
  dataOrRows: readonly (readonly number[])[] | number,
  cols?: number,
  generator?: CoordinateGenerator
): Grid {
  if (typeof dataOrRows === "number") {
    const numRows = dataOrRows;
    const numCols = cols ?? numRows;
    const generated: number[][] = [];
    for (let r = 0; r < numRows; r++) {
      const row: number[] = [];
      for (let c = 0; c < numCols; c++) row.push(generator ? generator(r, c) : 0);
      generated.push(row);
    }
    return new ImmutableGrid(generated);
  }
  return new ImmutableGrid(dataOrRows);
}

/**
 * Renders a 2D Dual-Grapheme Matrix box-drawn grid without arrow clutter.
 * Shows Hebrew glyph, Gematria value, and [r, c] coordinates.
 *
 * @param grid Grid instance or 2D array.
 * @returns Formatted ASCII box table string.
 */
export function renderDualGraphemeMatrix(grid: Grid | readonly (readonly number[])[]): string {
  const matrix = "data" in grid ? grid.data : grid;
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return "┌┐\n└┘";

  const cellWidth = 14;
  const hSep = "─".repeat(cellWidth);
  const topBorder = `┌${Array.from({ length: cols }, () => hSep).join("┬")}┐`;
  const midBorder = `├${Array.from({ length: cols }, () => hSep).join("┼")}┤`;
  const botBorder = `└${Array.from({ length: cols }, () => hSep).join("┴")}┘`;
  const lines: string[] = [topBorder];

  for (let r = 0; r < rows; r++) {
    const cells: string[] = [];
    for (let c = 0; c < cols; c++) {
      const val = matrix[r]?.[c] ?? 0;
      const ordinal = safeMod22(val);
      const glyph = HEBREW_GLYPHS[ordinal] || "·";
      cells.push(`[${r}, ${c}] ${glyph}:${val}`.padEnd(cellWidth, " "));
    }
    lines.push(`│${cells.join("│")}│`);
    if (r < rows - 1) lines.push(midBorder);
  }
  lines.push(botBorder);
  return lines.join("\n");
}
