/**
 * Configuration options and domain type contracts for Coordinate Pulse Encoding Quad (Tap Code).
 *
 * Mathematical Foundations:
 * The Tap Code (often known as Prison Polybius or Coordinate Pulse Encoding) is a coordinate-based
 * acoustic/visual fractionation signaling system historically utilized by prisoners (e.g., Vietnam War POWs)
 * to communicate through cell walls by discreet tapping sequences.
 *
 * Formal Discrete Coordinate-to-Pulse Mapping:
 * Given a rectangular coordinate grid $\mathcal{G} \in \mathcal{M}_{R \times C}(\mathbb{Z})$ where
 * each cell contains a distinct alphabet symbol scalar $p \in \mathbb{Z}/m\mathbb{Z}$:
 * $$\mathcal{G}: [0, R - 1] \times [0, C - 1] \to \mathcal{A}$$
 *
 * Forward Pulse Encoding (Encryption):
 * 1. Plaintext character $p_i$ is mapped to its unique Cartesian grid coordinates $(r_i, c_i)$ where
 *    $r_i \in [0, R - 1]$ and $c_i \in [0, C - 1]$ such that $\mathcal{G}[r_i, c_i] = p_i$.
 * 2. The coordinate indices are transformed into 1-based discrete pulse (tap) counts:
 *    $$T_{\text{row}}(p_i) = r_i + 1, \quad T_{\text{col}}(p_i) = c_i + 1$$
 * 3. In serialized numerical stream representation, a plaintext vector $\mathbf{p} = (p_0, p_1, \dots, p_{N-1})$
 *    expands into an alternating sequence of row and column tap counts of length $2N$:
 *    $$\mathbf{c} = (T_{\text{row}}(p_0), T_{\text{col}}(p_0), T_{\text{row}}(p_1), T_{\text{col}}(p_1), \dots, T_{\text{row}}(p_{N-1}), T_{\text{col}}(p_{N-1}))$$
 * 4. In temporal pulse-train format, each character emits discrete pulse trains separated by pauses:
 *    $$p_i \mapsto (r_i + 1) \text{ pulses} \mathbin{\Vert} \text{PAUSE} \mathbin{\Vert} (c_i + 1) \text{ pulses}$$
 *
 * Inverse Pulse Decoding (Decryption):
 * Given an even-length ciphertext vector $\mathbf{c}$ of length $2N$:
 * 1. Consecutive pairs $(T_{\text{row}}, T_{\text{col}})$ are converted back to zero-indexed grid coordinates:
 *    $$r_i = T_{\text{row}}(p_i) - 1, \quad c_i = T_{\text{col}}(p_i) - 1$$
 * 2. Recovered coordinates are queried in grid $\mathcal{G}$ to restore the plaintext scalar:
 *    $$p_i = \mathcal{G}[r_i, c_i]$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction:
 * All character transformations and negative shift inputs strictly adhere to Euclidean residue normalization:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/coordinate-pulse-encoding
 */

/**
 * Coordinate pair representing zero-indexed [row, col] position in the grid.
 */
export type CoordinatePair = readonly [row: number, col: number];

/**
 * Pulse pair structure containing 1-based discrete tap counts for row and column coordinates.
 */
export interface PulsePair {
  /**
   * 1-based discrete row tap count: $T_{\text{row}} = r + 1 \in [1, R]$.
   */
  readonly rowTaps: number;

  /**
   * 1-based discrete column tap count: $T_{\text{col}} = c + 1 \in [1, C]$.
   */
  readonly colTaps: number;
}

/**
 * Configuration options record for CoordinatePulseEncoding.
 */
export interface CoordinatePulseConfig {
  /**
   * 2D rectangular grid containing character scalars.
   * If omitted, defaults to canonical 5x5 Polybius alphabet matrix.
   */
  readonly grid?: readonly (readonly number[])[];

  /**
   * Declared number of rows $R$ in the grid ($R \ge 1$).
   * Inferred from `grid.length` if omitted.
   */
  readonly rows?: number;

  /**
   * Declared number of columns $C$ in the grid ($C \ge 1$).
   * Inferred from `grid[0].length` if omitted.
   */
  readonly cols?: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;

  /**
   * Optional pause token value used when generating temporal pulse streams.
   *
   * @default 0
   */
  readonly pauseToken?: number;

  /**
   * Optional letter separator pause token used in temporal pulse streams.
   *
   * @default -1
   */
  readonly letterPauseToken?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing serialized 1-based tap count pairs:
   * $[T_{\text{row}, 0}, T_{\text{col}, 0}, T_{\text{row}, 1}, T_{\text{col}, 1}, \dots]$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered character scalars.
   */
  readonly plaintext: readonly number[];
}

/**
 * Result contract encapsulating the expanded temporal discrete pulse stream.
 */
export interface PulseStreamResult {
  /**
   * Discrete temporal pulse stream containing tap markers and pause tokens:
   * e.g., $[1, 1, \dots, \text{pauseToken}, 1, 1, \dots, \text{letterPauseToken}]$.
   */
  readonly pulses: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of CoordinatePulseEncoding.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * converting character scalars into discrete 1-based coordinate pulse counts and acoustic pulse trains
 * while strictly preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface CoordinatePulseEncodingInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: CoordinatePulseConfig;

  /**
   * Deeply frozen immutable 2D grid matrix.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Number of rows in the coordinate grid ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Number of columns in the coordinate grid ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Resolved modular ring quotient modulus $m$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Resolved intra-character pause token value (defaults to 0).
   */
  readonly pauseToken: number;

  /**
   * Resolved inter-character pause token value (defaults to -1).
   */
  readonly letterPauseToken: number;

  /**
   * Encrypts a plaintext numerical vector into a linearized 1-based tap count stream.
   *
   * Transformation Rule:
   * Each scalar $p_i$ is mapped to coordinate $(r_i, c_i)$ and converted to 1-based tap counts:
   * $$p_i \mapsto (r_i + 1, c_i + 1)$$
   * Linearized vector:
   * $$\mathbf{c} = [r_0 + 1, c_0 + 1, r_1 + 1, c_1 + 1, \dots, r_{N-1} + 1, c_{N-1} + 1]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length, via $O(1)$ coordinate hash lookup.
   * - Space Complexity: $O(2N)$ auxiliary allocation for the serialized tap count vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of serialized 1-based tap count pairs.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the grid.
   *
   * @example
   * ```typescript
   * const cipher = new CoordinatePulseEncoding({ grid: [[1, 2], [3, 4]] });
   * const taps = cipher.encrypt([1, 4]); // [1, 1, 2, 2]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a linearized 1-based tap count stream back into plaintext character scalars.
   *
   * Inversion Rule:
   * Consumes consecutive tap count pairs $(T_{\text{row}, i}, T_{\text{col}, i})$:
   * $$r_i = T_{\text{row}, i} - 1, \quad c_i = T_{\text{col}, i} - 1$$
   * $$p_i = \mathcal{G}[r_i, c_i]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \text{ciphertext.length} / 2$, via $O(1)$ grid matrix indexing.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of serialized 1-based tap count pairs. Length must be even.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext length is odd.
   * @throws {UnmappedNumberError} If any tap count is out of bounds $[1, R] \times [1, C]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([1, 1, 2, 2]); // [1, 4]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N)$.
   * - Space Complexity: $O(2N)$ auxiliary allocation.
   *
   * @param input Numerical vector to transform into coordinate pulses.
   * @returns Fresh frozen transformed numerical tap count stream.
   *
   * @example
   * ```typescript
   * const taps = cipher.transform([1, 2]).map(t => t * 2);
   * ```
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext tap count vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Linearized tap count vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Projects a single character scalar to its 1-based pulse pair { rowTaps, colTaps }.
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen PulsePair containing rowTaps and colTaps.
   * @throws {UnmappedNumberError} If character is not found in grid.
   *
   * @example
   * ```typescript
   * const { rowTaps, colTaps } = cipher.projectCharacter(13);
   * ```
   */
  projectCharacter(char: number): PulsePair;

  /**
   * Inverts a 1-based pulse pair back to its character scalar.
   *
   * @param rowTaps 1-based row tap count $T_{\text{row}} \in [1, R]$.
   * @param colTaps 1-based column tap count $T_{\text{col}} \in [1, C]$.
   * @returns Character scalar residing at $\mathcal{G}[rowTaps - 1, colTaps - 1]$.
   * @throws {UnmappedNumberError} If tap counts are out of valid range $[1, R] \times [1, C]$.
   *
   * @example
   * ```typescript
   * const val = cipher.invertPulses(1, 2);
   * ```
   */
  invertPulses(rowTaps: number, colTaps: number): number;

  /**
   * Converts a plaintext vector into a sequence of structured `PulsePair` records.
   *
   * @param plaintext Immutable numerical array of plaintext character scalars.
   * @returns Deeply frozen array of PulsePair objects.
   *
   * @example
   * ```typescript
   * const pairs = cipher.toPulsePairs([1, 13]);
   * // [{ rowTaps: 1, colTaps: 1 }, { rowTaps: 1, colTaps: 2 }]
   * ```
   */
  toPulsePairs(plaintext: readonly number[]): readonly PulsePair[];

  /**
   * Decodes an array of structured `PulsePair` records back into plaintext character scalars.
   *
   * @param pulsePairs Array of PulsePair records.
   * @returns Deeply frozen array of recovered plaintext character scalars.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.fromPulsePairs([{ rowTaps: 1, colTaps: 1 }]);
   * ```
   */
  fromPulsePairs(pulsePairs: readonly PulsePair[]): readonly number[];

  /**
   * Generates a temporal discrete pulse train stream with explicit tap markers and pause tokens.
   *
   * Mathematical Model:
   * For each character $p_i$, emits $T_{\text{row}}(p_i)$ unit pulses (value 1), followed by
   * an intra-character pause token, followed by $T_{\text{col}}(p_i)$ unit pulses (value 1).
   * Successive characters are demarcated by an inter-character pause token.
   *
   * @param plaintext Plaintext numerical vector.
   * @param pauseToken Optional overriding intra-character pause token (defaults to this.pauseToken).
   * @param letterPauseToken Optional overriding inter-character pause token (defaults to this.letterPauseToken).
   * @returns Deeply frozen numerical stream representing the discrete temporal pulse train.
   *
   * @example
   * ```typescript
   * const pulseTrain = cipher.toPulseStream([1]); // [1, 0, 1]
   * ```
   */
  toPulseStream(
    plaintext: readonly number[],
    pauseToken?: number,
    letterPauseToken?: number
  ): readonly number[];

  /**
   * Recovers plaintext character scalars from a temporal discrete pulse train stream.
   *
   * @param stream Discrete temporal pulse stream containing tap markers and pause tokens.
   * @param pauseToken Optional overriding intra-character pause token.
   * @param letterPauseToken Optional overriding inter-character pause token.
   * @returns Deeply frozen array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If pulse counts cannot be parsed or are invalid.
   */
  fromPulseStream(
    stream: readonly number[],
    pauseToken?: number,
    letterPauseToken?: number
  ): readonly number[];

  /**
   * Checks whether a character scalar exists within the grid mapping.
   *
   * @param char Character scalar to check.
   * @returns True if character is mapped in grid, false otherwise.
   */
  hasCharacter(char: number): boolean;

  /**
   * Checks whether a 1-based pulse tap count pair falls within valid grid dimensions.
   *
   * @param rowTaps 1-based row tap count.
   * @param colTaps 1-based column tap count.
   * @returns True if $1 \le rowTaps \le R$ and $1 \le colTaps \le C$, false otherwise.
   */
  hasPulses(rowTaps: number, colTaps: number): boolean;

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param value Real or integer number.
   * @param modulus Modular ring base $m$ (defaults to configured modulus).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(value: number, modulus?: number): number;

  /**
   * Retrieves grid row at given index with negative indexing support.
   *
   * @param index Row index (negative values count backwards from $R$).
   * @returns Row array or undefined if index is out of bounds.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Retrieves grid cell at (row, col) with negative indexing support.
   *
   * @param row Row index (negative values count backwards from $R$).
   * @param col Column index (negative values count backwards from $C$).
   * @returns Cell scalar value or undefined if out of bounds.
   */
  at(row: number, col: number): number | undefined;

  /**
   * Overloaded row or cell access.
   */
  at(row: number, col?: number): readonly number[] | number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "CoordinatePulseEncoding(rows=5, cols=5, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, pauseToken, letterPauseToken, and grid.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid with tap annotations.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
