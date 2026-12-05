/**
 * @file keyed-columnar-equal-rank-merging.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/keyed-columnar-equal-rank-merging
 * @description
 * Strict TypeScript type contracts and interfaces for the Keyed Columnar Equal Rank Merging Quad
 * (Myszkowski Transposition), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Invariants:
 * - Equal Rank Grouping: Key elements occurring multiple times receive identical rank $r$.
 * - Traversal Rule: For unique rank columns ($|\{c \mid \text{rank}(c) = r\}| = 1$), values are read vertically.
 *   For tied rank columns ($|\{c \mid \text{rank}(c) = r\}| > 1$), values are read horizontally across tied columns row-by-row:
 *   $$C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$$
 * - Key Length / Matrix Width: $W = |K| \in \mathbb{N}_{\ge 1}$ defines the column width of the transposition matrix.
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: Residue reduction via safe modulo formula $((n \pmod{22}) + 22) \pmod{22}$.
 * - Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/22\mathbb{Z})^N$.
 */

/**
 * Configuration options governing Keyed Columnar Equal Rank Merging (Myszkowski Transposition).
 */
export interface KeyedColumnarMergingConfig {
  /**
   * The transposition key vector ($|K| \ge 1$), specifying columnar rank weights.
   * Duplicate values receive identical ranks, triggering horizontal tied-rank readout.
   */
  readonly key: readonly number[];

  /**
   * Whether to pad the final incomplete row with null values to form a regular grid.
   * If false (default), uses an irregular grid where partial columns contain $\lceil N / W \rceil$ elements
   * and completed columns contain $\lceil N / W \rceil - 1$ elements.
   */
  readonly padNulls?: boolean;

  /**
   * Value used to pad incomplete rows when `padNulls` is true (defaults to 0).
   * Automatically normalized to its canonical residue in the cipher modulus ring.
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
   * Immutable numerical ciphertext vector produced by Myszkowski transposition readout.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by Myszkowski inversion reconstruction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete contract of KeyedColumnarEqualRankMerging.
 *
 * Implements Myszkowski Transposition where plaintext characters are written row-by-row
 * into a matrix of width $W = |K|$, and read out in ascending order of column ranks.
 * For tied ranks, characters are read horizontally across tied columns row-by-row:
 * $$C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$$
 */
export interface KeyedColumnarEqualRankMergingInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: KeyedColumnarMergingConfig;

  /**
   * Immutable numerical transposition key vector.
   */
  readonly key: readonly number[];

  /**
   * Column width $W = |K| \ge 1$ of the transposition matrix.
   */
  readonly width: number;

  /**
   * Resolved zero-indexed ranks assigned to each column $0 \dots W-1$.
   */
  readonly ranks: readonly number[];

  /**
   * Distinct ranks occurring in the key in ascending order.
   */
  readonly uniqueRanks: readonly number[];

  /**
   * Resolved zero-indexed column readout order grouped by rank.
   */
  readonly columnOrder: readonly number[];

  /**
   * Resolved flag indicating whether irregular trailing cells are padded.
   */
  readonly padNulls: boolean;

  /**
   * Resolved filler value used for grid padding when `padNulls` is true.
   */
  readonly nullValue: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Transformation Rule:
   * 1. Maps each plaintext scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$ via safeMod.
   * 2. Packs values row-by-row into an $R \times W$ grid where $R = \lceil N / W \rceil$.
   * 3. For each rank $r$ in ascending order:
   *    - Unique rank: read vertically down the column.
   *    - Tied rank: read horizontally across tied columns row-by-row:
   *      $$C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new KeyedColumnarEqualRankMerging({ key: [2, 1, 2] });
   * const ciphertext = cipher.encrypt([0, 1, 2, 3, 4, 5, 6, 7]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Computes matrix dimensions: $W = |K|$, $rows = \lceil N / W \rceil$, $rem = N \pmod W$.
   * 2. Reconstructs each cell's position by reversing the Myszkowski rank traversal order.
   * 3. Allocates ciphertext elements back to their original matrix row and column positions.
   * 4. Reads out row-by-row to reconstruct original plaintext ordering.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array or has invalid length under `padNulls`.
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
   * Retrieves a column index from the grouped column sequence with support for negative index offsets.
   *
   * @param index Column rank index (negative indices count backwards from width).
   * @returns Column index in $[0, width - 1]$ or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "KeyedColumnarEqualRankMerging(width=3, modulus=22, padNulls=false)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing key, ranks, uniqueRanks, columnOrder, width, padNulls, nullValue, and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the Myszkowski transposition matrix.
   *
   * @param vector Optional vector to display packed into matrix rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding column indices in grouped rank readout order.
   */
  [Symbol.iterator](): Iterator<number>;
}
