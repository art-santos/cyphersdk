/**
 * @file cylinder-helical-transposition.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/cylinder-helical-transposition
 * @description
 * Strict TypeScript type contracts and interfaces for the Cylinder Helical Transposition Quad
 * (Spartan Scytale), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Invariants:
 * - Cylinder Circumference/Diameter: $d \in \mathbb{N}_{\ge 1}$ defines the column width of the transposition matrix.
 * - Matrix Dimensions: For input length $N$, rows $R = \lceil N / d \rceil$ and columns $C = d$.
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: Residue reduction via safe modulo formula $((n \pmod{22}) + 22) \pmod{22}$.
 * - Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/22\mathbb{Z})^N$.
 */

/**
 * Configuration options governing Cylinder Helical Transposition (Spartan Scytale).
 */
export interface CylinderHelicalConfig {
  /**
   * The diameter / circumference of the scytale cylinder ($d \ge 1$),
   * corresponding to the number of columns in the transposition matrix.
   */
  readonly diameter: number;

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
   * Immutable numerical ciphertext vector produced by column-by-column readout.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by row-by-row reconstruction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete contract of CylinderHelicalTransposition.
 *
 * Implements Spartan Scytale helical transposition where a message is written longitudinally
 * along a cylinder of diameter/circumference $d$ (row by row in an $R \times d$ matrix)
 * and unwrapped helically (read column by column).
 */
export interface CylinderHelicalTranspositionInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: CylinderHelicalConfig;

  /**
   * Cylinder diameter / column count $d \ge 1$.
   */
  readonly diameter: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Transformation Rule:
   * 1. Maps each plaintext scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$ via safeMod.
   * 2. Packs values row-by-row into an $R \times d$ grid where $R = \lceil N / d \rceil$.
   * 3. Reads out values column-by-column. When $N$ is a multiple of $d$, this satisfies
   *    $c_k = p_{(k \cdot d) \pmod N + \lfloor (k \cdot d) / N \rfloor}$.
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
   * const cipher = new CylinderHelicalTransposition({ diameter: 4 });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Reconstructs column lengths based on $N = |C|$, $d$, and $rem = N \pmod d$.
   * 2. Distributes ciphertext scalars into columns of the $R \times d$ grid.
   * 3. Reads out row-by-row to reconstruct original plaintext ordering.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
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
   * Retrieves a column position index with support for negative index offsets.
   *
   * @param index Column index (negative indices count backwards from diameter).
   * @returns Column index in $[0, diameter - 1]$ or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "CylinderHelicalTransposition(diameter=4, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing diameter and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the cylinder transposition matrix.
   *
   * @param vector Optional vector to display packed into cylinder rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator over cylinder column offsets $[0, 1, \dots, diameter - 1]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
