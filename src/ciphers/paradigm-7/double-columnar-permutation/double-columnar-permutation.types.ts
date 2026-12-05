/**
 * @file double-columnar-permutation.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/double-columnar-permutation
 * @description
 * Strict TypeScript type contracts and interfaces for the Double Columnar Permutation Quad
 * (Double Columnar Transposition), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Invariants:
 * - Sequential Composition: $C = P_{K_2}(P_{K_1}(P))$ applies two consecutive columnar matrix transpositions.
 * - Key Lengths / Matrix Widths: $W_1 = |K_1| \ge 1$ and $W_2 = |K_2| \ge 1$ define column widths of Stage 1 and Stage 2.
 * - Column Permutation Orders: $k_1 \in \text{RankSort}(K_1)$ and $k_2 \in \text{RankSort}(K_2)$ define the columnar readout sequences.
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: Residue reduction via safe modulo formula $((n \pmod{22}) + 22) \pmod{22}$.
 * - Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ where $\text{decrypt}(C) = P_{K_1}^{-1}(P_{K_2}^{-1}(C))$.
 */

/**
 * Configuration options governing Double Columnar Permutation (Double Columnar Transposition).
 */
export interface DoubleColumnarConfig {
  /**
   * The first transposition key vector ($|K_1| \ge 1$), specifying Stage 1 columnar ranking order.
   * Elements are numerical rank weights or permutation indices sorted via $\text{RankSort}(K_1)$.
   */
  readonly key1: readonly number[];

  /**
   * The second transposition key vector ($|K_2| \ge 1$), specifying Stage 2 columnar ranking order.
   * Elements are numerical rank weights or permutation indices sorted via $\text{RankSort}(K_2)$.
   */
  readonly key2: readonly number[];

  /**
   * Whether to pad the final incomplete rows with null values to form regular grids across both stages.
   * If false (default), uses irregular grids where columns have variable heights based on remainder length.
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
   * Immutable numerical ciphertext vector produced by two-stage columnar permutation readout.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by two-stage columnar inversion reconstruction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete contract of DoubleColumnarPermutation.
 *
 * Implements Double Columnar Transposition where a message undergoes sequential composition
 * of two independent columnar transpositions:
 * $$C = P_{K_2}(P_{K_1}(P))$$
 * Decryption reverses the transformations in reverse order:
 * $$P = P_{K_1}^{-1}(P_{K_2}^{-1}(C))$$
 */
export interface DoubleColumnarPermutationInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: DoubleColumnarConfig;

  /**
   * Immutable numerical transposition key vector for Stage 1.
   */
  readonly key1: readonly number[];

  /**
   * Immutable numerical transposition key vector for Stage 2.
   */
  readonly key2: readonly number[];

  /**
   * Column width $W_1 = |K_1| \ge 1$ of the Stage 1 transposition matrix.
   */
  readonly width1: number;

  /**
   * Column width $W_2 = |K_2| \ge 1$ of the Stage 2 transposition matrix.
   */
  readonly width2: number;

  /**
   * Resolved zero-indexed column readout permutation sequence for Stage 1.
   */
  readonly columnOrder1: readonly number[];

  /**
   * Resolved zero-indexed column readout permutation sequence for Stage 2.
   */
  readonly columnOrder2: readonly number[];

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
   * Encrypts a plaintext numerical vector into a doubly transposed ciphertext vector.
   *
   * Transformation Rule:
   * 1. Maps each plaintext scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$ via safeMod.
   * 2. Executes Stage 1 columnar transposition with key $K_1$: $C_1 = P_{K_1}(P)$.
   * 3. Executes Stage 2 columnar transposition with key $K_2$: $C = P_{K_2}(C_1)$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for intermediate and output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new DoubleColumnarPermutation({ key1: [3, 1, 4, 2], key2: [2, 0, 1] });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a doubly transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Validates ciphertext vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$.
   * 2. Inverts Stage 2 columnar transposition with key $K_2$: $C_1 = P_{K_2}^{-1}(C)$.
   * 3. Inverts Stage 1 columnar transposition with key $K_1$: $P = P_{K_1}^{-1}(C_1)$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for intermediate and output vector allocation.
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
   * Retrieves a column readout index from the concatenated Stage 1 and Stage 2 column orders.
   *
   * @param index Column rank index (negative indices count backwards from combined length).
   * @returns Column index or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "DoubleColumnarPermutation(width1=4, width2=3, modulus=22, padNulls=false)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing key1, key2, columnOrder1, columnOrder2, width1, width2, padNulls, nullValue, and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the two columnar transposition matrices.
   *
   * @param vector Optional vector to display packed into matrix rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding column indices in Stage 1 followed by Stage 2 permutation readout order.
   */
  [Symbol.iterator](): Iterator<number>;
}
