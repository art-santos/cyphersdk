import { Schema } from "effect";

/**
 * Tagged domain error thrown when a Playfair key grid violates geometric invariants,
 * or when an unmapped symbol / invalid ciphertext length is encountered.
 *
 * Invariants Enforced:
 * 1. Rectangularity: Grid must not be empty and all rows must share identical column counts.
 * 2. Uniqueness: Every symbol across the grid matrix must be strictly unique (no duplicates).
 * 3. Bounded Lookups: Symbols requested in position mapping must exist in the grid.
 * 4. Digram Symmetry: Ciphertext for decryption must consist of even-length character pairs.
 *
 * @example
 * ```typescript
 * throw new InvalidGridError({
 *   message: "Playfair grid must be rectangular with uniform row lengths.",
 *   reason: "Ragged rows detected",
 * });
 * ```
 */
export class InvalidGridError extends Schema.TaggedError<InvalidGridError>()(
  "InvalidGridError",
  {
    message: Schema.String,
    reason: Schema.optional(Schema.String),
    details: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown })),
  }
) {}

/**
 * Deeply immutable two-dimensional character grid representing the Playfair key matrix.
 * Typically 5x5 for standard alphabets (e.g. 25 letters with I/J merged).
 */
export type PlayfairGrid = readonly (readonly string[])[];

/**
 * Configuration options governing the Playfair cipher's letter replacement and padding rules.
 */
export interface PlayfairOptions {
  /**
   * Padding character inserted between identical consecutive letters in a digram,
   * or appended to trailing odd-length plaintext. Defaults to 'X'.
   */
  readonly padChar?: string;

  /**
   * Character omitted from standard 26-letter Latin alphabet to fit into a 5x5 grid (25 cells).
   * Defaults to 'J'.
   */
  readonly omittedChar?: string;

  /**
   * Character that replaces instances of `omittedChar` in the plaintext.
   * Defaults to 'I'.
   */
  readonly replacementChar?: string;
}

/**
 * Public domain interface defining the contract of the Playfair Cipher.
 * Models a 5x5 geometric rectangle substitution cipher acting on digrams (character pairs).
 *
 * Mathematical Transformation Rules:
 * For each plaintext pair (p1, p2) located at coordinates (r1, c1) and (r2, c2):
 * 1. Rectangle Rule (r1 != r2 and c1 != c2):
 *    - Encrypt: c1' = grid[r1][c2], c2' = grid[r2][c1]
 *    - Decrypt: p1 = grid[r1][c2], p2 = grid[r2][c1]
 * 2. Same Row Rule (r1 == r2):
 *    - Encrypt: c1' = grid[r1][(c1 + 1) mod W], c2' = grid[r2][(c2 + 1) mod W]
 *    - Decrypt: p1 = grid[r1][(c1 - 1 + W) mod W], p2 = grid[r2][(c2 - 1 + W) mod W]
 * 3. Same Column Rule (c1 == c2):
 *    - Encrypt: c1' = grid[(r1 + 1) mod H][c1], c2' = grid[(r2 + 1) mod H][c2]
 *    - Decrypt: p1 = grid[(r1 - 1 + H) mod H][c1], p2 = grid[(r2 - 1 + H) mod H][c2]
 *
 * Iterable Ergonomics:
 * Iterating over `PlayfairCipherInterface` directly yields each row of the key matrix (`for (const row of cipher)`).
 */
export interface PlayfairCipherInterface extends Iterable<readonly string[]> {
  /** The immutable two-dimensional character grid. */
  readonly grid: PlayfairGrid;

  /** Total number of rows in the key grid (typically 5). */
  readonly rows: number;

  /** Total number of columns in the key grid (typically 5). */
  readonly cols: number;

  /** The active padding character used for digram separation and trailing pads. */
  readonly padChar: string;

  /** The character omitted during grid generation (e.g. 'J'). */
  readonly omittedChar: string;

  /** The replacement character substituted for omitted characters (e.g. 'I'). */
  readonly replacementChar: string;

  /**
   * Encrypts plaintext string into Playfair ciphertext by partitioning into digrams
   * and applying geometric coordinate transformations.
   *
   * @param plaintext Input plaintext string.
   * @returns Formatted ciphertext string.
   *
   * @example
   * ```typescript
   * const cipher = PlayfairCipher.fromKeyword("MONARCHY");
   * const ciphertext = cipher.encrypt("INSTRUMENT"); // "GATLMZCLRQ"
   * ```
   */
  encrypt(plaintext: string): string;

  /**
   * Decrypts Playfair ciphertext back into normalized plaintext representation
   * by applying inverse geometric coordinate transformations.
   *
   * @param ciphertext Input ciphertext string (must be even length).
   * @returns Decrypted plaintext string.
   *
   * @example
   * ```typescript
   * const cipher = PlayfairCipher.fromKeyword("MONARCHY");
   * const plaintext = cipher.decrypt("GATLMZCLRQ"); // "INSTRUMENT"
   * ```
   */
  decrypt(ciphertext: string): string;

  /**
   * Prepares arbitrary text into an immutable sequence of digrams (2-tuples of characters).
   * Normalizes case, replaces omitted characters, inserts pad characters between duplicates,
   * and pads odd-length ends.
   *
   * @param text Raw plaintext string.
   * @returns Deeply frozen array of 2-tuples [char1, char2].
   *
   * @example
   * ```typescript
   * const cipher = PlayfairCipher.fromKeyword("MONARCHY");
   * const digrams = cipher.prepareDigrams("BALLOON");
   * // [["B", "A"], ["L", "X"], ["L", "O"], ["O", "N"]]
   * ```
   */
  prepareDigrams(text: string): readonly (readonly [string, string])[];

  /**
   * Looks up the zero-indexed [row, col] coordinate of a character in the grid matrix.
   * Throws `InvalidGridError` if character is not present in the grid.
   *
   * @param char Character symbol to look up.
   * @returns Coordinate tuple [row, col].
   *
   * @example
   * ```typescript
   * const cipher = PlayfairCipher.fromKeyword("MONARCHY");
   * const [row, col] = cipher.findPosition("M"); // [0, 0]
   * ```
   */
  findPosition(char: string): readonly [number, number];

  /**
   * Renders the key grid as a formatted, aligned ASCII representation.
   *
   * @returns Aligned multiline ASCII string of the grid.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderGrid());
   * ```
   */
  renderGrid(): string;

  /**
   * Formats a concise diagnostic summary of the cipher configuration.
   *
   * @returns Formatted summary string e.g. "PlayfairCipher(rows=5, cols=5, pad='X')".
   */
  toString(): string;

  /**
   * Serializes the cipher instance and key grid state to a plain JSON-compatible record.
   *
   * @returns Plain object with grid, rows, cols, padChar, omittedChar, and replacementChar.
   */
  toJSON(): Record<string, unknown>;
}
