/**
 * Configuration options for Plaintext Extended Key Shift (Autokey Polyalphabetic Cipher).
 *
 * Mathematical Foundations:
 * The Autokey polyalphabetic cipher operates over the finite quotient ring
 * $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for the canonical Hebrew alphabet space).
 * Unlike periodic polyalphabetic substitution (where a fixed key repeats periodically),
 * the Autokey cipher initiates keystream generation with a finite primer key vector
 * $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$ of length $L$, and subsequently extends the
 * keystream directly by appending the plaintext vector $\mathbf{p}$:
 * $$K = \mathbf{k} \mathbin{\Vert} \mathbf{p}$$
 *
 * For each character position $i \ge 0$, the keystream element $K_i$ is defined as:
 * $$K_i = \begin{cases}
 * k_i & \text{if } 0 \le i < L \\
 * p_{i - L} & \text{if } i \ge L
 * \end{cases}$$
 */
export interface PlaintextExtendedKeyConfig {
  /**
   * Primer key vector of length $L \ge 1$.
   * Each element $k_j$ represents an initial shift offset in $[0, m-1]$.
   */
  readonly primerKey: readonly number[];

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
 * Public domain interface defining the complete functional contract of PlaintextExtendedKeyShift.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$, adhering to deep immutability and fluent DevEx ergonomics.
 */
export interface PlaintextExtendedKeyShiftInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: PlaintextExtendedKeyConfig;

  /**
   * Immutable numerical primer key vector of length $L$.
   */
  readonly primerKey: readonly number[];

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Resolved primer key length $L = |\mathbf{k}|$.
   */
  readonly primerLength: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector using an autokey extension.
   *
   * Mathematical Transformation Rule:
   * Keystream $K = \mathbf{k} \mathbin{\Vert} \mathbf{p}$:
   * $$c_i \equiv (p_i + K_i) \pmod m$$
   * where:
   * $$K_i = \begin{cases}
   * k_i & \text{if } 0 \le i < L \\
   * p_{i - L} & \text{if } i \ge L
   * \end{cases}$$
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
   * const cipher = new PlaintextExtendedKeyShift({ primerKey: [3, 7] });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12]); // [4, 20, 21, 3]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * Plaintext elements are recursively reconstructed sequentially because each recovered
   * plaintext character $p_{i-L}$ extends the keystream for later positions:
   * $$p_i \equiv (c_i - K_i) \pmod m$$
   * where:
   * $$K_i = \begin{cases}
   * k_i & \text{if } 0 \le i < L \\
   * p_{i - L} & \text{if } i \ge L
   * \end{cases}$$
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
   * const cipher = new PlaintextExtendedKeyShift({ primerKey: [3, 7] });
   * const plaintext = cipher.decrypt([4, 20, 21, 3]); // [1, 13, 20, 12]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes forward plaintext extended key transformation (alias for `encrypt`).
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
   * Generates the dynamic autokey keystream $K = \mathbf{k} \mathbin{\Vert} \mathbf{p}$
   * for a given input vector and operating mode.
   *
   * @param input Input vector (plaintext if mode="encrypt", ciphertext if mode="decrypt").
   * @param mode Operating mode ("encrypt" or "decrypt", defaults to "encrypt").
   * @returns Deeply frozen immutable keystream array of identical length to the input.
   */
  getKeyStream(
    input: readonly number[],
    mode?: "encrypt" | "decrypt"
  ): readonly number[];

  /**
   * Retrieves the shift offset for a specific character position $i$.
   * For positions beyond the primer key length ($i \ge L$), requires the plaintext stream context.
   *
   * @param index Character position $i$.
   * @param streamContext Optional plaintext stream context for $i \ge L$.
   * @returns Shift offset in $[0, m-1]$.
   */
  getKeyShiftAt(index: number, streamContext?: readonly number[]): number;

  /**
   * Retrieves the primer key element at a specified index with negative indexing support.
   *
   * @param index Primer key index (negative values count backwards from primerLength $L$).
   * @returns Primer key residue or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "PlaintextExtendedKeyShift(alphabetSize=22, primerLength=2, primerKey=[3, 7])".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, primerLength, and primerKey.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix/table representation of the autokey mappings.
   *
   * @param samplePlaintext Optional sample plaintext vector to demonstrate dynamic keystream extension.
   * @returns Multi-line ASCII table string showing index, primer/keystream, plaintext, and ciphertext.
   */
  toDebugTable(samplePlaintext?: readonly number[]): string;
}
