/**
 * @file large-grid-coordinate-traversal.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/large-grid-coordinate-traversal
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Large Grid Coordinate Traversal Quad (Enochian Tables), operating at Step 38
 * of the 50-step deciphering lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants:
 * - Sacred Grid Space: $R \times C$ matrix with entries in $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Knight Step Trajectory:
 *   $$(r_{t+1}, c_{t+1}) = ((r_t + \Delta r_t) \pmod R, (c_t + \Delta c_t) \pmod C), \quad (\Delta r_t, \Delta c_t) \in \text{Moves}$$
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Residue Reduction:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 * - Additive Keystream Enciphering:
 *   $$c_t \equiv (p_t + k_t) \pmod m, \quad k_t = \text{Grid}[r_t, c_t]$$
 * - Deciphering Inversion:
 *   $$p_t \equiv (c_t - k_t) \pmod m$$
 * - Roundtrip Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/m\mathbb{Z})^N$.
 */

/**
 * 2D displacement vector representing a single Knight move or directional jump.
 * `dr`: row displacement ($\Delta r$).
 * `dc`: column displacement ($\Delta c$).
 */
export type KnightMove = readonly [dr: number, dc: number];

/**
 * Configuration options governing the Large Grid Coordinate Traversal cipher (Enochian Tables).
 */
export interface LargeGridTraversalConfig {
  /**
   * Two-dimensional sacred grid matrix containing numerical scalars in Ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be a non-empty rectangular matrix.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Starting coordinates `[row, col]` within grid boundaries ($0 \le \text{row} < R$, $0 \le \text{col} < C$).
   */
  readonly startCoord: readonly [number, number];

  /**
   * Ordered sequence of Knight's moves or directional pathway displacements.
   * Traversal cycles through these moves sequentially modulo length.
   */
  readonly moves: readonly KnightMove[];

  /**
   * Whether to wrap coordinates toroidally when moves exceed grid boundaries.
   * If `true` (default), coordinates wrap modulo row and column counts.
   * If `false`, coordinates are clamped to grid boundaries $[0, R-1] \times [0, C-1]$.
   *
   * @default true
   */
  readonly wrapToroidal?: boolean;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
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
   * Immutable numerical ciphertext vector enciphered via grid traversal stream addition.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered via grid traversal stream subtraction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of LargeGridCoordinateTraversal.
 */
export interface LargeGridCoordinateTraversalInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: LargeGridTraversalConfig;

  /**
   * Row count $R \ge 1$ of the sacred grid.
   */
  readonly rows: number;

  /**
   * Column count $C \ge 1$ of the sacred grid.
   */
  readonly cols: number;

  /**
   * Deeply frozen starting coordinate pair `[row, col]`.
   */
  readonly startCoord: readonly [number, number];

  /**
   * Deeply frozen array of directional / Knight jump displacement vectors.
   */
  readonly moves: readonly KnightMove[];

  /**
   * Resolved flag indicating whether coordinates wrap toroidally.
   */
  readonly wrapToroidal: boolean;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   */
  readonly alphabetSize: number;

  /**
   * Deeply frozen two-dimensional sacred grid matrix.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via grid traversal keystream addition.
   *
   * Mathematical Transformation:
   * $$c_t \equiv (p_t + \text{Grid}[r_t, c_t]) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for frozen ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of enciphered scalars in $[0, m - 1]$.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * Mathematical Inversion:
   * $$p_t \equiv (c_t - \text{Grid}[r_t, c_t]) \pmod m$$
   *
   * Algorithmic Complexity:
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
   * @param ciphertext Transposed ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Extracts a sequence of grid cell values of the specified length following the traversal trajectory.
   *
   * @param length Number of steps / characters to extract.
   * @returns Deeply frozen array of extracted keystream values from grid cells.
   */
  traverse(length: number): readonly number[];

  /**
   * Computes the sequence of coordinate pairs `[row, col]` traversed for a given step count.
   *
   * @param length Number of steps to generate.
   * @returns Deeply frozen array of coordinate pairs `[row, col]`.
   */
  getPath(length: number): readonly (readonly [number, number])[];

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
   * Retrieves a grid cell scalar by flat linear index $(r \cdot C + c)$, supporting negative offsets.
   *
   * @param index Linear flat cell index.
   * @returns Cell numerical value or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Retrieves a grid cell scalar by 2D coordinate `(row, col)`.
   *
   * @param row Zero-indexed row index.
   * @param col Zero-indexed column index.
   * @returns Cell numerical value or undefined if out of range.
   */
  coordinateAt(row: number, col: number): number | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "LargeGridCoordinateTraversal(rows=5, cols=5, wrapToroidal=true, alphabetSize=22)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing grid dimensions, startCoord, moves, wrapToroidal, and alphabetSize.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the sacred grid matrix.
   *
   * @returns Formatted multi-line ASCII representation.
   */
  toDebugTable(): string;

  /**
   * Native iterator yielding flat cell values in row-major order.
   */
  [Symbol.iterator](): Iterator<number>;
}
