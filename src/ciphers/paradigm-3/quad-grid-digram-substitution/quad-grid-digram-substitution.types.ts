import { Schema } from "effect";

/**
 * Tagged domain error thrown when a Four-Square (quad-grid) key matrix violates geometric invariants,
 * or when an unmapped symbol / invalid ciphertext length is encountered.
 *
 * Invariants Enforced:
 * 1. Rectangularity: All 4 quadrants must not be empty and all rows must share identical column counts.
 * 2. Dimensional Concordance: All 4 quadrant matrices (Top-Left, Top-Right, Bottom-Left, Bottom-Right)
 *    must have identical row and column dimensions.
 * 3. Uniqueness: Every symbol across each individual grid matrix must be strictly unique.
 * 4. Bounded Lookups: Symbols requested in position mapping must exist in the respective quadrant grid.
 * 5. Digram Symmetry: Ciphertext for decryption must consist of even-length character pairs.
 *
 * @example
 * ```typescript
 * throw new InvalidGridError({
 *   message: "Four-Square grid row length mismatch.",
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
 * Tagged domain error thrown specifically when quadrant matrices exhibit mismatched dimensions.
 *
 * @example
 * ```typescript
 * throw new InvalidGridDimensionsError({
 *   message: "Quadrant matrices must have identical dimensions.",
 *   reason: "Dimension mismatch",
 * });
 * ```
 */
export class InvalidGridDimensionsError extends Schema.TaggedError<InvalidGridDimensionsError>()(
  "InvalidGridDimensionsError",
  {
    message: Schema.String,
    reason: Schema.optional(Schema.String),
    details: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown })),
  }
) {}

/**
 * Deeply immutable two-dimensional character grid representing a single quadrant matrix.
 * Typically 5x5 for standard alphabets (e.g. 25 letters with I/J merged).
 */
export type GridMatrix = readonly (readonly string[])[];

/**
 * Collection of four 2D character matrices forming the complete Four-Square 2x2 super-grid architecture.
 *
 * Layout Geometry:
 * ```text
 * [ Top-Left (Plain 1)    ]  [ Top-Right (Key 1)       ]
 * [ Bottom-Left (Key 2)   ]  [ Bottom-Right (Plain 2)  ]
 * ```
 */
export interface FourSquareGrids {
  /** Top-Left plaintext quadrant matrix (Plaintext 1). */
  readonly topLeft: GridMatrix;
  /** Top-Right ciphertext quadrant matrix (Key 1). */
  readonly topRight: GridMatrix;
  /** Bottom-Left ciphertext quadrant matrix (Key 2). */
  readonly bottomLeft: GridMatrix;
  /** Bottom-Right plaintext quadrant matrix (Plaintext 2). */
  readonly bottomRight: GridMatrix;
}

/**
 * Configuration options governing Four-Square cipher padding and character replacement rules.
 */
export interface FourSquareOptions {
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
 * Represents a single composite horizontal slice across all four quadrant grids.
 * Produced when iterating over a `FourSquareCipher` instance.
 */
export interface FourSquareRowQuad {
  /** The zero-indexed row position within each grid (0..rows-1). */
  readonly rowIndex: number;
  /** The row slice from the Top-Left quadrant. */
  readonly topLeft: readonly string[];
  /** The row slice from the Top-Right quadrant. */
  readonly topRight: readonly string[];
  /** The row slice from the Bottom-Left quadrant. */
  readonly bottomLeft: readonly string[];
  /** The row slice from the Bottom-Right quadrant. */
  readonly bottomRight: readonly string[];
}

/**
 * Public domain interface defining the contract of the Four-Square (Quad-Grid Digram Substitution) Cipher.
 * Models Felix Delastelle's 1902 quad-grid geometric digram substitution cipher acting on character pairs.
 *
 * Mathematical Transformation Rules:
 * For each plaintext pair (p1, p2) with p1 located at (r1, c1) in TopLeft and p2 at (r2, c2) in BottomRight:
 * 1. Intersection Encryption:
 *    c1 = TopRight[r1][c2]
 *    c2 = BottomLeft[r2][c1]
 *
 * 2. Symmetrical Decryption:
 *    Find c1 at (r1, c2) in TopRight and c2 at (r2, c1) in BottomLeft:
 *    p1 = TopLeft[r1][c1]
 *    p2 = BottomRight[r2][c2]
 *
 * Invariant: Zero degenerate cases. Double letters encrypt naturally without pad splitting.
 */
export interface FourSquareCipherInterface extends Iterable<FourSquareRowQuad> {
  /** The deeply frozen four-quadrant grid collection. */
  readonly grids: FourSquareGrids;

  /** Padding character appended to odd-length trailing plaintext. */
  readonly padChar: string;

  /** Character omitted during standard Latin alphabet reduction (default 'J'). */
  readonly omittedChar: string;

  /** Replacement character substituted for omitted characters (default 'I'). */
  readonly replacementChar: string;

  /** Total number of rows across all quadrant matrices. */
  readonly rows: number;

  /** Total number of columns across all quadrant matrices. */
  readonly cols: number;

  /**
   * Encrypts plaintext string into Four-Square ciphertext by partitioning into digrams
   * and projecting coordinates across the 2x2 quadrant intersection matrices.
   *
   * @param plaintext Input plaintext string.
   * @returns Formatted ciphertext string.
   *
   * @example
   * ```typescript
   * const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY");
   * const ciphertext = cipher.encrypt("HELLOWORLD");
   * ```
   */
  encrypt(plaintext: string): string;

  /**
   * Decrypts Four-Square ciphertext back into normalized plaintext representation
   * using symmetrical inverse coordinate intersection lookups.
   *
   * @param ciphertext Input ciphertext string (must have even length).
   * @returns Decrypted plaintext string.
   *
   * @example
   * ```typescript
   * const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY");
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: string): string;

  /**
   * Looks up the zero-indexed [row, col] coordinate of a character in the Top-Left quadrant.
   * Throws `InvalidGridError` if character is not present in Top-Left.
   *
   * @param char Character symbol to search.
   * @returns Coordinate tuple [row, col].
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInTopLeft("H");
   * ```
   */
  findInTopLeft(char: string): readonly [number, number];

  /**
   * Looks up the zero-indexed [row, col] coordinate of a character in the Top-Right quadrant.
   * Throws `InvalidGridError` if character is not present in Top-Right.
   *
   * @param char Character symbol to search.
   * @returns Coordinate tuple [row, col].
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInTopRight("D");
   * ```
   */
  findInTopRight(char: string): readonly [number, number];

  /**
   * Looks up the zero-indexed [row, col] coordinate of a character in the Bottom-Left quadrant.
   * Throws `InvalidGridError` if character is not present in Bottom-Left.
   *
   * @param char Character symbol to search.
   * @returns Coordinate tuple [row, col].
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInBottomLeft("O");
   * ```
   */
  findInBottomLeft(char: string): readonly [number, number];

  /**
   * Looks up the zero-indexed [row, col] coordinate of a character in the Bottom-Right quadrant.
   * Throws `InvalidGridError` if character is not present in Bottom-Right.
   *
   * @param char Character symbol to search.
   * @returns Coordinate tuple [row, col].
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.findInBottomRight("E");
   * ```
   */
  findInBottomRight(char: string): readonly [number, number];

  /**
   * Renders the 2x2 quadrant key matrices as an aligned multiline ASCII box table.
   *
   * @returns Formatted multiline ASCII string of all four quadrants arranged in a 2x2 block.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderQuad());
   * ```
   */
  renderQuad(): string;

  /**
   * Formats a concise diagnostic summary of the FourSquare cipher configuration.
   *
   * @returns Diagnostic string e.g. "FourSquareCipher(dims=5x5, pad='X', degenerateCases=0)".
   */
  toString(): string;

  /**
   * Serializes the cipher instance and quadrant grid states to a plain JSON-compatible record.
   *
   * @returns Plain object with topLeft, topRight, bottomLeft, bottomRight, rows, cols, padChar, omittedChar, replacementChar.
   */
  toJSON(): Record<string, unknown>;
}
