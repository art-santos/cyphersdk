import { Schema } from "effect";

/**
 * Tagged domain error thrown when a Two-Square (dual-grid) key matrix violates geometric invariants,
 * or when an unmapped symbol / invalid ciphertext length is encountered.
 *
 * Invariants Enforced:
 * 1. Rectangularity: Both grids must not be empty and all rows must share identical column counts.
 * 2. Dimensional Concordance: Both grid1 and grid2 must have identical row and column dimensions.
 * 3. Uniqueness: Every symbol across each individual grid matrix must be strictly unique.
 * 4. Bounded Lookups: Symbols requested in position mapping must exist in the respective grid.
 * 5. Digram Symmetry: Ciphertext for decryption must consist of even-length character pairs.
 *
 * @example
 * ```typescript
 * throw new InvalidGridError({
 *   message: "Two-Square grids must have matching row counts.",
 *   reason: "Dimension mismatch",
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
 * Deeply immutable two-dimensional character grid representing a Two-Square key matrix.
 * Typically 5x5 for standard alphabets (e.g. 25 letters with I/J merged).
 */
export type GridMatrix = readonly (readonly string[])[];

/**
 * Geometric orientation of the dual grids relative to each other:
 * - `'horizontal'`: Grids placed side-by-side (Grid 1 on Left, Grid 2 on Right). Rectangle rule swaps columns. Same row is identity.
 * - `'vertical'`: Grids stacked vertically (Grid 1 on Top, Grid 2 on Bottom). Rectangle rule swaps rows. Same column is identity.
 */
export type TwoSquareOrientation = "horizontal" | "vertical";

/**
 * Configuration options governing Two-Square cipher geometric orientation, padding, and character mapping.
 */
export interface TwoSquareOptions {
  /**
   * Layout orientation of the dual grids.
   * Defaults to `'horizontal'`.
   */
  readonly orientation?: TwoSquareOrientation;

  /**
   * Padding character appended to trailing odd-length plaintext strings.
   * Defaults to `'X'`.
   */
  readonly padChar?: string;

  /**
   * Character omitted during alphabet reduction to fit 5x5 grid (typically 'J').
   * Defaults to `'J'`.
   */
  readonly omittedChar?: string;

  /**
   * Replacement character substituted for omitted letters (typically 'I').
   * Defaults to `'I'`.
   */
  readonly replacementChar?: string;
}

/**
 * Public domain interface defining the contract of the Two-Square (Double Playfair) Cipher.
 * Models a dual-grid geometric digram substitution cipher acting on character pairs across two coordinate systems.
 *
 * Mathematical Transformation Rules:
 * For each plaintext pair (p1, p2) with p1 located at (r1, c1) in Grid 1 and p2 at (r2, c2) in Grid 2:
 *
 * 1. Horizontal Mode:
 *    - Rectangle Rule (r1 != r2):
 *      c1' = G1[r1][c2], c2' = G2[r2][c1]
 *    - Same Row Rule (r1 == r2):
 *      c1' = p1, c2' = p2 (identity)
 *
 * 2. Vertical Mode:
 *    - Rectangle Rule (c1 != c2):
 *      c1' = G1[r2][c1], c2' = G2[r1][c2]
 *    - Same Column Rule (c1 == c2):
 *      c1' = p1, c2' = p2 (identity)
 *
 * Symmetrical Involution:
 * Decryption applies the exact same geometric coordinate rules as encryption.
 *
 * Iterable Ergonomics:
 * Iterating over `TwoSquareCipherInterface` yields pairs of corresponding rows [row_G1, row_G2] across both grids.
 */
export interface TwoSquareCipherInterface extends Iterable<readonly [readonly string[], readonly string[]]> {
  /** The first deeply frozen two-dimensional key matrix (Left or Top). */
  readonly grid1: GridMatrix;

  /** The second deeply frozen two-dimensional key matrix (Right or Bottom). */
  readonly grid2: GridMatrix;

  /** The active geometric orientation ('horizontal' or 'vertical'). */
  readonly orientation: TwoSquareOrientation;

  /** The padding character used for trailing odd-length characters. */
  readonly padChar: string;

  /** The character omitted during alphabet normalization (e.g. 'J'). */
  readonly omittedChar: string;

  /** The replacement character substituted for omitted letters (e.g. 'I'). */
  readonly replacementChar: string;

  /** Total number of rows in both grids. */
  readonly rows: number;

  /** Total number of columns in both grids. */
  readonly cols: number;

  /**
   * Encrypts plaintext string into Two-Square ciphertext by partitioning into digrams
   * and projecting coordinates across dual key matrices.
   *
   * @param plaintext Input plaintext string.
   * @returns Formatted ciphertext string.
   *
   * @example
   * ```typescript
   * const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD");
   * const ciphertext = cipher.encrypt("HELLOWORLD");
   * ```
   */
  encrypt(plaintext: string): string;

  /**
   * Decrypts Two-Square ciphertext back into normalized plaintext representation
   * using symmetrical inverse coordinate projection.
   *
   * @param ciphertext Input ciphertext string (must have even length).
   * @returns Decrypted plaintext string.
   *
   * @example
   * ```typescript
   * const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD");
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: string): string;

  /**
   * Looks up the zero-indexed [row, col] coordinate of a character in Grid 1.
   * Throws `InvalidGridError` if character is not present in Grid 1.
   *
   * @param char Character symbol to search.
   * @returns Coordinate tuple [row, col].
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInGrid1("E");
   * ```
   */
  findInGrid1(char: string): readonly [number, number];

  /**
   * Looks up the zero-indexed [row, col] coordinate of a character in Grid 2.
   * Throws `InvalidGridError` if character is not present in Grid 2.
   *
   * @param char Character symbol to search.
   * @returns Coordinate tuple [row, col].
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInGrid2("K");
   * ```
   */
  findInGrid2(char: string): readonly [number, number];

  /**
   * Renders the dual key matrices as a formatted side-by-side ASCII box table.
   *
   * @returns Aligned multiline ASCII string containing both grids side-by-side.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderGrids());
   * ```
   */
  renderGrids(): string;

  /**
   * Formats a concise diagnostic summary of the TwoSquare cipher configuration.
   *
   * @returns Diagnostic string e.g. "TwoSquareCipher(orientation=horizontal, dims=5x5)".
   */
  toString(): string;

  /**
   * Serializes the cipher instance and dual grid states to a plain JSON-compatible record.
   *
   * @returns Plain object with grid1, grid2, rows, cols, orientation, padChar, omittedChar, replacementChar.
   */
  toJSON(): Record<string, unknown>;
}
