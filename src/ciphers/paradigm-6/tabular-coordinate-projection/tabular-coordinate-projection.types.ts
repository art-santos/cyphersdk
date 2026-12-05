/**
 * Configuration options and domain type contracts for Tabular Coordinate Projection Quad (Polybius Square).
 *
 * Mathematical Foundations:
 * The Polybius Square is an ancient Greek cryptographic fractionation mechanism attributed to the
 * historian Polybius (c. 200–118 BC). It establishes a bijective geometric projection between a
 * one-dimensional alphabet symbol space $\mathcal{A}$ and a two-dimensional discrete Cartesian grid
 * $\mathcal{G} \in \mathcal{M}_{R \times C}(\mathbb{Z})$.
 *
 * Formal Coordinate Projection Mapping:
 * Given a rectangular coordinate grid $\mathcal{G}$ of dimensions $R \times C$ where each cell
 * contains a distinct symbol scalar $p \in \mathbb{Z}/m\mathbb{Z}$:
 * $$\mathcal{G}: [0, R - 1] \times [0, C - 1] \to \mathcal{A}$$
 *
 * Forward Projection (Encryption / Coordinate Decomposition):
 * Each plaintext character scalar $p_i$ is mapped to its unique two-dimensional coordinate pair:
 * $$p_i \mapsto (r_i, c_i) \quad \text{such that } \mathcal{G}[r_i, c_i] \equiv (p_i + s) \pmod m$$
 * where $r_i \in [0, R - 1]$ denotes the row coordinate, $c_i \in [0, C - 1]$ denotes the column coordinate,
 * $s \in \mathbb{Z}$ is an optional key shift offset, and $m$ is the quotient ring modulus (default $m = 22$).
 *
 * In linearized coordinate stream form, a plaintext vector $\mathbf{p} = (p_0, p_1, \dots, p_{N-1})$
 * expands into a fractionated coordinate stream of length $2N$:
 * $$\mathbf{c} = (r_0, c_0, r_1, c_1, \dots, r_{N-1}, c_{N-1})$$
 *
 * Inverse Projection (Decryption / Coordinate Recomposition):
 * Given a linearized ciphertext coordinate stream $\mathbf{c}$ of even length $2N$, consecutive
 * coordinate pairs $(r_i, c_i)$ are queried in the grid $\mathcal{G}$ to recover the original scalars:
 * $$p_i \equiv (\mathcal{G}[r_i, c_i] - s) \pmod m, \quad i \in [0, N - 1]$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction:
 * All numerical reductions strictly apply canonical Euclidean ring normalization:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/tabular-coordinate-projection
 */

/**
 * Coordinate pair representing [row, col] position in the grid.
 */
export type CoordinatePair = readonly [row: number, col: number];

/**
 * Coordinate projection entry mapping a character value to its grid coordinate.
 */
export interface TabularCoordinateEntry {
  /** Numerical scalar value of the character. */
  readonly value: number;
  /** Zero-indexed row coordinate $r \in [0, R - 1]$. */
  readonly row: number;
  /** Zero-indexed column coordinate $c \in [0, C - 1]$. */
  readonly col: number;
  /** Coordinate tuple [row, col]. */
  readonly coordinate: CoordinatePair;
}

/**
 * Configuration options record for TabularCoordinateProjection.
 */
export interface TabularCoordinateProjectionConfig {
  /**
   * 2D rectangular grid containing character scalars.
   * Each row must contain exactly `cols` integer values.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Declared number of rows $R$ in the grid ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Declared number of columns $C$ in the grid ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;

  /**
   * Optional additive shift offset $s$ applied before coordinate lookup.
   *
   * @default 0
   */
  readonly shift?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext coordinate vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing serialized coordinate pairs [r0, c0, r1, c1, ...].
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext scalar vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered character scalars.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of TabularCoordinateProjection.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic 1D-to-2D projection and coordinate recomposition over character vectors
 * while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface TabularCoordinateProjectionInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: TabularCoordinateProjectionConfig;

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
   * Resolved additive key shift offset $s$ (defaults to 0).
   */
  readonly shift: number;

  /**
   * Immutable 2D array representation of the underlying coordinate grid.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Encrypts a plaintext numerical vector into a linearized coordinate stream.
   *
   * Transformation Rule:
   * Each scalar $p_i$ is mapped to coordinate pair $(r_i, c_i)$ via grid lookup:
   * $$p_i \mapsto (r_i, c_i) \quad \text{such that } \mathcal{G}[r_i, c_i] \equiv (p_i + s) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length, utilizing $O(1)$ coordinate hash lookup.
   * - Space Complexity: $O(2N)$ auxiliary allocation for the linearized coordinate vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of serialized coordinate pairs $[r_0, c_0, r_1, c_1, \dots]$.
   * @throws {UnmappedNumberError} If any element is not a finite integer or cannot be located in the grid.
   *
   * @example
   * ```typescript
   * const cipher = new TabularCoordinateProjection({ grid: [[1, 2], [3, 4]], rows: 2, cols: 2 });
   * const coords = cipher.encrypt([1, 4]); // [0, 0, 1, 1]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a linearized coordinate stream back into plaintext character scalars.
   *
   * Inversion Rule:
   * Consumes consecutive pairs $(r_i, c_i)$ and evaluates:
   * $$p_i \equiv (\mathcal{G}[r_i, c_i] - s) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \text{ciphertext.length} / 2$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of serialized coordinate pairs. Length must be even.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext length is odd.
   * @throws {UnmappedNumberError} If any coordinate is out of bounds $[0, R - 1] \times [0, C - 1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([0, 0, 1, 1]); // [1, 4]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N)$.
   * - Space Complexity: $O(2N)$ auxiliary allocation.
   *
   * @param input Numerical vector to transform into coordinates.
   * @returns Fresh frozen transformed numerical coordinate stream.
   *
   * @example
   * ```typescript
   * const coords = cipher.transform([1, 2]).map(c => c * 2);
   * ```
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext coordinate vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Linearized coordinate vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Projects a single character scalar to its coordinate pair [row, col].
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen coordinate pair tuple [row, col].
   * @throws {UnmappedNumberError} If character is not found in grid.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.projectCharacter(13);
   * ```
   */
  projectCharacter(char: number): CoordinatePair;

  /**
   * Inverts a coordinate pair [row, col] back to its character scalar.
   *
   * @param row Zero-indexed row coordinate $r \in [0, R - 1]$.
   * @param col Zero-indexed column coordinate $c \in [0, C - 1]$.
   * @returns Character scalar residing at $\mathcal{G}[r, c]$.
   * @throws {UnmappedNumberError} If coordinate is out of bounds.
   *
   * @example
   * ```typescript
   * const val = cipher.invertCoordinate(0, 1);
   * ```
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
   * @returns Formatted summary string e.g. "TabularCoordinateProjection(rows=4, cols=4, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, shift, and grid.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
