/**
 * Configuration options for Involutory Key Subtraction (Beaufort Polyalphabetic Cipher).
 *
 * Mathematical Foundations:
 * The Beaufort cipher is an involutory (self-reciprocal) polyalphabetic substitution cipher
 * that operates over the finite quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for
 * the canonical Hebrew alphabet space).
 * A repeating numerical key vector $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$ of period length $L$
 * dictates the reciprocal subtraction at each zero-indexed character position $i$:
 * $$c_i \equiv (k_{i \pmod L} - p_i) \pmod m$$
 */
export interface InvolutoryKeySubtractionConfig {
  /**
   * Repeating numerical key vector of length $L \ge 1$.
   * Each element $k_j$ represents the key residue in $[0, m-1]$.
   */
  readonly key: readonly number[];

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
 * Public domain interface defining the complete functional contract of InvolutoryKeySubtraction.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$, adhering to deep immutability and fluent DevEx ergonomics.
 * Because the Beaufort transformation is an involution ($E = D$), encrypt and decrypt are
 * mathematically identical self-reciprocal operations.
 */
export interface InvolutoryKeySubtractionInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: InvolutoryKeySubtractionConfig;

  /**
   * Immutable numerical key vector of length $L$.
   */
  readonly key: readonly number[];

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Resolved key period length $L = |\mathbf{k}|$.
   */
  readonly period: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector using key subtraction.
   *
   * Transformation Rule:
   * $$c_i \equiv (k_{i \pmod L} - p_i) \pmod m$$
   *
   * Involutory Property:
   * Applying the transformation twice recovers the original plaintext:
   * $$E(E(p_i)) \equiv k_{i \pmod L} - (k_{i \pmod L} - p_i) \equiv p_i \pmod m$$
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
   * const cipher = new InvolutoryKeySubtraction({ key: [10, 15] });
   * const ciphertext = cipher.encrypt([1, 13]); // [9, 2]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * Due to self-reciprocity, decryption evaluates the identical key subtraction formula:
   * $$p_i \equiv (k_{i \pmod L} - c_i) \pmod m$$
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
   * const cipher = new InvolutoryKeySubtraction({ key: [10, 15] });
   * const plaintext = cipher.decrypt([9, 2]); // [1, 13]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes forward involutory key subtraction transformation (alias for `encrypt`).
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
   * Computes the key element for a given zero-indexed character position $i$.
   *
   * Formula:
   * $$s(i) = ((k_{i \pmod L} \pmod m) + m) \pmod m$$
   *
   * @param index Character position $i$.
   * @returns Normalized key residue in $[0, m-1]$.
   */
  getKeyShiftAt(index: number): number;

  /**
   * Retrieves the key element at a specified index with negative indexing support.
   *
   * @param index Key index (negative values count backwards from period $L$).
   * @returns Key residue or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "InvolutoryKeySubtraction(alphabetSize=22, period=3, key=[1, 2, 3])".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, period, and key.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix/table representation of the involutory key subtraction mappings.
   *
   * @returns Multi-line ASCII table string showing index, key residue, and sample mapping.
   */
  toDebugTable(): string;
}
