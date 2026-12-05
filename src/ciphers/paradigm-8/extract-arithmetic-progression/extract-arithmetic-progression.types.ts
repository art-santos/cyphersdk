/**
 * @file extract-arithmetic-progression.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/extract-arithmetic-progression
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Extract Arithmetic Progression Quad (Dilug / ELS - Equidistant Letter Sequences),
 * operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * - Equidistant Letter Sequence (Dilug - דילוג):
 *   Characters are sampled across a text or vector along an arithmetic index sequence:
 *   $$I_n = a + n \cdot d, \quad n \in [0..k-1], \quad a = \text{startIndex}, d = \text{skipStep}$$
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *   Canonically $m = 22$ for the classical Hebrew consonantal alphabet quotient ring $\mathbb{Z}/22\mathbb{Z}$.
 * - Inversion & Roundtrip Algebraic Identity:
 *   Under permutation or bijective progression samplings (e.g. $d = 1$, $d = -1$, or $\gcd(|d|, N) = 1$ toroidal):
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

/**
 * Configuration options governing the Extract Arithmetic Progression cipher (Dilug / ELS).
 */
export interface ExtractArithmeticProgressionConfig {
  /**
   * Starting index $a \in \mathbb{Z}$ for the arithmetic progression.
   * Defaults to 0.
   *
   * @default 0
   */
  readonly startIndex?: number;

  /**
   * Skip interval step $d \in \mathbb{Z} \setminus \{0\}$.
   * Positive or negative non-zero step distance between consecutive sampled characters.
   * Defaults to 1.
   *
   * @default 1
   */
  readonly skipStep?: number;

  /**
   * Optional maximum number of elements $k \in \mathbb{N}_{\ge 1}$ to extract.
   * If omitted, extraction continues until boundary limits are reached or a full cycle is completed.
   */
  readonly maxCount?: number;

  /**
   * Whether to wrap indices toroidally (cyclically) around the vector length modulo $N$.
   * Defaults to false.
   *
   * @default false
   */
  readonly wrapToroidal?: boolean;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   * Defaults to 22 for classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly alphabetSize?: number;
}

/**
 * Encapsulates the immutable result of an encryption/extraction operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector sampled along the arithmetic progression.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption/inversion operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector reconstructed from the arithmetic progression.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete functional contract of ExtractArithmeticProgression.
 */
export interface ExtractArithmeticProgressionInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: ExtractArithmeticProgressionConfig;

  /**
   * Starting index $a$ for the arithmetic progression.
   */
  readonly startIndex: number;

  /**
   * Skip interval step $d \ne 0$ between consecutive sampled elements.
   */
  readonly skipStep: number;

  /**
   * Optional maximum count limit $k$ of elements to extract.
   */
  readonly maxCount?: number;

  /**
   * Whether toroidal cyclic wrapping modulo $N$ is enabled.
   */
  readonly wrapToroidal: boolean;

  /**
   * Order of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector by sampling along the progression.
   *
   * Mathematical Formula:
   * $$c_n = p_{I_n} \pmod m, \quad I_n = a + n \cdot d$$
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of sampled ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or non-finite.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector by scattering elements to progression coordinates.
   *
   * Mathematical Inversion:
   * Reconstructs $P$ such that $P[I_n] \equiv c_n \pmod m$.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext letter indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or non-finite.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh deeply frozen transformed numerical array.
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
   * Extracts elements from an input vector along the arithmetic progression sequence.
   *
   * @param input Input numerical vector.
   * @returns Deeply frozen array of extracted values.
   */
  extract(input: readonly number[]): readonly number[];

  /**
   * Computes the sequence of zero-based progression indices for a given vector length.
   *
   * @param length Length of the target vector.
   * @returns Deeply frozen array of progression indices.
   */
  getIndices(length: number): readonly number[];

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
   * Retrieves the progression index at the specified positional offset, supporting negative indices.
   *
   * @param index Positional offset.
   * @returns The progression index or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration state.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the arithmetic progression mapping.
   *
   * @param vector Optional sample vector to display alongside progression indices.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding each arithmetic progression index sequentially.
   */
  [Symbol.iterator](): Iterator<number>;
}
