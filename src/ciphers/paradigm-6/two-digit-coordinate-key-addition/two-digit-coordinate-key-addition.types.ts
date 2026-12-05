/**
 * Configuration options and domain type contracts for Two Digit Coordinate Key Addition Quad (Nihilist Cipher).
 *
 * Mathematical Foundations:
 * The Nihilist cipher is an over-the-rainbow fractionating addition cipher employed by 19th-century
 * Russian revolutionaries (Nihilists) and later refined in classical cryptanalytic literature.
 * It combines Polybius square coordinate projection with keyed element-wise modular/integer addition.
 *
 * Formal Coordinate Projection & Key Addition Mapping:
 * Given a rectangular coordinate grid $\mathcal{G} \in \mathcal{M}_{R \times C}(\mathbb{Z})$ where
 * each cell contains a distinct alphabet symbol scalar $p$:
 *
 * 1. Coordinate Encoding:
 * Each plaintext character $p_i$ is mapped to its two-digit Polybius coordinate:
 * $$p_i \mapsto N(p_i) = 10 \cdot r_{p_i} + c_{p_i}$$
 * where $r_{p_i}$ is the row coordinate and $c_{p_i}$ is the column coordinate.
 * In canonical 1-based indexing, $r \in [1, R]$ and $c \in [1, C]$ producing two-digit numbers
 * in $11..55$ (for $5 \times 5$) or $11..66$ (for $6 \times 6$).
 *
 * 2. Key Coordinate Encoding:
 * A repeating keyword vector $\mathbf{k} = (k_0, \dots, k_{L-1})$ is similarly mapped via $\mathcal{G}$
 * to a repeating stream of two-digit key coordinates:
 * $$K_i = 10 \cdot r_{k_{i \pmod L}} + c_{k_{i \pmod L}}$$
 *
 * 3. Forward Transformation (Encryption):
 * Plaintext coordinates and key coordinates are added element-wise over $\mathbb{Z}$:
 * $$C_i = N(p_i) + K_i = (10 \cdot r_{p_i} + c_{p_i}) + (10 \cdot r_{k_{i \pmod L}} + c_{k_{i \pmod L}})$$
 *
 * 4. Inverse Transformation (Decryption):
 * Given ciphertext $C_i$ and key coordinate $K_i$:
 * $$N(p_i) = C_i - K_i$$
 * The row coordinate $r_{p_i} = \lfloor N(p_i) / 10 \rfloor$ and column coordinate
 * $c_{p_i} = N(p_i) \pmod{10}$ are extracted and looked up in $\mathcal{G}$:
 * $$p_i = \mathcal{G}[r_{p_i} - 1, c_{p_i} - 1]$$
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Residue Reduction:
 * Input characters and modular residues strictly adhere to canonical Euclidean normalization:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/two-digit-coordinate-key-addition
 */

/**
 * Coordinate pair representing zero-indexed [row, col] position in the grid.
 */
export type CoordinatePair = readonly [row: number, col: number];

/**
 * Configuration options record for TwoDigitCoordinateKeyAddition.
 */
export interface TwoDigitCoordinateConfig {
  /**
   * 2D rectangular grid containing character scalars.
   * Each row must contain exactly `cols` integer values.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Key vector containing keyword character scalars or direct coordinate numbers.
   * Repeating key schedule: $k_{i \pmod L}$.
   */
  readonly key: readonly number[];

  /**
   * Optional declared number of rows $R$ in the grid ($R \ge 1$).
   * Inferred from `grid.length` if omitted.
   */
  readonly rows?: number;

  /**
   * Optional declared number of columns $C$ in the grid ($C \ge 1$).
   * Inferred from `grid[0].length` if omitted.
   */
  readonly cols?: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ for input normalization.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;

  /**
   * Whether coordinates are 1-based (canonical Nihilist 11..55) or 0-based (00..44).
   *
   * @default true
   */
  readonly oneBased?: boolean;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing two-digit coordinate sums $C_i$.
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
 * Public domain interface defining the complete functional contract of TwoDigitCoordinateKeyAddition.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic two-digit Polybius coordinate addition and decryption over character vectors
 * while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface TwoDigitCoordinateKeyAdditionInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: TwoDigitCoordinateConfig;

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
   * Whether coordinate encoding uses 1-based indexing (default: true).
   */
  readonly oneBased: boolean;

  /**
   * Deeply frozen 2D array representation of the underlying coordinate grid.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Deeply frozen key vector.
   */
  readonly key: readonly number[];

  /**
   * Encrypts a plaintext numerical vector into a ciphertext coordinate-addition vector.
   *
   * Transformation Rule:
   * Each scalar $p_i$ is mapped to coordinate $N(p_i) = 10 \cdot r_{p_i} + c_{p_i}$.
   * Key element $k_{i \pmod L}$ is mapped to coordinate $K_i = 10 \cdot r_{k_i} + c_{k_i}$.
   * Ciphertext is the integer sum:
   * $$C_i = N(p_i) + K_i$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length, utilizing $O(1)$ coordinate hash lookup.
   * - Space Complexity: $O(N)$ auxiliary allocation for the frozen ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of coordinate sum scalars.
   * @throws {UnmappedNumberError} If any character cannot be mapped in the grid.
   *
   * @example
   * ```typescript
   * const cipher = new TwoDigitCoordinateKeyAddition({ grid: [[1, 2], [3, 4]], key: [1] });
   * const ciphertext = cipher.encrypt([1, 4]); // [22, 33]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext vector of coordinate sums back into plaintext character scalars.
   *
   * Inversion Rule:
   * Given ciphertext scalar $C_i$ and key coordinate $K_i = 10 \cdot r_{k_i} + c_{k_i}$:
   * $$N(p_i) = C_i - K_i$$
   * Extracts $r = \lfloor N(p_i) / 10 \rfloor$ and $c = N(p_i) \pmod{10}$, returning $\mathcal{G}[r, c]$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \text{ciphertext.length}$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of coordinate sums.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If recovered coordinates are out of bounds or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([22, 33]); // [1, 4]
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
   * @returns Fresh frozen transformed numerical coordinate-sum stream.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2]).map(v => ((v % 22) + 22) % 22);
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
   * Projects a single character scalar to its zero-indexed coordinate pair [row, col].
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen coordinate pair tuple [row, col].
   * @throws {UnmappedNumberError} If character is not found in grid.
   */
  projectCharacter(char: number): CoordinatePair;

  /**
   * Returns the two-digit coordinate number for a character scalar.
   *
   * @param char Character scalar.
   * @returns Two-digit coordinate integer (e.g. 11..55 or 00..44).
   * @throws {UnmappedNumberError} If character is not found in grid.
   */
  getCoordinateNumber(char: number): number;

  /**
   * Inverts a coordinate pair [row, col] back to its character scalar.
   *
   * @param row Zero-indexed row coordinate $r \in [0, R - 1]$.
   * @param col Zero-indexed column coordinate $c \in [0, C - 1]$.
   * @returns Character scalar residing at $\mathcal{G}[r, c]$.
   * @throws {UnmappedNumberError} If coordinate is out of bounds.
   */
  invertCoordinate(row: number, col: number): number;

  /**
   * Checks whether a character scalar is mapped in the grid.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in grid, false otherwise.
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
   * @returns Formatted summary string e.g. "TwoDigitCoordinateKeyAddition(rows=4, cols=4, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, oneBased, grid, and key.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid with coordinate labels.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
