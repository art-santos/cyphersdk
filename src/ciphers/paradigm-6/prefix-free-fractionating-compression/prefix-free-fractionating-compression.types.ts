/**
 * Configuration options and domain type contracts for Prefix Free Fractionating Compression Quad (Straddling Checkerboard).
 *
 * Mathematical Foundations:
 * The Straddling Checkerboard is a variable-length fractionating substitution device invented in the
 * early 20th century and famously refined in the Soviet espionage VIC cipher. It transforms alphabet
 * scalars into variable-length digit sequences such that high-frequency symbols compress into single
 * digits while less frequent symbols expand into two-digit pairs without requiring delimiters.
 *
 * Formal Checkerboard Geometry & Coordinate Projection:
 * A Straddling Checkerboard is defined by a grid $\mathcal{B}$ with 3 rows (Row 0, Row 1, Row 2) and
 * $C$ columns (typically $C = 10$, labeled $0, 1, \dots, C - 1$):
 *
 * 1. Escape Coordinates:
 * Row 0 contains two empty escape positions located at column indices $e_1, e_2 \in [0, C - 1]$ with $e_1 < e_2$.
 * The remaining $C - 2$ cells of Row 0 are populated with frequent plaintext character scalars.
 *
 * 2. Secondary Rows:
 * Row 1 and Row 2 are dense rows of length $C$, labeled by prefix digits $e_1$ and $e_2$ respectively:
 * - Row 1 maps positions via prefix $e_1$: $(e_1, c)$
 * - Row 2 maps positions via prefix $e_2$: $(e_2, c)$
 *
 * 3. Forward Transformation (Encryption):
 * Each plaintext character scalar $p$ is mapped to a digit coordinate sequence:
 * $$p \mapsto \begin{cases}
 * [c] & \text{if } p = \text{Row}_0[c], \quad c \ne e_1, e_2 \\
 * [e_1, c] & \text{if } p = \text{Row}_1[c] \\
 * [e_2, c] & \text{if } p = \text{Row}_2[c]
 * \end{cases}$$
 *
 * 4. Inverse Transformation (Decryption / Self-Synchronizing Property):
 * Given a stream of ciphertext digits $\mathbf{c} = (c_0, c_1, \dots)$, decoding proceeds sequentially:
 * - If $c_i \notin \{e_1, e_2\}$: Recover $p = \text{Row}_0[c_i]$, advance index $i \gets i + 1$.
 * - If $c_i = e_1$: Consume next digit $c_{i+1}$, recover $p = \text{Row}_1[c_{i+1}]$, advance $i \gets i + 2$.
 * - If $c_i = e_2$: Consume next digit $c_{i+1}$, recover $p = \text{Row}_2[c_{i+1}]$, advance $i \gets i + 2$.
 *
 * Because no symbol in Row 0 occupies columns $e_1$ or $e_2$, the code satisfies the prefix-free
 * (Kraft-McMillan) property and is uniquely and deterministically decodable without punctuation or delimiters.
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Residue Reduction:
 * When processing Hebrew alphabet characters or modular keys, input scalars are normalized using
 * canonical Euclidean ring normalization:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/prefix-free-fractionating-compression
 */

/**
 * Structural definition of a Straddling Checkerboard layout.
 */
export interface StraddlingCheckerboardDefinition {
  /**
   * First row containing frequent symbols and null escape placeholders.
   * Elements at indices `escapeIndices[0]` and `escapeIndices[1]` must be null.
   */
  readonly row0: readonly (number | null)[];

  /**
   * Two distinct column indices in `row0` acting as escape prefixes for `row1` and `row2`.
   */
  readonly escapeIndices: readonly [number, number];

  /**
   * Second row of characters, addressed by prefixing `escapeIndices[0]`.
   */
  readonly row1: readonly number[];

  /**
   * Third row of characters, addressed by prefixing `escapeIndices[1]`.
   */
  readonly row2: readonly number[];
}

/**
 * Configuration options record for PrefixFreeFractionatingCompression.
 */
export interface PrefixFreeCompressionConfig {
  /**
   * Straddling checkerboard layout definition containing rows and escape indices.
   */
  readonly board: StraddlingCheckerboardDefinition;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ for input normalization.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext digit vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing variable-length encoded digits.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext scalar vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered character scalars.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of PrefixFreeFractionatingCompression.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic prefix-free straddling checkerboard compression and decompression over character
 * vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface PrefixFreeFractionatingCompressionInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: PrefixFreeCompressionConfig;

  /**
   * Deeply frozen straddling checkerboard layout definition.
   */
  readonly board: StraddlingCheckerboardDefinition;

  /**
   * Resolved modular ring quotient modulus $m$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Two-element tuple specifying the escape prefix column indices $[e_1, e_2]$.
   */
  readonly escapeIndices: readonly [number, number];

  /**
   * Encrypts a plaintext numerical vector into a variable-length fractionated ciphertext digit stream.
   *
   * Transformation Rule:
   * Each plaintext scalar $p$ is mapped to a digit coordinate sequence:
   * $$p \mapsto \begin{cases}
   * [c] & \text{if } p = \text{Row}_0[c], \quad c \ne e_1, e_2 \\
   * [e_1, c] & \text{if } p = \text{Row}_1[c] \\
   * [e_2, c] & \text{if } p = \text{Row}_2[c]
   * \end{cases}$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext length, using $O(1)$ reverse lookup map.
   * - Space Complexity: $O(N)$ auxiliary allocation for the serialized digit stream.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of ciphertext digits.
   * @throws {UnmappedNumberError} If any character scalar is not found in the checkerboard.
   *
   * @example
   * ```typescript
   * const cipher = new PrefixFreeFractionatingCompression({ board });
   * const ciphertext = cipher.encrypt([0, 8]); // [0, 2, 0]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a variable-length ciphertext digit stream back into plaintext character scalars.
   *
   * Inversion Rule:
   * Iterates through the digit stream, checking whether each digit matches an escape index:
   * - If $c_i \notin \{e_1, e_2\}$: $p = \text{Row}_0[c_i]$, $i \gets i + 1$.
   * - If $c_i = e_1$: $p = \text{Row}_1[c_{i+1}]$, $i \gets i + 2$.
   * - If $c_i = e_2$: $p = \text{Row}_2[c_{i+1}]$, $i \gets i + 2$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \text{ciphertext.length}$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of encoded digits.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext ends with an unfulfilled escape prefix.
   * @throws {UnmappedNumberError} If any digit or column lookup is out of bounds or invalid.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([0, 2, 0]); // [0, 8]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N)$.
   * - Space Complexity: $O(N)$ auxiliary allocation.
   *
   * @param input Numerical vector to encipher.
   * @returns Fresh frozen transformed numerical digit stream.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([0, 8]).map(v => ((v % 22) + 22) % 22);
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
   * Projects a single character scalar to its variable-length digit coordinate sequence.
   *
   * @param char Character scalar to look up in the checkerboard.
   * @returns Frozen array of 1 digit (Row 0) or 2 digits (Row 1 or Row 2).
   * @throws {UnmappedNumberError} If character cannot be found in the checkerboard.
   *
   * @example
   * ```typescript
   * const digits = cipher.projectCharacter(8); // [2, 0]
   * ```
   */
  projectCharacter(char: number): readonly number[];

  /**
   * Inverts a 1-digit or 2-digit sequence back to its original character scalar.
   *
   * @param digits Coordinate digit sequence of length 1 or 2.
   * @returns Character scalar residing at the designated checkerboard position.
   * @throws {VectorDimensionMismatchError} If digits length is not 1 or 2.
   * @throws {UnmappedNumberError} If digit coordinates are out of bounds or unmapped.
   *
   * @example
   * ```typescript
   * const char = cipher.invertDigits([2, 0]); // 8
   * ```
   */
  invertDigits(digits: readonly number[]): number;

  /**
   * Checks whether a character scalar is mapped in the checkerboard.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in checkerboard (or as positive residue mod modulus), false otherwise.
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
   * Retrieves checkerboard row at given index with negative indexing support.
   *
   * @param index Row index (0 for row0, 1 for row1, 2 for row2, negative values count backwards).
   * @returns Row array or undefined if index is out of bounds.
   */
  at(index: number): readonly (number | null)[] | undefined;

  /**
   * Retrieves checkerboard cell at (row, col) with negative indexing support.
   *
   * @param row Row index (0..2 or negative backwards).
   * @param col Column index (0..C-1 or negative backwards).
   * @returns Cell scalar value, null for escape positions, or undefined if out of bounds.
   */
  at(row: number, col: number): number | null | undefined;

  /**
   * Overloaded row or cell access.
   */
  at(row: number, col?: number): readonly (number | null)[] | number | null | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "PrefixFreeFractionatingCompression(escapes=[2, 6], cols=10, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing board, escapeIndices, modulus, and cols.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the straddling checkerboard with column labels.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
