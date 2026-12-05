/**
 * Configuration options for Numeric Vector Additive Shift (Gronsfeld Polyalphabetic Cipher).
 *
 * Mathematical Foundations:
 * The Gronsfeld cipher is a variation of the Vigenère polyalphabetic substitution cipher
 * where key offsets are restricted to single-digit integers $d_j \in \{0, 1, \dots, 9\}$.
 * It operates over the finite quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for
 * canonical Hebrew alphabet space).
 * A repeating numerical key vector $\mathbf{d} = (d_0, d_1, \dots, d_{L-1})$ of period length $L$
 * dictates the shift offset at each zero-indexed character position $i$:
 * $$s(i) \equiv d_{i \pmod L} \pmod m$$
 */
export interface NumericVectorShiftConfig {
  /**
   * Repeating numerical vector of shift digits of length $L \ge 1$.
   * Each element $d_j$ must be a single-digit integer in $[0, 9]$ and $< m$.
   */
  readonly digits: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be a finite integer $\ge 2$.
   *
   * @default 22 (Hebrew canonical alphabet space)
   */
  readonly alphabetSize?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector where each element $c_i \in [0, m-1]$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector where each element $p_i \in [0, m-1]$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of NumericVectorAdditiveShift.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$ with single-digit shift constraints $d_j \in [0, 9]$,
 * adhering to deep immutability and fluent DevEx ergonomics.
 */
export interface NumericVectorAdditiveShiftInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: NumericVectorShiftConfig;

  /**
   * Immutable numerical key vector of single-digit shift offsets.
   */
  readonly digits: readonly number[];

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Resolved digit period length $L = |\mathbf{d}|$.
   */
  readonly period: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + d_{i \pmod L}) \pmod m$$
   * where $d_j \in \{0, 1, \dots, 9\}$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new NumericVectorAdditiveShift({ digits: [1, 2, 3] });
   * const ciphertext = cipher.encrypt([0, 0, 0]); // [1, 2, 3]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - d_{i \pmod L}) \pmod m$$
   *
   * Modular reduction strictly normalizes negative values via:
   * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new NumericVectorAdditiveShift({ digits: [1, 2, 3] });
   * const plaintext = cipher.decrypt([1, 2, 3]); // [0, 0, 0]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes forward numeric vector shift transformation (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation.
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]).map(x => x % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Computes the modular shift offset for a given zero-indexed character position $i$.
   *
   * Formula:
   * $$s(i) = ((d_{i \pmod L} \pmod m) + m) \pmod m$$
   * Supports positive and negative index offsets.
   *
   * @param index Character position $i$.
   * @returns Normalized shift offset in $[0, m-1]$.
   */
  getShiftAt(index: number): number;

  /**
   * Retrieves the digit element at a specified index with negative indexing support.
   *
   * @param index Digit index (negative values count backwards from period $L$).
   * @returns Shift digit or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "NumericVectorAdditiveShift(alphabetSize=22, period=3, digits=[1, 2, 3])".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, period, and digits.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of the numeric vector shift mapping.
   *
   * @returns Multi-line ASCII table string showing index, digit shift, and forward mapping.
   */
  toDebugTable(): string;
}
