/**
 * Configuration options and domain contracts for Pseudo Random Stepping Rotor Quad (SIGABA / ECM Mark II).
 *
 * Mathematical Foundations:
 * The SIGABA (designated ECM Mark II by the United States Navy) is a 15-rotor electromechanical
 * stream cipher operating over modular quotient rings (canonical Hebrew alphabet space $\mathbb{Z}/22\mathbb{Z}$
 * or Latin alphabet space $\mathbb{Z}/26\mathbb{Z}$).
 *
 * System Architecture & Three-Bank Topology:
 * SIGABA separates mechanical cipher mechanics into three distinct rotor banks:
 * 1. **Cipher Rotors ($\mathbf{R}_{cipher}$):** Bank of permutation rotors through which plaintext
 *    electrical signals propagate bi-directionally (forward during encryption, backward during decryption).
 *    Unlike Enigma, SIGABA possesses no reflector wheel; hence, reciprocal decryption requires inverse
 *    permutation traversals, and letters may encipher to themselves.
 * 2. **Control Rotors ($\mathbf{R}_{control}$):** Intermediate scrambling bank whose contacts map
 *    signals from the index bank into discrete drive pulses actuating the cipher rotor stepping pawls.
 * 3. **Index Rotors ($\mathbf{R}_{index}$):** Clockwork stepping bank advancing in regular odometer
 *    periodicity. The output voltages emerging from the index rotors enter the control bank.
 *
 * Stepping Dynamics & Pseudo-Random Formula:
 * At discrete time step $t \ge 0$, before enciphering a character:
 * 1. The index rotors advance via regular odometer stepping:
 *    $$\mathbf{R}_{index}(t) = \text{OdometerStep}(\mathbf{R}_{index}(t-1))$$
 * 2. Stepping signals pass through the index bank and then traverse the control bank:
 *    $$v_j = \text{PassBank}(\text{PassBank}(j, \mathbf{R}_{index}(t)), \mathbf{R}_{control}(t))$$
 * 3. The control rotor outputs determine the cipher rotor stepping vector:
 *    $$\mathbf{\sigma}_{cipher}(t) = f(\mathbf{R}_{control}(t), \mathbf{R}_{index}(t))$$
 * 4. Cipher rotors selected by $\mathbf{\sigma}_{cipher}(t)$ advance by 1 step in Ring $\mathbb{Z}/m\mathbb{Z}$:
 *    $$\theta_{cipher, r}(t) = (\theta_{cipher, r}(t-1) + \sigma_r(t)) \pmod m$$
 *
 * Forward Electrical Propagation (Encryption):
 * For plaintext symbol $p_t \in \mathbb{Z}/m\mathbb{Z}$, the signal enters cipher rotor 0, passes sequentially
 * through rotors $0 \to K-1$ under dynamic rotational offsets $\theta_r(t)$:
 * $$c_t = (P_K(t) \circ P_{K-1}(t) \circ \dots \circ P_1(t))(p_t)$$
 * where each rotor conjugation is defined by:
 * $$P_r(t)(x) = ((\pi_r((x + \theta_r(t)) \pmod m) - \theta_r(t)) \pmod m + m) \pmod m$$
 *
 * Reverse Electrical Propagation (Decryption):
 * For ciphertext symbol $c_t \in \mathbb{Z}/m\mathbb{Z}$, the signal enters cipher rotor $K-1$, passes backward
 * sequentially through rotors $K-1 \to 0$ using inverse wiring tables $\pi_r^{-1}$:
 * $$p_t = (P_1^{-1}(t) \circ \dots \circ P_{K-1}^{-1}(t) \circ P_K^{-1}(t))(c_t)$$
 * where inverse rotor conjugation is defined by:
 * $$P_r^{-1}(t)(y) = ((\pi_r^{-1}((y + \theta_r(t)) \pmod m) - \theta_r(t)) \pmod m + m) \pmod m$$
 *
 * Algebraic Invariant:
 * Because $P_r^{-1}(t)(P_r(t)(x)) \equiv x \pmod m$ for every stage $r$ and position $\theta_r(t)$:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P, \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

/**
 * Definition of a single mechanical rotor bank comprising physical permutation wirings and rotational positions.
 */
export interface RotorBankDefinition {
  /**
   * Sequence of rotor wiring permutations mounted in this bank.
   * Each rotor is represented as a complete bijective permutation table of size $m$.
   */
  readonly rotors: readonly (readonly number[])[];

  /**
   * Initial zero-indexed rotational positions $\theta \in [0, m-1]$ for each rotor in this bank.
   * Array length must strictly match `rotors.length`.
   */
  readonly positions: readonly number[];
}

/**
 * Configuration options required to instantiate a PseudoRandomSteppingRotor cipher instance.
 */
export interface PseudoRandomRotorsConfig {
  /**
   * Primary cipher rotor bank transforming character signals during encryption and decryption.
   */
  readonly cipherRotors: RotorBankDefinition;

  /**
   * Control rotor bank scrambling index outputs to generate non-linear cipher stepping signals.
   */
  readonly controlRotors: RotorBankDefinition;

  /**
   * Index rotor bank stepping with regular odometer dynamics.
   */
  readonly indexRotors: RotorBankDefinition;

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
 * Public domain interface defining the complete functional contract of PseudoRandomSteppingRotor.
 *
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while strictly preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface PseudoRandomSteppingRotorInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: PseudoRandomRotorsConfig;

  /**
   * Immutable primary cipher rotor bank definition.
   */
  readonly cipherRotors: RotorBankDefinition;

  /**
   * Immutable control rotor bank definition.
   */
  readonly controlRotors: RotorBankDefinition;

  /**
   * Immutable index rotor bank definition.
   */
  readonly indexRotors: RotorBankDefinition;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total number of cipher rotors mounted in the machine.
   */
  readonly cipherRotorCount: number;

  /**
   * Total number of control rotors mounted in the machine.
   */
  readonly controlRotorCount: number;

  /**
   * Total number of index rotors mounted in the machine.
   */
  readonly indexRotorCount: number;

  /**
   * Encrypts a plaintext numerical vector into an enciphered ciphertext vector.
   *
   * Mathematical Transformation:
   * $$c_t = (P_K(t) \circ P_{K-1}(t) \circ \dots \circ P_1(t))(p_t)$$
   *
   * Stepping Dynamics:
   * Stepping occurs BEFORE enciphering each character:
   * 1. Index rotors advance via regular odometer progression.
   * 2. Index outputs enter the control bank.
   * 3. Control bank outputs determine which cipher rotors advance via $\mathbf{\sigma}_{cipher}(t) = f(\mathbf{R}_{control}(t), \mathbf{R}_{index}(t))$.
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot (K_{index} + K_{control} + K_{cipher}))$ where $N$ is vector length.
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
   * Signals pass backward through the cipher rotor bank using inverse permutations:
   * $$p_t = (P_1^{-1}(t) \circ \dots \circ P_{K-1}^{-1}(t) \circ P_K^{-1}(t))(c_t)$$
   *
   * Reversibility Invariant:
   * Because identical stepping sequences are executed starting from initial rotor positions:
   * $$\text{decrypt}(\text{encrypt}(P)) \equiv P$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot (K_{index} + K_{control} + K_{cipher}))$.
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
   * Retrieves the initial position of a cipher rotor at a specific index with negative indexing support.
   *
   * @param index Rotor index in $[-K_{cipher}, K_{cipher}-1]$. Negative indices count backwards from cipherRotorCount.
   * @returns Initial position $\theta_{cipher, j}(0) \in [0, m-1]$, or `undefined` if index is out of bounds.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "PseudoRandomSteppingRotor(alphabetSize=22, cipherRotors=5, controlRotors=5, indexRotors=5)".
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize and serialized rotor banks.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of the three rotor banks and initial positions.
   *
   * @returns Multi-line ASCII table string showing rotor indices, positions, and samples.
   */
  toDebugTable(): string;
}
