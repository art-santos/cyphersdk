/**
 * Configuration options for Progressive Index Shift (Trithemius Polyalphabetic Substitution).
 *
 * Mathematical Foundations:
 * The Trithemius Tabula Recta progressive cipher operates over the finite quotient ring
 * $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for Hebrew canonical alphabet space).
 * Each character at zero-indexed position $i$ experiences an incremental shift:
 * $$s(i) \equiv (\text{initialShift} + i \cdot \text{step}) \pmod m$$
 */
export interface ProgressiveIndexShiftConfig {
  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be a finite integer $\ge 2$.
   *
   * @default 22 (Hebrew canonical alphabet space)
   */
  readonly alphabetSize?: number;

  /**
   * Initial shift offset $s_0$ applied to the zeroth character index ($i = 0$).
   * Must be a finite integer.
   *
   * @default 0
   */
  readonly initialShift?: number;

  /**
   * Monotonic progression rate $\Delta$ added to the shift offset per character index.
   * In classical Trithemius Tabula Recta, $\Delta = 1$.
   * Must be a finite integer.
   *
   * @default 1
   */
  readonly step?: number;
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
 * Public domain interface defining the complete functional contract of ProgressiveIndexShift.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$, adhering to deep immutability and fluent DevEx ergonomics.
 */
export interface ProgressiveIndexShiftInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: ProgressiveIndexShiftConfig;

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Resolved initial shift offset $s_0$ (defaults to 0).
   */
  readonly initialShift: number;

  /**
   * Resolved progressive step increment $\Delta$ (defaults to 1).
   */
  readonly step: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + \text{initialShift} + i \cdot \text{step}) \pmod m$$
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
   * const cipher = new ProgressiveIndexShift();
   * const ciphertext = cipher.encrypt([0, 0, 0]); // [0, 1, 2]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - (\text{initialShift} + i \cdot \text{step})) \pmod m$$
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
   * const cipher = new ProgressiveIndexShift();
   * const plaintext = cipher.decrypt([0, 1, 2]); // [0, 0, 0]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes forward progressive index shift transformation (alias for `encrypt`).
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
   * $$s(i) = ((\text{initialShift} + i \cdot \text{step}) \pmod m + m) \pmod m$$
   *
   * @param index Zero-indexed character position $i \ge 0$.
   * @returns Normalized shift offset in $[0, m-1]$.
   */
  getShiftAt(index: number): number;

  /**
   * Retrieves the shift offset at a specified index with negative indexing support.
   *
   * @param index Character position (negative values count backwards from alphabetSize).
   * @returns Shift offset or undefined if out of range $[-m, m-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "ProgressiveIndexShift(alphabetSize=22, initialShift=0, step=1)".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, initialShift, and step.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix/table representation of the Trithemius progressive shifts.
   *
   * @returns Multi-line ASCII table string showing index, progressive shift, and mapping.
   */
  toDebugTable(): string;
}
