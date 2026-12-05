/**
 * Configuration options and domain type contracts for Fractionated Coordinate Split 3D Quad (Trifid Cipher).
 *
 * Mathematical Foundations:
 * The Trifid Cipher was invented by French amateur cryptographer Félix Delastelle around 1902.
 * It generalizes the 2D Polybius/Bifid fractionation principle into a 3-dimensional tensor space $\mathcal{T}$,
 * establishing high-diffusion confusion and transposition over discrete alphabet symbol spaces mapped to a
 * 3D Cartesian cubic grid $\mathcal{G} \in \mathcal{M}_{L \times R \times C}(\mathbb{Z})$.
 *
 * Formal 3D Coordinate Fractionation & Serialization Mapping:
 * Given a cubic coordinate tensor $\mathcal{G}$ of dimensions $L \times R \times C$ (typically $3 \times 3 \times 3 = 27$ cells)
 * where each cell contains a distinct symbol scalar $p \in \mathbb{Z}/m\mathbb{Z}$:
 * $$\mathcal{G}: [0, L - 1] \times [0, R - 1] \times [0, C - 1] \to \mathcal{A}$$
 *
 * Forward Fractionation (Encryption):
 * 1. Plaintext $\mathbf{p} = (p_0, p_1, \dots, p_{N-1})$ is segmented into contiguous blocks of length $P$:
 *    $$\mathbf{B}_k = (p_{kP}, p_{kP+1}, \dots, p_{\min(kP+P-1, N-1)})$$
 * 2. Each character $p_i$ in block $\mathbf{B}_k$ of length $K \le P$ is projected into 3D coordinates $(l_i, r_i, c_i)$:
 *    $$\begin{pmatrix} l_0 & l_1 & \dots & l_{K-1} \\ r_0 & r_1 & \dots & r_{K-1} \\ c_0 & c_1 & \dots & c_{K-1} \end{pmatrix}$$
 * 3. Coordinates are serialized horizontally into a concatenated 1D stream of length $3K$:
 *    $$\mathbf{S}_k = (l_0, \dots, l_{K-1}, r_0, \dots, r_{K-1}, c_0, \dots, c_{K-1})$$
 * 4. The stream $\mathbf{S}_k$ is re-tripled into $K$ successive 3D coordinate triplets:
 *    $$(l'_j, r'_j, c'_j) = (\mathbf{S}_k[3j], \mathbf{S}_k[3j+1], \mathbf{S}_k[3j+2]) \quad \text{for } j \in [0, K - 1]$$
 * 5. Each triplet is inverted through the tensor $\mathcal{G}$ to synthesize ciphertext scalars:
 *    $$c'_j = \mathcal{G}[l'_j, r'_j, c'_j]$$
 *
 * Inverse Fractionation (Decryption):
 * 1. Ciphertext $\mathbf{c}$ is partitioned into contiguous blocks of length $P$.
 * 2. For each block of length $K$, symbols are projected to triplets $(l'_j, r'_j, c'_j)$ and serialized:
 *    $$\mathbf{S}_k = (l'_0, r'_0, c'_0, \dots, l'_{K-1}, r'_{K-1}, c'_{K-1})$$
 * 3. The original coordinate components are recovered by trifurcating $\mathbf{S}_k$ into 3 equal partitions of length $K$:
 *    $$\mathbf{l} = (S_0, \dots, S_{K-1}), \quad \mathbf{r} = (S_K, \dots, S_{2K-1}), \quad \mathbf{c} = (S_{2K}, \dots, S_{3K-1})$$
 * 4. Successive triplets $(l_i, r_i, c_i)$ are queried in tensor $\mathcal{G}$:
 *    $$p_i = \mathcal{G}[l_i, r_i, c_i]$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction:
 * Ring normalization strictly applies canonical Euclidean residue reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/fractionated-coordinate-split-3d
 */

/**
 * 3D coordinate triplet representing [layer, row, col] position within the cubic tensor.
 */
export type CoordinateTriplet = readonly [layer: number, row: number, col: number];

/**
 * Configuration options record for FractionatedCoordinateSplit3D.
 */
export interface Fractionated3DConfig {
  /**
   * 3D cubic tensor containing character scalars.
   * Must have equal dimensions across all axes: $L \times R \times C$ with $L === R === C$.
   */
  readonly cube: readonly (readonly (readonly number[])[])[];

  /**
   * Period block size $P$ for coordinate fractionation grouping ($P \ge 1$).
   */
  readonly period: number;

  /**
   * Declared number of layers $L$ in the cube ($L \ge 1$).
   */
  readonly layers?: number;

  /**
   * Declared number of rows $R$ in the cube ($R \ge 1$).
   */
  readonly rows?: number;

  /**
   * Declared number of columns $C$ in the cube ($C \ge 1$).
   */
  readonly cols?: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by 3D encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing fractionated cipher scalars.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by 3D decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered character scalars.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of FractionatedCoordinateSplit3D.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic 3D coordinate split, block fractionation, serialization, and re-tripling
 * over character vectors while strictly preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface FractionatedCoordinateSplit3DInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: Fractionated3DConfig;

  /**
   * Period block size $P$ for fractionation.
   */
  readonly period: number;

  /**
   * Number of layers in the coordinate cube ($L \ge 1$).
   */
  readonly layers: number;

  /**
   * Number of rows in each layer of the coordinate cube ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Number of columns in each row of the coordinate cube ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Resolved modular ring quotient modulus $m$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Immutable 3D array representation of the underlying coordinate cubic tensor.
   */
  readonly cube: readonly (readonly (readonly number[])[])[];

  /**
   * Encrypts a plaintext numerical vector into a 3D fractionated ciphertext vector.
   *
   * Transformation Rule:
   * Plaintext is partitioned into blocks of length $P$. Within each block of length $K$:
   * $$[p_0..p_{K-1}] \to \begin{pmatrix} l_0 & \dots & l_{K-1} \\ r_0 & \dots & r_{K-1} \\ c_0 & \dots & c_{K-1} \end{pmatrix} \to [l_0..l_{K-1}, r_0..r_{K-1}, c_0..c_{K-1}] \to [p'_0..p'_{K-1}]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length, utilizing $O(1)$ cube and coordinate lookups.
   * - Space Complexity: $O(N)$ auxiliary allocation for the ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of fractionated ciphertext scalars.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the cube.
   *
   * @example
   * ```typescript
   * const cipher = new FractionatedCoordinateSplit3D({ cube: [[[0, 1], [2, 3]], [[4, 5], [6, 7]]], period: 2 });
   * const ciphertext = cipher.encrypt([0, 7]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a 3D fractionated ciphertext vector back into plaintext character scalars.
   *
   * Inversion Rule:
   * Ciphertext is partitioned into blocks of length $P$. Within each block of length $K$:
   * $$[p'_0..p'_{K-1}] \to [l'_0, r'_0, c'_0, \dots, l'_{K-1}, r'_{K-1}, c'_{K-1}] \to \begin{pmatrix} l_0 & \dots & l_{K-1} \\ r_0 & \dots & r_{K-1} \\ c_0 & \dots & c_{K-1} \end{pmatrix} \to [p_0..p_{K-1}]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of fractionated ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If any ciphertext character is non-integer or unmapped in the cube.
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
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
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
   * Projects a single character scalar to its 3D coordinate triplet [layer, row, col].
   *
   * @param char Character scalar to look up in the cube.
   * @returns Frozen coordinate triplet tuple [layer, row, col].
   * @throws {UnmappedNumberError} If character is not found in cube.
   */
  projectCharacter(char: number): CoordinateTriplet;

  /**
   * Inverts a 3D coordinate triplet [layer, row, col] back to its character scalar.
   *
   * @param layer Zero-indexed layer coordinate $l \in [0, L - 1]$.
   * @param row Zero-indexed row coordinate $r \in [0, R - 1]$.
   * @param col Zero-indexed column coordinate $c \in [0, C - 1]$.
   * @returns Character scalar residing at $\mathcal{G}[l, r, c]$.
   * @throws {UnmappedNumberError} If coordinate is out of bounds.
   */
  invertCoordinate(layer: number, row: number, col: number): number;

  /**
   * Checks whether a character scalar is mapped in the cube.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in cube, false otherwise.
   */
  hasCharacter(char: number): boolean;

  /**
   * Checks whether a 3D coordinate triplet falls within valid cube dimensions.
   *
   * @param layer Layer index.
   * @param row Row index.
   * @param col Column index.
   * @returns True if $0 \le layer < L$, $0 \le row < R$, and $0 \le col < C$, false otherwise.
   */
  hasCoordinate(layer: number, row: number, col: number): boolean;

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
   * Retrieves cube layer at given index with negative indexing support.
   *
   * @param layer Layer index (negative values count backwards from $L$).
   * @returns 2D layer matrix or undefined if index is out of bounds.
   */
  at(layer: number): readonly (readonly number[])[] | undefined;

  /**
   * Retrieves cube row at (layer, row) with negative indexing support.
   *
   * @param layer Layer index (negative values count backwards from $L$).
   * @param row Row index (negative values count backwards from $R$).
   * @returns Row vector or undefined if index is out of bounds.
   */
  at(layer: number, row: number): readonly number[] | undefined;

  /**
   * Retrieves cube cell at (layer, row, col) with negative indexing support.
   *
   * @param layer Layer index (negative values count backwards from $L$).
   * @param row Row index (negative values count backwards from $R$).
   * @param col Column index (negative values count backwards from $C$).
   * @returns Cell scalar value or undefined if out of bounds.
   */
  at(layer: number, row: number, col: number): number | undefined;

  /**
   * Overloaded layer, row, or cell access.
   */
  at(
    layer: number,
    row?: number,
    col?: number
  ): readonly (readonly number[])[] | readonly number[] | number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "FractionatedCoordinateSplit3D(period=3, layers=3, rows=3, cols=3, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing period, layers, rows, cols, modulus, and cube.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of all layers in the coordinate cube.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
