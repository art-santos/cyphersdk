/**
 * Configuration options and domain type contracts for Cam Lug Pin Wheel Stream Quad (M-209 / Hagelin C-38).
 *
 * Mathematical Foundations:
 * The Hagelin M-209 (C-38) is a mechanical pin-and-lug stream cipher developed by Boris Hagelin.
 * It operates via a bank of $W$ rotating pin-wheels of mutually coprime cycle lengths and a rotating
 * drum containing $B$ movable lug bars.
 *
 * Each pin-wheel $i \in [0, W - 1]$ possesses $S_i$ pins that may each be set active (true) or
 * inactive (false). At character step $t \ge 0$, wheel $i$ has advanced to pin position:
 * $$\text{pinIndex}(i, t) = (I_i + t) \pmod{S_i}$$
 * where $I_i$ is the initial starting offset of wheel $i$.
 *
 * The cylindrical drum comprises $B$ bars, each bearing lugs positioned opposite specific wheels.
 * A drum bar $k$ is actuated at step $t$ if AT LEAST ONE lug on bar $k$ aligns with an active pin
 * on the corresponding wheel:
 * $$\mathbb{I}(\text{bar } k \text{ actuated at step } t) = \begin{cases} 1 & \text{if } \exists w \in \text{bar}_k.\text{lugs} \text{ such that } \text{isActive}(w, t) = \text{true} \\ 0 & \text{otherwise} \end{cases}$$
 *
 * The total number of actuated bars generates the instantaneous keystream displacement value $s_t$:
 * $$s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t)$$
 *
 * Encryption follows reciprocal Beaufort subtraction in modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Classical Hebrew alphabet):
 * $$c_t \equiv (s_t - p_t + m) \pmod m$$
 *
 * Decryption is the identical involutory/reciprocal Beaufort operation:
 * $$p_t \equiv (s_t - c_t + m) \pmod m$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean residue reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 *
 * @module @geometry/matrix-sdk/ciphers/cam-lug-pin-wheel-stream
 */

/**
 * Definition of an individual mechanical pin-wheel in the pin bank.
 */
export interface PinWheelDefinition {
  /**
   * Total number of pin positions $S_i$ on the wheel rim.
   * Must be a positive integer $\ge 1$.
   */
  readonly size: number;

  /**
   * Array of boolean flags indicating active (true) vs inactive (false) pin settings.
   * Length must strictly equal `size`.
   */
  readonly activePins: readonly boolean[];

  /**
   * Initial zero-indexed starting pin offset $I_i \in [0, S_i - 1]$.
   *
   * @default 0
   */
  readonly initialPosition?: number;
}

/**
 * Definition of an individual drum bar equipped with movable lugs.
 */
export interface DrumBarDefinition {
  /**
   * Zero-indexed wheel indices opposite which lugs are installed on this bar.
   * Each lug index $w$ must satisfy $0 \le w < W$ where $W$ is the total wheel count.
   */
  readonly lugs: readonly number[];
}

/**
 * Complete configuration options record for CamLugPinWheelStream.
 */
export interface CamLugPinWheelsConfig {
  /**
   * Bank of mechanical pin-wheels. Must be a non-empty array.
   */
  readonly wheels: readonly PinWheelDefinition[];

  /**
   * Cylindrical drum cage bars. Must be a non-empty array.
   */
  readonly bars: readonly DrumBarDefinition[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Hebrew Alphabet Ring)
   */
  readonly alphabetSize?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector where each element $c_t \in [0, m - 1]$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector where each element $p_t \in [0, m - 1]$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of CamLugPinWheelStream.
 *
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface CamLugPinWheelStreamInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: CamLugPinWheelsConfig;

  /**
   * Immutable collection of mechanical pin-wheels.
   */
  readonly wheels: readonly PinWheelDefinition[];

  /**
   * Immutable collection of drum bars with installed lugs.
   */
  readonly bars: readonly DrumBarDefinition[];

  /**
   * Resolved alphabet ring modulus $m$ (default 22).
   */
  readonly alphabetSize: number;

  /**
   * Total number of mechanical pin-wheels $W = |\text{wheels}|$.
   */
  readonly wheelCount: number;

  /**
   * Total number of drum bars $B = |\text{bars}|$.
   */
  readonly barCount: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via reciprocal Beaufort subtraction.
   *
   * Transformation Rule:
   * $$c_t \equiv (s_t - p_t + m) \pmod m, \quad s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t)$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot B \cdot L_{\max})$ where $N$ is vector length, $B$ is bar count, and $L_{\max}$ is max lugs per bar.
   * - Space Complexity: $O(N)$ to allocate the frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @param startOffset Optional character step offset to start encryption from (defaults to 0).
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const cipher = new CamLugPinWheelStream({ wheels, bars });
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[], startOffset?: number): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector via reciprocal Beaufort subtraction.
   *
   * Inversion Rule:
   * $$p_t \equiv (s_t - c_t + m) \pmod m, \quad s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t)$$
   *
   * Due to the reciprocal nature of the Beaufort transformation, decryption with keystream $s_t$
   * yields the original plaintext:
   * $$\text{safeMod}(s_t - \text{safeMod}(s_t - p_t, m), m) = \text{safeMod}(p_t, m) = p_t$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot B \cdot L_{\max})$.
   * - Space Complexity: $O(N)$ to allocate the frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @param startOffset Optional character step offset to start decryption from (defaults to 0).
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[], startOffset?: number): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot B \cdot L_{\max})$.
   * - Space Complexity: $O(N)$ auxiliary allocation.
   *
   * @param input Numerical vector to transform.
   * @param startOffset Optional character step offset (defaults to 0).
   * @returns Fresh frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]).map(v => ((v % 22) + 22) % 22);
   * ```
   */
  transform(input: readonly number[], startOffset?: number): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @param startOffset Optional step offset.
   * @returns EncryptResult containing ciphertext.
   */
  encryptDetailed(plaintext: readonly number[], startOffset?: number): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @param startOffset Optional step offset.
   * @returns DecryptResult containing plaintext.
   */
  decryptDetailed(ciphertext: readonly number[], startOffset?: number): DecryptResult;

  /**
   * Computes the raw keystream displacement value $s_t$ at character step $t$.
   *
   * Formula:
   * $$s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t)$$
   *
   * @param step Non-negative character step index $t \ge 0$.
   * @returns Total number of actuated drum bars $s_t \in [0, B]$.
   */
  getKeystreamAt(step: number): number;

  /**
   * Determines whether wheel $w$ has an active pin engaging drum lugs at step $t$.
   *
   * @param wheelIndex Wheel index in $[0, W - 1]$.
   * @param step Non-negative character step $t \ge 0$.
   * @returns True if pin at $(I_w + t) \pmod{S_w}$ is active, false otherwise.
   */
  isPinActive(wheelIndex: number, step: number): boolean;

  /**
   * Determines whether drum bar $k$ is actuated at step $t$.
   *
   * @param barIndex Bar index in $[0, B - 1]$.
   * @param step Non-negative character step $t \ge 0$.
   * @returns True if at least one lug on bar $k$ aligns with an active wheel pin, false otherwise.
   */
  isBarActuated(barIndex: number, step: number): boolean;

  /**
   * Retrieves the keystream value $s_t$ at step index with negative indexing support.
   *
   * Negative indices count backwards from `alphabetSize`: $[-m, m - 1]$.
   *
   * @param index Step index in $[-m, m - 1]$.
   * @returns Keystream value $s_t$ or undefined if out of bounds.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "CamLugPinWheelStream(wheelCount=6, barCount=27, alphabetSize=22)".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, wheelCount, barCount, wheels, and bars.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the wheels, bars, and keystream steps.
   *
   * @param steps Optional number of character steps to visualize (default 10).
   * @returns Multi-line ASCII table string showing step, active pins, actuated bars, and keystream values.
   */
  toDebugTable(steps?: number): string;
}
