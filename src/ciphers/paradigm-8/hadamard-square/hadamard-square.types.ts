/**
 * @file hadamard-square.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/hadamard-square
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Hadamard Square Quad (Haka'ah Self-Multiplication), operating at Step 38
 * of the 50-step deciphering lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * - Hadamard Self-Product (Haka'ah Self):
 *   $$\mathbf{u} \odot \mathbf{u} = [u_0^2, u_1^2, \dots, u_{n-1}^2] \pmod m$$
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *   Canonically $m = 22$ for the classical Hebrew consonantal alphabet quotient ring $\mathbb{Z}/22\mathbb{Z}$.
 * - Modular Quadratic Residues & Square Roots:
 *   For any $c \in \mathbb{Z}/m\mathbb{Z}$, a scalar $r \in \mathbb{Z}/m\mathbb{Z}$ is a modular square root if:
 *   $$r^2 \equiv c \pmod m$$
 *   In $\mathbb{Z}/22\mathbb{Z}$, the principal square root is chosen as $\min(r, m - r) \in [0, 11]$.
 * - Unreduced Gematria Squaring:
 *   Element-wise squaring without modular reduction: $[u_0^2, u_1^2, \dots, u_{n-1}^2] \in \mathbb{N}^N$.
 *   Reversible for all non-negative integers via $\sqrt{x}$.
 */

/**
 * Configuration options governing the Hadamard Square cipher.
 */
export interface HadamardSquareConfig {
  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   * Defaults to 22 for classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly modulo?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector produced by Hadamard self-squaring.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by modular square root extraction.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete functional contract of HadamardSquare.
 */
export interface HadamardSquareInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: HadamardSquareConfig;

  /**
   * Modulus of the quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   */
  readonly modulo: number;

  /**
   * Total number of elements in the alphabet quotient ring ($m$).
   * Alias for `modulo`.
   */
  readonly length: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via modular Hadamard self-squaring.
   *
   * Formula:
   * $$c_i \equiv u_i^2 \pmod m$$
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector via principal modular square root extraction.
   *
   * Formula:
   * $$p_i = \min \{ r \in [0, m-1] \mid r^2 \equiv c_i \pmod m \}$$
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   * @throws {ConstraintUnsatisfiableError} If any ciphertext element is not a quadratic residue modulo $m$.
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
   * Encrypts plaintext via unreduced integer gematria squaring ($u_i^2$).
   *
   * @param plaintext Plaintext numerical vector.
   * @returns Deeply frozen unreduced squared numerical array.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   */
  encryptUnreduced(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts unreduced squared integer gematria values via exact integer square roots ($\sqrt{c_i}$).
   *
   * @param ciphertext Ciphertext numerical vector of perfect squares.
   * @returns Deeply frozen recovered integer vector.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   * @throws {ConstraintUnsatisfiableError} If any element is negative or not a perfect integer square.
   */
  decryptUnreduced(ciphertext: readonly number[]): readonly number[];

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
   * Computes the scalar square of an integer modulo $m$.
   *
   * Formula:
   * $$\text{square}(n) = \text{safeMod}(n^2, m)$$
   *
   * @param n Input integer scalar.
   * @returns Modular quadratic residue in $[0, m - 1]$.
   * @throws {UnmappedNumberError} If n is non-integer or non-finite.
   */
  square(n: number): number;

  /**
   * Computes the principal modular square root of a quadratic residue modulo $m$.
   *
   * @param c Quadratic residue scalar.
   * @returns Smallest non-negative modular root in $[0, \lfloor m/2 \rfloor]$.
   * @throws {UnmappedNumberError} If c is non-integer or non-finite.
   * @throws {ConstraintUnsatisfiableError} If c is not a quadratic residue modulo $m$.
   */
  squareRoot(c: number): number;

  /**
   * Determines whether a given scalar is a quadratic residue modulo $m$.
   *
   * @param c Scalar residue to inspect.
   * @returns True if a modular square root exists in $\mathbb{Z}/m\mathbb{Z}$.
   */
  hasSquareRoot(c: number): boolean;

  /**
   * Enumerates all distinct square roots of a residue modulo $m$.
   *
   * @param c Scalar residue to inspect.
   * @returns Deeply frozen array of all roots $r \in [0, m - 1]$ satisfying $r^2 \equiv c \pmod m$.
   */
  getSquareRoots(c: number): readonly number[];

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Optional ring modulus (defaults to instance modulo).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number;

  /**
   * Retrieves the square of the alphabet character at the specified index, supporting negative indices.
   *
   * @param index Zero-based or negative index offset.
   * @returns The modular square or undefined if out of range.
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
   * Generates a diagnostic ASCII matrix representation of the Hadamard squaring mappings.
   *
   * @param vector Optional vector to display alongside the alphabet squares.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding each alphabet character's square sequentially for $j \in [0, m-1]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
