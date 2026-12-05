import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  RotorBankDefinition,
  PseudoRandomRotorsConfig,
  PseudoRandomSteppingRotorInterface,
  EncryptResult,
  DecryptResult,
} from "./pseudo-random-stepping-rotor.types.ts";

/**
 * Validates whether an unknown value conforms to the PseudoRandomRotorsConfig record shape.
 *
 * @param value Value to inspect.
 * @returns True if value is an object containing cipherRotors, controlRotors, and indexRotors.
 */
function isConfigObject(value: unknown): value is PseudoRandomRotorsConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "cipherRotors" in value &&
    "controlRotors" in value &&
    "indexRotors" in value
  );
}

/**
 * Validates and freezes a rotor bank definition against ring constraints.
 *
 * Mathematical & Architectural Guarantees:
 * 1. Bank must contain at least 1 rotor ($K \ge 1$).
 * 2. Positions vector length must strictly match rotor count ($|\mathbf{\theta}| = K$).
 * 3. Each rotor must be a strict bijective permutation of $[0, m-1]$ (length $m$, no duplicates).
 * 4. Each initial position must reside in $[0, m-1]$.
 *
 * @param bank Rotor bank record containing rotors and initial positions.
 * @param bankName Diagnostic label used in error reporting.
 * @param m Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
 * @returns Deeply frozen copy of the validated rotor bank definition.
 * @throws {VectorDimensionMismatchError} If rotor counts, lengths, or permutation bijections fail.
 * @throws {UnmappedNumberError} If any contact or position is non-integer or outside $[0, m-1]$.
 */
function validateAndFreezeRotorBank(
  bank: RotorBankDefinition,
  bankName: string,
  m: number
): RotorBankDefinition {
  if (
    typeof bank !== "object" ||
    bank === null ||
    !Array.isArray(bank.rotors) ||
    !Array.isArray(bank.positions)
  ) {
    throw new VectorDimensionMismatchError({
      expectedLength: 1,
      actualLength: 0,
      message: `${bankName} must be an object with 'rotors' and 'positions' arrays`,
    });
  }

  const { rotors, positions } = bank;
  if (rotors.length === 0) {
    throw new VectorDimensionMismatchError({
      expectedLength: 1,
      actualLength: 0,
      message: `${bankName} must contain at least one rotor`,
    });
  }

  if (positions.length !== rotors.length) {
    throw new VectorDimensionMismatchError({
      expectedLength: rotors.length,
      actualLength: positions.length,
      message: `${bankName} positions length (${positions.length}) must match rotors count (${rotors.length})`,
    });
  }

  const validatedRotors: (readonly number[])[] = [];
  for (let r = 0; r < rotors.length; r++) {
    const rotor = rotors[r];
    if (!Array.isArray(rotor)) {
      throw new VectorDimensionMismatchError({
        expectedLength: m,
        actualLength: 0,
        message: `${bankName} rotor at index ${r} must be an array`,
      });
    }

    if (rotor.length !== m) {
      throw new VectorDimensionMismatchError({
        expectedLength: m,
        actualLength: rotor.length,
        message: `${bankName} rotor at index ${r} length (${rotor.length}) must match alphabet size ${m}`,
      });
    }

    const seen = new Set<number>();
    for (let i = 0; i < m; i++) {
      const val = rotor[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val) ||
        val < 0 ||
        val >= m
      ) {
        throw new UnmappedNumberError({
          message: `${bankName} rotor at index ${r} contact ${i} (${String(val)}) is out of bounds for alphabet size ${m}`,
          value: typeof val === "number" && Number.isFinite(val) ? val : NaN,
          alphabetName: "ModularRing",
        });
      }
      if (seen.has(val)) {
        throw new VectorDimensionMismatchError({
          expectedLength: m,
          actualLength: seen.size,
          message: `${bankName} rotor at index ${r} contains duplicate contact ${val}`,
        });
      }
      seen.add(val);
    }
    validatedRotors.push(Object.freeze([...rotor]));
  }

  const validatedPositions: number[] = [];
  for (let p = 0; p < positions.length; p++) {
    const pos = positions[p];
    if (
      typeof pos !== "number" ||
      !Number.isFinite(pos) ||
      !Number.isInteger(pos) ||
      pos < 0 ||
      pos >= m
    ) {
      throw new UnmappedNumberError({
        message: `${bankName} position at index ${p} (${String(pos)}) is out of bounds for alphabet size ${m}`,
        value: typeof pos === "number" && Number.isFinite(pos) ? pos : NaN,
        alphabetName: "ModularRing",
      });
    }
    validatedPositions.push(pos);
  }

  return Object.freeze({
    rotors: Object.freeze(validatedRotors),
    positions: Object.freeze(validatedPositions),
  });
}

/**
 * Computes the inverse permutation table for a given bijective array in $O(m)$ time.
 *
 * Mathematical Relation:
 * $$\pi^{-1}[\pi[x]] = x, \quad \forall x \in [0, m-1]$$
 *
 * @param perm Bijective permutation table.
 * @returns Deeply frozen inverse permutation table.
 */
function invertPermutation(perm: readonly number[]): readonly number[] {
  const inv = new Array<number>(perm.length);
  for (let i = 0; i < perm.length; i++) {
    inv[perm[i]!] = i;
  }
  return Object.freeze(inv);
}

/**
 * Passes an electrical signal through a single rotor in the forward direction.
 *
 * Mathematical Conjugation:
 * $$y = ((\pi((x + \theta) \pmod m) - \theta) \pmod m + m) \pmod m$$
 *
 * @param signal Incoming pin signal in $[0, m-1]$.
 * @param forwardPerm Forward permutation table $\pi$.
 * @param position Rotational position offset $\theta \in [0, m-1]$.
 * @param m Alphabet modulus.
 * @returns Outgoing contact index in $[0, m-1]$.
 */
function passRotorForward(
  signal: number,
  forwardPerm: readonly number[],
  position: number,
  m: number
): number {
  const pinIn = (signal + position) % m;
  const pinOut = forwardPerm[pinIn]!;
  return ((pinOut - position) % m + m) % m;
}

/**
 * Passes an electrical signal through a single rotor in the reverse direction.
 *
 * Mathematical Inversion:
 * $$x = ((\pi^{-1}((y + \theta) \pmod m) - \theta) \pmod m + m) \pmod m$$
 *
 * @param signal Incoming pin signal in $[0, m-1]$.
 * @param inversePerm Inverse permutation table $\pi^{-1}$.
 * @param position Rotational position offset $\theta \in [0, m-1]$.
 * @param m Alphabet modulus.
 * @returns Outgoing contact index in $[0, m-1]$.
 */
function passRotorBackward(
  signal: number,
  inversePerm: readonly number[],
  position: number,
  m: number
): number {
  const pinIn = (signal + position) % m;
  const pinOut = inversePerm[pinIn]!;
  return ((pinOut - position) % m + m) % m;
}

/**
 * Propagates an electrical signal sequentially through an entire bank of rotors from index 0 to $K-1$.
 *
 * Mathematical Formula:
 * $$s_{out} = (P_K \circ P_{K-1} \circ \dots \circ P_1)(s_{in})$$
 *
 * @param signal Input contact symbol in $[0, m-1]$.
 * @param rotors Permutation tables of the bank.
 * @param positions Rotational position vector of the bank.
 * @param m Alphabet modulus.
 * @returns Output signal after passing through all rotors in the bank.
 */
function passBankForward(
  signal: number,
  rotors: readonly (readonly number[])[],
  positions: readonly number[],
  m: number
): number {
  let s = signal;
  for (let r = 0; r < rotors.length; r++) {
    s = passRotorForward(s, rotors[r]!, positions[r]!, m);
  }
  return s;
}

/**
 * Propagates an electrical signal sequentially through a bank of rotors in reverse order from index $K-1$ down to 0.
 *
 * Mathematical Formula:
 * $$s_{in} = (P_1^{-1} \circ \dots \circ P_{K-1}^{-1} \circ P_K^{-1})(s_{out})$$
 *
 * @param signal Input contact symbol in $[0, m-1]$.
 * @param inverseRotors Precomputed inverse permutation tables of the bank.
 * @param positions Rotational position vector of the bank.
 * @param m Alphabet modulus.
 * @returns Output signal after passing backward through all rotors in the bank.
 */
function passBankBackward(
  signal: number,
  inverseRotors: readonly (readonly number[])[],
  positions: readonly number[],
  m: number
): number {
  let s = signal;
  for (let r = inverseRotors.length - 1; r >= 0; r--) {
    s = passRotorBackward(s, inverseRotors[r]!, positions[r]!, m);
  }
  return s;
}

/**
 * Pure deterministic implementation of Pseudo Random Stepping Rotor Quad (SIGABA / ECM Mark II).
 *
 * Architecture & Step 35 Positioning:
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Principles:
 * The SIGABA cipher machine overcomes odometer vulnerability through a dual-bank pseudo-random
 * control mechanism. Fifteen rotors are partitioned into:
 * - 5 Cipher Rotors ($\mathbf{R}_{cipher}$)
 * - 5 Control Rotors ($\mathbf{R}_{control}$)
 * - 5 Index Rotors ($\mathbf{R}_{index}$)
 *
 * Non-Linear Stepping Transformation:
 * Before enciphering each character:
 * 1. Index rotors advance regularly via odometer progression:
 *    $$\mathbf{R}_{index}(t) = \text{OdometerStep}(\mathbf{R}_{index}(t-1))$$
 * 2. Inputs $j \in [0, K_{cipher}-1]$ traverse the index bank:
 *    $$u_j = \text{PassForwardBank}(j \pmod m, \mathbf{R}_{index}(t))$$
 * 3. Intermediate outputs traverse the control bank:
 *    $$v_j = \text{PassForwardBank}(u_j, \mathbf{R}_{control}(t))$$
 * 4. Control outputs determine which cipher rotors advance:
 *    $$\mathbf{\sigma}_{cipher}(t) = \{v_j \pmod{K_{cipher}} \mid j \in [0, K_{cipher}-1]\}$$
 * 5. Selected cipher rotors step forward by 1:
 *    $$\theta_{cipher, r}(t) = (\theta_{cipher, r}(t-1) + 1) \pmod m, \quad \forall r \in \mathbf{\sigma}_{cipher}(t)$$
 *
 * Complexity:
 * - Time Complexity: $O(N \cdot (K_{index} + K_{control} + K_{cipher}))$ for message length $N$.
 * - Space Complexity: $O(N)$ auxiliary allocation for immutable frozen output vectors.
 *
 * @example
 * ```typescript
 * import { PseudoRandomSteppingRotor } from "./pseudo-random-stepping-rotor.ts";
 *
 * const cipher = new PseudoRandomSteppingRotor({
 *   cipherRotors: { rotors: [[...]], positions: [0, 0, 0, 0, 0] },
 *   controlRotors: { rotors: [[...]], positions: [0, 0, 0, 0, 0] },
 *   indexRotors: { rotors: [[...]], positions: [0, 0, 0, 0, 0] },
 *   alphabetSize: 22,
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const recovered = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class PseudoRandomSteppingRotor
  implements PseudoRandomSteppingRotorInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: PseudoRandomRotorsConfig;

  /**
   * Immutable primary cipher rotor bank.
   */
  readonly cipherRotors: RotorBankDefinition;

  /**
   * Immutable control rotor bank.
   */
  readonly controlRotors: RotorBankDefinition;

  /**
   * Immutable index rotor bank.
   */
  readonly indexRotors: RotorBankDefinition;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total number of cipher rotors mounted in the machine ($K_{cipher} = |\text{cipherRotors.rotors}|$).
   */
  readonly cipherRotorCount: number;

  /**
   * Total number of control rotors mounted in the machine ($K_{control} = |\text{controlRotors.rotors}|$).
   */
  readonly controlRotorCount: number;

  /**
   * Total number of index rotors mounted in the machine ($K_{index} = |\text{indexRotors.rotors}|$).
   */
  readonly indexRotorCount: number;

  /**
   * Precomputed inverse permutation tables for $O(1)$ cipher rotor reverse pass.
   */
  private readonly inverseCipherRotors: readonly (readonly number[])[];

  /**
   * Instantiates a new PseudoRandomSteppingRotor instance from a configuration object.
   *
   * @param config Complete configuration options record.
   * @throws {InvalidModulusError} If alphabetSize is non-integer or $< 2$.
   * @throws {VectorDimensionMismatchError} If any bank definition is incomplete, empty, or misaligned.
   * @throws {UnmappedNumberError} If any contact or position is non-integer or out of bounds.
   */
  constructor(config: PseudoRandomRotorsConfig);

  /**
   * Instantiates a new PseudoRandomSteppingRotor instance from positional rotor bank arguments.
   *
   * @param cipherRotors Primary cipher rotor bank definition.
   * @param controlRotors Control rotor bank definition.
   * @param indexRotors Index rotor bank definition.
   * @param alphabetSize Optional alphabet modulus (defaults to 22 for canonical Hebrew).
   * @throws {InvalidModulusError} If alphabetSize is non-integer or $< 2$.
   * @throws {VectorDimensionMismatchError} If any bank definition is incomplete, empty, or misaligned.
   * @throws {UnmappedNumberError} If any contact or position is non-integer or out of bounds.
   */
  constructor(
    cipherRotors: RotorBankDefinition,
    controlRotors: RotorBankDefinition,
    indexRotors: RotorBankDefinition,
    alphabetSize?: number
  );

  /**
   * Master constructor implementation supporting flexible overloads.
   *
   * Step-by-Step Logic:
   * 1. Resolve configuration record vs positional bank arguments.
   * 2. Validate alphabet modulus $m \ge 2$, throwing `InvalidModulusError` if invalid.
   * 3. Validate and deeply freeze each of the three rotor banks (cipher, control, index).
   * 4. Precompute inverse permutation tables for cipher rotors.
   * 5. Initialize immutable instance properties and freeze state records.
   *
   * @param configOrCipherRotors Configuration record or cipher rotor bank definition.
   * @param maybeControlRotors Control rotor bank definition if first param is cipher bank.
   * @param maybeIndexRotors Index rotor bank definition if first param is cipher bank.
   * @param maybeAlphabetSize Optional alphabet modulus if positional arguments are used.
   */
  constructor(
    configOrCipherRotors: PseudoRandomRotorsConfig | RotorBankDefinition,
    maybeControlRotors?: RotorBankDefinition,
    maybeIndexRotors?: RotorBankDefinition,
    maybeAlphabetSize?: number
  ) {
    let resolvedCipherRotors: RotorBankDefinition;
    let resolvedControlRotors: RotorBankDefinition;
    let resolvedIndexRotors: RotorBankDefinition;
    let rawAlphabetSize: number | undefined;

    if (isConfigObject(configOrCipherRotors)) {
      resolvedCipherRotors = configOrCipherRotors.cipherRotors;
      resolvedControlRotors = configOrCipherRotors.controlRotors;
      resolvedIndexRotors = configOrCipherRotors.indexRotors;
      rawAlphabetSize = configOrCipherRotors.alphabetSize;
    } else if (
      typeof configOrCipherRotors === "object" &&
      configOrCipherRotors !== null &&
      maybeControlRotors !== undefined &&
      maybeIndexRotors !== undefined
    ) {
      resolvedCipherRotors = configOrCipherRotors;
      resolvedControlRotors = maybeControlRotors;
      resolvedIndexRotors = maybeIndexRotors;
      rawAlphabetSize = maybeAlphabetSize;
    } else {
      throw new VectorDimensionMismatchError({
        expectedLength: 3,
        actualLength: 0,
        message:
          "PseudoRandomSteppingRotor constructor requires either a config object or 3 rotor bank definitions",
      });
    }

    const alphSize = rawAlphabetSize ?? 22;
    if (
      typeof alphSize !== "number" ||
      !Number.isFinite(alphSize) ||
      !Number.isInteger(alphSize) ||
      alphSize < 2
    ) {
      throw new InvalidModulusError({
        message: `Alphabet modulus must be a finite integer >= 2, received ${String(alphSize)}`,
        modulus: alphSize,
      });
    }

    this.alphabetSize = alphSize;

    // Validate and freeze the three rotor banks
    this.cipherRotors = validateAndFreezeRotorBank(
      resolvedCipherRotors,
      "CipherRotors",
      alphSize
    );
    this.controlRotors = validateAndFreezeRotorBank(
      resolvedControlRotors,
      "ControlRotors",
      alphSize
    );
    this.indexRotors = validateAndFreezeRotorBank(
      resolvedIndexRotors,
      "IndexRotors",
      alphSize
    );

    this.cipherRotorCount = this.cipherRotors.rotors.length;
    this.controlRotorCount = this.controlRotors.rotors.length;
    this.indexRotorCount = this.indexRotors.rotors.length;

    // Precompute inverse permutations for cipher rotors
    const inverses: (readonly number[])[] = [];
    for (let i = 0; i < this.cipherRotorCount; i++) {
      inverses.push(invertPermutation(this.cipherRotors.rotors[i]!));
    }
    this.inverseCipherRotors = Object.freeze(inverses);

    this.config = Object.freeze({
      cipherRotors: this.cipherRotors,
      controlRotors: this.controlRotors,
      indexRotors: this.indexRotors,
      alphabetSize: this.alphabetSize,
    });
  }

  /**
   * Static factory method instantiating a PseudoRandomSteppingRotor from a configuration record.
   *
   * @param config Configuration options record.
   * @returns Newly initialized, deeply frozen PseudoRandomSteppingRotor instance.
   *
   * @example
   * ```typescript
   * const cipher = PseudoRandomSteppingRotor.create({
   *   cipherRotors: { rotors: [[...]], positions: [0, 0, 0, 0, 0] },
   *   controlRotors: { rotors: [[...]], positions: [0, 0, 0, 0, 0] },
   *   indexRotors: { rotors: [[...]], positions: [0, 0, 0, 0, 0] },
   *   alphabetSize: 22,
   * });
   * ```
   */
  static create(config: PseudoRandomRotorsConfig): PseudoRandomSteppingRotor;

  /**
   * Static factory method instantiating a PseudoRandomSteppingRotor from positional arguments.
   *
   * @param cipherRotors Primary cipher rotor bank definition.
   * @param controlRotors Control rotor bank definition.
   * @param indexRotors Index rotor bank definition.
   * @param alphabetSize Optional alphabet modulus.
   * @returns Newly initialized, deeply frozen PseudoRandomSteppingRotor instance.
   */
  static create(
    cipherRotors: RotorBankDefinition,
    controlRotors: RotorBankDefinition,
    indexRotors: RotorBankDefinition,
    alphabetSize?: number
  ): PseudoRandomSteppingRotor;

  static create(
    configOrCipherRotors: PseudoRandomRotorsConfig | RotorBankDefinition,
    maybeControlRotors?: RotorBankDefinition,
    maybeIndexRotors?: RotorBankDefinition,
    maybeAlphabetSize?: number
  ): PseudoRandomSteppingRotor {
    if (isConfigObject(configOrCipherRotors)) {
      return new PseudoRandomSteppingRotor(configOrCipherRotors);
    }
    return new PseudoRandomSteppingRotor(
      configOrCipherRotors,
      maybeControlRotors!,
      maybeIndexRotors!,
      maybeAlphabetSize
    );
  }

  /**
   * Encrypts a plaintext numerical vector into an enciphered ciphertext vector.
   *
   * Algorithm & Stepping:
   * 1. Validate all elements in plaintext vector as integers in $[0, m-1]$.
   * 2. Initialize working position vectors from initial rotor positions.
   * 3. For each character $p_t$:
   *    a. Advance index rotors via regular odometer stepping.
   *    b. Generate control outputs $v_j$ from index outputs to determine cipher stepping.
   *    c. Step cipher rotors selected by $\mathbf{\sigma}_{cipher}(t) = \{v_j \pmod{K_{cipher}}\}$.
   *    d. Pass character $p_t$ forward through the cipher rotor bank $0 \to K_{cipher}-1$.
   * 4. Return deeply frozen ciphertext vector.
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot (K_{index} + K_{control} + K_{cipher}))$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the result array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character index is non-integer or outside $[0, m-1]$.
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Plaintext must be an array of numerical letter indices",
      });
    }

    const m = this.alphabetSize;
    for (let i = 0; i < plaintext.length; i++) {
      const val = plaintext[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val) ||
        val < 0 ||
        val >= m
      ) {
        throw new UnmappedNumberError({
          message: `Plaintext element at index ${i} (${String(val)}) is out of bounds for alphabet size ${m}`,
          value: typeof val === "number" && Number.isFinite(val) ? val : NaN,
          alphabetName: "ModularRing",
        });
      }
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const curCipherPositions = [...this.cipherRotors.positions];
    const curControlPositions = [...this.controlRotors.positions];
    const curIndexPositions = [...this.indexRotors.positions];
    const output = new Array<number>(plaintext.length);

    for (let t = 0; t < plaintext.length; t++) {
      // 1. Advance index rotors via regular odometer stepping
      let carry = 1;
      for (let i = 0; i < curIndexPositions.length; i++) {
        if (carry === 0) break;
        const next = curIndexPositions[i]! + carry;
        curIndexPositions[i] = next % m;
        carry = next >= m ? 1 : 0;
      }

      // 2. Control rotor outputs determine cipher stepping: sigma_cipher(t) = f(R_control(t), R_index(t))
      const steppedCipherRotors = new Set<number>();
      for (let j = 0; j < curCipherPositions.length; j++) {
        const inputSignal = j % m;
        const indexOutput = passBankForward(
          inputSignal,
          this.indexRotors.rotors,
          curIndexPositions,
          m
        );
        const controlOutput = passBankForward(
          indexOutput,
          this.controlRotors.rotors,
          curControlPositions,
          m
        );
        const targetRotor = controlOutput % curCipherPositions.length;
        steppedCipherRotors.add(targetRotor);
      }

      // 3. Step selected cipher rotors
      for (const r of steppedCipherRotors) {
        curCipherPositions[r] = (curCipherPositions[r]! + 1) % m;
      }

      // 4. Encipher character forward through cipher rotors
      const p = plaintext[t]!;
      output[t] = passBankForward(
        p,
        this.cipherRotors.rotors,
        curCipherPositions,
        m
      );
    }

    return Object.freeze(output);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * Mathematical Principles:
   * Signals pass backward through the cipher rotor bank using inverse permutation tables:
   * $$p_t = (P_1^{-1}(t) \circ \dots \circ P_{K-1}^{-1}(t) \circ P_K^{-1}(t))(c_t)$$
   *
   * Because identical stepping sequences are executed starting from initial rotor positions:
   * $$\text{decrypt}(\text{encrypt}(P)) \equiv P$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot (K_{index} + K_{control} + K_{cipher}))$.
   * - Space Complexity: $O(N)$ auxiliary allocation for the result array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any character index is non-integer or outside $[0, m-1]$.
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Ciphertext must be an array of numerical letter indices",
      });
    }

    const m = this.alphabetSize;
    for (let i = 0; i < ciphertext.length; i++) {
      const val = ciphertext[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val) ||
        val < 0 ||
        val >= m
      ) {
        throw new UnmappedNumberError({
          message: `Ciphertext element at index ${i} (${String(val)}) is out of bounds for alphabet size ${m}`,
          value: typeof val === "number" && Number.isFinite(val) ? val : NaN,
          alphabetName: "ModularRing",
        });
      }
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const curCipherPositions = [...this.cipherRotors.positions];
    const curControlPositions = [...this.controlRotors.positions];
    const curIndexPositions = [...this.indexRotors.positions];
    const output = new Array<number>(ciphertext.length);

    for (let t = 0; t < ciphertext.length; t++) {
      // 1. Advance index rotors via identical odometer stepping
      let carry = 1;
      for (let i = 0; i < curIndexPositions.length; i++) {
        if (carry === 0) break;
        const next = curIndexPositions[i]! + carry;
        curIndexPositions[i] = next % m;
        carry = next >= m ? 1 : 0;
      }

      // 2. Control rotor outputs determine identical cipher stepping
      const steppedCipherRotors = new Set<number>();
      for (let j = 0; j < curCipherPositions.length; j++) {
        const inputSignal = j % m;
        const indexOutput = passBankForward(
          inputSignal,
          this.indexRotors.rotors,
          curIndexPositions,
          m
        );
        const controlOutput = passBankForward(
          indexOutput,
          this.controlRotors.rotors,
          curControlPositions,
          m
        );
        const targetRotor = controlOutput % curCipherPositions.length;
        steppedCipherRotors.add(targetRotor);
      }

      // 3. Step selected cipher rotors
      for (const r of steppedCipherRotors) {
        curCipherPositions[r] = (curCipherPositions[r]! + 1) % m;
      }

      // 4. Decipher character backward through cipher rotors
      const c = ciphertext[t]!;
      output[t] = passBankBackward(
        c,
        this.inverseCipherRotors,
        curCipherPositions,
        m
      );
    }

    return Object.freeze(output);
  }

  /**
   * Functional transformation pipeline executing the forward enciphering transformation.
   * Semantically identical to `encrypt`.
   *
   * @param input Plaintext numerical vector.
   * @returns Deeply frozen transformed numerical array.
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the initial position of a cipher rotor at a specific index with negative indexing support.
   *
   * @param index Rotor index in $[-K_{cipher}, K_{cipher}-1]$. Negative indices count backwards from cipherRotorCount.
   * @returns Initial position $\theta_{cipher, j}(0) \in [0, m-1]$, or `undefined` if index is out of bounds.
   */
  at(index: number): number | undefined {
    if (
      typeof index !== "number" ||
      !Number.isFinite(index) ||
      !Number.isInteger(index)
    ) {
      return undefined;
    }
    const resolved =
      index < 0 ? this.cipherRotors.positions.length + index : index;
    if (resolved < 0 || resolved >= this.cipherRotors.positions.length) {
      return undefined;
    }
    return this.cipherRotors.positions[resolved];
  }

  /**
   * Native iterable implementation traversing initial cipher rotor positions.
   *
   * @returns Iterator yielding initial position of each cipher rotor.
   */
  [Symbol.iterator](): Iterator<number> {
    let idx = 0;
    const positions = this.cipherRotors.positions;
    return {
      next(): IteratorResult<number> {
        if (idx < positions.length) {
          return { value: positions[idx++]!, done: false };
        }
        return { value: undefined, done: true };
      },
    };
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "PseudoRandomSteppingRotor(alphabetSize=22, cipherRotors=5, controlRotors=5, indexRotors=5)".
   */
  toString(): string {
    return `PseudoRandomSteppingRotor(alphabetSize=${this.alphabetSize}, cipherRotors=${this.cipherRotorCount}, controlRotors=${this.controlRotorCount}, indexRotors=${this.indexRotorCount})`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize and serialized rotor banks.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      cipherRotors: {
        rotors: this.cipherRotors.rotors.map(r => [...r]),
        positions: [...this.cipherRotors.positions],
      },
      controlRotors: {
        rotors: this.controlRotors.rotors.map(r => [...r]),
        positions: [...this.controlRotors.positions],
      },
      indexRotors: {
        rotors: this.indexRotors.rotors.map(r => [...r]),
        positions: [...this.indexRotors.positions],
      },
    };
  }

  /**
   * Generates a diagnostic ASCII table representation of the three rotor banks and initial positions.
   *
   * @returns Multi-line ASCII table string showing rotor indices, positions, and samples.
   */
  toDebugTable(): string {
    const lines: string[] = [
      "PseudoRandomSteppingRotor State Matrix:",
      `Alphabet Size: ${this.alphabetSize} | Banks: [Cipher: ${this.cipherRotorCount}, Control: ${this.controlRotorCount}, Index: ${this.indexRotorCount}]`,
      "----------------------------------------------------------------",
      "Bank    | Rotor | Pos | Permutation Sample [0..3]",
      "--------+-------+-----+--------------------------",
    ];

    for (let r = 0; r < this.cipherRotorCount; r++) {
      const pos = String(this.cipherRotors.positions[r]).padStart(3, " ");
      const sample = `[${this.cipherRotors.rotors[r]!.slice(0, 4).join(", ")}...]`;
      lines.push(`Cipher  |   ${r}   | ${pos} | ${sample}`);
    }

    for (let r = 0; r < this.controlRotorCount; r++) {
      const pos = String(this.controlRotors.positions[r]).padStart(3, " ");
      const sample = `[${this.controlRotors.rotors[r]!.slice(0, 4).join(", ")}...]`;
      lines.push(`Control |   ${r}   | ${pos} | ${sample}`);
    }

    for (let r = 0; r < this.indexRotorCount; r++) {
      const pos = String(this.indexRotors.positions[r]).padStart(3, " ");
      const sample = `[${this.indexRotors.rotors[r]!.slice(0, 4).join(", ")}...]`;
      lines.push(`Index   |   ${r}   | ${pos} | ${sample}`);
    }

    lines.push("----------------------------------------------------------------");
    return lines.join("\n");
  }
}
