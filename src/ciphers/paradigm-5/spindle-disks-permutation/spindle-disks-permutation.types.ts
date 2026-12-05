/**
 * Configuration options for Spindle Disks Permutation Quad (Jefferson Wheel / M-94).
 *
 * Mathematical Foundations:
 * The Jefferson Wheel Cipher (standardized as U.S. Army M-94) is a polyalphabetic mechanical
 * permutation cipher operating over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Hebrew alphabet space).
 *
 * A collection of $D$ distinct physical disks each bears a fixed rim permutation $\pi_k$ of
 * the alphabet space $\mathbb{Z}/m\mathbb{Z}$. A spindle order vector $\mathbf{o} = (o_0, o_1, \dots, o_{M-1})$
 * mounts a subset or permutation of these disks onto a central axle of length $M$.
 *
 * For each character position $j \ge 0$, disk $k = o_{j \pmod M}$ is rotated so that the plaintext
 * character $p_j$ aligns along the reference guide line. The ciphertext character $c_j$ is then
 * read across a uniform rotational row offset $\delta \in [1, m-1]$:
 * $$c_j = \pi_k((\pi_k^{-1}(p_j) + \delta) \pmod m)$$
 *
 * Inversion (Decryption):
 * plaintexts are recovered by finding the position of $c_j$ on disk $k$ and subtracting offset $\delta$:
 * $$p_j = \pi_k((\pi_k^{-1}(c_j) - \delta) \pmod m)$$
 */
export interface SpindleDisksPermutationConfig {
  /**
   * Collection of distinct physical disks, where each disk is a complete permutation
   * $\pi_k$ of the alphabet space $[0, m-1]$.
   */
  readonly disks: readonly (readonly number[])[];

  /**
   * Spindle assembly order vector $\mathbf{o} = (o_0, o_1, \dots, o_{M-1})$ where each
   * element $o_j \in [0, D-1]$ indexes the physical disk mounted at position $j$.
   */
  readonly diskOrder: readonly number[];

  /**
   * Uniform rotational row offset $\delta \in [0, m-1]$ at which ciphertext is read.
   */
  readonly offset: number;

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
   * Immutable numerical ciphertext vector where each element $c_j \in [0, m-1]$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector where each element $p_j \in [0, m-1]$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of SpindleDisksPermutation.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$, adhering to deep immutability, mechanical spindle invariants,
 * and fluent DevEx ergonomics.
 */
export interface SpindleDisksPermutationInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: SpindleDisksPermutationConfig;

  /**
   * Immutable collection of physical disks with their rim permutations.
   */
  readonly disks: readonly (readonly number[])[];

  /**
   * Immutable assembly sequence of disk indices mounted on the spindle.
   */
  readonly diskOrder: readonly number[];

  /**
   * Resolved uniform rotational row offset $\delta \in [0, m-1]$.
   */
  readonly offset: number;

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Total number of available physical disks $D = |\text{disks}|$.
   */
  readonly diskCount: number;

  /**
   * Total length of the spindle assembly sequence $M = |\text{diskOrder}|$.
   */
  readonly spindleLength: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_j = \pi_{o_{j \pmod M}}((\pi_{o_{j \pmod M}}^{-1}(p_j) + \delta) \pmod m)$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new SpindleDisksPermutation({
   *   disks: [[1, 0, 3, 2], [2, 3, 0, 1]],
   *   diskOrder: [0, 1],
   *   offset: 1,
   *   alphabetSize: 4
   * });
   * const ciphertext = cipher.encrypt([0, 1]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_j = \pi_{o_{j \pmod M}}((\pi_{o_{j \pmod M}}^{-1}(c_j) - \delta) \pmod m)$$
   *
   * Negative residues are normalized via Euclidean modulo:
   * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m-1]$.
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
   * Retrieves the physical disk permutation array for a given disk index $k$.
   *
   * @param diskIndex Physical disk index in $[0, D-1]$.
   * @returns Immutable numerical array representing the rim permutation of disk $k$.
   * @throws {VectorDimensionMismatchError} If diskIndex is out of bounds $[0, D-1]$.
   */
  getDiskAt(diskIndex: number): readonly number[];

  /**
   * Retrieves the disk index mounted at a specific spindle position $j$.
   *
   * @param spindleIndex Spindle position index in $[0, M-1]$.
   * @returns Physical disk index mounted at that spindle slot.
   * @throws {VectorDimensionMismatchError} If spindleIndex is out of bounds $[0, M-1]$.
   */
  getDiskOrderAt(spindleIndex: number): number;

  /**
   * Retrieves the disk index mounted at a spindle position with negative indexing support.
   *
   * @param index Spindle index (negative values count backwards from spindleLength $M$).
   * @returns Disk index or undefined if out of range $[-M, M-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "SpindleDisksPermutation(alphabetSize=22, diskCount=5, spindleLength=5, offset=3)".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, offset, diskOrder, and disks.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the spindle disks and alignments.
   *
   * @returns Multi-line ASCII table string showing spindle positions, disk indices, and rim mappings.
   */
  toDebugTable(): string;
}
