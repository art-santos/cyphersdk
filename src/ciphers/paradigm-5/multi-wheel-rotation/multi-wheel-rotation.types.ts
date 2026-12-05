/**
 * Configuration options and domain contracts for Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4).
 *
 * Mathematical Foundations:
 * The Enigma electromechanical rotor machine operates as a polyalphabetic substitution cipher
 * where the substitution alphabet changes dynamically with each enciphered character via
 * physical rotor stepping, electrical conjugation through rotor wirings, reflection, and reciprocal
 * involution through a plugboard (Steckerbrett).
 *
 * Forward Transformation Pipeline:
 * For each character position $t \ge 0$, the rotors advance according to mechanical odometer
 * stepping with the middle rotor double-stepping anomaly. A plaintext character index
 * $p_t \in \mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for canonical Hebrew alphabet space)
 * enters the electrical circuit and undergoes composite conjugation:
 *
 * $$E_t = S \circ P_1(t) \circ P_2(t) \circ \dots \circ P_K(t) \circ U \circ P_K^{-1}(t) \circ \dots \circ P_1^{-1}(t) \circ S$$
 *
 * Component Definitions:
 * 1. Plugboard ($S$): An involutory permutation formed by reciprocal disjoint 2-cycles:
 *    $$S = S^{-1}, \quad S(S(x)) = x$$
 * 2. Rotor Conjugation ($P_j(t)$): For rotor $j$ with core permutation $\sigma_j$, rotational
 *    position $\theta_j(t) \in [0, m-1]$, and ring setting $r_j \in [0, m-1]$, the effective offset is:
 *    $$\Delta_j(t) = ((\theta_j(t) - r_j) \pmod m + m) \pmod m$$
 *    $$P_j(t)(x) = ((\sigma_j((x + \Delta_j(t)) \pmod m) - \Delta_j(t)) \pmod m + m) \pmod m$$
 *    $$P_j^{-1}(t)(y) = ((\sigma_j^{-1}((y + \Delta_j(t)) \pmod m) - \Delta_j(t)) \pmod m + m) \pmod m$$
 * 3. Reflector ($U$): A fixed permutation that is an involution without fixed points (a derangement):
 *    $$U = U^{-1}, \quad U(U(x)) = x, \quad \forall x \in \mathbb{Z}/m\mathbb{Z}: U(x) \neq x$$
 *
 * Reciprocal Inversion (Decryption):
 * Because the composite transformation $E_t$ is an involution ($E_t = E_t^{-1}$),
 * decryption with identical initial rotor settings is mathematically identical to encryption:
 * $$E_t(E_t(p_t)) = p_t$$
 */

/**
 * Definition of a single mechanical rotor wiring and its physical turnover notches.
 */
export interface RotorWiring {
  /**
   * Forward permutation table $\sigma$ mapping input pin index $x \in [0, m-1]$
   * to output contact index $\sigma(x) \in [0, m-1]$.
   * Must be a strict bijection (no duplicates) of length equal to alphabet size $m$.
   */
  readonly forward: readonly number[];

  /**
   * Rotational positions $\theta$ at which this rotor engages the turnover pawl
   * to step the adjacent rotor to the left.
   * Can be empty (e.g. for non-stepping Greek rotors in Enigma M4) or contain one or more notches.
   */
  readonly turnoverNotches: readonly number[];
}

/**
 * Configuration options required to instantiate a MultiWheelRotation cipher instance.
 */
export interface MultiWheelRotationConfig {
  /**
   * Sequence of mechanical rotors mounted in the machine from right to left (fast to slow).
   * In a 3-rotor Enigma:
   * - `rotors[0]`: Right (fast) rotor, steps every character.
   * - `rotors[1]`: Middle rotor, steps on notch and exhibits double stepping anomaly.
   * - `rotors[2]`: Left (slow) rotor, steps when middle rotor is at turnover notch.
   */
  readonly rotors: readonly RotorWiring[];

  /**
   * Initial zero-indexed rotational positions $\theta_j(0) \in [0, m-1]$ for each rotor.
   * Vector length must strictly match `rotors.length`.
   */
  readonly initialPositions: readonly number[];

  /**
   * Ring settings (Ringstellung) $r_j \in [0, m-1]$ for each rotor.
   * Offsets internal wiring relative to the rotor core and alphabet display.
   * If omitted, defaults to an all-zero vector of length `rotors.length`.
   */
  readonly ringSettings?: readonly number[];

  /**
   * Permutation table for the reversing reflector wheel ($U$).
   * Must be a fixed-point free involution (derangement) of length $m$:
   * $U[U[x]] = x$ and $U[x] \neq x$ for all $x \in [0, m-1]$.
   */
  readonly reflector: readonly number[];

  /**
   * Steckerbrett plugboard connections represented as disjoint pairs of swapped letter indices.
   * Each pair `[a, b]` swaps symbol $a$ with symbol $b$.
   * An empty array or omission leaves all letter connections direct (identity).
   */
  readonly plugboard?: readonly (readonly [number, number])[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be a finite positive integer $\ge 2$.
   *
   * @default 22 (canonical Hebrew alphabet space)
   */
  readonly alphabetSize?: number;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector where each element $c_t \in [0, m-1]$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector where each element $p_t \in [0, m-1]$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of MultiWheelRotation.
 *
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface MultiWheelRotationInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: MultiWheelRotationConfig;

  /**
   * Immutable array of installed mechanical rotor wirings.
   */
  readonly rotors: readonly RotorWiring[];

  /**
   * Immutable initial rotational position vector $\mathbf{\theta}(0)$.
   */
  readonly initialPositions: readonly number[];

  /**
   * Immutable ring settings vector $\mathbf{r}$.
   */
  readonly ringSettings: readonly number[];

  /**
   * Immutable reflector permutation table.
   */
  readonly reflector: readonly number[];

  /**
   * Immutable collection of plugboard pair swaps.
   */
  readonly plugboard: readonly (readonly [number, number])[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total number of rotors installed in the machine ($K = |\text{rotors}|$).
   */
  readonly rotorCount: number;

  /**
   * Encrypts a plaintext numerical vector into an enciphered ciphertext vector.
   *
   * Mathematical Transformation:
   * $$c_t = E_t(p_t) = (S \circ P_1(t) \circ \dots \circ P_K(t) \circ U \circ P_K^{-1}(t) \circ \dots \circ P_1^{-1}(t) \circ S)(p_t)$$
   *
   * Stepping Dynamics:
   * - Stepping occurs BEFORE enciphering each character.
   * - The fast rotor (index 0) steps every character.
   * - Middle rotor (index 1) steps on rotor 0 notch or on rotor 1 notch (double stepping anomaly).
   * - Slow rotor (index 2) steps when middle rotor is at turnover notch.
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot K)$ where $N$ is vector length and $K$ is rotor count.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any character index is non-integer or outside $[0, m-1]$.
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
   * Mathematical Principles:
   * Because the composite transformation $E_t$ is an electrical involution ($E_t^{-1} = E_t$),
   * decryption starting from the same initial configuration is identical to encryption:
   * $$p_t = E_t(c_t)$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot K)$ where $N$ is vector length and $K$ is rotor count.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any character index is non-integer or outside $[0, m-1]$.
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
   * @param input Plaintext or ciphertext numerical vector.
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
   * Retrieves the initial position of a rotor at a specific index with negative indexing support.
   *
   * @param index Rotor index in $[-K, K-1]$. Negative indices count backwards from rotorCount.
   * @returns Initial position $\theta_j(0) \in [0, m-1]$, or `undefined` if index is out of bounds.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "MultiWheelRotation(alphabetSize=22, rotorCount=3, positions=[0, 0, 0])".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, rotorCount, rotors, initialPositions, ringSettings, reflector, and plugboard.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of the rotor configurations, turnover notches, and positions.
   *
   * @returns Multi-line ASCII table string showing rotor indices, positions, notches, and ring settings.
   */
  toDebugTable(): string;
}
