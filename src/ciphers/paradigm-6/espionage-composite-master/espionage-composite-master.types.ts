/**
 * Configuration options and domain type contracts for Espionage Composite Master Quad (The VIC Cipher).
 *
 * Mathematical Foundations:
 * The VIC cipher is historically regarded as the most sophisticated pencil-and-paper cipher ever
 * operated in field espionage (used by Soviet intelligence in the 1950s). It synthesizes five distinct
 * cryptographic primitives into a unified fractionating composite cipher:
 *
 * 1. Key Derivation from Date, Personal Number, and Agent Phrase:
 *    A deterministic pseudo-random key generation protocol derives initial seed digits and keys
 *    from an agent phrase vector $\mathbf{P} \in (\mathbb{Z}/22\mathbb{Z})^L$, a date integer $D$,
 *    and a personal identifier $N \in \mathbb{N}$.
 *
 * 2. Lagged Fibonacci Keystream Generator (Modulo 10 PRNG):
 *    Expanding the derived seed digits via a non-carrying addition (addition modulo 10) recurrence:
 *    $$K_i = (K_{i-j} + K_{i-k}) \pmod{10}$$
 *    producing a deterministic digit keystream $\mathbf{K} = (K_0, K_1, \dots, K_{M-1})$.
 *
 * 3. Straddling Checkerboard Variable-Length Fractionation:
 *    Plaintext alphabet scalars $p \in \mathbb{Z}/m\mathbb{Z}$ (canonical Hebrew alphabet $m = 22$)
 *    fractionate into variable-length decimal digits through a 3-row straddling checkerboard grid $\mathcal{B}$:
 *    $$p \mapsto \begin{cases}
 *      [c] & \text{if } p = \text{Row}_0[c], \quad c \ne e_1, e_2 \\
 *      [e_1, c] & \text{if } p = \text{Row}_1[c] \\
 *      [e_2, c] & \text{if } p = \text{Row}_2[c]
 *    \end{cases}$$
 *    producing a serialized digit stream $\mathbf{D} = (d_0, d_1, \dots, d_{M-1})$ with $d_i \in [0, 9]$.
 *
 * 4. Non-Carrying Modulo 10 Digit Addition:
 *    The fractionated digit stream and lagged Fibonacci keystream are added element-wise without carrying:
 *    $$A_i = (d_i + K_i) \pmod{10}$$
 *
 * 5. Double Columnar Disrupted Transposition:
 *    Two sequential keyed columnar transpositions $T_1$ and $T_2$ permute the combined digits:
 *    $$C = T_2 \circ T_1(\mathbf{A}) = T_2(T_1(\text{Mod10Add}(\text{Checkerboard}(P), \text{LaggedFib}(K))))$$
 *
 * Decryption (Inversion):
 * Inversion strictly reverses the transformation pipeline:
 * 1. Inverse double transposition: $\mathbf{A} = T_1^{-1}(T_2^{-1}(C))$.
 * 2. Non-carrying modulo 10 subtraction: $d_i = ((A_i - K_i) \pmod{10} + 10) \pmod{10}$.
 * 3. Prefix-free straddling checkerboard decoding: recovers $P = (p_0, p_1, \dots, p_{N-1})$.
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Residue Reduction:
 * Plaintext character scalars and modular residues strictly adhere to canonical Euclidean normalization:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/espionage-composite-master
 */

import type { StraddlingCheckerboardDefinition } from "../prefix-free-fractionating-compression/index.ts";

/**
 * Configuration options record for EspionageCompositeMaster.
 */
export interface EspionageCompositeConfig {
  /**
   * Historical agent date scalar (e.g. 1391953, 19530913).
   * Must be a non-negative integer.
   */
  readonly date: number;

  /**
   * Agent personal identification number (e.g. 13, 20).
   * Must be a non-negative integer.
   */
  readonly personalNumber: number;

  /**
   * Secret agent phrase numerical vector.
   * Represents character scalars or key digit values.
   */
  readonly phrase: readonly number[];

  /**
   * Straddling checkerboard layout definition containing rows and escape indices.
   */
  readonly checkerboard: StraddlingCheckerboardDefinition;

  /**
   * Pair of transposition key vectors for double columnar permutation $[T_1, T_2]$.
   * Each key defines column ordering and transposition grid width.
   */
  readonly transpositionKeys: readonly [readonly number[], readonly number[]];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ for input normalization.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing double-transposed, fractionated cipher digits.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered alphabet scalars.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of EspionageCompositeMaster.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic composite encryption and decryption over character vectors while preserving
 * algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface EspionageCompositeMasterInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: EspionageCompositeConfig;

  /**
   * Resolved agent date scalar.
   */
  readonly date: number;

  /**
   * Resolved agent personal identification number.
   */
  readonly personalNumber: number;

  /**
   * Deeply frozen secret agent phrase vector.
   */
  readonly phrase: readonly number[];

  /**
   * Deeply frozen straddling checkerboard definition.
   */
  readonly checkerboard: StraddlingCheckerboardDefinition;

  /**
   * Deeply frozen pair of transposition key vectors $[T_1, T_2]$.
   */
  readonly transpositionKeys: readonly [readonly number[], readonly number[]];

  /**
   * Resolved modular ring quotient modulus $m$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Encrypts a plaintext numerical vector into a composite ciphertext digit vector.
   *
   * Mathematical Transformation Formula:
   * $$C = T_2 \circ T_1(\text{Mod10Add}(\text{Checkerboard}(P), \text{LaggedFib}(K)))$$
   *
   * Pipeline Steps:
   * 1. Fractionate plaintext $P$ into variable-length digits $\mathbf{D}$ via straddling checkerboard.
   * 2. Generate lagged Fibonacci keystream $\mathbf{K}$ of length $|\mathbf{D}|$ derived from date, personalNumber, and phrase.
   * 3. Compute non-carrying mod 10 sum: $A_i = (D_i + K_i) \pmod{10}$.
   * 4. Apply primary columnar transposition $T_1$ parameterized by `transpositionKeys[0]`.
   * 5. Apply secondary columnar transposition $T_2$ parameterized by `transpositionKeys[1]`.
   *
   * Complexity:
   * - Time Complexity: $O(N + W_1 \log W_1 + W_2 \log W_2)$ where $N$ is fractionated digit count.
   * - Space Complexity: $O(N)$ auxiliary allocation for frozen output vectors.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of enciphered digits.
   * @throws {UnmappedNumberError} If any plaintext scalar cannot be mapped in the checkerboard.
   *
   * @example
   * ```typescript
   * const cipher = new EspionageCompositeMaster({ date, personalNumber, phrase, checkerboard, transpositionKeys });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a composite ciphertext digit vector back into plaintext character scalars.
   *
   * Inversion Pipeline Steps:
   * 1. Invert secondary columnar transposition: $V_1 = T_2^{-1}(C)$.
   * 2. Invert primary columnar transposition: $\mathbf{A} = T_1^{-1}(V_1)$.
   * 3. Regenerate lagged Fibonacci keystream $\mathbf{K}$ of length $|\mathbf{A}|$.
   * 4. Compute non-carrying mod 10 subtraction: $D_i = ((A_i - K_i) \pmod{10} + 10) \pmod{10}$.
   * 5. Invert straddling checkerboard: decodes digits $\mathbf{D}$ to recover original plaintext vector $P$.
   *
   * Complexity:
   * - Time Complexity: $O(N + W_1 \log W_1 + W_2 \log W_2)$ where $N = \text{ciphertext.length}$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of enciphered digits.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext ends with unfulfilled escape digit.
   * @throws {UnmappedNumberError} If any digit cannot be inverted through the checkerboard.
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
   * Complexity:
   * - Time Complexity: $O(N + W_1 \log W_1 + W_2 \log W_2)$.
   * - Space Complexity: $O(N)$ auxiliary allocation.
   *
   * @param input Numerical vector to encipher.
   * @returns Fresh frozen transformed numerical digit stream.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 13, 20]).map(v => ((v % 22) + 22) % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Generates a deterministic keystream of specified length using the lagged Fibonacci PRNG.
   *
   * Recurrence:
   * For $i \ge 10$: $K_i = (K_{i-1} + K_{i-10}) \pmod{10}$.
   *
   * @param length Desired number of keystream digits ($L \ge 0$).
   * @returns Deeply frozen array of keystream digits in $[0, 9]$.
   */
  generateKeystream(length: number): readonly number[];

  /**
   * Projects a single character scalar to its variable-length digit coordinate sequence.
   *
   * @param char Character scalar to look up in the straddling checkerboard.
   * @returns Frozen array of 1 digit (Row 0) or 2 digits (Row 1 or Row 2).
   * @throws {UnmappedNumberError} If character cannot be found in the checkerboard.
   */
  projectCharacter(char: number): readonly number[];

  /**
   * Inverts a 1-digit or 2-digit sequence back to its original character scalar.
   *
   * @param digits Coordinate digit sequence of length 1 or 2.
   * @returns Character scalar residing at designated checkerboard position.
   * @throws {VectorDimensionMismatchError} If digits length is not 1 or 2.
   * @throws {UnmappedNumberError} If digit coordinates are unmapped.
   */
  invertDigits(digits: readonly number[]): number;

  /**
   * Checks whether a character scalar is mapped in the checkerboard.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in checkerboard, false otherwise.
   */
  hasCharacter(char: number): boolean;

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param value Integer or real value to normalize.
   * @param modulus Modular ring base $m$ (defaults to configured modulus).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   */
  safeMod(value: number, modulus?: number): number;

  /**
   * Retrieves transposition key at given index ($0$ for $T_1$, $1$ for $T_2$) with negative indexing support.
   *
   * @param index Key index (0 or 1, negative values count backwards).
   * @returns Transposition key array or undefined if index out of bounds.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "EspionageCompositeMaster(date=19530913, personal=13, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration parameters.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the cipher configuration.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
