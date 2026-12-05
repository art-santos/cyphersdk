/**
 * @file geometric-route-traversal.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/geometric-route-traversal
 * @description
 * Strict TypeScript type contracts and interfaces for the Geometric Route Traversal Quad
 * (Route Cipher), operating at Step 37 of the 50-step deciphering lifecycle (Paradigm 7:
 * Transposition & Geometric Matrix Rearrangements).
 *
 * Mathematical Invariants:
 * - Matrix Dimensions: Grid of dimensions $R \times C$ ($R, C \in \mathbb{N}_{\ge 1}$).
 * - Matrix Capacity: $K = R \times C$ cells.
 * - Route Permutation: Predefined geometric path mapping each ordinal $k \in [0, K-1]$ to
 *   a unique grid coordinate $(r_k, c_k) \in [0, R-1] \times [0, C-1]$.
 * - Primary Transformation Formula:
 *   $$C = \text{ExtractAlongRoute}(M_{R \times C}, \text{RouteType})$$
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: Canonical residue reduction via safe modulo formula:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 * - Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/m\mathbb{Z})^N$.
 */

/**
 * Geometric route traversal path types supported by the Route Cipher.
 */
export type RouteType =
  | "SPIRAL_INWARD_CW"
  | "SPIRAL_INWARD_CCW"
  | "SPIRAL_OUTWARD_CW"
  | "SNAKE_BOUSTROPHEDON"
  | "DIAGONAL_ZIGZAG";

/**
 * Configuration options governing Geometric Route Traversal (Route Cipher).
 */
export interface GeometricRouteConfig {
  /**
   * Number of rows $R \ge 1$ in the transposition matrix.
   */
  readonly rows: number;

  /**
   * Number of columns $C \ge 1$ in the transposition matrix.
   */
  readonly cols: number;

  /**
   * Predefined geometric route traversal trajectory.
   */
  readonly route: RouteType;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22 for classical Hebrew).
   */
  readonly modulus?: number;

  /**
   * Whether to pad incomplete inputs up to full matrix capacity $R \times C$ with `nullValue`.
   * When false (default), packs input up to $N \le R \times C$ and traverses along route active cells.
   */
  readonly padNulls?: boolean;

  /**
   * Value used to pad unfilled matrix cells when `padNulls` is true (defaults to 0).
   * Automatically normalized to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly nullValue?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector produced by route extraction.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by route inversion and row-major readout.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete contract of GeometricRouteTraversal.
 *
 * Implements Geometric Route Transposition where plaintext characters are written row-by-row
 * into an $R \times C$ grid, and extracted along a predefined geometric path:
 * $$C = \text{ExtractAlongRoute}(M_{R \times C}, \text{RouteType})$$
 */
export interface GeometricRouteTraversalInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: GeometricRouteConfig;

  /**
   * Number of rows $R \ge 1$ in the transposition matrix.
   */
  readonly rows: number;

  /**
   * Number of columns $C \ge 1$ in the transposition matrix.
   */
  readonly cols: number;

  /**
   * Geometric route traversal trajectory identifier.
   */
  readonly route: RouteType;

  /**
   * Total cell capacity $K = R \times C$ of the transposition matrix.
   */
  readonly capacity: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Resolved flag indicating whether incomplete inputs are padded to capacity.
   */
  readonly padNulls: boolean;

  /**
   * Resolved filler value used for grid padding when `padNulls` is true.
   */
  readonly nullValue: number;

  /**
   * Resolved sequence of matrix coordinates $(r, c)$ in route traversal order.
   */
  readonly routeCoordinates: readonly (readonly [number, number])[];

  /**
   * Resolved sequence of flat linear indices $(r \cdot C + c)$ in route traversal order.
   */
  readonly routeIndices: readonly number[];

  /**
   * Encrypts a plaintext numerical vector into a route-transposed ciphertext vector.
   *
   * Transformation Rule:
   * 1. Maps each plaintext scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$ via safeMod.
   * 2. Packs values row-by-row into an $R \times C$ grid.
   * 3. If `padNulls` is true, pads remaining cells up to capacity $R \times C$ with `nullValue`.
   * 4. Extracts values along the predefined geometric path.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid and output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array or exceeds capacity.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new GeometricRouteTraversal({ rows: 3, cols: 3, route: "SPIRAL_INWARD_CW" });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4, 8, 15, 19]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a route-transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Validates ciphertext vector and checks length against grid capacity.
   * 2. Determines active cells based on ciphertext length.
   * 3. Places ciphertext elements along the route path in the grid.
   * 4. Reads out values row-by-row to reconstruct original plaintext ordering.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid allocation and output vector.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array, exceeds capacity, or violates padding.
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
   * Retrieves a route linear index from the route sequence with support for negative index offsets.
   *
   * @param index Route readout sequence index (negative indices count backwards from capacity).
   * @returns Flat cell index in $[0, capacity - 1]$ or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Retrieves a route coordinate pair from the route sequence with support for negative index offsets.
   *
   * @param index Route readout sequence index (negative indices count backwards from capacity).
   * @returns Coordinate pair `[row, col]` or undefined if out of range.
   */
  coordinateAt(index: number): readonly [number, number] | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "GeometricRouteTraversal(rows=3, cols=3, route=SPIRAL_INWARD_CW, modulus=22, padNulls=false)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration and route properties.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the geometric route matrix.
   *
   * @param vector Optional vector to display packed into matrix rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding flat cell indices in route traversal order $[k_0, k_1, \dots, k_{K-1}]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
