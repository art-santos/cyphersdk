/**
 * @file turning-grille-mask-rotation.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/turning-grille-mask-rotation
 * @description
 * Strict TypeScript type contracts and interfaces for the Turning Grille Mask Rotation Quad
 * (Cardan Grille / Fleissner Grille), operating at Step 37 of the 50-step deciphering lifecycle
 * (Paradigm 7: Transposition & Geometric Matrix Rearrangements).
 *
 * Mathematical Invariants:
 * - Grille Dimensions: Square matrix of even dimension $S = 2N \times 2N$ where $N \in \mathbb{N}_{\ge 1}$.
 * - Aperture Count: Exactly $N^2 = (S/2)^2$ cutout apertures.
 * - Orbit Partition & Mutual Disjointness: Under four $90^\circ$ clockwise rotations $R_{90}^k$ ($k \in \{0, 1, 2, 3\}$),
 *   the aperture coordinates form a partition of the complete $2N \times 2N$ coordinate space:
 *   $$\bigcup_{k=0}^3 R_{90}^k(\text{Apertures}) = [0..2N-1] \times [0..2N-1], \quad \text{mutually disjoint}$$
 * - $90^\circ$ Clockwise Rotation Operator:
 *   $$R_{90}(r, c) = (c, S - 1 - r)$$
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 * - Algebraic Invertibility:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^L$$
 */

/**
 * Configuration options governing Turning Grille Mask Rotation (Cardan Grille).
 */
export interface TurningGrilleMaskConfig {
  /**
   * The dimension $S = 2N$ of the square transposition grid (must be an even integer $\ge 2$).
   */
  readonly size: number;

  /**
   * Coordinate pairs $[row, col]$ specifying the $N^2$ initial aperture cutouts at $0^\circ$.
   * Each coordinate must satisfy $0 \le row < size$ and $0 \le col < size$, and the set
   * must satisfy the 4-orbit mutual disjointness condition.
   */
  readonly apertures: readonly (readonly [number, number])[];

  /**
   * Whether to pad partial input blocks to full grid capacity $S^2$ with `nullValue` (defaults to false).
   */
  readonly padNulls?: boolean;

  /**
   * Padding numerical value utilized when `padNulls` is enabled (defaults to 0).
   */
  readonly nullValue?: number;

  /**
   * Quotient ring modulus $m$ for alphabet residue normalization (defaults to 22 for classical Hebrew).
   */
  readonly modulus?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector produced by row-by-row readout.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered across the 4 aperture rotations.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete contract of TurningGrilleMaskRotation.
 *
 * Implements the Cardan / Fleissner turning grille transposition cipher where plaintext
 * characters are written through apertures in an initial mask and across three successive
 * $90^\circ$ rotations, followed by a row-by-row matrix readout.
 */
export interface TurningGrilleMaskRotationInterface
  extends Iterable<readonly [number, number]> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: TurningGrilleMaskConfig;

  /**
   * The even dimension $S = 2N$ of the square grille matrix ($S \ge 2$).
   */
  readonly size: number;

  /**
   * Deeply frozen array of aperture coordinates $[row, col]$ at $0^\circ$ orientation.
   */
  readonly apertures: readonly (readonly [number, number])[];

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Whether padding with `nullValue` is active for partial blocks.
   */
  readonly padNulls: boolean;

  /**
   * Numerical value used for null padding when enabled.
   */
  readonly nullValue: number;

  /**
   * Maximum capacity of a single grille block ($S^2 = 4N^2$).
   */
  readonly capacity: number;

  /**
   * Complete sequence of grid coordinates visited across all 4 rotations in write order.
   */
  readonly writeOrder: readonly (readonly [number, number])[];

  /**
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Transformation Rule:
   * 1. Validates input vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. Writes characters sequentially into the grille apertures across 4 rotations:
   *    $0^\circ$, $90^\circ$, $180^\circ$, $270^\circ$.
   * 3. Reads out the filled cells in row-major order (top-to-bottom, left-to-right).
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L + S^2)$ where $L$ is vector length and $S$ is grille dimension.
   * - Space Complexity: $O(L + S^2)$ for intermediate grid and output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new TurningGrilleMaskRotation({
   *   size: 4,
   *   apertures: [[0, 0], [0, 1], [0, 2], [1, 1]],
   * });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Validates ciphertext vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$.
   * 2. Places ciphertext characters row-by-row into the grid cells that were active during encryption.
   * 3. Reads out characters through the apertures in the exact 4-rotation write order.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L + S^2)$ where $L$ is vector length and $S$ is grille dimension.
   * - Space Complexity: $O(L + S^2)$ for output vector allocation.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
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
   * @param ciphertext Transposed ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to instance modulus).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number;

  /**
   * Retrieves an aperture coordinate from the $0^\circ$ mask with support for negative index offsets.
   *
   * @param index Aperture index (negative indices count backwards from aperture count).
   * @returns Aperture coordinate $[row, col]$ or undefined if index is out of range.
   */
  at(index: number): (readonly [number, number]) | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "TurningGrilleMaskRotation(size=4, apertures=4, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing size, apertures, modulus, and padding configuration.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the turning grille and rotation coverage.
   *
   * @param vector Optional vector to display packed into the grid.
   * @returns Formatted multi-line ASCII representation.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding aperture coordinates $[row, col]$ at $0^\circ$.
   */
  [Symbol.iterator](): Iterator<readonly [number, number]>;
}
