/**
 * @file geometric-cell-boundary-slicing.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/geometric-cell-boundary-slicing
 * @description
 * Strict TypeScript type contracts and interfaces for the Geometric Cell Boundary Slicing Quad
 * (Pigpen Cipher / Freemason's Cipher), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants:
 * - Alphabet Space: Modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for Hebrew consonantal alphabet, maximum $m \le 26$).
 * - Geometric Cell Partition:
 *   Grid 1 (square 3x3 plain): 9 cells, hasDot = false, isDiagonal = false.
 *   Grid 2 (square 3x3 dotted): 9 cells, hasDot = true, isDiagonal = false.
 *   Grid 3 (X-grid plain): 4 chambers, hasDot = false, isDiagonal = true.
 *   Grid 4 (X-grid dotted): 4 chambers, hasDot = true, isDiagonal = true (for $m \ge 26$).
 * - Bijection Formula: $p \leftrightarrow \{ \text{top}, \text{bottom}, \text{left}, \text{right}, \text{hasDot}, \text{isDiagonal} \}$.
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction: $\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$.
 * - Algebraic Identity: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/m\mathbb{Z})^N$.
 */

/**
 * Geometric cell boundary and dot specification for a single Pigpen glyph.
 */
export interface PigpenGlyphRecord {
  /**
   * Whether the cell has an orthogonal top boundary line.
   * For X-grid diagonal chambers, indicates the top V-quadrant.
   */
  readonly top: boolean;

  /**
   * Whether the cell has an orthogonal bottom boundary line.
   * For X-grid diagonal chambers, indicates the bottom inverted-V quadrant.
   */
  readonly bottom: boolean;

  /**
   * Whether the cell has an orthogonal left boundary line.
   * For X-grid diagonal chambers, indicates the left chevron-quadrant.
   */
  readonly left: boolean;

  /**
   * Whether the cell has an orthogonal right boundary line.
   * For X-grid diagonal chambers, indicates the right chevron-quadrant.
   */
  readonly right: boolean;

  /**
   * Whether the cell interior contains a central steganographic dot.
   */
  readonly hasDot: boolean;

  /**
   * Whether the cell is formed by intersecting diagonal lines (X-grid)
   * rather than orthogonal lines (3x3 tic-tac-toe grid).
   */
  readonly isDiagonal: boolean;
}

/**
 * Configuration options governing the Geometric Cell Boundary Slicing cipher (Pigpen Cipher).
 */
export interface GeometricBoundaryConfig {
  /**
   * Optional custom mapping array assigning a PigpenGlyphRecord to each character scalar.
   * If omitted, the canonical 22-character (or specified alphabetSize) Pigpen partition is used.
   */
  readonly alphabetMapping?: readonly PigpenGlyphRecord[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($2 \le m \le 26$).
   * Defaults to 22 for classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly alphabetSize?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector composed of canonical cell indices.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered from cell boundaries.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of GeometricCellBoundarySlicing.
 */
export interface GeometricCellBoundarySlicingInterface
  extends Iterable<PigpenGlyphRecord> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: GeometricBoundaryConfig;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($2 \le m \le 26$).
   */
  readonly alphabetSize: number;

  /**
   * Immutable array of resolved PigpenGlyphRecord entries for each alphabet scalar $0 \dots m - 1$.
   */
  readonly alphabetMapping: readonly PigpenGlyphRecord[];

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of canonical cell indices.
   *
   * Mathematical Transformation:
   * Maps each scalar $p_i \in \mathbb{Z}/m\mathbb{Z}$ to its canonical non-negative residue via
   * $\text{safeMod}(p_i, m)$, looks up its assigned geometric boundary record $\{ \text{top}, \text{bottom}, \text{left}, \text{right}, \text{hasDot}, \text{isDiagonal} \}$,
   * and emits the corresponding canonical cell index in $[0, m - 1]$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the frozen ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of ciphertext scalars in $[0, m - 1]$.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext vector of cell indices back into plaintext character scalars.
   *
   * Mathematical Inversion:
   * Maps each canonical cell index $c_i \in [0, m - 1]$ back to the unique plaintext scalar
   * $p_i$ whose geometric cell boundaries match cell $c_i$:
   * $$\text{decrypt}(\text{encrypt}(P)) \equiv P$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable array of recovered plaintext scalars in $[0, m - 1]$.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Serialized ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Retrieves the PigpenGlyphRecord corresponding to a character index.
   *
   * @param char Character scalar in $[0, m - 1]$ (normalizes negative values modulo m).
   * @returns Deeply frozen PigpenGlyphRecord.
   */
  encodeGlyph(char: number): PigpenGlyphRecord;

  /**
   * Decodes a PigpenGlyphRecord back to its character scalar in $[0, m - 1]$.
   *
   * @param glyph PigpenGlyphRecord to decode.
   * @returns Character scalar in $[0, m - 1]$.
   */
  decodeGlyph(glyph: PigpenGlyphRecord): number;

  /**
   * Encodes an array of character numbers into an array of glyph records.
   *
   * @param plaintext Numerical character array.
   * @returns Deeply frozen array of PigpenGlyphRecord items.
   */
  encodeGlyphs(plaintext: readonly number[]): readonly PigpenGlyphRecord[];

  /**
   * Decodes an array of glyph records back into character numbers.
   *
   * @param glyphs Array of PigpenGlyphRecord items.
   * @returns Deeply frozen array of character scalars.
   */
  decodeGlyphs(glyphs: readonly PigpenGlyphRecord[]): readonly number[];

  /**
   * Packs a PigpenGlyphRecord into a 6-bit integer bitmask in $[0, 63]$.
   *
   * @param glyph PigpenGlyphRecord to pack.
   * @returns Integer bitmask in $[0, 63]$.
   */
  glyphToBitmask(glyph: PigpenGlyphRecord): number;

  /**
   * Unpacks a 6-bit integer bitmask in $[0, 63]$ into a PigpenGlyphRecord.
   *
   * @param mask Integer bitmask in $[0, 63]$.
   * @returns Deeply frozen PigpenGlyphRecord.
   */
  bitmaskToGlyph(mask: number): PigpenGlyphRecord;

  /**
   * Exports 2D cell wall vector line segments for Two.js / SVG rendering.
   *
   * @param char Character scalar to render.
   * @param cellSize Size of the cell in pixels (defaults to 40).
   * @returns Array of line segments `[x1, y1, x2, y2]` and optional dot coordinates `[cx, cy, r]`.
   */
  exportCellWallVectors(
    char: number,
    cellSize?: number
  ): {
    readonly lines: readonly (readonly [number, number, number, number])[];
    readonly dot: readonly [number, number, number] | null;
  };

  /**
   * Generates a Two.js-compatible standalone SVG markup string for a sequence of characters.
   *
   * @param vector Optional array of character scalars to render. If omitted, renders the full alphabet.
   * @param cellSize Size of each glyph cell in pixels (defaults to 40).
   * @returns Valid standalone SVG XML markup string.
   */
  toTwoJsSvg(vector?: readonly number[], cellSize?: number): string;

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number;

  /**
   * Retrieves the glyph for character index with support for negative index offsets.
   *
   * @param index Character index (negative indices count backwards from alphabetSize).
   * @returns Frozen PigpenGlyphRecord or undefined if out of range.
   */
  at(index: number): PigpenGlyphRecord | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "GeometricCellBoundarySlicing(alphabetSize=22)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize and serialized glyph mappings.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table of the alphabet glyph mappings.
   *
   * @param vector Optional vector to display mapped against cell boundaries.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator over alphabet PigpenGlyphRecord items from 0 to alphabetSize - 1.
   */
  [Symbol.iterator](): Iterator<PigpenGlyphRecord>;
}
