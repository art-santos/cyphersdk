/**
 * @file triangular-wave-zigzag-transposition.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/triangular-wave-zigzag-transposition
 * @description
 * Strict TypeScript type contracts and interfaces for the Triangular Wave Zigzag Transposition Quad
 * (Rail Fence Cipher), operating at Step 37 of the 50-step deciphering lifecycle (Paradigm 7:
 * Transposition & Geometric Matrix Rearrangements).
 *
 * Mathematical Invariants:
 * - Number of Rails: $D \in \mathbb{N}_{\ge 1}$ defines the vertical oscillation depth.
 * - Triangular Wave Trajectory: Character at index $i$ oscillates across $D$ rails with period $P = 2(D - 1)$ (for $D > 1$):
 *   $$\text{rail}(i) = (D - 1) - |((i + \text{offset}) \pmod{2(D - 1)}) - (D - 1)|$$
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: Residue reduction via safe modulo formula:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 * - Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/m\mathbb{Z})^N$.
 */

/**
 * Configuration options governing Triangular Wave Zigzag Transposition (Rail Fence Cipher).
 */
export interface TriangularWaveZigzagConfig {
  /**
   * Number of horizontal rails ($D \ge 1$) across which the wave oscillates.
   */
  readonly rails: number;

  /**
   * Phase offset shift along the triangular wave trajectory (defaults to 0).
   * Positive or negative integers shift the starting rail position.
   */
  readonly offset?: number;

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
   * Immutable numerical ciphertext vector produced by rail-by-rail concatenation.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by triangular trajectory reconstruction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete contract of TriangularWaveZigzagTransposition.
 *
 * Implements classical Rail Fence transposition where characters oscillate in a continuous
 * triangular wave zigzag pattern across $D$ rails and are read out rail by rail.
 */
export interface TriangularWaveZigzagTranspositionInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: TriangularWaveZigzagConfig;

  /**
   * Number of horizontal rails ($D \ge 1$).
   */
  readonly rails: number;

  /**
   * Phase offset along the wave trajectory.
   */
  readonly offset: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Transformation Rule:
   * 1. Maps each plaintext scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$ via safeMod.
   * 2. Distributes characters onto $D$ rails according to the triangular wave function:
   *    $$\text{rail}(i) = (D - 1) - |((i + \text{offset}) \pmod{2(D - 1)}) - (D - 1)|$$
   * 3. Concatenates values rail by rail from rail $0$ to rail $D - 1$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is the vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Computes the rail assignment count for each rail $r \in [0, D - 1]$ across $N$ indices.
   * 2. Slices the ciphertext into contiguous rail segments matching computed lengths.
   * 3. Iterates $i$ from $0$ to $N - 1$, consuming the next element from $\text{rail}(i)$.
   * 4. Normalizes all elements into $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is the vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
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
   * Computes the rail index for a given character sequence index $i$.
   *
   * Mathematical Formula:
   * For $D = 1$: $\text{rail}(i) = 0$.
   * For $D > 1$:
   * $$\text{rail}(i) = (D - 1) - |((i + \text{offset}) \pmod{2(D - 1)}) - (D - 1)|$$
   *
   * @param index Character sequence index $i \ge 0$.
   * @returns Computed rail index in $[0, D - 1]$.
   */
  getRail(index: number): number;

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
   * Retrieves a rail index with support for negative index offsets.
   *
   * @param index Rail index (negative indices count backwards from rails).
   * @returns Rail index in $[0, rails - 1]$ or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "TriangularWaveZigzagTransposition(rails=3, offset=0, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing rails, offset, and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the triangular wave rail grid.
   *
   * @param vector Optional vector to display placed along the zigzag trajectory.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding rail indices $[0, 1, \dots, rails - 1]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
