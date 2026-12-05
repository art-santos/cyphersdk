/**
 * @file multi-dimensional-index-reference.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/multi-dimensional-index-reference
 * @description
 * Strict TypeScript type contracts and interfaces for the Multi-Dimensional Index Reference Quad
 * (Book / Beale Cipher), operating at Step 38 of the 50-step deciphering lifecycle.
 *
 * Mathematical Invariants:
 * - Invariant Ring: Quotient ring residue $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for Hebrew consonantal alphabet).
 * - Decryption Transformation: $p_i = \text{Corpus}[w_i][0] \pmod m$, where $w_i \in [0, |\text{Corpus}| - 1]$.
 * - Encryption Transformation: Finds $w_i$ such that $\text{Corpus}[w_i][0] \equiv p_i \pmod m$.
 * - Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic: $\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$.
 * - Algebraic Invertibility: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/m\mathbb{Z})^N$.
 */

/**
 * Configuration options governing the Multi-Dimensional Index Reference cipher (Book / Beale).
 */
export interface MultiDimensionalIndexConfig {
  /**
   * Corpus words represented as an immutable array of words, where each word is an immutable array of numbers.
   * In Beale ciphers, ciphertext numbers index words in this corpus,
   * and decryption extracts the initial character of each indexed word.
   */
  readonly corpusWords: readonly (readonly number[])[];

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
   * Immutable numerical ciphertext vector composed of corpus word indices.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered from corpus initial characters.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete contract of MultiDimensionalIndexReference.
 *
 * Implements the Book / Beale cipher paradigm where plaintext letters are encoded
 * as integer indices pointing to words in a reference text corpus whose first characters
 * match the plaintext letters. Decryption extracts the initial character of each word.
 */
export interface MultiDimensionalIndexReferenceInterface
  extends Iterable<readonly number[]> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: MultiDimensionalIndexConfig;

  /**
   * Immutable array of corpus words.
   */
  readonly corpusWords: readonly (readonly number[])[];

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of corpus word indices.
   *
   * Transformation Rule:
   * 1. Maps each plaintext scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$ via safeMod.
   * 2. Selects an index $w_i$ such that $\text{Corpus}[w_i][0] \equiv p_i \pmod m$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of corpus word indices.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite, non-integer, or unmapped in the corpus.
   *
   * @example
   * ```typescript
   * const cipher = new MultiDimensionalIndexReference({ corpusWords: [[1, 2], [13, 0]] });
   * const ciphertext = cipher.encrypt([1, 13]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext vector of corpus word indices back into a plaintext vector.
   *
   * Inversion Rule:
   * For each ciphertext index $w_i$:
   * $$p_i = \text{safeMod}(\text{Corpus}[w_i][0], m)$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param ciphertext Immutable numerical array of corpus word indices.
   * @returns Deeply frozen immutable array of recovered plaintext scalars in $[0, m - 1]$.
   * @throws {MatrixDimensionError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any index is non-integer or out of corpus bounds $[0, |\text{Corpus}| - 1]$.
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
   * Retrieves a corpus word by index with support for negative index offsets.
   *
   * @param index Word index (negative indices count backwards from corpus length).
   * @returns Word array in $[0, |\text{Corpus}| - 1]$ or undefined if out of range.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "MultiDimensionalIndexReference(corpusWords=22, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing corpusWords and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a multi-line ASCII diagnostic table of the corpus and optional vector mapping.
   *
   * @param vector Optional vector to display mapped against corpus indices.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator over corpus words.
   */
  [Symbol.iterator](): Iterator<readonly number[]>;
}
