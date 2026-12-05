/**
 * @file disrupted-matrix-transposition.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/disrupted-matrix-transposition
 * @description
 * Strict TypeScript type contracts and interfaces for the Disrupted Matrix Transposition Quad
 * (Übchi / Rasterschlüssel 44), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Invariants:
 * - Matrix Dimensions: Grid of $R$ rows and $C$ columns ($R, C \in \mathbb{N}_{\ge 1}$), with column width $W = C = |K|$.
 * - Forbidden Cell Mask: $\text{Mask}_{forbidden} \subseteq [0 \dots R-1] \times [0 \dots C-1]$ specifies inactive cells.
 * - Active Cell Capacity: $K_{active} = (R \times C) - |\text{Mask}_{forbidden}| \ge 1$.
 * - Column Permutation Order: $k \in \text{RankSort}(K)$ defines the columnar readout sequence.
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: Residue reduction via safe modulo formula $((n \pmod{22}) + 22) \pmod{22}$.
 * - Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all valid vectors $P \in (\mathbb{Z}/22\mathbb{Z})^N$.
 */

/**
 * Configuration options governing Disrupted Matrix Transposition (Übchi / Rasterschlüssel 44).
 */
export interface DisruptedMatrixConfig {
  /**
   * The transposition key vector ($|K| \ge 1$), specifying the columnar ranking order.
   * Elements are numerical rank weights or permutation indices sorted via $\text{RankSort}(K)$.
   */
  readonly key: readonly number[];

  /**
   * Coordinate pairs $(r, c)$ designating inactive / forbidden cells in the matrix:
   * where $0 \le r < rows$ and $0 \le c < cols$.
   */
  readonly forbiddenCells: readonly (readonly [number, number])[];

  /**
   * Total number of rows $R \ge 1$ in the transposition matrix grid.
   */
  readonly rows: number;

  /**
   * Total number of columns $C \ge 1$ in the transposition matrix grid, matching $|K|$.
   */
  readonly cols: number;

  /**
   * Whether to pad incomplete trailing active cells with null values to fill the entire active grid capacity.
   * If false (default), active cells are filled only up to plaintext length $N \le K_{active}$.
   */
  readonly padNulls?: boolean;

  /**
   * Value used to pad unfilled active cells when `padNulls` is true (defaults to 0).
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
   * Immutable numerical ciphertext vector produced by disrupted columnar readout.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by disrupted matrix inversion.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete contract of DisruptedMatrixTransposition.
 *
 * Implements Disrupted Matrix Transposition (Übchi / Rasterschlüssel 44) where plaintext characters
 * are filled row-by-row into an $R \times C$ matrix skipping designated forbidden cells:
 * $$\text{Fill}(M, P) \quad \text{skipping } (r, c) \in \text{Mask}_{forbidden}$$
 * and read out column-by-column in the order defined by the sorted ranking of key elements:
 * $$C = \text{Concat}_{k \in \text{RankSort}(K)}(\{ M[r, k] \mid (r, k) \text{ is filled active cell} \})$$
 */
export interface DisruptedMatrixTranspositionInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: DisruptedMatrixConfig;

  /**
   * Immutable numerical transposition key vector.
   */
  readonly key: readonly number[];

  /**
   * Immutable collection of forbidden cell coordinates $(r, c)$.
   */
  readonly forbiddenCells: readonly (readonly [number, number])[];

  /**
   * Total row count $R \ge 1$ of the transposition matrix.
   */
  readonly rows: number;

  /**
   * Total column count $C \ge 1$ of the transposition matrix.
   */
  readonly cols: number;

  /**
   * Alias for `cols`, indicating the matrix width.
   */
  readonly width: number;

  /**
   * Alias for `rows`, indicating the matrix height.
   */
  readonly height: number;

  /**
   * Total count of usable active cells in the matrix: $(R \times C) - |\text{Mask}_{forbidden}|$.
   */
  readonly activeCellCount: number;

  /**
   * Resolved zero-indexed column readout permutation sequence derived via $\text{RankSort}(K)$.
   */
  readonly columnOrder: readonly number[];

  /**
   * Resolved flag indicating whether trailing active cells are padded to capacity.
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
   * 1. Validates vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. Places characters row-by-row into active cells of the $R \times C$ grid skipping $\text{Mask}_{forbidden}$.
   * 3. If `padNulls` is true, pads remaining active cells with `nullValue`.
   * 4. Reads out filled active cells column-by-column in the order defined by $\text{RankSort}(K)$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $R, C$ are grid dimensions and $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid allocation and output vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext length exceeds active cell capacity.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new DisruptedMatrixTransposition({
   *   key: [3, 1, 4, 2],
   *   forbiddenCells: [[0, 1], [1, 2], [2, 0]],
   *   rows: 3,
   *   cols: 4
   * });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Validates ciphertext vector and checks length against active cell capacity.
   * 2. Determines the set of active cells that were filled based on ciphertext length $N$.
   * 3. Allocates ciphertext segments to columns in sorted order $\text{RankSort}(K)$.
   * 4. Reconstructs plaintext in row-major active cell order.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $R, C$ are grid dimensions and $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid allocation and output vector.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext length exceeds capacity or violates padding invariants.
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
   * Retrieves a column index from the sorted column sequence with support for negative index offsets.
   *
   * @param index Column readout rank index (negative indices count backwards from cols).
   * @returns Column index in $[0, cols - 1]$ or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "DisruptedMatrixTransposition(rows=3, cols=4, activeCells=9, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing key, forbiddenCells, rows, cols, columnOrder, activeCellCount, padNulls, nullValue, and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the disrupted transposition matrix.
   *
   * @param vector Optional vector to display packed into active matrix cells.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding column indices in permutation readout order $[k_0, k_1, \dots, k_{C-1}]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
