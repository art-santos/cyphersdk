/**
 * Configuration options and domain type contracts for Digram Matrix Columnar Transposition Quad (ADFGVX).
 *
 * Mathematical Foundations:
 * The ADFGVX cipher was created by Lieutenant Fritz Nebel in 1918 during World War I for the German Imperial Army.
 * It is a composite fractionation and permutation cipher combining a 2D coordinate grid (Polybius square)
 * with a keyed columnar transposition.
 *
 * Formal Coordinate Fractionation & Transposition Mapping:
 * Given a coordinate matrix $\mathcal{G} \in \mathcal{M}_{R \times C}(\mathbb{Z})$ where each cell contains a distinct
 * symbol scalar $p \in \mathbb{Z}/m\mathbb{Z}$, and header coordinate symbols $\mathbf{H} = (H_0, H_1, \dots, H_{M-1})$
 * where $M \ge \max(R, C)$:
 *
 * Forward Transformation (Encryption):
 * 1. Plaintext fractionation:
 *    Each plaintext character scalar $p_i$ is mapped to its Cartesian grid position $(r_i, c_i)$ such that
 *    $\mathcal{G}[r_i, c_i] \equiv p_i \pmod m$.
 *    The character fractionates into a digram of header symbols:
 *    $$p_i \mapsto (H_{r_i}, H_{c_i})$$
 *    For a plaintext vector $\mathbf{p} = (p_0, p_1, \dots, p_{N-1})$, this produces a fractionated digram stream
 *    $\mathbf{D}$ of length $2N$:
 *    $$\mathbf{D} = (H_{r_0}, H_{c_0}, H_{r_1}, H_{c_1}, \dots, H_{r_{N-1}}, H_{c_{N-1}})$$
 *
 * 2. Keyed Columnar Transposition:
 *    Given a transposition key vector $\mathbf{k} = (k_0, k_1, \dots, k_{W-1})$ of width $W$,
 *    the digram stream $\mathbf{D}$ is written row-by-row into a grid of width $W$.
 *    Columns are then read out sequentially in sorted key order:
 *    $$\mathbf{c} = \text{Concat}_{j \in \text{RankSort}(\mathbf{k})}(\text{Matrix}[:, j])$$
 *
 * Inverse Transformation (Decryption):
 * 1. Inverse Columnar Transposition:
 *    The ciphertext length $L = 2N$ and key width $W$ determine the exact length of each column $j \in [0, W-1]$.
 *    The ciphertext stream is partitioned into column slices according to $\text{RankSort}(\mathbf{k})$,
 *    and read out row-by-row to reconstruct the original fractionated digram sequence $\mathbf{D}$.
 *
 * 2. Header Inversion:
 *    Successive header pairs $(H_{r_i}, H_{c_i})$ in $\mathbf{D}$ are mapped back to grid row $r_i$ and column $c_i$:
 *    $$p_i = \mathcal{G}[r_i, c_i]$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction:
 * All numerical reductions strictly apply canonical Euclidean ring normalization:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/digram-matrix-columnar-transposition
 */

/**
 * Coordinate pair representing [row, col] position in the grid.
 */
export type CoordinatePair = readonly [row: number, col: number];

/**
 * Configuration options record for DigramMatrixColumnarTransposition.
 */
export interface DigramMatrixColumnarConfig {
  /**
   * 2D rectangular or square grid containing character scalars.
   * Each row must contain exactly `cols` integer values.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Distinct header coordinate symbols used to label rows and columns.
   * Must have length $\ge \max(rows, cols)$ and contain unique finite integers.
   */
  readonly headers: readonly number[];

  /**
   * Numerical key defining the columnar transposition order and grid width $W = |\mathbf{k}|$.
   * Must contain at least one finite integer element.
   */
  readonly transpositionKey: readonly number[];

  /**
   * Declared number of rows $R$ in the grid ($R \ge 1$).
   */
  readonly rows?: number;

  /**
   * Declared number of columns $C$ in the grid ($C \ge 1$).
   */
  readonly cols?: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing transposed header coordinates.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered character scalars.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of DigramMatrixColumnarTransposition.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic 2D coordinate fractionation into header digrams followed by keyed columnar transposition
 * over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface DigramMatrixColumnarTranspositionInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: DigramMatrixColumnarConfig;

  /**
   * Number of rows in the coordinate grid ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Number of columns in the coordinate grid ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Deeply frozen array of distinct header coordinate symbols.
   */
  readonly headers: readonly number[];

  /**
   * Deeply frozen array of transposition key elements.
   */
  readonly transpositionKey: readonly number[];

  /**
   * Resolved modular ring quotient modulus $m$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Deeply frozen 2D array representation of the underlying coordinate grid.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Encrypts a plaintext numerical vector into a transposed header coordinate stream.
   *
   * Transformation Rule:
   * 1. Fractionate each plaintext scalar $p_i$ into coordinate header pair $(H_{r_i}, H_{c_i})$.
   * 2. Pack the serialized digram stream row-by-row into a transposition grid of width $W = |\mathbf{k}|$.
   * 3. Read out columns in sorted transposition key order.
   *
   * Complexity:
   * - Time Complexity: $O(N + W \log W)$ where $N$ is vector length and $W$ is key width.
   * - Space Complexity: $O(2N)$ auxiliary allocation for output.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed header coordinate scalars.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the grid.
   *
   * @example
   * ```typescript
   * const cipher = new DigramMatrixColumnarTransposition({
   *   grid: [[0, 1], [2, 3]],
   *   headers: [0, 1],
   *   transpositionKey: [1, 0],
   * });
   * const ciphertext = cipher.encrypt([1, 2]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a transposed header coordinate stream back into plaintext character scalars.
   *
   * Inversion Rule:
   * 1. Partition ciphertext into columnar blocks according to sorted key order.
   * 2. Reassemble row-by-row to reconstruct original digram sequence $(H_{r_i}, H_{c_i})$.
   * 3. Invert each header pair $(H_{r_i}, H_{c_i})$ back to grid cell $(r_i, c_i)$ and scalar $p_i$.
   *
   * Complexity:
   * - Time Complexity: $O(N + W \log W)$ where $N = \text{ciphertext.length} / 2$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of serialized header pairs. Length must be even.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext length is odd.
   * @throws {UnmappedNumberError} If any coordinate header symbol is not found in headers.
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
   * @returns Fresh frozen transformed numerical coordinate stream.
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Transposed header coordinate vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Projects a single character scalar to its coordinate header pair [headerRow, headerCol].
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen tuple [headerRow, headerCol].
   * @throws {UnmappedNumberError} If character is not found in grid.
   */
  projectCharacter(char: number): readonly [headerRow: number, headerCol: number];

  /**
   * Inverts a coordinate header pair [headerRow, headerCol] back to its character scalar.
   *
   * @param headerRow Header symbol corresponding to row index.
   * @param headerCol Header symbol corresponding to column index.
   * @returns Character scalar residing at grid cell [r, c].
   * @throws {UnmappedNumberError} If header symbols are invalid or coordinate is out of bounds.
   */
  invertHeaders(headerRow: number, headerCol: number): number;

  /**
   * Checks whether a character scalar is mapped in the grid.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in grid, false otherwise.
   */
  hasCharacter(char: number): boolean;

  /**
   * Checks whether a scalar is a recognized header symbol.
   *
   * @param header Header scalar to test.
   * @returns True if header exists in headers array, false otherwise.
   */
  hasHeader(header: number): boolean;

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param value Integer or real value to normalize.
   * @param modulus Modular ring base $m$ (defaults to configured modulus).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   */
  safeMod(value: number, modulus?: number): number;

  /**
   * Retrieves grid row at given index with negative indexing support.
   *
   * @param index Row index (negative values count backwards from $R$).
   * @returns Row array or undefined if index is out of bounds.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Retrieves grid cell at (row, col) with negative indexing support.
   *
   * @param row Row index (negative values count backwards from $R$).
   * @param col Column index (negative values count backwards from $C$).
   * @returns Cell scalar value or undefined if out of bounds.
   */
  at(row: number, col: number): number | undefined;

  /**
   * Overloaded row or cell access.
   */
  at(row: number, col?: number): readonly number[] | number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "DigramMatrixColumnarTransposition(rows=6, cols=6, modulus=22, keyWidth=4)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, grid, headers, and transpositionKey.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid with headers.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
