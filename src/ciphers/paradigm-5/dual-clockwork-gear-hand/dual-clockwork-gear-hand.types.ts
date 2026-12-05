/**
 * Configuration options for Dual Clockwork Gear Hand Quad (Wheatstone Cryptograph).
 *
 * Mathematical Foundations:
 * The Wheatstone Cryptograph, invented by Sir Charles Wheatstone in 1867, is a polyalphabetic
 * mechanical stepping cipher consisting of two concentric clockwork dials and two geared hands.
 * The outer dial has $T_{\text{outer}}$ divisions and the inner dial has $T_{\text{inner}}$ divisions,
 * with $\gcd(T_{\text{outer}}, T_{\text{inner}}) = 1$ (e.g., 22 vs 23 in Hebrew modular rings, or
 * 27 vs 26 in classical implementations).
 *
 * Moving the outer hand clockwise from previous position $\theta_{\text{outer}}(t-1)$ to the plaintext
 * letter $p_t$ produces a clockwise angular displacement $\Delta \theta_{\text{outer}}$:
 * $$\Delta \theta_{\text{outer}} = ((p_t - \theta_{\text{outer}}(t-1)) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
 *
 * Through the differential gear train, the inner hand advances by a proportional ratio:
 * $$\theta_{\text{inner}}(t) = \left(\theta_{\text{inner}}(t-1) + \Delta \theta_{\text{outer}} \cdot \frac{T_{\text{outer}}}{T_{\text{inner}}}\right) \pmod{T_{\text{inner}}}$$
 *
 * Inversion (Decryption):
 * The inner hand displacement is measured from $c_{t-1}$ to $c_t$:
 * $$\Delta \theta_{\text{inner}} = ((c_t - \theta_{\text{inner}}(t-1)) \pmod{T_{\text{inner}}} + T_{\text{inner}}) \pmod{T_{\text{inner}}}$$
 * The outer hand displacement is recovered via the reciprocal gear ratio:
 * $$\Delta \theta_{\text{outer}} = \Delta \theta_{\text{inner}} \cdot \frac{T_{\text{inner}}}{T_{\text{outer}}}$$
 * $$p_t = ((\theta_{\text{outer}}(t-1) + \Delta \theta_{\text{outer}}) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
 */
export interface DualClockworkGearsConfig {
  /**
   * Number of divisions $T_{\text{outer}}$ on the outer plaintext dial.
   * Must be a finite integer $\ge 2$.
   */
  readonly outerSize: number;

  /**
   * Number of divisions $T_{\text{inner}}$ on the inner ciphertext dial.
   * Must be a finite integer $\ge 2$.
   */
  readonly innerSize: number;

  /**
   * Initial zero-indexed position $\theta_{\text{outer}}(-1)$ of the outer hand.
   * Must be an integer in $[0, T_{\text{outer}} - 1]$.
   *
   * @default 0
   */
  readonly initialOuterPos?: number;

  /**
   * Initial zero-indexed position $\theta_{\text{inner}}(-1)$ of the inner hand.
   * Must be an integer in $[0, T_{\text{inner}} - 1]$.
   *
   * @default 0
   */
  readonly initialInnerPos?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector where each element $c_t \in [0, T_{\text{inner}} - 1]$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector where each element $p_t \in [0, T_{\text{outer}} - 1]$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of DualClockworkGearHand.
 *
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while preserving algebraic invariants in modular quotient rings.
 */
export interface DualClockworkGearHandInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: DualClockworkGearsConfig;

  /**
   * Number of divisions $T_{\text{outer}}$ on the outer plaintext dial.
   */
  readonly outerSize: number;

  /**
   * Number of divisions $T_{\text{inner}}$ on the inner ciphertext dial.
   */
  readonly innerSize: number;

  /**
   * Resolved initial position $\theta_{\text{outer}}(-1)$ of the outer hand.
   */
  readonly initialOuterPos: number;

  /**
   * Resolved initial position $\theta_{\text{inner}}(-1)$ of the inner hand.
   */
  readonly initialInnerPos: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$\Delta \theta_{\text{outer}} = ((p_t - \theta_{\text{outer}}(t-1)) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
   * $$\theta_{\text{inner}}(t) = \left(\theta_{\text{inner}}(t-1) + \Delta \theta_{\text{outer}} \cdot \frac{T_{\text{outer}}}{T_{\text{inner}}}\right) \pmod{T_{\text{inner}}}$$
   * $$c_t = \theta_{\text{inner}}(t)$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, T_{\text{outer}} - 1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, T_{\text{outer}} - 1]$.
   *
   * @example
   * ```typescript
   * const cipher = new DualClockworkGearHand({ outerSize: 22, innerSize: 22, initialInnerPos: 3 });
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$\Delta \theta_{\text{inner}} = ((c_t - \theta_{\text{inner}}(t-1)) \pmod{T_{\text{inner}}} + T_{\text{inner}}) \pmod{T_{\text{inner}}}$$
   * $$\Delta \theta_{\text{outer}} = \Delta \theta_{\text{inner}} \cdot \frac{T_{\text{inner}}}{T_{\text{outer}}}$$
   * $$p_t = ((\theta_{\text{outer}}(t-1) + \Delta \theta_{\text{outer}}) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, T_{\text{inner}} - 1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, T_{\text{inner}} - 1]$.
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
   * const transformed = cipher.transform([1, 2, 3]).map(v => ((v % 22) + 22) % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Retrieves the inner hand position corresponding to a direct outer hand move from `initialOuterPos` to `index`.
   *
   * Supports negative indexing (negative values count backwards from `outerSize`).
   *
   * @param index Outer dial division index in $[0, T_{\text{outer}} - 1]$.
   * @returns Inner hand position or undefined if index is out of bounds.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "DualClockworkGearHand(outerSize=22, innerSize=23, initialOuterPos=0, initialInnerPos=0)".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing outerSize, innerSize, initialOuterPos, and initialInnerPos.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of the gear ratios and sample step mappings.
   *
   * @returns Multi-line ASCII table string showing step indices, outer positions, and inner hand positions.
   */
  toDebugTable(): string;
}
