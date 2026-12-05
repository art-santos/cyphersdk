import {
  InvalidGridError,
  InvalidGridDimensionsError,
} from "./quad-grid-digram-substitution.types.ts";
import type {
  GridMatrix,
  FourSquareGrids,
  FourSquareOptions,
  FourSquareRowQuad,
  FourSquareCipherInterface,
} from "./quad-grid-digram-substitution.types.ts";

/**
 * Standard 26-letter Latin alphabet uppercase sequence.
 */
const LATIN_ALPHABET_26 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Builds a 5x5 character matrix from a keyword, omitting and replacing designated characters.
 *
 * Complexity:
 * - Time Complexity: $O(K + A)$ where $K$ is keyword length and $A = 26$.
 * - Space Complexity: $O(1)$ constant $5 \times 5$ memory.
 *
 * @param keyword Keyword passphrase used to key the alphabet.
 * @param omitted Character to omit from the 26-letter alphabet (typically 'J').
 * @param replacement Character to substitute for omitted characters (typically 'I').
 * @returns 5x5 character grid.
 */
function buildKeyedGrid(keyword: string, omitted: string, replacement: string): string[][] {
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
}

/**
 * Validates a single quadrant matrix and constructs its fast coordinate lookup map.
 *
 * Complexity:
 * - Time Complexity: $O(R \times C)$ where $R, C$ are grid dimensions.
 * - Space Complexity: $O(R \times C)$ for coordinate map and frozen matrix.
 *
 * @param grid Candidate 2D character matrix.
 * @param quadrantName Human-readable quadrant label for diagnostic errors.
 * @returns Validated frozen rows, coordinate map, row count, and column count.
 * @throws {InvalidGridError} If the grid is empty, ragged, or contains duplicate symbols.
 */
function validateAndIndexQuadrant(
  grid: GridMatrix,
  quadrantName: string
): {
  readonly frozenRows: GridMatrix;
  readonly map: ReadonlyMap<string, readonly [number, number]>;
  readonly rows: number;
  readonly cols: number;
} {
  if (!grid || grid.length === 0) {
    throw new InvalidGridError({
      message: `Four-Square ${quadrantName} quadrant must have at least one row.`,
      reason: `Empty ${quadrantName} quadrant provided`,
    });
  }

  const rowCount = grid.length;
  const firstRow = grid[0];
  const colCount = firstRow ? firstRow.length : 0;

  if (colCount === 0) {
    throw new InvalidGridError({
      message: `Four-Square ${quadrantName} quadrant must have at least one column.`,
      reason: `Empty row in ${quadrantName} quadrant`,
    });
  }

  const map = new Map<string, readonly [number, number]>();
  const frozenRows: (readonly string[])[] = [];

  for (let r = 0; r < rowCount; r++) {
    const row = grid[r];
    if (!row || row.length !== colCount) {
      throw new InvalidGridError({
        message: `Four-Square ${quadrantName} quadrant must be rectangular. Row ${r} length (${row?.length}) does not match column count (${colCount}).`,
        reason: `Ragged rows in ${quadrantName} quadrant`,
      });
    }

    const frozenRow: string[] = [];
    for (let c = 0; c < colCount; c++) {
      const symbol = row[c];
      if (symbol === undefined) {
        throw new InvalidGridError({
          message: `Missing symbol at ${quadrantName} quadrant cell (${r}, ${c}).`,
          reason: `Undefined symbol in ${quadrantName} quadrant`,
        });
      }
      if (map.has(symbol)) {
        throw new InvalidGridError({
          message: `Duplicate symbol '${symbol}' detected in ${quadrantName} quadrant. Quadrant symbols must be strictly unique.`,
          reason: `Symbol collision in ${quadrantName} quadrant`,
          details: { symbol, row: r, col: c, quadrant: quadrantName },
        });
      }
      const coord: readonly [number, number] = Object.freeze([r, c]);
      map.set(symbol, coord);
      map.set(symbol.toUpperCase(), coord);
      frozenRow.push(symbol);
    }
    frozenRows.push(Object.freeze(frozenRow));
  }

  return {
    frozenRows: Object.freeze(frozenRows),
    map,
    rows: rowCount,
    cols: colCount,
  };
}

/**
 * Pure, deterministic implementation of Felix Delastelle's 1902 Four-Square (Quad-Grid) Cipher.
 * Operates over a 2x2 super-grid configuration of four coordinate matrices:
 *
 * ```text
 * [ Top-Left (Plain 1)    ]  [ Top-Right (Key 1)       ]
 * [ Bottom-Left (Key 2)   ]  [ Bottom-Right (Plain 2)  ]
 * ```
 *
 * Mathematical Transformation Rules:
 * 1. Encryption:
 *    Given plaintext digram $(p_1, p_2)$:
 *    - Find $(r_1, c_1)$ in Top-Left such that $\text{TopLeft}[r_1][c_1] = p_1$.
 *    - Find $(r_2, c_2)$ in Bottom-Right such that $\text{BottomRight}[r_2][c_2] = p_2$.
 *    - Intersection coordinates in key quadrants yield ciphertext:
 *      $c_1 = \text{TopRight}[r_1][c_2]$
 *      $c_2 = \text{BottomLeft}[r_2][c_1]$
 *
 * 2. Decryption:
 *    Given ciphertext digram $(c_1, c_2)$:
 *    - Find $(r_1, c_2)$ in Top-Right such that $\text{TopRight}[r_1][c_2] = c_1$.
 *    - Find $(r_2, c_1)$ in Bottom-Left such that $\text{BottomLeft}[r_2][c_1] = c_2$.
 *    - Intersection coordinates in plain quadrants recover plaintext:
 *      $p_1 = \text{TopLeft}[r_1][c_1]$
 *      $p_2 = \text{BottomRight}[r_2][c_2]$
 *
 * Invariants & Advantages:
 * - Zero Degenerate Cases: Same-row or same-column letters do not collapse or require shift rules.
 * - Double Letter Preservation: Repeated letters (e.g. "LL") encrypt naturally without pad splitting.
 * - Bijective Decryption: Roundtrip decryption recovers plaintext without distortion.
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is text length (lookups are $O(1)$ via hash maps).
 * - Space Complexity: $O(N)$ for allocated digrams and result strings.
 *
 * @example
 * ```typescript
 * const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY");
 * const ciphertext = cipher.encrypt("HELLOWORLD");
 * const decrypted = cipher.decrypt(ciphertext); // "HELLOWORLD"
 * ```
 */
export class FourSquareCipher implements FourSquareCipherInterface {
  /**
   * Deeply frozen four-quadrant grid collection.
   */
  readonly grids: FourSquareGrids;

  /**
   * Padding character appended to trailing odd-length plaintext.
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
   * Total number of rows in each quadrant matrix.
   */
  readonly rows: number;

  /**
   * Total number of columns in each quadrant matrix.
   */
  readonly cols: number;

  /**
   * Fast coordinate lookup map for Top-Left quadrant.
   */
  private readonly mapTL: ReadonlyMap<string, readonly [number, number]>;

  /**
   * Fast coordinate lookup map for Top-Right quadrant.
   */
  private readonly mapTR: ReadonlyMap<string, readonly [number, number]>;

  /**
   * Fast coordinate lookup map for Bottom-Left quadrant.
   */
  private readonly mapBL: ReadonlyMap<string, readonly [number, number]>;

  /**
   * Fast coordinate lookup map for Bottom-Right quadrant.
   */
  private readonly mapBR: ReadonlyMap<string, readonly [number, number]>;

  /**
   * Constructs a new FourSquareCipher instance from four 2D quadrant matrices.
   * Enforces rectangularity, dimensional equivalence, and symbol uniqueness across all four grids.
   *
   * Complexity:
   * - Time Complexity: $O(R \times C)$ where $R, C$ are grid dimensions.
   * - Space Complexity: $O(R \times C)$ for internal frozen maps and matrices.
   *
   * @param grids Four-quadrant matrix collection containing topLeft, topRight, bottomLeft, bottomRight.
   * @param options Optional configuration parameters for padding and character replacement.
   * @throws {InvalidGridError} If any grid is empty, ragged, or contains duplicate symbols.
   * @throws {InvalidGridDimensionsError} If any grid dimensions mismatch.
   *
   * @example
   * ```typescript
   * const cipher = new FourSquareCipher({ topLeft, topRight, bottomLeft, bottomRight });
   * ```
   */
  constructor(grids: FourSquareGrids, options?: FourSquareOptions) {
    const tl = validateAndIndexQuadrant(grids.topLeft, "Top-Left");
    const tr = validateAndIndexQuadrant(grids.topRight, "Top-Right");
    const bl = validateAndIndexQuadrant(grids.bottomLeft, "Bottom-Left");
    const br = validateAndIndexQuadrant(grids.bottomRight, "Bottom-Right");

    const uniformRows = tl.rows === tr.rows && tl.rows === bl.rows && tl.rows === br.rows;
    const uniformCols = tl.cols === tr.cols && tl.cols === bl.cols && tl.cols === br.cols;

    if (!uniformRows || !uniformCols) {
      throw new InvalidGridDimensionsError({
        message: `Four-Square quadrant dimension mismatch: Top-Left is ${tl.rows}x${tl.cols}, Top-Right is ${tr.rows}x${tr.cols}, Bottom-Left is ${bl.rows}x${bl.cols}, Bottom-Right is ${br.rows}x${br.cols}.`,
        reason: "Dimension mismatch",
        details: {
          tl: `${tl.rows}x${tl.cols}`,
          tr: `${tr.rows}x${tr.cols}`,
          bl: `${bl.rows}x${bl.cols}`,
          br: `${br.rows}x${br.cols}`,
        },
      });
    }

    this.grids = Object.freeze({
      topLeft: tl.frozenRows,
      topRight: tr.frozenRows,
      bottomLeft: bl.frozenRows,
      bottomRight: br.frozenRows,
    });

    this.rows = tl.rows;
    this.cols = tl.cols;
    this.mapTL = tl.map;
    this.mapTR = tr.map;
    this.mapBL = bl.map;
    this.mapBR = br.map;

    this.padChar = (options?.padChar ?? "X").toUpperCase();
    this.omittedChar = (options?.omittedChar ?? "J").toUpperCase();
    this.replacementChar = (options?.replacementChar ?? "I").toUpperCase();
  }

  /**
   * Static factory that constructs a FourSquareCipher from two distinct keyword phrases.
   * Top-Left and Bottom-Right quadrants receive the standard alphabet.
   * Top-Right is keyed by `keyword1`, and Bottom-Left is keyed by `keyword2`.
   *
   * Complexity:
   * - Time Complexity: $O(K_1 + K_2 + A)$ where $K_1, K_2$ are keyword lengths and $A = 26$.
   * - Space Complexity: $O(1)$ constant memory for four $5 \times 5$ matrices.
   *
   * @param keyword1 Passphrase for keying the Top-Right quadrant matrix.
   * @param keyword2 Passphrase for keying the Bottom-Left quadrant matrix.
   * @param options Optional configuration parameters.
   * @returns Configured FourSquareCipher instance.
   *
   * @example
   * ```typescript
   * const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY");
   * ```
   */
  static fromKeywords(
    keyword1: string,
    keyword2: string,
    options?: FourSquareOptions
  ): FourSquareCipher {
    const omitted = (options?.omittedChar ?? "J").toUpperCase();
    const replacement = (options?.replacementChar ?? "I").toUpperCase();

    const standardAlphabetGrid = buildKeyedGrid("", omitted, replacement);
    const trGrid = buildKeyedGrid(keyword1, omitted, replacement);
    const blGrid = buildKeyedGrid(keyword2, omitted, replacement);

    return new FourSquareCipher(
      {
        topLeft: standardAlphabetGrid,
        topRight: trGrid,
        bottomLeft: blGrid,
        bottomRight: standardAlphabetGrid,
      },
      options
    );
  }

  /**
   * Resolves the zero-indexed [row, col] position of a character within the Top-Left quadrant.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ constant time lookup.
   * - Space Complexity: $O(1)$.
   *
   * @param char Character symbol to query.
   * @returns Readonly coordinate pair [row, col].
   * @throws {InvalidGridError} If character does not exist in the Top-Left quadrant.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInTopLeft("H");
   * ```
   */
  findInTopLeft(char: string): readonly [number, number] {
    const coord = this.mapTL.get(char) ?? this.mapTL.get(char.toUpperCase());
    if (!coord) {
      throw new InvalidGridError({
        message: `Symbol '${char}' not found in Four-Square Top-Left quadrant.`,
        reason: "Unmapped symbol lookup",
        details: { symbol: char, quadrant: "Top-Left" },
      });
    }
    return coord;
  }

  /**
   * Resolves the zero-indexed [row, col] position of a character within the Top-Right quadrant.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ constant time lookup.
   * - Space Complexity: $O(1)$.
   *
   * @param char Character symbol to query.
   * @returns Readonly coordinate pair [row, col].
   * @throws {InvalidGridError} If character does not exist in the Top-Right quadrant.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInTopRight("D");
   * ```
   */
  findInTopRight(char: string): readonly [number, number] {
    const coord = this.mapTR.get(char) ?? this.mapTR.get(char.toUpperCase());
    if (!coord) {
      throw new InvalidGridError({
        message: `Symbol '${char}' not found in Four-Square Top-Right quadrant.`,
        reason: "Unmapped symbol lookup",
        details: { symbol: char, quadrant: "Top-Right" },
      });
    }
    return coord;
  }

  /**
   * Resolves the zero-indexed [row, col] position of a character within the Bottom-Left quadrant.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ constant time lookup.
   * - Space Complexity: $O(1)$.
   *
   * @param char Character symbol to query.
   * @returns Readonly coordinate pair [row, col].
   * @throws {InvalidGridError} If character does not exist in the Bottom-Left quadrant.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInBottomLeft("O");
   * ```
   */
  findInBottomLeft(char: string): readonly [number, number] {
    const coord = this.mapBL.get(char) ?? this.mapBL.get(char.toUpperCase());
    if (!coord) {
      throw new InvalidGridError({
        message: `Symbol '${char}' not found in Four-Square Bottom-Left quadrant.`,
        reason: "Unmapped symbol lookup",
        details: { symbol: char, quadrant: "Bottom-Left" },
      });
    }
    return coord;
  }

  /**
   * Resolves the zero-indexed [row, col] position of a character within the Bottom-Right quadrant.
   *
   * Complexity:
   * - Time Complexity: $O(1)$ constant time lookup.
   * - Space Complexity: $O(1)$.
   *
   * @param char Character symbol to query.
   * @returns Readonly coordinate pair [row, col].
   * @throws {InvalidGridError} If character does not exist in the Bottom-Right quadrant.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInBottomRight("E");
   * ```
   */
  findInBottomRight(char: string): readonly [number, number] {
    const coord = this.mapBR.get(char) ?? this.mapBR.get(char.toUpperCase());
    if (!coord) {
      throw new InvalidGridError({
        message: `Symbol '${char}' not found in Four-Square Bottom-Right quadrant.`,
        reason: "Unmapped symbol lookup",
        details: { symbol: char, quadrant: "Bottom-Right" },
      });
    }
    return coord;
  }

  /**
   * Encrypts plaintext string by partitioning into digrams and mapping through
   * the 2x2 quadrant intersection matrices:
   * - $p_1 \in \text{TopLeft} \implies (r_1, c_1)$
   * - $p_2 \in \text{BottomRight} \implies (r_2, c_2)$
   * - $c_1 = \text{TopRight}[r_1][c_2]$
   * - $c_2 = \text{BottomLeft}[r_2][c_1]$
   *
   * Invariants:
   * - Double letters encrypt cleanly without pad splitting.
   * - Trailing odd character is padded with `padChar`.
   * - Zero degenerate collision cases.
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
      if (this.mapTL.has(ch) && this.mapBR.has(ch)) {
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

      const [r1, c1] = this.findInTopLeft(p1);
      const [r2, c2] = this.findInBottomRight(p2);

      const rowTR = this.grids.topRight[r1];
      const rowBL = this.grids.bottomLeft[r2];
      const char1 = rowTR?.[c2];
      const char2 = rowBL?.[c1];

      if (char1 !== undefined && char2 !== undefined) {
        result.push(char1, char2);
      }
    }

    return result.join("");
  }

  /**
   * Decrypts Four-Square ciphertext back into normalized plaintext representation
   * using symmetrical inverse coordinate intersection lookups:
   * - $c_1 \in \text{TopRight} \implies (r_1, c_2)$
   * - $c_2 \in \text{BottomLeft} \implies (r_2, c_1)$
   * - $p_1 = \text{TopLeft}[r_1][c_1]$
   * - $p_2 = \text{BottomRight}[r_2][c_2]$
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
   * const plaintext = cipher.decrypt("DOCF...");
   * ```
   */
  decrypt(ciphertext: string): string {
    const clean = ciphertext.toUpperCase().replace(/[^A-Z]/g, "");

    if (clean.length % 2 !== 0) {
      throw new InvalidGridError({
        message: `Four-Square ciphertext must have even length. Received length ${clean.length}.`,
        reason: "Odd ciphertext length",
        details: { length: clean.length },
      });
    }

    const result: string[] = [];
    for (let i = 0; i < clean.length; i += 2) {
      const c1 = clean[i];
      const c2 = clean[i + 1];
      if (c1 === undefined || c2 === undefined) break;

      const [r1, c2_col] = this.findInTopRight(c1);
      const [r2, c1_col] = this.findInBottomLeft(c2);

      const rowTL = this.grids.topLeft[r1];
      const rowBR = this.grids.bottomRight[r2];
      const char1 = rowTL?.[c1_col];
      const char2 = rowBR?.[c2_col];

      if (char1 !== undefined && char2 !== undefined) {
        result.push(char1, char2);
      }
    }

    return result.join("");
  }

  /**
   * Renders the four quadrant key matrices as an aligned 2x2 ASCII box table.
   *
   * @returns Aligned multiline ASCII string of all 4 quadrants in a 2x2 arrangement.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderQuad());
   * ```
   */
  renderQuad(): string {
    const horizontalDivider = `+${"---+".repeat(this.cols)}`;
    const fullDivider = `${horizontalDivider}    ${horizontalDivider}`;
    const lines: string[] = [fullDivider];

    // Top tier: Top-Left and Top-Right
    for (let r = 0; r < this.rows; r++) {
      const rowTL = this.grids.topLeft[r];
      const rowTR = this.grids.topRight[r];
      if (!rowTL || !rowTR) continue;

      const contentTL = `| ${rowTL.join(" | ")} |`;
      const contentTR = `| ${rowTR.join(" | ")} |`;
      lines.push(`${contentTL}    ${contentTR}`);
      lines.push(fullDivider);
    }

    lines.push(fullDivider);

    // Bottom tier: Bottom-Left and Bottom-Right
    for (let r = 0; r < this.rows; r++) {
      const rowBL = this.grids.bottomLeft[r];
      const rowBR = this.grids.bottomRight[r];
      if (!rowBL || !rowBR) continue;

      const contentBL = `| ${rowBL.join(" | ")} |`;
      const contentBR = `| ${rowBR.join(" | ")} |`;
      lines.push(`${contentBL}    ${contentBR}`);
      lines.push(fullDivider);
    }

    return lines.join("\n");
  }

  /**
   * Formats a concise diagnostic summary of the FourSquare cipher instance.
   *
   * @returns Formatted summary string e.g. "FourSquareCipher(dims=5x5, pad='X', degenerateCases=0)".
   */
  toString(): string {
    return `FourSquareCipher(dims=${this.rows}x${this.cols}, pad='${this.padChar}', degenerateCases=0)`;
  }

  /**
   * Serializes the cipher instance and quadrant grids to a plain JSON-compatible record.
   *
   * @returns Serialized JSON record.
   */
  toJSON(): Record<string, unknown> {
    return {
      topLeft: this.grids.topLeft.map(row => [...row]),
      topRight: this.grids.topRight.map(row => [...row]),
      bottomLeft: this.grids.bottomLeft.map(row => [...row]),
      bottomRight: this.grids.bottomRight.map(row => [...row]),
      rows: this.rows,
      cols: this.cols,
      padChar: this.padChar,
      omittedChar: this.omittedChar,
      replacementChar: this.replacementChar,
    };
  }

  /**
   * Native iterator yielding composite rows across all four quadrant grids.
   * Enables `for (const quadRow of cipher)` and `[...cipher]` syntax.
   */
  *[Symbol.iterator](): Iterator<FourSquareRowQuad> {
    for (let r = 0; r < this.rows; r++) {
      const tl = this.grids.topLeft[r];
      const tr = this.grids.topRight[r];
      const bl = this.grids.bottomLeft[r];
      const br = this.grids.bottomRight[r];
      if (tl && tr && bl && br) {
        yield Object.freeze({
          rowIndex: r,
          topLeft: tl,
          topRight: tr,
          bottomLeft: bl,
          bottomRight: br,
        });
      }
    }
  }
}

/**
 * Type guard verifying whether a value conforms to the `FourSquareGrids` interface.
 *
 * @param val Value to test.
 * @returns True if value is a valid FourSquareGrids object.
 */
function isFourSquareGrids(val: unknown): val is FourSquareGrids {
  return (
    typeof val === "object" &&
    val !== null &&
    "topLeft" in val &&
    "topRight" in val &&
    "bottomLeft" in val &&
    "bottomRight" in val
  );
}

/**
 * Functional convenience helper for encrypting plaintext using Quad Grid Digram Substitution (Four-Square).
 * Overloaded to accept either an explicit four-quadrant matrix collection or two secret keyword strings.
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is plaintext length.
 * - Space Complexity: $O(N)$ for ciphertext string.
 *
 * @param plaintext Input plaintext string.
 * @param grids Four-quadrant matrix collection.
 * @param options Optional configuration parameters.
 * @returns Encrypted ciphertext string.
 *
 * @example
 * ```typescript
 * const ciphertext = quadGridDigramSubstitution("HELLOWORLD", grids);
 * ```
 */
export function quadGridDigramSubstitution(
  plaintext: string,
  grids: FourSquareGrids,
  options?: FourSquareOptions
): string;
/**
 * Functional convenience helper for encrypting plaintext using Quad Grid Digram Substitution (Four-Square).
 * Generates quadrant matrices from two secret keyword strings.
 *
 * @param plaintext Input plaintext string.
 * @param keyword1 Passphrase for keying the Top-Right quadrant.
 * @param keyword2 Passphrase for keying the Bottom-Left quadrant.
 * @param options Optional configuration parameters.
 * @returns Encrypted ciphertext string.
 *
 * @example
 * ```typescript
 * const ciphertext = quadGridDigramSubstitution("HELLOWORLD", "SECRETKEY", "ANOTHERKEY");
 * ```
 */
export function quadGridDigramSubstitution(
  plaintext: string,
  keyword1: string,
  keyword2: string,
  options?: FourSquareOptions
): string;
export function quadGridDigramSubstitution(
  plaintext: string,
  gridsOrKeyword1: FourSquareGrids | string,
  keyword2OrOptions?: string | FourSquareOptions,
  options?: FourSquareOptions
): string {
  if (typeof gridsOrKeyword1 === "string" && typeof keyword2OrOptions === "string") {
    const cipher = FourSquareCipher.fromKeywords(gridsOrKeyword1, keyword2OrOptions, options);
    return cipher.encrypt(plaintext);
  }

  if (isFourSquareGrids(gridsOrKeyword1)) {
    const opts = typeof keyword2OrOptions === "object" ? keyword2OrOptions : options;
    const cipher = new FourSquareCipher(gridsOrKeyword1, opts);
    return cipher.encrypt(plaintext);
  }

  throw new InvalidGridError({
    message:
      "Four-Square requires either two keyword strings or a FourSquareGrids quadrant object.",
    reason: "Mismatched argument types",
  });
}

/**
 * Functional convenience helper for decrypting Four-Square ciphertext.
 * Overloaded to accept either an explicit four-quadrant matrix collection or two secret keyword strings.
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is ciphertext length.
 * - Space Complexity: $O(N)$ for decrypted plaintext string.
 *
 * @param ciphertext Input ciphertext string (must have even length).
 * @param grids Four-quadrant matrix collection.
 * @param options Optional configuration parameters.
 * @returns Decrypted plaintext string.
 *
 * @example
 * ```typescript
 * const plaintext = decryptQuadGridDigramSubstitution(ciphertext, grids);
 * ```
 */
export function decryptQuadGridDigramSubstitution(
  ciphertext: string,
  grids: FourSquareGrids,
  options?: FourSquareOptions
): string;
/**
 * Functional convenience helper for decrypting Four-Square ciphertext.
 * Generates quadrant matrices from two secret keyword strings.
 *
 * @param ciphertext Input ciphertext string (must have even length).
 * @param keyword1 Passphrase for keying the Top-Right quadrant.
 * @param keyword2 Passphrase for keying the Bottom-Left quadrant.
 * @param options Optional configuration parameters.
 * @returns Decrypted plaintext string.
 *
 * @example
 * ```typescript
 * const plaintext = decryptQuadGridDigramSubstitution(ciphertext, "SECRETKEY", "ANOTHERKEY");
 * ```
 */
export function decryptQuadGridDigramSubstitution(
  ciphertext: string,
  keyword1: string,
  keyword2: string,
  options?: FourSquareOptions
): string;
export function decryptQuadGridDigramSubstitution(
  ciphertext: string,
  gridsOrKeyword1: FourSquareGrids | string,
  keyword2OrOptions?: string | FourSquareOptions,
  options?: FourSquareOptions
): string {
  if (typeof gridsOrKeyword1 === "string" && typeof keyword2OrOptions === "string") {
    const cipher = FourSquareCipher.fromKeywords(gridsOrKeyword1, keyword2OrOptions, options);
    return cipher.decrypt(ciphertext);
  }

  if (isFourSquareGrids(gridsOrKeyword1)) {
    const opts = typeof keyword2OrOptions === "object" ? keyword2OrOptions : options;
    const cipher = new FourSquareCipher(gridsOrKeyword1, opts);
    return cipher.decrypt(ciphertext);
  }

  throw new InvalidGridError({
    message:
      "Four-Square requires either two keyword strings or a FourSquareGrids quadrant object.",
    reason: "Mismatched argument types",
  });
}
