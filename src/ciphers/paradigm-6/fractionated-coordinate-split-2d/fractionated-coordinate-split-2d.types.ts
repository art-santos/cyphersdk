/**
 * Configuration options and domain type contracts for Fractionated Coordinate Split 2D Quad (Bifid Cipher).
 *
 * Mathematical Foundations:
 * The Bifid Cipher was invented by French amateur cryptographer Félix Delastelle around 1901.
 * It synthesizes Polybius square fractionation with columnar/stream transposition, establishing
 * a deterministic diffusion and confusion transformation over a discrete alphabet symbol space $\mathcal{A}$
 * mapped to a Cartesian grid $\mathcal{G} \in \mathcal{M}_{R \times C}(\mathbb{Z})$.
 *
 * Formal Coordinate Fractionation & Serialization Mapping:
 * Given a square coordinate grid $\mathcal{G}$ of dimensions $R \times R$ where each cell
 * contains a distinct symbol scalar $p \in \mathbb{Z}/m\mathbb{Z}$:
 * $$\mathcal{G}: [0, R - 1] \times [0, R - 1] \to \mathcal{A}$$
 *
 * Forward Fractionation (Encryption):
 * 1. Plaintext $\mathbf{p} = (p_0, p_1, \dots, p_{N-1})$ is partitioned into contiguous blocks
 *    of length $P$ (where $P$ is the key period length):
 *    $$\mathbf{B}_k = (p_{kP}, p_{kP+1}, \dots, p_{\min(kP+P-1, N-1)})$$
 * 2. Each character $p_i$ in block $\mathbf{B}_k$ of length $L \le P$ is projected to its Polybius coordinates $(r_i, c_i)$:
 *    $$\begin{pmatrix} r_0 & r_1 & \dots & r_{L-1} \\ c_0 & c_1 & \dots & c_{L-1} \end{pmatrix}$$
 * 3. Coordinates are concatenated horizontally into a serialized stream of length $2L$:
 *    $$\mathbf{S}_k = (r_0, r_1, \dots, r_{L-1}, c_0, c_1, \dots, c_{L-1})$$
 * 4. The stream $\mathbf{S}_k$ is regrouped into $L$ successive coordinate pairs:
 *    $$(r'_j, c'_j) = (\mathbf{S}_k[2j], \mathbf{S}_k[2j+1]) \quad \text{for } j \in [0, L - 1]$$
 * 5. Each pair is inverted through the grid $\mathcal{G}$ to generate ciphertext scalars:
 *    $$c'_j = \mathcal{G}[r'_j, c'_j]$$
 *
 * Inverse Fractionation (Decryption):
 * 1. Ciphertext $\mathbf{c}$ is partitioned into contiguous blocks of length $P$.
 * 2. For each block of length $L$, symbols are mapped to coordinate pairs $(r'_j, c'_j)$
 *    and flattened into serialized stream $\mathbf{S}_k = (r'_0, c'_0, \dots, r'_{L-1}, c'_{L-1})$.
 * 3. The original row and column coordinate vectors are recovered by bisecting $\mathbf{S}_k$:
 *    $$\mathbf{r} = (S_0, S_1, \dots, S_{L-1}), \quad \mathbf{c} = (S_L, S_{L+1}, \dots, S_{2L-1})$$
 * 4. Consecutive coordinates $(r_i, c_i)$ are queried in grid $\mathcal{G}$:
 *    $$p_i = \mathcal{G}[r_i, c_i]$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction:
 * All numerical reductions strictly apply canonical Euclidean ring normalization:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/fractionated-coordinate-split-2d
 */

/**
 * Coordinate pair representing [row, col] position in the grid.
 */
export type CoordinatePair = readonly [row: number, col: number];

/**
 * Configuration options record for FractionatedCoordinateSplit2D.
 */
export interface Fractionated2DConfig {
  /**
   * 2D square grid containing character scalars.
   * Must have equal dimensions $R \times R$ ($rows === cols$).
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Period block size $P$ for coordinate fractionation grouping ($P \ge 1$).
   */
  readonly period: number;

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
   * Immutable numerical ciphertext vector containing fractionated cipher scalars.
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
 * Public domain interface defining the complete functional contract of FractionatedCoordinateSplit2D.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic 2D coordinate split, block fractionation, serialization, and re-pairing
 * over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface FractionatedCoordinateSplit2DInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: Fractionated2DConfig;

  /**
   * Period block size $P$ for fractionation.
   */
  readonly period: number;

  /**
   * Number of rows in the coordinate grid ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Number of columns in the coordinate grid ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Resolved modular ring quotient modulus $m$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Immutable 2D array representation of the underlying coordinate grid.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Encrypts a plaintext numerical vector into a fractionated ciphertext vector.
   *
   * Transformation Rule:
   * Plaintext is partitioned into blocks of length $P$. Within each block of length $L$:
   * $$[p_1..p_L] \to \begin{pmatrix} r_1 & \dots & r_L \\ c_1 & \dots & c_L \end{pmatrix} \to [r_1..r_L, c_1..c_L] \to [p'_1..p'_L]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length, utilizing $O(1)$ grid and coordinate lookups.
   * - Space Complexity: $O(N)$ auxiliary allocation for the ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of fractionated ciphertext scalars.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the grid.
   *
   * @example
   * ```typescript
   * const cipher = new FractionatedCoordinateSplit2D({ grid: [[1, 2], [3, 4]], period: 2 });
   * const ciphertext = cipher.encrypt([1, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a fractionated ciphertext vector back into plaintext character scalars.
   *
   * Inversion Rule:
   * Ciphertext is partitioned into blocks of length $P$. Within each block of length $L$:
   * $$[p'_1..p'_L] \to [r'_1, c'_1, \dots, r'_L, c'_L] \to \begin{pmatrix} r_1 & \dots & r_L \\ c_1 & \dots & c_L \end{pmatrix} \to [p_1..p_L]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of fractionated ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If any ciphertext character is non-integer or unmapped in the grid.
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
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Projects a single character scalar to its coordinate pair [row, col].
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen coordinate pair tuple [row, col].
   * @throws {UnmappedNumberError} If character is not found in grid.
   */
  projectCharacter(char: number): CoordinatePair;

  /**
   * Inverts a coordinate pair [row, col] back to its character scalar.
   *
   * @param row Zero-indexed row coordinate $r \in [0, R - 1]$.
   * @param col Zero-indexed column coordinate $c \in [0, C - 1]$.
   * @returns Character scalar residing at $\mathcal{G}[r, c]$.
   * @throws {UnmappedNumberError} If coordinate is out of bounds.
   */
  invertCoordinate(row: number, col: number): number;

  /**
   * Checks whether a character scalar is mapped in the grid.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in grid, false otherwise.
   */
  hasCharacter(char: number): boolean;

  /**
   * Checks whether a coordinate pair falls within valid grid dimensions.
   *
   * @param row Row index.
   * @param col Column index.
   * @returns True if $0 \le row < R$ and $0 \le col < C$, false otherwise.
   */
  hasCoordinate(row: number, col: number): boolean;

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
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "FractionatedCoordinateSplit2D(period=4, rows=4, cols=4, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing period, rows, cols, modulus, and grid.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
