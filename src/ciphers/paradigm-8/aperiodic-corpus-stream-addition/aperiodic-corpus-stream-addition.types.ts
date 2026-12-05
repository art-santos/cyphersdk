/**
 * @file aperiodic-corpus-stream-addition.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/aperiodic-corpus-stream-addition
 * @description
 * Strict TypeScript type contracts and interfaces for the Aperiodic Corpus Stream Addition Quad
 * (Running Key Cipher), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic).
 *
 * Mathematical Invariants:
 * - Invariant Ring: Quotient ring residue $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for Hebrew consonantal alphabet).
 * - Forward Stream Transformation: $c_i \equiv (p_i + k_i) \pmod m$, where $\mathbf{k} = \text{LiteratureStream}$.
 * - Decryption Inversion: $p_i \equiv (c_i - k_i) \pmod m$.
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic: $\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$.
 * - Algebraic Identity: $\text{decrypt}(\text{encrypt}(P)) \equiv P$ for all $P \in (\mathbb{Z}/m\mathbb{Z})^N$.
 * - Information-Theoretic Invariant: Keystream length $L = |\mathbf{k}|$ must satisfy $L \ge N$ where $N$ is input length.
 */

/**
 * Configuration options governing the Aperiodic Corpus Stream Addition cipher (Running Key).
 */
export interface AperiodicStreamConfig {
  /**
   * Non-repeating literature keystream vector of numbers in $[0, m - 1]$.
   * In historical running key cryptanalysis, this stream is extracted from an agreed continuous literary text.
   */
  readonly keyStream: readonly number[];

  /**
   * Quotient ring modulus / alphabet size $m \ge 2$ (defaults to 22 for classical Hebrew).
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
   * Immutable numerical ciphertext vector produced by modular keystream addition.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by modular keystream subtraction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete contract of AperiodicCorpusStreamAddition.
 *
 * Implements the Running Key cipher paradigm over the Hebrew quotient ring $\mathbb{Z}/22\mathbb{Z}$,
 * providing pure deterministic encryption, decryption, and DevEx ergonomics.
 */
export interface AperiodicCorpusStreamAdditionInterface
  extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: AperiodicStreamConfig;

  /**
   * Immutable keystream vector of numbers in $[0, m - 1]$.
   */
  readonly keyStream: readonly number[];

  /**
   * Alphabet size / ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Length of the keystream vector $L = |\mathbf{k}|$.
   */
  readonly length: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector using modular keystream addition.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + k_i) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for output ciphertext vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of ciphertext scalars in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext length exceeds keyStream length or if input is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite, non-integer, or out of bounds $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const cipher = new AperiodicCorpusStreamAddition({ keyStream: [5, 10, 15] });
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector using modular keystream subtraction.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - k_i) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable array of recovered plaintext scalars in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If ciphertext length exceeds keyStream length or if input is not an array.
   * @throws {UnmappedNumberError} If any scalar is non-finite, non-integer, or out of bounds $[0, m - 1]$.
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
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]).map(v => (v % 22 + 22) % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   *
   * @example
   * ```typescript
   * const { ciphertext } = cipher.encryptDetailed([1, 2, 3]);
   * ```
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Transposed ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed([4, 5, 6]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Retrieves keystream element at index $i$ with bounds verification.
   *
   * @param index Keystream position $i$ in $[0, L-1]$.
   * @returns Keystream scalar in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If index is out of bounds $[0, L - 1]$.
   *
   * @example
   * ```typescript
   * const k0 = cipher.getKeyAt(0);
   * ```
   */
  getKeyAt(index: number): number;

  /**
   * Retrieves keystream element at index with support for negative index offsets.
   *
   * @param index Keystream index (negative values count backwards from length $L$).
   * @returns Keystream scalar or undefined if out of range $[-L, L - 1]$.
   *
   * @example
   * ```typescript
   * const first = cipher.at(0);
   * const last = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined;

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param value Integer value to reduce.
   * @param m Optional ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(value: number, m?: number): number;

  /**
   * Formats the cipher instance as a diagnostic string representation.
   *
   * @returns String representation e.g. "AperiodicCorpusStreamAddition(alphabetSize=22, length=3, keyStream=[1, 2, 3])".
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, length, and keyStream.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of the keystream and optional vector mapping.
   *
   * @param vector Optional vector to display mapped against keystream indices.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding keystream elements in sequential order.
   *
   * @returns Iterator yielding numbers in $[0, m - 1]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
