/**
 * Configuration options for Milestone Stepping Disk Quad (Alberti Cipher Disk).
 *
 * Mathematical Foundations:
 * The Alberti stepping disk cipher operates over the finite quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Hebrew alphabet space).
 * It models concentric movable cipher disks where an inner rotor advances by a rotational
 * increment $\Delta$ (`stepAngle`) after every milestone interval of $T$ (`steppingPeriod`) characters.
 *
 * The dynamic shift function $\theta(i)$ at zero-indexed character position $i \ge 0$ is defined as:
 * $$\theta(i) \equiv \left(\text{initialOffset} + \left\lfloor \frac{i}{\text{steppingPeriod}} \right\rfloor \cdot \text{stepAngle}\right) \pmod m$$
 */
export interface MilestoneSteppingDiskConfig {
  /**
   * Initial angular rotational offset $\text{offset}_0$ applied at $i = 0$.
   * Must be a finite integer.
   */
  readonly initialOffset: number;

  /**
   * Stepping period length $T \ge 1$.
   * Represents the character milestone interval after which the inner disk steps.
   * Must be a positive integer $\ge 1$.
   */
  readonly steppingPeriod: number;

  /**
   * Rotational angle step increment $\Delta$ added to the offset at each milestone transition.
   * Must be a finite integer.
   */
  readonly stepAngle: number;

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
   * Immutable numerical ciphertext vector where each element $c_i \in [0, m-1]$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector where each element $p_i \in [0, m-1]$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of MilestoneSteppingDisk.
 *
 * Provides pure, deterministic encryption and decryption over character vector spaces
 * in Ring $\mathbb{Z}/m\mathbb{Z}$, adhering to deep immutability and fluent DevEx ergonomics.
 */
export interface MilestoneSteppingDiskInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: MilestoneSteppingDiskConfig;

  /**
   * Resolved alphabet ring modulus $m$ (defaults to 22).
   */
  readonly alphabetSize: number;

  /**
   * Resolved initial rotational offset $\text{offset}_0$.
   */
  readonly initialOffset: number;

  /**
   * Resolved stepping milestone interval $T$.
   */
  readonly steppingPeriod: number;

  /**
   * Resolved rotational step angle increment $\Delta$.
   */
  readonly stepAngle: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + \theta(i)) \pmod m$$
   * where $\theta(i) = \left(\text{initialOffset} + \left\lfloor \frac{i}{\text{steppingPeriod}} \right\rfloor \cdot \text{stepAngle}\right) \pmod m$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 3, stepAngle: 2 });
   * const ciphertext = cipher.encrypt([0, 0, 0, 0]); // [1, 1, 1, 3]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - \theta(i)) \pmod m$$
   *
   * Modular reduction strictly normalizes negative values via:
   * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 3, stepAngle: 2 });
   * const plaintext = cipher.decrypt([1, 1, 1, 3]); // [0, 0, 0, 0]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes forward stepping disk transformation (alias for `encrypt`).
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
   * Computes the dynamic angular shift offset $\theta(i)$ for a character position $i$.
   *
   * Formula:
   * $$\theta(i) = \left(\left(\left(\text{initialOffset} + \left\lfloor \frac{i}{\text{steppingPeriod}} \right\rfloor \cdot \text{stepAngle}\right) \pmod m\right) + m\right) \pmod m$$
   *
   * @param index Character position index $i$.
   * @returns Normalized rotational shift offset in $[0, m-1]$.
   */
  getShiftAt(index: number): number;

  /**
   * Alias for `getShiftAt(index)` providing semantic parity with Alberti disk terminology.
   *
   * @param index Character position index $i$.
   * @returns Normalized rotational shift offset in $[0, m-1]$.
   */
  getOffsetAt(index: number): number;

  /**
   * Retrieves the shift offset at a specified index with negative indexing support.
   *
   * @param index Position index (negative values count backwards from alphabetSize).
   * @returns Shift offset or undefined if out of range $[-m, m-1]$.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "MilestoneSteppingDisk(alphabetSize=22, initialOffset=0, steppingPeriod=4, stepAngle=1)".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, initialOffset, steppingPeriod, and stepAngle.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix/table representation of the milestone stepping disk shifts.
   *
   * @returns Multi-line ASCII table string showing index, milestone index, disk shift, and mapping.
   */
  toDebugTable(): string;
}
