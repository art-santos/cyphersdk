/**
 * Configuration options for Two Letter Table Involution (Porta Polyalphabetic Cipher).
 *
 * Mathematical Foundations:
 * The Porta cipher is a reciprocal (involutory) polyalphabetic substitution cipher
 * that operates over the finite quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for
 * the canonical Hebrew alphabet space, where $m$ must be an even integer).
 * The alphabet is partitioned into two equal disjoint subsets of size $H = m / 2$:
 * a lower half $[0, H - 1]$ and an upper half $[H, m - 1]$.
 *
 * A repeating numerical key vector $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$ of period length $L$
 * dictates the shift parameter $s$ at each zero-indexed character position $i$.
 * In the Porta two-letter table scheme, consecutive key pairs (e.g. 0 and 1, 2 and 3)
 * select the identical shift parameter:
 * $$s(i) = \lfloor k_{i \pmod L} / 2 \rfloor \pmod H$$
 * where $s(i) \in [0, H - 1]$.
 */
export interface TwoLetterTableInvolutionConfig {
  /**
   * Repeating numerical key vector of length $L \ge 1$.
   * Each element $k_j$ represents a key character residue in $[0, m-1]$.
   */
  readonly key: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be a finite, even integer $\ge 2$.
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
 * Public domain interface defining the complete functional contract of TwoLetterTableInvolution.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$, adhering to deep immutability and fluent DevEx ergonomics.
 * Because the Porta two-letter table transformation is an involution ($E = D$), encrypt and decrypt are
 * mathematically identical self-reciprocal operations.
 */
export interface TwoLetterTableInvolutionInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: TwoLetterTableInvolutionConfig;

  /**
   * Immutable numerical key vector of length $L$.
   */
  readonly key: readonly number[];

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Half alphabet partition size $H = m / 2$ (defaults to 11).
   */
  readonly halfAlphabetSize: number;

  /**
   * Resolved key period length $L = |\mathbf{k}|$.
   */
  readonly period: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector using two-letter table involution.
   *
   * Mathematical Transformation Formula:
   * $$c_i = \begin{cases}
   * H + ((p_i - s) \pmod H + H) \pmod H & \text{if } p_i < H \\
   * ((p_i - H + s) \pmod H + H) \pmod H & \text{if } p_i \ge H
   * \end{cases}$$
   * where $H = m / 2$ and $s = \lfloor k_{i \pmod L} / 2 \rfloor \pmod H$.
   *
   * Involutory Property:
   * Applying the transformation twice recovers the original plaintext:
   * $$E(E(p_i)) \equiv p_i \pmod m$$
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
   * const cipher = new TwoLetterTableInvolution({ key: [0, 2] });
   * const ciphertext = cipher.encrypt([1, 13]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * Due to self-reciprocity, decryption evaluates the identical two-letter table involution:
   * $$p_i = \begin{cases}
   * H + ((c_i - s) \pmod H + H) \pmod H & \text{if } c_i < H \\
   * ((c_i - H + s) \pmod H + H) \pmod H & \text{if } c_i \ge H
   * \end{cases}$$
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
   * const cipher = new TwoLetterTableInvolution({ key: [0, 2] });
   * const plaintext = cipher.decrypt([12, 3]);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes forward two-letter table involution transformation (alias for `encrypt`).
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
   * Computes the shift parameter $s$ for a given zero-indexed character position $i$.
   *
   * Formula:
   * $$s(i) = \lfloor k_{i \pmod L} / 2 \rfloor \pmod H$$
   *
   * @param index Character position $i$.
   * @returns Normalized shift parameter $s \in [0, H-1]$.
   */
  getKeyShiftAt(index: number): number;

  /**
   * Retrieves the raw key element at a specified index with negative indexing support.
   *
   * @param index Key index (negative values count backwards from period $L$).
   * @returns Key element or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "TwoLetterTableInvolution(alphabetSize=22, period=3, key=[1, 2, 3])".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, halfAlphabetSize, period, and key.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix/table representation of the two-letter table mappings.
   *
   * @returns Multi-line ASCII table string showing index, key character, shift parameter, and sample mapping.
   */
  toDebugTable(): string;
}
