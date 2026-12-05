/**
 * @file boustrophedon-triads.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/boustrophedon-triads
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Boustrophedon Triads Quad (Shem HaMephorash / 72-Triad Formation), operating at Step 38
 * of the 50-step deciphering lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Invariants:
 * - Sacred Triad Space: Three parallel verses $\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3 \in (\mathbb{Z}/m\mathbb{Z})^L$,
 *   canonically $L = 72$ for the Shem HaMephorash derived from Exodus 14:19-21.
 * - Boustrophedon Ribbon Reversal:
 *   Row 1 is read forward ($0 \dots L-1$).
 *   Row 2 is read in reverse / boustrophedon order ($L-1 \dots 0$).
 *   Row 3 is read forward ($0 \dots L-1$).
 * - Matrix Formulation:
 *   $$M = \begin{pmatrix} v_1[0] & v_1[1] & \dots & v_1[L-1] \\ v_2[L-1] & v_2[L-2] & \dots & v_2[0] \\ v_3[0] & v_3[1] & \dots & v_3[L-1] \end{pmatrix} \in (\mathbb{Z}/m\mathbb{Z})^{3 \times L}$$
 * - Triad Extraction:
 *   $$\text{Triad}_j = M[:, j] = \begin{pmatrix} v_1[j] \\ v_2[L - 1 - j] \\ v_3[j] \end{pmatrix}, \quad j \in [0, L-1]$$
 * - Linearized Triad Keystream:
 *   $$\mathbf{k} = \operatorname{vec}(M^T) = (v_1[0], v_2[L-1], v_3[0], v_1[1], v_2[L-2], v_3[1], \dots, v_1[L-1], v_2[0], v_3[L-1]) \in (\mathbb{Z}/m\mathbb{Z})^{3L}$$
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Residue Reduction:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 * - Additive Keystream Enciphering:
 *   $$c_i \equiv (p_i + k_{i \pmod{3L}}) \pmod m$$
 * - Deciphering Inversion:
 *   $$p_i \equiv (c_i - k_{i \pmod{3L}}) \pmod m$$
 * - Roundtrip Algebraic Identity:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

/**
 * Three-letter vertical column triad extracted from the boustrophedon matrix.
 * Represents a single Shem HaMephorash name component:
 * `[verse1[j], verse2[L - 1 - j], verse3[j]]`.
 */
export type TriadRecord = readonly [number, number, number];

/**
 * Configuration options governing the Boustrophedon Triads cipher (Shem HaMephorash).
 */
export interface BoustrophedonTriadsConfig {
  /**
   * First verse vector $\mathbf{v}_1 \in (\mathbb{Z}/m\mathbb{Z})^L$, read in forward orientation ($0 \dots L-1$).
   * Canonically Exodus 14:19 ($L = 72$).
   */
  readonly verse1: readonly number[];

  /**
   * Second verse vector $\mathbf{v}_2 \in (\mathbb{Z}/m\mathbb{Z})^L$, read in reverse/boustrophedon orientation ($L-1 \dots 0$).
   * Canonically Exodus 14:20 ($L = 72$).
   */
  readonly verse2: readonly number[];

  /**
   * Third verse vector $\mathbf{v}_3 \in (\mathbb{Z}/m\mathbb{Z})^L$, read in forward orientation ($0 \dots L-1$).
   * Canonically Exodus 14:21 ($L = 72$).
   */
  readonly verse3: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   * Defaults to 22 for classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly alphabetSize?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector enciphered via boustrophedon triad keystream addition.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered via boustrophedon triad keystream subtraction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete functional contract of BoustrophedonTriads.
 */
export interface BoustrophedonTriadsInterface extends Iterable<TriadRecord> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: BoustrophedonTriadsConfig;

  /**
   * Immutable first verse vector $\mathbf{v}_1$.
   */
  readonly verse1: readonly number[];

  /**
   * Immutable second verse vector $\mathbf{v}_2$.
   */
  readonly verse2: readonly number[];

  /**
   * Immutable third verse vector $\mathbf{v}_3$.
   */
  readonly verse3: readonly number[];

  /**
   * Immutable collection of all $L$ vertical triad columns.
   */
  readonly triads: readonly TriadRecord[];

  /**
   * Linearized keystream vector formed by flattening the $L$ triads in sequence (length $3L$).
   */
  readonly keyStream: readonly number[];

  /**
   * Number of triads $L$ (length of each verse vector).
   */
  readonly length: number;

  /**
   * Total count of vertical triads ($L$). Alias for `length`.
   */
  readonly triadCount: number;

  /**
   * Total number of letters across all triads ($3L$).
   */
  readonly totalLetters: number;

  /**
   * Order of the modular alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Retrieves all vertical triads as a deeply frozen array.
   *
   * @returns Deeply frozen array of $L$ triad tuples `[v1, v2_rev, v3]`.
   */
  getTriads(): readonly TriadRecord[];

  /**
   * Retrieves a single triad tuple at the specified zero-indexed column position $j \in [0, L-1]$.
   *
   * @param index Column index $j$ in $[0, L-1]$.
   * @returns Deeply frozen triad tuple `[v1[j], v2[L-1-j], v3[j]]`.
   * @throws {VectorDimensionMismatchError} If index is out of bounds or non-integer.
   */
  getTriadAt(index: number): TriadRecord;

  /**
   * Generates or extracts the linearized triad keystream of the requested length.
   * If length is omitted, returns the canonical $3L$ keystream vector.
   *
   * @param length Optional length of keystream to generate.
   * @returns Deeply frozen numerical keystream array.
   */
  getKeyStream(length?: number): readonly number[];

  /**
   * Retrieves the triad at the specified index, supporting negative indices.
   *
   * @param index Zero-based or negative index offset.
   * @returns The TriadRecord or undefined if out of range.
   */
  at(index: number): TriadRecord | undefined;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via triad keystream addition.
   *
   * Formula:
   * $$c_i \equiv (p_i + k_{i \pmod{3L}}) \pmod m$$
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector via triad keystream subtraction.
   *
   * Formula:
   * $$p_i \equiv (c_i - k_{i \pmod{3L}}) \pmod m$$
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical array.
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Optional ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration and triad statistics.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the Shem HaMephorash boustrophedon triads.
   *
   * @param vector Optional vector to display alongside triads.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding each `TriadRecord` sequentially for $j \in [0, L-1]$.
   */
  [Symbol.iterator](): Iterator<TriadRecord>;
}
