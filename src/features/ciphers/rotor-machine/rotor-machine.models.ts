/**
 * @file rotor-machine.models.ts
 * @description Axiomatic pure TypeScript domain models for Mechanical Rotor,
 * Pin-Wheel & Stepping Machines (Paradigm 5).
 *
 * Formal types for:
 * 1. Spindle Disks Permutation (Jefferson Wheel / M-94):
 *    $$c_j = \pi_k((\pi_k^{-1}(p_j) + \delta) \pmod m)$$
 * 2. Cam Lug Pin-Wheel Stream (Hagelin M-209 / C-38):
 *    $$c_t \equiv (s_t - p_t + m) \pmod m$$
 * 3. Multi-Wheel Rotor Rotation & Reflector (Enigma I / M3 / M4):
 *    $$E_t = S \circ P_1(t) \circ \dots \circ P_K(t) \circ U \circ P_K^{-1}(t) \circ \dots \circ P_1^{-1}(t) \circ S$$
 *
 * Curry-Howard Axioms: Pure types ONLY. Zero runtime code. Zero runtime library imports.
 */

/**
 * Configuration options for Spindle Disks Permutation (Jefferson Wheel / M-94).
 */
export interface SpindleDisksPermutationConfig {
  /**
   * Bank of physical disks, each represented as a permutation of the alphabet residues $[0, m-1]$.
   */
  readonly disks: readonly (readonly number[])[];

  /**
   * Spindle order vector mapping axle position $j$ to disk index $k \in [0, D-1]$.
   */
  readonly diskOrder: readonly number[];

  /**
   * Rotational reading row offset $\delta \in [0, m-1]$.
   */
  readonly offset: number;

  /**
   * Alphabet quotient ring order $m = |\mathbb{Z}/m\mathbb{Z}|$. Defaults to 22.
   */
  readonly alphabetSize?: number;
}

/**
 * Result record from spindle disk encryption.
 */
export interface SpindleEncryptResult {
  readonly ciphertext: readonly number[];
  readonly diskOrder: readonly number[];
  readonly offset: number;
}

/**
 * Result record from spindle disk decryption.
 */
export interface SpindleDecryptResult {
  readonly plaintext: readonly number[];
  readonly diskOrder: readonly number[];
  readonly offset: number;
}

/**
 * Individual pin-wheel specification in a Hagelin pin-wheel bank.
 */
export interface PinWheelDefinition {
  /**
   * Number of pins on wheel rim $S_i \ge 1$.
   */
  readonly size: number;

  /**
   * Boolean state for each pin position (true = active, false = inactive).
   */
  readonly activePins: readonly boolean[];

  /**
   * Initial rotational position $I_i \in [0, S_i - 1]$. Defaults to 0.
   */
  readonly initialPosition?: number;
}

/**
 * Movable lug bar specification on a Hagelin cylindrical drum.
 */
export interface DrumBarDefinition {
  /**
   * Zero-indexed wheel indices opposite which lugs are installed on this bar.
   */
  readonly lugs: readonly number[];
}

/**
 * Configuration options for Cam Lug Pin-Wheel Stream (Hagelin M-209 / C-38).
 */
export interface CamLugPinWheelsConfig {
  /**
   * Array of pin wheels constituting the key wheel bank.
   */
  readonly wheels: readonly PinWheelDefinition[];

  /**
   * Array of drum bars with installed lugs.
   */
  readonly bars: readonly DrumBarDefinition[];

  /**
   * Modular alphabet quotient ring size $m$. Defaults to 22.
   */
  readonly alphabetSize?: number;
}

/**
 * Result contract from cam-lug stream cipher processing.
 */
export interface CamLugStreamResult {
  readonly output: readonly number[];
  readonly keystream: readonly number[];
}

/**
 * Individual rotor wiring and turnover notch configuration for Enigma machines.
 */
export interface RotorWiring {
  /**
   * Bijective permutation table $\sigma: [0, m-1] \to [0, m-1]$.
   */
  readonly forward: readonly number[];

  /**
   * Rotational positions where this rotor steps its adjacent neighbor.
   */
  readonly turnoverNotches: readonly number[];
}

/**
 * Configuration options for Multi-Wheel Rotation (Enigma I / M3 / M4).
 */
export interface MultiWheelRotationConfig {
  /**
   * Sequence of mounted rotors from fast (right) to slow (left).
   */
  readonly rotors: readonly RotorWiring[];

  /**
   * Initial rotor positions $\theta_j(0) \in [0, m-1]$.
   */
  readonly initialPositions: readonly number[];

  /**
   * Involutory reflector permutation $U$ without fixed points (derangement).
   */
  readonly reflector: readonly number[];

  /**
   * Optional plugboard reciprocal pairs $[a, b]$ for input/output transposition.
   */
  readonly plugboard?: readonly (readonly number[])[];

  /**
   * Ring setting offsets (Ringstellung) $r_j \in [0, m-1]$.
   */
  readonly ringSettings?: readonly number[];

  /**
   * Modular alphabet quotient ring size $m$. Defaults to 22.
   */
  readonly alphabetSize?: number;
}

/**
 * Result record from multi-wheel rotation processing.
 */
export interface MultiWheelResult {
  readonly output: readonly number[];
  readonly finalPositions: readonly number[];
}

/**
 * Diagnostic record capturing rotor machine internal state.
 */
export interface RotorMachineDiagnostic {
  readonly type: "spindle" | "cam-lug" | "multi-wheel";
  readonly alphabetSize: number;
  readonly summary: string;
}

/**
 * High-level Spindle Disks Cipher contract.
 */
export interface SpindleDisksCipher {
  readonly config: SpindleDisksPermutationConfig;
  encrypt(plaintext: readonly number[]): SpindleEncryptResult;
  decrypt(ciphertext: readonly number[]): SpindleDecryptResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}

/**
 * High-level Cam Lug Pin-Wheel Cipher contract.
 */
export interface CamLugPinWheelCipher {
  readonly config: CamLugPinWheelsConfig;
  encrypt(plaintext: readonly number[]): CamLugStreamResult;
  decrypt(ciphertext: readonly number[]): CamLugStreamResult;
  generateKeystream(length: number): readonly number[];
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}

/**
 * High-level Multi-Wheel Rotation Cipher contract.
 */
export interface MultiWheelRotationCipher {
  readonly config: MultiWheelRotationConfig;
  process(input: readonly number[]): MultiWheelResult;
  encrypt(plaintext: readonly number[]): MultiWheelResult;
  decrypt(ciphertext: readonly number[]): MultiWheelResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}
