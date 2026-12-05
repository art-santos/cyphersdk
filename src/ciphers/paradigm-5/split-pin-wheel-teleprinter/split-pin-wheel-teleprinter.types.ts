/**
 * Configuration options and domain contracts for Split Pin Wheel Teleprinter Quad (Lorenz SZ40/42 Tunny).
 *
 * Mathematical Foundations:
 * The Lorenz SZ40/42 (codenamed "Tunny" by Bletchley Park cryptanalysts) is a 12-wheel mechanical
 * stream cipher developed by C. Lorenz AG. It operated online with standard teleprinter systems
 * using 5-bit Baudot/ITA2 code, enciphering each character bit-by-bit via modulo-2 addition (XOR).
 *
 * In the context of the `@geometry/matrix-sdk`, the cipher is generalized to operate over modular quotient
 * rings $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for the canonical Classical Hebrew alphabet space,
 * or $m = 26$ for Latin, $m = 32$ for Baudot 5-bit teleprinter space).
 *
 * Wheel Topology:
 * The 12 mechanical pin-wheels are partitioned into three functional banks:
 * 1. **Chi Wheels ($\mathbf{\chi}_0 \dots \mathbf{\chi}_{W_\chi - 1}$):** A bank of $W_\chi$ (typically 5)
 *    cams/pin-wheels that advance regularly by exactly 1 pin position for every enciphered character:
 *    $$\text{pos}_{\chi, i}(t) = (\text{pos}_{\chi, i}(0) + t) \pmod{S_{\chi, i}}$$
 * 2. **Psi Wheels ($\mathbf{\psi}_0 \dots \mathbf{\psi}_{W_\psi - 1}$):** A bank of $W_\psi$ (typically 5)
 *    cams/pin-wheels that exhibit irregular "stutter stepping". They step only when actuated by the motor bank.
 * 3. **Motor Wheels ($\mathbf{\mu}_0 \dots \mathbf{\mu}_{M - 1}$):** A bank of $M$ (typically 2) cams/wheels
 *    governing the irregular motion of the Psi bank. In the canonical SZ40 configuration:
 *    - Motor wheel 0 ($\mu_{61}$) advances regularly by 1 position every character step.
 *    - Motor wheel 1 ($\mu_{37}$) advances by 1 position if and only if motor wheel 0 has an active pin ($\mu_{t, 0} = 1$).
 *    - All Psi wheels advance by 1 position if and only if motor wheel 1 has an active pin ($\mu_{t, 1} = 1$).
 *
 * Instantaneous Keystream Generation ($K_t$):
 * At discrete character step $t \ge 0$, the Chi and Psi banks present bit vectors:
 * $$\mathbf{\chi}_t = (\chi_{t, 0}, \chi_{t, 1}, \dots, \chi_{t, W-1}) \in \{0, 1\}^W$$
 * $$\mathbf{\psi}_t = (\psi_{t, 0}, \psi_{t, 1}, \dots, \psi_{t, W-1}) \in \{0, 1\}^W$$
 * The instantaneous keystream word $K_t$ is the bitwise XOR sum:
 * $$K_t = \mathbf{\chi}_t \oplus \mathbf{\psi}_t = \sum_{i=0}^{W-1} (\chi_{t, i} \oplus \psi_{t, i}) \cdot 2^i$$
 *
 * Encryption Transformation:
 * In modular quotient ring $\mathbb{Z}/m\mathbb{Z}$:
 * $$c_t \equiv (p_t + K_t) \pmod m$$
 *
 * Decryption Inversion:
 * plaintext recovery evaluates modular subtraction:
 * $$p_t \equiv (c_t - K_t) \pmod m$$
 *
 * Safe Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean Reduction:
 * $$\text{safeMod}(x, m) = ((x \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/split-pin-wheel-teleprinter
 */

/**
 * Definition of an individual mechanical pin-wheel cylinder in the Lorenz wheel banks.
 */
export interface WheelCylinder {
  /**
   * Total number of pin positions $S_i$ on the wheel circumference.
   * Must be a positive integer $\ge 1$.
   */
  readonly size: number;

  /**
   * Array of binary pin settings (0 for inactive, 1 for active).
   * Length must strictly equal `size`.
   */
  readonly pins: readonly number[];

  /**
   * Initial zero-indexed rotational starting position $\theta \in [0, S_i - 1]$.
   */
  readonly position: number;
}

/**
 * Configuration options required to instantiate a SplitPinWheelTeleprinter cipher instance.
 */
export interface SplitPinTeleprinterConfig {
  /**
   * Collection of Chi ($\chi$) pin-wheels that advance regularly every character step.
   * Must be a non-empty array of WheelCylinder definitions.
   */
  readonly chiWheels: readonly WheelCylinder[];

  /**
   * Collection of Psi ($\psi$) pin-wheels that advance irregularly under motor wheel control.
   * Must be a non-empty array of WheelCylinder definitions.
   */
  readonly psiWheels: readonly WheelCylinder[];

  /**
   * Collection of Motor ($\mu$) pin-wheels governing the stepping motion of the Psi bank.
   * Typically 2 wheels ($\mu_{61}, \mu_{37}$ in historical Lorenz SZ40).
   */
  readonly motorWheels: readonly WheelCylinder[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be a finite integer $\ge 2$.
   *
   * @default 22 (Canonical Hebrew alphabet ring)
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
 * Public domain interface defining the complete functional contract of SplitPinWheelTeleprinter.
 *
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while strictly preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface SplitPinWheelTeleprinterInterface {
  /**
   * Resolved immutable configuration record.
   */
  readonly config: SplitPinTeleprinterConfig;

  /**
   * Immutable collection of Chi ($\chi$) pin-wheels.
   */
  readonly chiWheels: readonly WheelCylinder[];

  /**
   * Immutable collection of Psi ($\psi$) pin-wheels.
   */
  readonly psiWheels: readonly WheelCylinder[];

  /**
   * Immutable collection of Motor ($\mu$) pin-wheels.
   */
  readonly motorWheels: readonly WheelCylinder[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total number of Chi pin-wheels $W_\chi$.
   */
  readonly chiWheelCount: number;

  /**
   * Total number of Psi pin-wheels $W_\psi$.
   */
  readonly psiWheelCount: number;

  /**
   * Total number of Motor pin-wheels $M$.
   */
  readonly motorWheelCount: number;

  /**
   * Encrypts a plaintext numerical vector into an enciphered ciphertext vector.
   *
   * Mathematical Transformation:
   * $$c_t \equiv (p_t + K_t) \pmod m, \quad K_t = \mathbf{\chi}_t \oplus \mathbf{\psi}_t$$
   *
   * Stepping Dynamics:
   * Keystream $K_t$ is read from wheel positions at step $t$.
   * Chi wheels advance every character. Motor wheel 0 advances every character.
   * Motor wheel 1 advances when motor wheel 0 pin is 1.
   * Psi wheels advance when motor wheel 1 pin is 1.
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot (W_\chi + W_\psi + M))$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any character index is non-integer or outside $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * Mathematical Inversion:
   * $$p_t \equiv (c_t - K_t) \pmod m$$
   *
   * Algebraic Invariant:
   * $$\text{safeMod}((p_t + K_t) - K_t, m) = \text{safeMod}(p_t, m) = p_t$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot (W_\chi + W_\psi + M))$.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any character index is non-integer or outside $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Functional transformation pipeline executing the forward enciphering transformation.
   * Semantically identical to `encrypt`.
   *
   * @param input Plaintext numerical vector.
   * @returns Deeply frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]).map(v => ((v % 22) + 22) % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Computes the raw keystream displacement value $K_t = \mathbf{\chi}_t \oplus \mathbf{\psi}_t$ at step $t$.
   *
   * @param step Non-negative character step index $t \ge 0$.
   * @returns Keystream integer value $K_t$.
   */
  getKeystreamAt(step: number): number;

  /**
   * Retrieves the keystream value $K_t$ at step index with negative indexing support.
   *
   * Negative indices count backwards from `alphabetSize`: $[-m, m - 1]$.
   *
   * @param index Step index in $[-m, m - 1]$.
   * @returns Keystream value $K_t$ or `undefined` if out of bounds.
   *
   * @example
   * ```typescript
   * const k0 = cipher.at(0);
   * const kLast = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "SplitPinWheelTeleprinter(chiWheelCount=5, psiWheelCount=5, motorWheelCount=2, alphabetSize=22)".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize and serialized wheel collections.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the wheels, pins, and keystream steps.
   *
   * @param steps Optional number of character steps to visualize (default 10).
   * @returns Multi-line ASCII table string showing step, Chi pins, Psi pins, Motor pins, and keystream.
   */
  toDebugTable(steps?: number): string;
}
