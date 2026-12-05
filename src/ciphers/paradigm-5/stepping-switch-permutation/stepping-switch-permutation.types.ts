/**
 * Domain contracts and configuration types for Stepping Switch Permutation Quad (Japanese Purple / 97-shiki).
 *
 * Mathematical & Cryptanalytic Foundations:
 * The 97-shiki O-bun In-jiki ("Type 97 European-letter Typewriter", codenamed "Purple" by US cryptanalysts)
 * was an electromechanical stepping switch cipher machine utilized by the Japanese Ministry of Foreign
 * Affairs during World War II. Broken by William Friedman and Frank Rowlett's Signal Intelligence Service team,
 * its architecture diverged fundamentally from German Enigma rotor machines by utilizing telephone stepping
 * switches (Strowger uniselectors) rather than rotating disks.
 *
 * Alphabet Partitioning & Isolated Sub-Alphabets:
 * The total alphabet space $\mathbb{Z}/m\mathbb{Z}$ (canonical Classical Hebrew $m = 22$, or Latin $m = 26$)
 * is partitioned into two mutually exclusive and invariant sub-alphabets:
 * 1. **Sixes ($\mathcal{S}$):** A designated subset of $|\mathcal{S}|$ characters (historically 6 vowels: A, E, I, O, U, Y).
 * 2. **Twenties ($\mathcal{T}$):** The remaining complement of $|\mathcal{T}| = m - |\mathcal{S}|$ characters (historically 20 consonants).
 *
 * Invariant Sub-Alphabet Isolation:
 * An essential cryptanalytic property of the Purple cipher is that characters in $\mathcal{S}$ encipher strictly
 * to characters in $\mathcal{S}$, and characters in $\mathcal{T}$ encipher strictly to characters in $\mathcal{T}$.
 * Vowels never encipher to consonants, and consonants never encipher to vowels:
 * $$E(p) = \begin{cases} \text{Switch}_{\text{six}}(p, t) \in \mathcal{S} & \text{if } p \in \mathcal{S} \\ \text{Switch}_{\text{twenty}}(p, t) \in \mathcal{T} & \text{if } p \in \mathcal{T} \end{cases}$$
 *
 * Stepping Switch Mechanics:
 * Telephone uniselectors contain $L$ levels of contact banks, each level comprising $P$ contact points (typically 25).
 * As discrete character steps $t \ge 0$ occur, the switches advance through rotational positions governed by stepping intervals:
 * - The **Sixes Switch** operates with 1 uniselector stage advancing regularly every character step.
 * - The **Twenties Switches** comprise a cascade of 3 stepping switch stages (Fast, Medium, Slow).
 *   The Fast stage advances on every step; Medium and Slow advance non-linearly according to their configured stepping intervals.
 *
 * Mathematical Transformation:
 * At character step $t \ge 0$:
 * For $p_t \in \mathcal{S}$, let $v_t \in [0, |\mathcal{S}| - 1]$ be the zero-indexed ordinal in $\mathcal{S}$.
 * The signal propagates through the Sixes switch stage:
 * $$v'_t = \Pi_{\text{six}, \theta_{\text{six}}(t)}(v_t)$$
 * $$c_t = \mathcal{S}[v'_t]$$
 *
 * For $p_t \in \mathcal{T}$, let $w_t \in [0, |\mathcal{T}| - 1]$ be the zero-indexed ordinal in $\mathcal{T}$.
 * The signal propagates through the cascading series of Twenties switch stages (1 -> 2 -> 3):
 * $$w'_t = (\Pi_{3, \theta_3(t)} \circ \Pi_{2, \theta_2(t)} \circ \Pi_{1, \theta_1(t)})(w_t)$$
 * $$c_t = \mathcal{T}[w'_t]$$
 *
 * Decryption Inversion:
 * For $c_t \in \mathcal{S}$, signal traverses the Sixes switch backward:
 * $$v_t = \Pi_{\text{six}, \theta_{\text{six}}(t)}^{-1}(v'_t)$$
 * $$p_t = \mathcal{S}[v_t]$$
 *
 * For $c_t \in \mathcal{T}$, signal traverses the Twenties switches in reverse cascading order (3 -> 2 -> 1):
 * $$w_t = (\Pi_{1, \theta_1(t)}^{-1} \circ \Pi_{2, \theta_2(t)}^{-1} \circ \Pi_{3, \theta_3(t)}^{-1})(w'_t)$$
 * $$p_t = \mathcal{T}[w_t]$$
 *
 * Algebraic Invariant:
 * Because each stage mapping $\Pi_{k, \theta_k(t)}$ is a strict bijective permutation of its sub-alphabet:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P, \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-5/stepping-switch-permutation
 */

/**
 * Definition of an individual electromechanical telephone stepping switch uniselector stage.
 */
export interface SteppingSwitchStage {
  /**
   * Multi-level contact bank wiring matrix.
   *
   * In a telephone uniselector of width $W$ lines and $P$ positions:
   * `levels[wire][pos]` represents the output terminal connected to input line `wire`
   * when the uniselector rotor is at rotational position `pos`.
   * For every position `pos`, the column vector forms a bijective permutation of $[0, W - 1]$.
   */
  readonly levels: readonly (readonly number[])[];

  /**
   * Initial zero-indexed rotational starting position $\theta_0 \in [0, P - 1]$.
   */
  readonly position: number;
}

/**
 * Configuration options required to instantiate a SteppingSwitchPermutation cipher instance.
 */
export interface SteppingSwitchConfig {
  /**
   * Indices belonging to the isolated Sixes sub-alphabet $\mathcal{S} \subset \mathbb{Z}/m\mathbb{Z}$.
   * Must contain unique non-negative integers strictly less than `alphabetSize`.
   */
  readonly sixesIndices: readonly number[];

  /**
   * Collection of stepping switch uniselector stages.
   * In canonical Japanese Purple architecture:
   * - Stage 0: Sixes uniselector switch (operating on $|\mathcal{S}|$ lines).
   * - Stages 1, 2, 3: Twenties uniselector switches (Fast, Medium, Slow, operating on $m - |\mathcal{S}|$ lines).
   */
  readonly stages: readonly SteppingSwitchStage[];

  /**
   * Stepping interval periods controlling the advance rate of the stages.
   * For stage $k$, the uniselector advances position every `steppingIntervals[k]` character steps:
   * $$\theta_k(t) = (\theta_{0, k} + \lfloor t / \text{interval}_k \rfloor) \pmod{P_k}$$
   */
  readonly steppingIntervals: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be a finite integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew alphabet ring)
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
 * Public domain interface defining the complete functional contract of SteppingSwitchPermutation.
 *
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface SteppingSwitchPermutationInterface {
  /**
   * Resolved immutable configuration record.
   */
  readonly config: SteppingSwitchConfig;

  /**
   * Immutable list of character indices assigned to the Sixes sub-alphabet $\mathcal{S}$.
   */
  readonly sixesIndices: readonly number[];

  /**
   * Immutable collection of stepping switch uniselector stages.
   */
  readonly stages: readonly SteppingSwitchStage[];

  /**
   * Immutable stepping intervals controlling stage rotation rates.
   */
  readonly steppingIntervals: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Number of characters in the Sixes sub-alphabet $|\mathcal{S}|$.
   */
  readonly sixesCount: number;

  /**
   * Number of characters in the Twenties sub-alphabet $|\mathcal{T}| = m - |\mathcal{S}|$.
   */
  readonly twentiesCount: number;

  /**
   * Total number of configured stepping switch stages.
   */
  readonly stageCount: number;

  /**
   * Encrypts a plaintext numerical vector into an enciphered ciphertext vector.
   *
   * Mathematical Transformation:
   * $$E(p_t) = \begin{cases} \text{Switch}_{\text{six}}(p_t, t) & \text{if } p_t \in \mathcal{S} \\ \text{Switch}_{\text{twenty}}(p_t, t) & \text{if } p_t \in \mathcal{T} \end{cases}$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot K)$ where $N$ is vector length and $K$ is total stages.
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
   * $$D(c_t) = \begin{cases} \text{Switch}_{\text{six}}^{-1}(c_t, t) & \text{if } c_t \in \mathcal{S} \\ \text{Switch}_{\text{twenty}}^{-1}(c_t, t) & \text{if } c_t \in \mathcal{T} \end{cases}$$
   *
   * Algebraic Invariant:
   * $$D(E(P)) \equiv P, \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot K)$ where $N$ is vector length and $K$ is total stages.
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
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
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
   * Retrieves the enciphered result of character index at step 0 with negative indexing support.
   *
   * Negative indices count backwards from `alphabetSize`: $[-m, m - 1]$.
   *
   * @param index Character index in $[-m, m - 1]$.
   * @returns Enciphered character value or `undefined` if out of bounds.
   *
   * @example
   * ```typescript
   * const firstEnc = cipher.at(0);
   * const lastEnc = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Diagnostic summary string.
   */
  toString(): string;

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize and serialized stage configurations.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII matrix representation of the stepping switches and stage states.
   *
   * @param steps Optional number of character steps to visualize (default 10).
   * @returns Multi-line ASCII table string showing steps, stage positions, and sample mappings.
   */
  toDebugTable(steps?: number): string;
}
