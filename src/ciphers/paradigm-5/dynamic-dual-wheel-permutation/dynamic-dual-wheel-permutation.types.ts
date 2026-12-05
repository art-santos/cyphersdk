/**
 * Domain contracts and configuration types for Dynamic Dual Wheel Permutation Quad (Chaocipher).
 *
 * Mathematical & Cryptanalytic Foundations:
 * Chaocipher is an electromechanical / physical cipher system invented by John F. Byrne in 1918.
 * It operates via two dynamic, continuously permuting alphabet cylinders (Left and Right wheels)
 * over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (canonical Classical Hebrew $m = 22$, or Latin $m = 26$).
 *
 * Mechanical Rotor Dynamics & Conjugate Permutations:
 * Unlike classical rotor machines (e.g. Enigma) which maintain rigid, unchanging internal wiring
 * while advancing along an odometer gear train, Chaocipher reorganizes the internal order of
 * both alphabet disks after every single enciphered character:
 *
 * 1. Letter Alignment & Substitution:
 *    At discrete character step $t \ge 0$:
 *    - The plaintext symbol $p_t \in \mathbb{Z}/m\mathbb{Z}$ is located on the Right wheel:
 *      $$\text{pos} = \pi_{R, t}^{-1}(p_t)$$
 *    - The corresponding ciphertext symbol $c_t$ is extracted from the Left wheel at the same position:
 *      $$c_t = \pi_{L, t}(\text{pos}) = \pi_{L, t}(\pi_{R, t}^{-1}(p_t))$$
 *
 * 2. Left Wheel Dynamic Permutation ($\pi_{L, t} \to \pi_{L, t+1}$):
 *    - Rotate the Left wheel cyclically until the ciphertext symbol $c_t$ is brought to the zenith (index 0).
 *    - Extract the letter located at the nadir position ($\lfloor m / 2 \rfloor$).
 *    - Insert the extracted nadir letter at position zenith + 2 (index 2), shifting intermediate
 *      elements from index 2 to nadir - 1 rightward by one position.
 *
 * 3. Right Wheel Dynamic Permutation ($\pi_{R, t} \to \pi_{R, t+1}$):
 *    - Rotate the Right wheel cyclically until the plaintext symbol $p_t$ is brought to the zenith (index 0).
 *    - Extract the letter located at the nadir position ($\lfloor m / 2 \rfloor$).
 *    - Insert the extracted nadir letter at position zenith + 1 (index 1), shifting intermediate
 *      elements from index 1 to nadir - 1 rightward by one position.
 *
 * Primary Mathematical Transformation:
 * $$\pi_{R, t+1} = \text{Permute}_R(\pi_{R, t}, p_t), \quad \pi_{L, t+1} = \text{Permute}_L(\pi_{L, t}, c_t)$$
 *
 * Algebraic Inversion (Decryption):
 * For ciphertext $c_t$:
 * - Locate $c_t$ on the Left wheel: $\text{pos} = \pi_{L, t}^{-1}(c_t)$.
 * - Recover plaintext $p_t$ from the Right wheel: $p_t = \pi_{R, t}(\text{pos})$.
 * - Because $p_t$ and $c_t$ are identically matched, applying $\text{Permute}_R(\pi_{R, t}, p_t)$ and
 *   $\text{Permute}_L(\pi_{L, t}, c_t)$ drives the wheels through the exact identical sequence of states:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P, \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * Modulo Ring Safe Arithmetic:
 * All numerical inputs are reduced modulo the alphabet ring modulus:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-5/dynamic-dual-wheel-permutation
 */

/**
 * Configuration record required to instantiate a DynamicDualWheelPermutation cipher.
 */
export interface DynamicDualWheelsConfig {
  /**
   * Initial permutation array of the Left cylinder (ciphertext wheel).
   * Must be a strict bijection of $[0, m - 1]$ containing no duplicates.
   */
  readonly leftAlphabet: readonly number[];

  /**
   * Initial permutation array of the Right cylinder (plaintext wheel).
   * Must be a strict bijection of $[0, m - 1]$ containing no duplicates.
   */
  readonly rightAlphabet: readonly number[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Defaults to 22 (canonical Classical Hebrew alphabet). Must be an integer >= 4.
   */
  readonly alphabetSize?: number;
}

/**
 * Encapsulated result of an encryption operation.
 */
export interface EncryptResult {
  /**
   * Deeply frozen vector of enciphered numerical ordinals in $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Encapsulated result of a decryption operation.
 */
export interface DecryptResult {
  /**
   * Deeply frozen vector of deciphered numerical ordinals in $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete contract of DynamicDualWheelPermutation.
 */
export interface DynamicDualWheelPermutationInterface {
  /**
   * Immutable configuration record utilized to configure the cipher instance.
   */
  readonly config: DynamicDualWheelsConfig;

  /**
   * Modulus of the alphabet ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly alphabetSize: number;

  /**
   * Immutable initial Left wheel permutation array.
   */
  readonly leftAlphabet: readonly number[];

  /**
   * Immutable initial Right wheel permutation array.
   */
  readonly rightAlphabet: readonly number[];

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * @param plaintext Sequence of plaintext symbol indices in $\mathbb{Z}/m\mathbb{Z}$.
   * @returns Deeply frozen ciphertext vector in $\mathbb{Z}/m\mathbb{Z}$.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * @param ciphertext Sequence of ciphertext symbol indices in $\mathbb{Z}/m\mathbb{Z}$.
   * @returns Deeply frozen plaintext vector in $\mathbb{Z}/m\mathbb{Z}$.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Sequence of plaintext symbol indices.
   * @returns EncryptResult containing frozen ciphertext.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Sequence of ciphertext symbol indices.
   * @returns DecryptResult containing frozen plaintext.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Executes a direct functional transformation pipeline (alias for encrypt).
   *
   * @param input Plaintext numerical vector.
   * @returns Transformed numerical vector.
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Retrieves an element from the Left wheel with negative index support.
   *
   * @param index Position index (negative values count backwards from alphabetSize).
   * @returns Number symbol or undefined if out of range.
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance as a diagnostic string representation.
   *
   * @returns Diagnostic string summary.
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing cipher configuration.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table representation of current wheel alignments.
   *
   * @returns Formatted ASCII table string.
   */
  toDebugTable(): string;
}
