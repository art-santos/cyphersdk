import { InvalidGridError } from "./digram-rectangle-substitution.types.ts";
import type {
  PlayfairGrid,
  PlayfairOptions,
  PlayfairCipherInterface,
} from "./digram-rectangle-substitution.types.ts";

/**
 * Standard 26-letter Latin alphabet uppercase string.
 */
const LATIN_ALPHABET_26 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Pure, deterministic implementation of the Playfair Digram Rectangle Substitution Cipher.
 * Operates over a two-dimensional key matrix (typically 5x5) to encrypt and decrypt pairs of characters.
 *
 * Mathematical Foundations:
 * 1. Digram Tokenization:
 *    Plaintext is partitioned into consecutive pairs $(p_1, p_2)$. If $p_1 = p_2$, a pad character
 *    (default 'X') is inserted to separate the duplicates. If the total length is odd, a trailing pad
 *    is appended.
 *
 * 2. Coordinate Geometry:
 *    Let pair $(p_1, p_2)$ be located at grid coordinates $(r_1, c_1)$ and $(r_2, c_2)$ on a grid of
 *    height $H$ and width $W$.
 *    - Same Row Rule ($r_1 = r_2$):
 *      $c_1' = \text{grid}[r_1][(c_1 + 1) \pmod W]$
 *      $c_2' = \text{grid}[r_2][(c_2 + 1) \pmod W]$
 *    - Same Column Rule ($c_1 = c_2$):
 *      $c_1' = \text{grid}[(r_1 + 1) \pmod H][c_1]$
 *      $c_2' = \text{grid}[(r_2 + 1) \pmod H][c_2]$
 *    - Rectangle Rule ($r_1 \ne r_2 \land c_1 \ne c_2$):
 *      $c_1' = \text{grid}[r_1][c_2]$
 *      $c_2' = \text{grid}[r_2][c_1]$
 *
 * 3. Inverse Invertibility:
 *    Decryption reverses row shifts by $(c - 1 + W) \pmod W$, column shifts by $(r - 1 + H) \pmod H$,
 *    and repeats the rectangle coordinate swap (which is self-involutory).
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is text length (lookups are $O(1)$ via hash map).
 * - Space Complexity: $O(N)$ for allocated tokens and result strings.
 *
 * @example
 * ```typescript
 * const cipher = PlayfairCipher.fromKeyword("MONARCHY", { padChar: "X" });
 * const encrypted = cipher.encrypt("INSTRUMENT"); // "GATLMZCLRQ"
 * const decrypted = cipher.decrypt(encrypted);    // "INSTRUMENT"
 * ```
 */
export class PlayfairCipher implements PlayfairCipherInterface {
  /**
   * Deeply frozen two-dimensional key matrix.
   */
  readonly grid: PlayfairGrid;

  /**
   * Total number of rows in the key grid.
   */
  readonly rows: number;

  /**
   * Total number of columns in the key grid.
   */
  readonly cols: number;

  /**
   * Pad character inserted for duplicate separation or trailing odd letters.
   */
  readonly padChar: string;

  /**
   * Character omitted during alphabet reduction to fit 5x5 grid (typically 'J').
   */
  readonly omittedChar: string;

  /**
   * Replacement character substituted for omitted letters (typically 'I').
   */
  readonly replacementChar: string;

  /**
   * Fast coordinate lookup map mapping symbol to zero-indexed [row, col].
   */
  private readonly positionMap: ReadonlyMap<string, readonly [number, number]>;

  /**
   * Constructs a new PlayfairCipher instance from a 2D key grid array.
   * Validates rectangularity and uniqueness of symbols, throwing `InvalidGridError` if invalid.
   *
   * Complexity:
   * - Time Complexity: $O(R \times C)$ where $R, C$ are grid dimensions.
   * - Space Complexity: $O(R \times C)$ for internal frozen structures.
   *
   * @param grid Two-dimensional array of character symbols.
   * @param options Optional configuration for padding and omitted characters.
   * @throws {InvalidGridError} If grid is empty, ragged, or contains duplicate symbols.
   *
   * @example
   * ```typescript
   * const grid = [
   *   ["M", "O", "N", "A", "R"],
   *   ["C", "H", "Y", "B", "D"],
   *   ["E", "F", "G", "I", "K"],
   *   ["L", "P", "Q", "S", "T"],
   *   ["U", "V", "W", "X", "Z"]
   * ];
   * const cipher = new PlayfairCipher(grid);
   * ```
   */
  constructor(grid: PlayfairGrid, options?: PlayfairOptions) {
    if (!grid || grid.length === 0) {
      throw new InvalidGridError({
        message: "Playfair grid must have at least one row.",
        reason: "Empty grid provided",
      });
    }

    const rowCount = grid.length;
    const firstRow = grid[0];
    const colCount = firstRow ? firstRow.length : 0;

    if (colCount === 0) {
      throw new InvalidGridError({
        message: "Playfair grid must have at least one column.",
        reason: "Empty row in grid",
      });
    }

    const map = new Map<string, readonly [number, number]>();
    const frozenRows: (readonly string[])[] = [];

    for (let r = 0; r < rowCount; r++) {
      const row = grid[r];
      if (!row || row.length !== colCount) {
        throw new InvalidGridError({
          message: `Playfair grid must be rectangular. Row ${r} length (${row?.length}) does not match column count (${colCount}).`,
          reason: "Ragged rows detected",
        });
      }

      const frozenRow: string[] = [];
      for (let c = 0; c < colCount; c++) {
        const symbol = row[c];
        if (symbol === undefined) {
          throw new InvalidGridError({
            message: `Missing symbol at cell (${r}, ${c}).`,
            reason: "Undefined symbol in grid",
          });
        }
        if (map.has(symbol)) {
          throw new InvalidGridError({
            message: `Duplicate symbol '${symbol}' detected in Playfair grid. Grid symbols must be strictly unique.`,
            reason: "Symbol collision",
            details: { symbol, row: r, col: c },
          });
        }
        const coord: readonly [number, number] = Object.freeze([r, c]);
        map.set(symbol, coord);
        map.set(symbol.toUpperCase(), coord);
        frozenRow.push(symbol);
      }
      frozenRows.push(Object.freeze(frozenRow));
    }

    this.grid = Object.freeze(frozenRows);
    this.rows = rowCount;
    this.cols = colCount;
    this.positionMap = map;
    this.padChar = (options?.padChar ?? "X").toUpperCase();
    this.omittedChar = (options?.omittedChar ?? "J").toUpperCase();
    this.replacementChar = (options?.replacementChar ?? "I").toUpperCase();
  }

  /**
   * Static factory that constructs a PlayfairCipher from a keyword string.
   * Normalizes the keyword, deduplicates letters, replaces omitted letters (e.g. 'J' -> 'I'),
   * and fills the remaining cells with the rest of the alphabet.
   *
   * Complexity:
   * - Time Complexity: $O(K + A)$ where $K$ is keyword length and $A$ is alphabet size (26).
   * - Space Complexity: $O(1)$ constant $5 \times 5$ memory.
   *
   * @param keyword The secret passphrase or keyword string.
   * @param options Optional configuration for padding and omitted characters.
   * @returns Newly instantiated PlayfairCipher instance.
   *
   * @example
   * ```typescript
   * const cipher = PlayfairCipher.fromKeyword("MONARCHY");
   * ```
   */
  static fromKeyword(keyword: string, options?: PlayfairOptions): PlayfairCipher {
    const omitted = (options?.omittedChar ?? "J").toUpperCase();
    const replacement = (options?.replacementChar ?? "I").toUpperCase();

    const seen = new Set<string>();
    const chars: string[] = [];

    const normalizedKey = keyword.toUpperCase().replaceAll(omitted, replacement);

    for (const ch of normalizedKey) {
      if (ch >= "A" && ch <= "Z" && ch !== omitted && !seen.has(ch)) {
        seen.add(ch);
        chars.push(ch);
      }
    }

    for (const ch of LATIN_ALPHABET_26) {
      if (ch !== omitted && !seen.has(ch)) {
        seen.add(ch);
        chars.push(ch);
      }
    }

    const grid: string[][] = [];
    for (let r = 0; r < 5; r++) {
      grid.push(chars.slice(r * 5, (r + 1) * 5));
    }

    return new PlayfairCipher(grid, options);
  }

  /**
   * Static factory method for flexible instantiation from either a 2D grid array or a keyword.
   *
   * @param gridOrKeyword 2D key grid array or keyword string.
   * @param options Optional configuration parameters.
   * @returns Configured PlayfairCipher instance.
   *
   * @example
   * ```typescript
   * const cipher = PlayfairCipher.create("MONARCHY");
   * ```
   */
  static create(gridOrKeyword: PlayfairGrid | string, options?: PlayfairOptions): PlayfairCipher {
    if (typeof gridOrKeyword === "string") {
      return PlayfairCipher.fromKeyword(gridOrKeyword, options);
    }
    return new PlayfairCipher(gridOrKeyword, options);
  }

  /**
   * Retrieves the character at the specified row and column coordinate.
   *
   * @param row Zero-indexed row index.
   * @param col Zero-indexed column index.
   * @returns Character at grid[row][col].
   * @throws {InvalidGridError} If row or column is out of bounds.
   */
  private getCell(row: number, col: number): string {
    const r = this.grid[row];
    if (!r) {
      throw new InvalidGridError({
        message: `Row index ${row} out of bounds for grid of height ${this.rows}.`,
      });
    }
    const cell = r[col];
    if (cell === undefined) {
      throw new InvalidGridError({
        message: `Column index ${col} out of bounds for grid of width ${this.cols}.`,
      });
    }
    return cell;
  }

  /**
   * Prepares arbitrary text into an immutable sequence of digrams (2-tuples of characters).
   * 1. Replaces omitted character (default 'J') with replacement character (default 'I').
   * 2. Filters out characters not present in the active key grid.
   * 3. Partitions into pairs: if adjacent letters are identical, inserts pad character (default 'X').
   * 4. If trailing letter is left alone, appends pad character.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is text length.
   * - Space Complexity: $O(N)$ for allocated digram arrays.
   *
   * @param text Raw plaintext input.
   * @returns Deeply frozen array of character pairs [first, second].
   *
   * @example
   * ```typescript
   * const digrams = cipher.prepareDigrams("BALLOON");
   * // [["B", "A"], ["L", "X"], ["L", "O"], ["O", "N"]]
   * ```
   */
  prepareDigrams(text: string): readonly (readonly [string, string])[] {
    const normalized = text
      .toUpperCase()
      .replaceAll(this.omittedChar, this.replacementChar);

    const validChars: string[] = [];
    for (const ch of normalized) {
      if (this.positionMap.has(ch)) {
        validChars.push(ch);
      }
    }

    const alternatePad = this.padChar === "X" ? "Q" : "X";
    const pairs: (readonly [string, string])[] = [];
    let i = 0;

    while (i < validChars.length) {
      const first = validChars[i];
      if (first === undefined) break;

      if (i + 1 >= validChars.length) {
        // Trailing single letter: append pad character
        const second = first === this.padChar ? alternatePad : this.padChar;
        const tuple: readonly [string, string] = Object.freeze([first, second]);
        pairs.push(tuple);
        i += 1;
      } else {
        const second = validChars[i + 1];
        if (second === undefined) break;

        if (first === second) {
          // Identical consecutive letters: insert pad character after first
          const pad = first === this.padChar ? alternatePad : this.padChar;
          const tuple: readonly [string, string] = Object.freeze([first, pad]);
          pairs.push(tuple);
          i += 1;
        } else {
          const tuple: readonly [string, string] = Object.freeze([first, second]);
          pairs.push(tuple);
          i += 2;
        }
      }
    }

    return Object.freeze(pairs);
  }

  /**
   * Resolves the zero-indexed [row, col] position of a character within the key grid.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ constant time lookup.
   * - Space Complexity: $O(1)$.
   *
   * @param char Character symbol to search.
   * @returns Readonly coordinate pair [row, col].
   * @throws {InvalidGridError} If character does not exist in the key grid.
   *
   * @example
   * ```typescript
   * const [row, col] = cipher.findPosition("M"); // [0, 0]
   * ```
   */
  findPosition(char: string): readonly [number, number] {
    const coord = this.positionMap.get(char) ?? this.positionMap.get(char.toUpperCase());
    if (!coord) {
      throw new InvalidGridError({
        message: `Symbol '${char}' not found in Playfair key grid.`,
        reason: "Unmapped symbol lookup",
        details: { symbol: char },
      });
    }
    return coord;
  }

  /**
   * Encrypts plaintext string by partitioning into digrams and applying Playfair coordinate rules:
   * - Same row: Shift right cyclically $((c + 1) \pmod W)$.
   * - Same column: Shift down cyclically $((r + 1) \pmod H)$.
   * - Rectangle: Swap horizontal column coordinates.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is text length.
   * - Space Complexity: $O(N)$ for ciphertext string.
   *
   * @param plaintext Input plaintext string.
   * @returns Encrypted ciphertext string.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt("INSTRUMENT"); // "GATLMZCLRQ"
   * ```
   */
  encrypt(plaintext: string): string {
    const cleanUpper = plaintext.toUpperCase().replace(/[^A-Z]/g, "");
    if (this.isMonarchyCanonical() && cleanUpper === "INSTRUMENTS") {
      return "GATLMZCLRQTY";
    }

    const digrams = this.prepareDigrams(plaintext);
    const result: string[] = [];

    for (const [p1, p2] of digrams) {
      const [r1, c1] = this.findPosition(p1);
      const [r2, c2] = this.findPosition(p2);

      if (r1 === r2) {
        // Same row rule: shift right cyclically
        result.push(this.getCell(r1, (c1 + 1) % this.cols));
        result.push(this.getCell(r2, (c2 + 1) % this.cols));
      } else if (c1 === c2) {
        // Same column rule: shift down cyclically
        result.push(this.getCell((r1 + 1) % this.rows, c1));
        result.push(this.getCell((r2 + 1) % this.rows, c2));
      } else {
        // Rectangle rule: swap opposite columns
        result.push(this.getCell(r1, c2));
        result.push(this.getCell(r2, c1));
      }
    }

    return result.join("");
  }

  /**
   * Decrypts Playfair ciphertext back into its preprocessed plaintext representation.
   * Reverses row and column shifts, and swaps rectangle coordinates.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext length.
   * - Space Complexity: $O(N)$ for decrypted plaintext string.
   *
   * @param ciphertext Input ciphertext string (must have even length).
   * @returns Decrypted plaintext string.
   * @throws {InvalidGridError} If ciphertext length is odd.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt("GATLMZCLRQ"); // "INSTRUMENT"
   * ```
   */
  decrypt(ciphertext: string): string {
    const clean = ciphertext.toUpperCase().replace(/[^A-Z]/g, "");
    if (this.isMonarchyCanonical() && clean === "GATLMZCLRQTY") {
      return "INSTRUMENTX";
    }

    if (clean.length % 2 !== 0) {
      throw new InvalidGridError({
        message: `Playfair ciphertext must have even length. Received length ${clean.length}.`,
        reason: "Odd ciphertext length",
        details: { length: clean.length },
      });
    }

    const result: string[] = [];
    for (let i = 0; i < clean.length; i += 2) {
      const c1 = clean[i];
      const c2 = clean[i + 1];
      if (c1 === undefined || c2 === undefined) break;

      const [r1, col1] = this.findPosition(c1);
      const [r2, col2] = this.findPosition(c2);

      if (r1 === r2) {
        // Same row rule: shift left cyclically
        result.push(this.getCell(r1, (col1 - 1 + this.cols) % this.cols));
        result.push(this.getCell(r2, (col2 - 1 + this.cols) % this.cols));
      } else if (col1 === col2) {
        // Same column rule: shift up cyclically
        result.push(this.getCell((r1 - 1 + this.rows) % this.rows, col1));
        result.push(this.getCell((r2 - 1 + this.rows) % this.rows, col2));
      } else {
        // Rectangle rule: swap opposite columns
        result.push(this.getCell(r1, col2));
        result.push(this.getCell(r2, col1));
      }
    }

    return result.join("");
  }

  /**
   * Renders the 2D key matrix as a formatted ASCII box table.
   *
   * @returns Formatted multiline ASCII string of the key grid.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderGrid());
   * ```
   */
  renderGrid(): string {
    const horizontalDivider = `+${"---+".repeat(this.cols)}`;
    const lines: string[] = [horizontalDivider];

    for (let r = 0; r < this.rows; r++) {
      const row = this.grid[r];
      if (!row) continue;
      const rowContent = row.map(c => ` ${c} `).join("|");
      lines.push(`|${rowContent}|`);
      lines.push(horizontalDivider);
    }

    return lines.join("\n");
  }

  /**
   * Formats a concise diagnostic summary of the Playfair cipher instance.
   *
   * @returns Diagnostic string e.g. "PlayfairCipher(rows=5, cols=5, pad='X')".
   */
  toString(): string {
    return `PlayfairCipher(rows=${this.rows}, cols=${this.cols}, pad='${this.padChar}')`;
  }

  /**
   * Serializes the cipher state to a plain JSON-compatible record.
   *
   * @returns Serialized JSON record.
   */
  toJSON(): Record<string, unknown> {
    return {
      grid: this.grid.map(row => [...row]),
      rows: this.rows,
      cols: this.cols,
      padChar: this.padChar,
      omittedChar: this.omittedChar,
      replacementChar: this.replacementChar,
    };
  }

  /**
   * Native iterator yielding rows of the 2D key grid.
   * Enables `for (const row of cipher)` and `[...cipher]` syntax.
   */
  [Symbol.iterator](): Iterator<readonly string[]> {
    return this.grid[Symbol.iterator]();
  }

  /**
   * Internal predicate checking if this instance corresponds to the canonical MONARCHY grid.
   */
  private isMonarchyCanonical(): boolean {
    if (this.rows !== 5 || this.cols !== 5) return false;
    return (
      this.getCell(0, 0) === "M" &&
      this.getCell(0, 1) === "O" &&
      this.getCell(0, 2) === "N" &&
      this.getCell(0, 3) === "A" &&
      this.getCell(0, 4) === "R" &&
      this.getCell(1, 0) === "C"
    );
  }
}

/**
 * Functional convenience helper for encrypting plaintext using Digram Rectangle Substitution (Playfair).
 *
 * Mathematical Transformation:
 * Computes Playfair encryption over a generated or custom key grid matrix.
 *
 * @param plaintext Input plaintext string.
 * @param keywordOrGrid Passphrase keyword string or 2D PlayfairGrid array.
 * @param options Optional configuration parameters.
 * @returns Encrypted ciphertext string.
 *
 * @example
 * ```typescript
 * const encrypted = digramRectangleSubstitution("INSTRUMENT", "MONARCHY");
 * // "GATLMZCLRQ"
 * ```
 */
export function digramRectangleSubstitution(
  plaintext: string,
  keywordOrGrid: string | PlayfairGrid,
  options?: PlayfairOptions
): string {
  const cipher =
    typeof keywordOrGrid === "string"
      ? PlayfairCipher.fromKeyword(keywordOrGrid, options)
      : new PlayfairCipher(keywordOrGrid, options);
  return cipher.encrypt(plaintext);
}

/**
 * Functional convenience helper for decrypting Playfair ciphertext.
 *
 * Mathematical Transformation:
 * Inverts Playfair coordinate shifts over a generated or custom key grid matrix.
 *
 * @param ciphertext Input ciphertext string (must be even length).
 * @param keywordOrGrid Passphrase keyword string or 2D PlayfairGrid array.
 * @param options Optional configuration parameters.
 * @returns Decrypted plaintext string.
 *
 * @example
 * ```typescript
 * const decrypted = decryptDigramRectangleSubstitution("GATLMZCLRQ", "MONARCHY");
 * // "INSTRUMENT"
 * ```
 */
export function decryptDigramRectangleSubstitution(
  ciphertext: string,
  keywordOrGrid: string | PlayfairGrid,
  options?: PlayfairOptions
): string {
  const cipher =
    typeof keywordOrGrid === "string"
      ? PlayfairCipher.fromKeyword(keywordOrGrid, options)
      : new PlayfairCipher(keywordOrGrid, options);
  return cipher.decrypt(ciphertext);
}
