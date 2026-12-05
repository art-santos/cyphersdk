/**
 * @file inner-product.types.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/inner-product
 * @description
 * Strict TypeScript type contracts, configurations, and interfaces for the
 * Inner Product Quad (Haka'ah Dot Product / Bilinear Dot Product), operating at Step 38
 * of the 50-step deciphering lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * - Bilinear Dot Product (Haka'ah Dot Product):
 *   $$\mathbf{u} \cdot \mathbf{v} = \sum_{j=0}^{n-1} u_j v_j \pmod m$$
 * - Unreduced Scalar Contraction:
 *   $$\mathbf{u} \cdot \mathbf{v} = \sum_{j=0}^{n-1} u_j v_j \in \mathbb{Z}$$
 * - Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic:
 *   $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *   Canonically $m = 22$ for the classical Hebrew consonantal alphabet quotient ring $\mathbb{Z}/22\mathbb{Z}$.
 * - Modular Multiplication & Coprime Inversion:
 *   For any coprime multiplier $k$ where $\gcd(k, m) = 1$, there exists a unique modular inverse $k^{-1}$:
 *   $$k \cdot k^{-1} \equiv 1 \pmod m$$
 * - Roundtrip Algebraic Identity:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

/**
 * Configuration options governing the Inner Product cipher (Haka'ah Dot Product).
 */
export interface InnerProductConfig {
  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   * Defaults to 22 for classical Hebrew consonantal alphabet.
   *
   * @default 22
   */
  readonly modulo?: number;

  /**
   * Optional reference or key vector $\mathbf{v}$ for bilinear operations and modular transformation.
   * When provided, must contain non-negative integers or elements in $[0, m - 1]$.
   */
  readonly vector?: readonly number[];

  /**
   * Optional alias for `vector`.
   */
  readonly keyVector?: readonly number[];

  /**
   * Modular scale factor / multiplier $k$ satisfying $\gcd(k, m) = 1$ for linear vector transformation.
   * Defaults to 1 (identity transformation) if unspecified.
   *
   * @default 1
   */
  readonly multiplier?: number;
}

/**
 * Encapsulates the immutable result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector produced by inner product modular transformation.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulates the immutable result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector recovered by modular inverse transformation.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete functional contract of InnerProduct.
 */
export interface InnerProductInterface extends Iterable<number> {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: InnerProductConfig;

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
   * Optional immutable reference or key vector configured on the instance.
   */
  readonly vector: readonly number[] | undefined;

  /**
   * Active coprime multiplier scalar $k \in \mathbb{Z}/m\mathbb{Z}$.
   */
  readonly multiplier: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * When a key vector $\mathbf{v}$ is configured:
   * $$c_i \equiv (p_i \cdot v_{i \pmod L}) \pmod m$$
   * When no key vector is configured:
   * $$c_i \equiv (p_i \cdot k) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const cipher = new InnerProduct({ modulo: 22 });
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * When a key vector $\mathbf{v}$ is configured:
   * $$p_i \equiv (c_i \cdot v_{i \pmod L}^{-1}) \pmod m$$
   * When no key vector is configured:
   * $$p_i \equiv (c_i \cdot k^{-1}) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   * @throws {ConstraintUnsatisfiableError} If a multiplier element has no modular inverse.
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
   * Computes the scalar bilinear dot product of two vectors under modular reduction.
   *
   * Formula:
   * $$\mathbf{u} \cdot \mathbf{v} = \sum_{j=0}^{n-1} u_j v_j \pmod m$$
   *
   * If `v` is omitted:
   * - If instance `vector` is configured, uses instance `vector` (asserting dimension match).
   * - Otherwise, computes self dot product $\mathbf{u} \cdot \mathbf{u} = \sum_{j=0}^{n-1} u_j^2 \pmod m$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector dimension.
   * - Space Complexity: $O(1)$ scalar accumulator.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @param modulo Optional override for modular reduction order.
   * @returns Scalar dot product residue in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If vectors differ in dimension or if input is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const dot = cipher.dotProduct([1, 2, 3], [4, 5, 6]); // (4 + 10 + 18) % 22 = 10
   * ```
   */
  dotProduct(
    u: readonly number[],
    v?: readonly number[],
    modulo?: number
  ): number;

  /**
   * Alias for `dotProduct`.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @param modulo Optional override for modular reduction order.
   * @returns Scalar dot product residue in $[0, m - 1]$.
   */
  innerProduct(
    u: readonly number[],
    v?: readonly number[],
    modulo?: number
  ): number;

  /**
   * Computes the unreduced integer scalar dot product of two vectors over $\mathbb{Z}$.
   *
   * Formula:
   * $$\mathbf{u} \cdot \mathbf{v} = \sum_{j=0}^{n-1} u_j v_j \in \mathbb{Z}$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector dimension.
   * - Space Complexity: $O(1)$ scalar accumulator.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @returns Unreduced integer scalar dot product.
   * @throws {VectorDimensionMismatchError} If vectors differ in dimension or if input is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const dot = cipher.dotProductUnreduced([1, 2, 3], [4, 5, 6]); // 4 + 10 + 18 = 32
   * ```
   */
  dotProductUnreduced(u: readonly number[], v?: readonly number[]): number;

  /**
   * Computes the bilinear form product $\mathbf{u}^T M \mathbf{v}$ or standard scalar contraction $\mathbf{u} \cdot \mathbf{v} \pmod m$.
   * Alias for `dotProduct`.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @param modulo Optional override for modular reduction order.
   * @returns Modular scalar residue.
   */
  bilinearProduct(
    u: readonly number[],
    v?: readonly number[],
    modulo?: number
  ): number;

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
   * Computes the modular multiplicative inverse $a^{-1} \pmod m$ via the Extended Euclidean Algorithm.
   *
   * @param a Scalar value.
   * @param m Optional ring modulus (defaults to instance modulo).
   * @returns Unique inverse $a^{-1} \in [1, m - 1]$ such that $(a \cdot a^{-1}) \equiv 1 \pmod m$.
   * @throws {ConstraintUnsatisfiableError} If $\gcd(a, m) \ne 1$.
   */
  modularInverse(a: number, m?: number): number;

  /**
   * Checks whether a scalar $a$ is coprime to the ring modulus $m$ ($\gcd(a, m) = 1$).
   *
   * @param a Scalar value to test.
   * @param m Optional ring modulus (defaults to instance modulo).
   * @returns True if $\gcd(a, m) = 1$.
   */
  isCoprime(a: number, m?: number): boolean;

  /**
   * Retrieves the modular transformation of the alphabet character at the specified index,
   * supporting negative index offsets.
   *
   * @param index Zero-based or negative index offset in alphabet ring.
   * @returns Transformed residue or undefined if out of range $[-m, m - 1]$.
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
   * Generates a diagnostic ASCII matrix representation of the Inner Product dot product and vector mappings.
   *
   * @param vector Optional vector to display mapped against alphabet indices.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string;

  /**
   * Native iterator yielding each alphabet character's transformation sequentially for $j \in [0, m - 1]$.
   */
  [Symbol.iterator](): Iterator<number>;
}
