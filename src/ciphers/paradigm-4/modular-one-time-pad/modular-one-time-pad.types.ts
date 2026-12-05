/**
 * Configuration options for Modular One Time Pad Quad (Vernam Polyalphabetic Stream Cipher).
 *
 * Mathematical Foundations:
 * The One-Time Pad (Vernam cipher) is an information-theoretically secure stream cipher
 * operating over the finite quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for
 * canonical Hebrew alphabet space).
 * A non-repeating, truly random or pseudo-random numerical key vector
 * $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$ of length $L$ enciphers character vectors via
 * modular addition at each zero-indexed character position $i$:
 * $$c_i \equiv (p_i + k_i) \pmod m$$
 *
 * Information-Theoretic Requirement:
 * The key vector length $L$ must be at least as large as the input length $N$ ($L \ge N$).
 * Reusing key residues or exceeding key length destroys perfect secrecy and violates the
 * non-reuse invariant.
 */
export interface ModularOneTimePadConfig {
  /**
   * Numerical key pad vector of length $L \ge 1$.
   * Each element $k_i$ represents a key residue in $[0, m-1]$.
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
 * Public domain interface defining the complete functional contract of ModularOneTimePad.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$, adhering to deep immutability, stream invariants ($L \ge N$),
 * and fluent DevEx ergonomics.
 */
export interface ModularOneTimePadInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: ModularOneTimePadConfig;

  /**
   * Immutable numerical key pad vector of length $L$.
   */
  readonly key: readonly number[];

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Total length of the key pad vector $L = |\mathbf{k}|$.
   */
  readonly length: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector using modular key addition.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + k_i) \pmod m$$
   *
   * Constraints:
   * Requires $|\mathbf{k}| \ge |\mathbf{p}|$. Throws `VectorDimensionMismatchError` if key is shorter than input.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext length exceeds key length.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new ModularOneTimePad({ key: [3, 7, 11] });
   * const ciphertext = cipher.encrypt([1, 13, 20]); // [4, 20, 9]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector using modular key subtraction.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - k_i) \pmod m$$
   *
   * Negative residues are normalized via Euclidean modulo:
   * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
   *
   * Constraints:
   * Requires $|\mathbf{k}| \ge |\mathbf{c}|$. Throws `VectorDimensionMismatchError` if key is shorter than input.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext length exceeds key length.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new ModularOneTimePad({ key: [3, 7, 11] });
   * const plaintext = cipher.decrypt([4, 20, 9]); // [1, 13, 20]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes forward modular one-time pad transformation (alias for `encrypt`).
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
   * Retrieves the key element for a given zero-indexed character position $i$.
   *
   * Formula:
   * $$k_i \in [0, m-1]$$
   *
   * @param index Character position $i$ in $[0, L-1]$.
   * @returns Key residue at position $i$.
   * @throws {VectorDimensionMismatchError} If index is negative or $\ge L$.
   */
  getKeyAt(index: number): number;

  /**
   * Retrieves the key element at a specified index with negative indexing support.
   *
   * @param index Key index (negative values count backwards from length $L$).
   * @returns Key residue or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "ModularOneTimePad(alphabetSize=22, length=3, key=[1, 2, 3])".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, length, and key.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of the key pad mapping.
   *
   * @returns Multi-line ASCII table string showing index, key element, and forward sample mapping.
   */
  toDebugTable(): string;
}
