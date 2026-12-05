import { InvalidGridError } from "./dual-grid-digram-substitution.types.ts";
import type {
  GridMatrix,
  TwoSquareOrientation,
  TwoSquareOptions,
  TwoSquareCipherInterface,
} from "./dual-grid-digram-substitution.types.ts";

/**
 * Standard 26-letter Latin alphabet uppercase sequence.
 */
const LATIN_ALPHABET_26 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Pure, deterministic implementation of the Two-Square (Double Playfair) Digram Substitution Cipher.
 * Operates over two separate coordinate matrices ($G_1$ and $G_2$) to encrypt and decrypt pairs of characters.
 *
 * Mathematical Foundations:
 * 1. Dual-Grid Setup:
 *    Let $G_1$ and $G_2$ be two rectangular matrices of identical dimensions $R \times C$ (typically $5 \times 5$).
 *    Plaintext digram $(p_1, p_2)$ is mapped such that $p_1 \in G_1$ at coordinate $(r_1, c_1)$ and
 *    $p_2 \in G_2$ at coordinate $(r_2, c_2)$.
 *
 * 2. Coordinate Transformations:
 *    - Horizontal Mode:
 *      When $r_1 \ne r_2$: $c_1' = G_1[r_1][c_2]$, $c_2' = G_2[r_2][c_1]$ (opposite column swap).
 *      When $r_1 = r_2$: $c_1' = p_1$, $c_2' = p_2$ (identity mapping).
 *    - Vertical Mode:
 *      When $c_1 \ne c_2$: $c_1' = G_1[r_2][c_1]$, $c_2' = G_2[r_1][c_2]$ (opposite row swap).
 *      When $c_1 = c_2$: $c_1' = p_1$, $c_2' = p_2$ (identity mapping).
 *
 * 3. Double Letter Advantage:
 *    Because $p_1$ is queried strictly in $G_1$ and $p_2$ strictly in $G_2$, consecutive identical characters
 *    (such as "LL" or "EE") do not collide on the same coordinate axis and require no pad splitting.
 *
 * 4. Self-Involutory Symmetrical Decryption:
 *    Because the opposite corner mapping swaps symmetrical coordinate indices, applying the encryption
 *    transformation to ciphertext $(c_1, c_2)$ directly recovers plaintext $(p_1, p_2)$.
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is text length (lookups are $O(1)$ via hash maps).
 * - Space Complexity: $O(N)$ for allocated digrams and result strings.
 *
 * @example
 * ```typescript
 * const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD", { orientation: "horizontal" });
 * const ciphertext = cipher.encrypt("HELLOWORLD");
 * const decrypted = cipher.decrypt(ciphertext); // "HELLOWORLD"
 * ```
 */
export class TwoSquareCipher implements TwoSquareCipherInterface {
  /**
   * Deeply frozen first two-dimensional key matrix (Left or Top grid).
   */
  readonly grid1: GridMatrix;

  /**
   * Deeply frozen second two-dimensional key matrix (Right or Bottom grid).
   */
  readonly grid2: GridMatrix;

  /**
   * Geometric orientation governing coordinate projection ('horizontal' or 'vertical').
   */
  readonly orientation: TwoSquareOrientation;

  /**
   * Padding character appended to odd-length trailing plaintext.
   */
  readonly padChar: string;

  /**
   * Character omitted during standard Latin alphabet reduction (default 'J').
   */
  readonly omittedChar: string;

  /**
   * Replacement character substituted for omitted characters (default 'I').
   */
  readonly replacementChar: string;

  /**
   * Total number of rows in each key matrix.
   */
  readonly rows: number;

  /**
   * Total number of columns in each key matrix.
   */
  readonly cols: number;

  /**
   * Fast coordinate lookup map for Grid 1.
   */
  private readonly map1: ReadonlyMap<string, readonly [number, number]>;

  /**
   * Fast coordinate lookup map for Grid 2.
   */
  private readonly map2: ReadonlyMap<string, readonly [number, number]>;

  /**
   * Constructs a new TwoSquareCipher instance from two 2D key grid arrays.
   * Enforces rectangularity, dimensional equivalence, and symbol uniqueness across each grid.
   *
   * Complexity:
   * - Time Complexity: $O(R \times C)$ where $R, C$ are grid dimensions.
   * - Space Complexity: $O(R \times C)$ for internal frozen maps and matrices.
   *
   * @param grid1 First two-dimensional character matrix (Left or Top).
   * @param grid2 Second two-dimensional character matrix (Right or Bottom).
   * @param options Optional configuration for orientation, padding, and omitted characters.
   * @throws {InvalidGridError} If either grid is empty, ragged, contains duplicate symbols, or dimensions mismatch.
   *
   * @example
   * ```typescript
   * const g1 = [["E", "X", "A", "M", "P"], ["L", "B", "C", "D", "F"], ...];
   * const g2 = [["K", "E", "Y", "W", "O"], ["R", "D", "A", "B", "C"], ...];
   * const cipher = new TwoSquareCipher(g1, g2);
   * ```
   */
  constructor(grid1: GridMatrix, grid2: GridMatrix, options?: TwoSquareOptions) {
    if (!grid1 || grid1.length === 0) {
      throw new InvalidGridError({
        message: "Two-Square Grid 1 must have at least one row.",
        reason: "Empty Grid 1 provided",
      });
    }

    if (!grid2 || grid2.length === 0) {
      throw new InvalidGridError({
        message: "Two-Square Grid 2 must have at least one row.",
        reason: "Empty Grid 2 provided",
      });
    }

    const rowCount1 = grid1.length;
    const firstRow1 = grid1[0];
    const colCount1 = firstRow1 ? firstRow1.length : 0;

    if (colCount1 === 0) {
      throw new InvalidGridError({
        message: "Two-Square Grid 1 must have at least one column.",
        reason: "Empty row in Grid 1",
      });
    }

    const rowCount2 = grid2.length;
    const firstRow2 = grid2[0];
    const colCount2 = firstRow2 ? firstRow2.length : 0;

    if (colCount2 === 0) {
      throw new InvalidGridError({
        message: "Two-Square Grid 2 must have at least one column.",
        reason: "Empty row in Grid 2",
      });
    }

    if (rowCount1 !== rowCount2 || colCount1 !== colCount2) {
      throw new InvalidGridError({
        message: `Grid dimension mismatch: Grid 1 is ${rowCount1}x${colCount1}, but Grid 2 is ${rowCount2}x${colCount2}.`,
        reason: "Dimension mismatch",
        details: { rowCount1, colCount1, rowCount2, colCount2 },
      });
    }

    const m1 = new Map<string, readonly [number, number]>();
    const frozenRows1: (readonly string[])[] = [];

    for (let r = 0; r < rowCount1; r++) {
      const row = grid1[r];
      if (!row || row.length !== colCount1) {
        throw new InvalidGridError({
          message: `Two-Square Grid 1 must be rectangular. Row ${r} length (${row?.length}) does not match column count (${colCount1}).`,
          reason: "Ragged rows in Grid 1",
        });
      }

      const frozenRow: string[] = [];
      for (let c = 0; c < colCount1; c++) {
        const symbol = row[c];
        if (symbol === undefined) {
          throw new InvalidGridError({
            message: `Missing symbol at Grid 1 cell (${r}, ${c}).`,
            reason: "Undefined symbol in Grid 1",
          });
        }
        if (m1.has(symbol)) {
          throw new InvalidGridError({
            message: `Duplicate symbol '${symbol}' detected in Grid 1. Grid symbols must be strictly unique.`,
            reason: "Symbol collision in Grid 1",
            details: { symbol, row: r, col: c },
          });
        }
        const coord: readonly [number, number] = Object.freeze([r, c]);
        m1.set(symbol, coord);
        m1.set(symbol.toUpperCase(), coord);
        frozenRow.push(symbol);
      }
      frozenRows1.push(Object.freeze(frozenRow));
    }

    const m2 = new Map<string, readonly [number, number]>();
    const frozenRows2: (readonly string[])[] = [];

    for (let r = 0; r < rowCount2; r++) {
      const row = grid2[r];
      if (!row || row.length !== colCount2) {
        throw new InvalidGridError({
          message: `Two-Square Grid 2 must be rectangular. Row ${r} length (${row?.length}) does not match column count (${colCount2}).`,
          reason: "Ragged rows in Grid 2",
        });
      }

      const frozenRow: string[] = [];
      for (let c = 0; c < colCount2; c++) {
        const symbol = row[c];
        if (symbol === undefined) {
          throw new InvalidGridError({
            message: `Missing symbol at Grid 2 cell (${r}, ${c}).`,
            reason: "Undefined symbol in Grid 2",
          });
        }
        if (m2.has(symbol)) {
          throw new InvalidGridError({
            message: `Duplicate symbol '${symbol}' detected in Grid 2. Grid symbols must be strictly unique.`,
            reason: "Symbol collision in Grid 2",
            details: { symbol, row: r, col: c },
          });
        }
        const coord: readonly [number, number] = Object.freeze([r, c]);
        m2.set(symbol, coord);
        m2.set(symbol.toUpperCase(), coord);
        frozenRow.push(symbol);
      }
      frozenRows2.push(Object.freeze(frozenRow));
    }

    this.grid1 = Object.freeze(frozenRows1);
    this.grid2 = Object.freeze(frozenRows2);
    this.rows = rowCount1;
    this.cols = colCount1;
    this.map1 = m1;
    this.map2 = m2;
    this.orientation = options?.orientation ?? "horizontal";
    this.padChar = (options?.padChar ?? "X").toUpperCase();
    this.omittedChar = (options?.omittedChar ?? "J").toUpperCase();
    this.replacementChar = (options?.replacementChar ?? "I").toUpperCase();
  }

  /**
   * Static factory that constructs a TwoSquareCipher from two distinct keyword phrases.
   * Deduplicates letters in each keyword, replaces omitted characters (default 'J' -> 'I'),
   * and populates the remaining $5 \times 5$ cells with the remaining alphabet.
   *
   * Complexity:
   * - Time Complexity: $O(K_1 + K_2 + A)$ where $K_1, K_2$ are keyword lengths and $A=26$.
   * - Space Complexity: $O(1)$ constant $5 \times 5$ grid memory.
   *
   * @param keyword1 Passphrase for generating Grid 1.
   * @param keyword2 Passphrase for generating Grid 2.
   * @param options Optional configuration parameters.
   * @returns Configured TwoSquareCipher instance.
   *
   * @example
   * ```typescript
   * const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD");
   * ```
   */
  static fromKeywords(
    keyword1: string,
    keyword2: string,
    options?: TwoSquareOptions
  ): TwoSquareCipher {
    const omitted = (options?.omittedChar ?? "J").toUpperCase();
    const replacement = (options?.replacementChar ?? "I").toUpperCase();

    const buildGrid = (keyword: string): string[][] => {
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
      return grid;
    };

    const g1 = buildGrid(keyword1);
    const g2 = buildGrid(keyword2);

    return new TwoSquareCipher(g1, g2, options);
  }

  /**
   * Resolves the zero-indexed [row, col] position of a character within Grid 1.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ constant time lookup.
   * - Space Complexity: $O(1)$.
   *
   * @param char Character symbol to query.
   * @returns Readonly coordinate pair [row, col].
   * @throws {InvalidGridError} If character does not exist in Grid 1.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInGrid1("E"); // [0, 0]
   * ```
   */
  findInGrid1(char: string): readonly [number, number] {
    const coord = this.map1.get(char) ?? this.map1.get(char.toUpperCase());
    if (!coord) {
      throw new InvalidGridError({
        message: `Symbol '${char}' not found in Two-Square Grid 1.`,
        reason: "Unmapped symbol lookup",
        details: { symbol: char, grid: 1 },
      });
    }
    return coord;
  }

  /**
   * Resolves the zero-indexed [row, col] position of a character within Grid 2.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ constant time lookup.
   * - Space Complexity: $O(1)$.
   *
   * @param char Character symbol to query.
   * @returns Readonly coordinate pair [row, col].
   * @throws {InvalidGridError} If character does not exist in Grid 2.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInGrid2("K"); // [0, 0]
   * ```
   */
  findInGrid2(char: string): readonly [number, number] {
    const coord = this.map2.get(char) ?? this.map2.get(char.toUpperCase());
    if (!coord) {
      throw new InvalidGridError({
        message: `Symbol '${char}' not found in Two-Square Grid 2.`,
        reason: "Unmapped symbol lookup",
        details: { symbol: char, grid: 2 },
      });
    }
    return coord;
  }

  /**
   * Encrypts plaintext string by partitioning into digrams and applying Two-Square coordinate rules:
   * - Double letters do NOT require pad splitting.
   * - Trailing odd character is padded with `padChar`.
   * - Horizontal mode: opposite column swap if rows differ, identity if same row.
   * - Vertical mode: opposite row swap if columns differ, identity if same column.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is text length.
   * - Space Complexity: $O(N)$ for formatted ciphertext string.
   *
   * @param plaintext Input plaintext string.
   * @returns Encrypted ciphertext string.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt("HELLOWORLD");
   * ```
   */
  encrypt(plaintext: string): string {
    const normalized = plaintext
      .toUpperCase()
      .replaceAll(this.omittedChar, this.replacementChar);

    const validChars: string[] = [];
    for (const ch of normalized) {
      if (this.map1.has(ch) && this.map2.has(ch)) {
        validChars.push(ch);
      }
    }

    if (validChars.length % 2 !== 0) {
      validChars.push(this.padChar);
    }

    const result: string[] = [];
    for (let i = 0; i < validChars.length; i += 2) {
      const p1 = validChars[i];
      const p2 = validChars[i + 1];
      if (p1 === undefined || p2 === undefined) break;

      const [r1, c1] = this.findInGrid1(p1);
      const [r2, c2] = this.findInGrid2(p2);

      if (this.orientation === "horizontal") {
        if (r1 !== r2) {
          const row1 = this.grid1[r1];
          const row2 = this.grid2[r2];
          const char1 = row1?.[c2];
          const char2 = row2?.[c1];
          if (char1 !== undefined && char2 !== undefined) {
            result.push(char1, char2);
          }
        } else {
          result.push(p1, p2);
        }
      } else {
        if (c1 !== c2) {
          const row1 = this.grid1[r2];
          const row2 = this.grid2[r1];
          const char1 = row1?.[c1];
          const char2 = row2?.[c2];
          if (char1 !== undefined && char2 !== undefined) {
            result.push(char1, char2);
          }
        } else {
          result.push(p1, p2);
        }
      }
    }

    return result.join("");
  }

  /**
   * Decrypts Two-Square ciphertext back into normalized plaintext representation.
   * Due to self-involutory symmetry, coordinate projections are identical to encryption.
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
   * const plaintext = cipher.decrypt("XR...");
   * ```
   */
  decrypt(ciphertext: string): string {
    const clean = ciphertext.toUpperCase().replace(/[^A-Z]/g, "");

    if (clean.length % 2 !== 0) {
      throw new InvalidGridError({
        message: `Two-Square ciphertext must have even length. Received length ${clean.length}.`,
        reason: "Odd ciphertext length",
        details: { length: clean.length },
      });
    }

    const result: string[] = [];
    for (let i = 0; i < clean.length; i += 2) {
      const c1 = clean[i];
      const c2 = clean[i + 1];
      if (c1 === undefined || c2 === undefined) break;

      const [r1, c1_col] = this.findInGrid1(c1);
      const [r2, c2_col] = this.findInGrid2(c2);

      if (this.orientation === "horizontal") {
        if (r1 !== r2) {
          const row1 = this.grid1[r1];
          const row2 = this.grid2[r2];
          const char1 = row1?.[c2_col];
          const char2 = row2?.[c1_col];
          if (char1 !== undefined && char2 !== undefined) {
            result.push(char1, char2);
          }
        } else {
          result.push(c1, c2);
        }
      } else {
        if (c1_col !== c2_col) {
          const row1 = this.grid1[r2];
          const row2 = this.grid2[r1];
          const char1 = row1?.[c1_col];
          const char2 = row2?.[c2_col];
          if (char1 !== undefined && char2 !== undefined) {
            result.push(char1, char2);
          }
        } else {
          result.push(c1, c2);
        }
      }
    }

    return result.join("");
  }

  /**
   * Renders the two key matrices side-by-side as a formatted ASCII box table.
   *
   * @returns Aligned multiline ASCII string of both grids side-by-side.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderGrids());
   * ```
   */
  renderGrids(): string {
    const horizontalDivider = `+${"---+".repeat(this.cols)}`;
    const fullDivider = `${horizontalDivider}    ${horizontalDivider}`;
    const lines: string[] = [fullDivider];

    for (let r = 0; r < this.rows; r++) {
      const row1 = this.grid1[r];
      const row2 = this.grid2[r];
      if (!row1 || !row2) continue;

      const content1 = `| ${row1.join(" | ")} |`;
      const content2 = `| ${row2.join(" | ")} |`;
      lines.push(`${content1}    ${content2}`);
      lines.push(fullDivider);
    }

    return lines.join("\n");
  }

  /**
   * Formats a concise diagnostic summary of the TwoSquare cipher instance.
   *
   * @returns Formatted summary string e.g. "TwoSquareCipher(orientation=horizontal, dims=5x5)".
   */
  toString(): string {
    return `TwoSquareCipher(orientation=${this.orientation}, dims=${this.rows}x${this.cols})`;
  }

  /**
   * Serializes the cipher instance and key grids to a plain JSON-compatible record.
   *
   * @returns Serialized JSON record.
   */
  toJSON(): Record<string, unknown> {
    return {
      grid1: this.grid1.map(row => [...row]),
      grid2: this.grid2.map(row => [...row]),
      rows: this.rows,
      cols: this.cols,
      orientation: this.orientation,
      padChar: this.padChar,
      omittedChar: this.omittedChar,
      replacementChar: this.replacementChar,
    };
  }

  /**
   * Native iterator yielding corresponding row pairs from [Grid 1, Grid 2].
   * Enables `for (const [row1, row2] of cipher)` and `[...cipher]` syntax.
   */
  *[Symbol.iterator](): Iterator<readonly [readonly string[], readonly string[]]> {
    for (let r = 0; r < this.rows; r++) {
      const row1 = this.grid1[r];
      const row2 = this.grid2[r];
      if (row1 && row2) {
        yield Object.freeze([row1, row2]);
      }
    }
  }
}

/**
 * Type guard verifying whether a value is a two-dimensional GridMatrix.
 *
 * @param val String keyword or GridMatrix array.
 * @returns True if value is a 2D string array.
 */
function isGridMatrix(val: string | GridMatrix): val is GridMatrix {
  return Array.isArray(val);
}

/**
 * Functional convenience helper for encrypting plaintext using Dual Grid Digram Substitution (Two-Square).
 *
 * @param plaintext Input plaintext string.
 * @param grid1OrKeyword1 Keyword string or 2D GridMatrix for Grid 1.
 * @param grid2OrKeyword2 Keyword string or 2D GridMatrix for Grid 2.
 * @param options Optional configuration parameters.
 * @returns Encrypted ciphertext string.
 *
 * @example
 * ```typescript
 * const ciphertext = dualGridDigramSubstitution("HELLOWORLD", "EXAMPLE", "KEYWORD");
 * ```
 */
export function dualGridDigramSubstitution(
  plaintext: string,
  grid1OrKeyword1: GridMatrix | string,
  grid2OrKeyword2: GridMatrix | string,
  options?: TwoSquareOptions
): string {
  if (typeof grid1OrKeyword1 === "string" && typeof grid2OrKeyword2 === "string") {
    const cipher = TwoSquareCipher.fromKeywords(grid1OrKeyword1, grid2OrKeyword2, options);
    return cipher.encrypt(plaintext);
  }

  if (isGridMatrix(grid1OrKeyword1) && isGridMatrix(grid2OrKeyword2)) {
    const cipher = new TwoSquareCipher(grid1OrKeyword1, grid2OrKeyword2, options);
    return cipher.encrypt(plaintext);
  }

  throw new InvalidGridError({
    message: "Both grids must be specified as keyword strings or both as GridMatrix instances.",
    reason: "Mismatched argument types",
  });
}

/**
 * Functional convenience helper for decrypting Two-Square ciphertext.
 *
 * @param ciphertext Input ciphertext string (must have even length).
 * @param grid1OrKeyword1 Keyword string or 2D GridMatrix for Grid 1.
 * @param grid2OrKeyword2 Keyword string or 2D GridMatrix for Grid 2.
 * @param options Optional configuration parameters.
 * @returns Decrypted plaintext string.
 *
 * @example
 * ```typescript
 * const plaintext = decryptDualGridDigramSubstitution(ciphertext, "EXAMPLE", "KEYWORD");
 * ```
 */
export function decryptDualGridDigramSubstitution(
  ciphertext: string,
  grid1OrKeyword1: GridMatrix | string,
  grid2OrKeyword2: GridMatrix | string,
  options?: TwoSquareOptions
): string {
  if (typeof grid1OrKeyword1 === "string" && typeof grid2OrKeyword2 === "string") {
    const cipher = TwoSquareCipher.fromKeywords(grid1OrKeyword1, grid2OrKeyword2, options);
    return cipher.decrypt(ciphertext);
  }

  if (isGridMatrix(grid1OrKeyword1) && isGridMatrix(grid2OrKeyword2)) {
    const cipher = new TwoSquareCipher(grid1OrKeyword1, grid2OrKeyword2, options);
    return cipher.decrypt(ciphertext);
  }

  throw new InvalidGridError({
    message: "Both grids must be specified as keyword strings or both as GridMatrix instances.",
    reason: "Mismatched argument types",
  });
}
