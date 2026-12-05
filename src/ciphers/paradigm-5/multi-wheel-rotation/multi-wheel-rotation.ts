import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  MultiWheelRotationConfig,
  MultiWheelRotationInterface,
  RotorWiring,
  EncryptResult,
  DecryptResult,
} from "./multi-wheel-rotation.types.ts";

/**
 * Type guard validating whether an input value conforms to the MultiWheelRotationConfig shape.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a valid configuration object record.
 */
function isConfigObject(value: unknown): value is MultiWheelRotationConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "rotors" in value &&
    "initialPositions" in value &&
    "reflector" in value
  );
}

/**
 * Advances the mechanical rotor positions according to Enigma odometer stepping dynamics
 * including the middle rotor double-stepping anomaly.
 *
 * Stepping Mechanics:
 * - Rotor 0 (fast rotor, rightmost) steps on every enciphered character.
 * - If rotor 1 (middle) is at its turnover notch, it steps AND causes rotor 2 (slow, leftmost) to step.
 * - If rotor 0 is at its turnover notch, it causes rotor 1 to step.
 * - Rotors at index $\ge 3$ (e.g. Greek rotor in Enigma M4) do not step with the pawl mechanism.
 *
 * @param positions Mutable array of current rotor positions.
 * @param rotors Immutable array of rotor wiring definitions with their turnover notches.
 * @param alphabetSize Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
 */
function stepRotors(
  positions: number[],
  rotors: readonly RotorWiring[],
  alphabetSize: number
): void {
  const K = rotors.length;
  if (K === 0) return;

  const notch0 = rotors[0]?.turnoverNotches.includes(positions[0]!) ?? false;
  const notch1 = K > 1 ? (rotors[1]?.turnoverNotches.includes(positions[1]!) ?? false) : false;

  let step0 = true;
  let step1 = false;
  let step2 = false;

  if (K >= 3) {
    if (notch1) {
      step1 = true;
      step2 = true;
    }
    if (notch0) {
      step1 = true;
    }
  } else if (K === 2) {
    if (notch0) {
      step1 = true;
    }
  }

  if (step0 && K > 0) positions[0] = (positions[0]! + 1) % alphabetSize;
  if (step1 && K > 1) positions[1] = (positions[1]! + 1) % alphabetSize;
  if (step2 && K > 2) positions[2] = (positions[2]! + 1) % alphabetSize;
}

/**
 * Pure deterministic implementation of Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4).
 *
 * Mathematical Principles:
 * The Enigma cipher machine is an electromechanical rotor stream cipher operating over
 * the quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for canonical Hebrew alphabet space).
 *
 * Circuit Composition:
 * For each character at discrete time step $t \ge 0$, the rotors advance via mechanical stepping,
 * and the electrical signal traverses a symmetric involutory circuit:
 *
 * $$E_t = S \circ P_1(t) \circ P_2(t) \circ \dots \circ P_K(t) \circ U \circ P_K^{-1}(t) \circ \dots \circ P_1^{-1}(t) \circ S$$
 *
 * Mathematical Invariants:
 * 1. Involution ($E_t = E_t^{-1}$): Reflector $U$ is self-inverse ($U(U(x)) = x$) and plugboard $S$
 *    is self-inverse ($S(S(x)) = x$). Consequently, the composite signal path satisfies $E_t(E_t(x)) = x$.
 * 2. Derangement ($E_t(x) \neq x$): Because the reflector has no fixed points ($\forall x: U(x) \neq x$),
 *    an Enigma machine can never encipher any character to itself at any single step.
 * 3. Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Reduction: All rotational offsets and modular additions
 *    adhere strictly to canonical non-negative normalization:
 *    $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Time Complexity: $O(N \cdot K)$ for message length $N$ and rotor count $K$ using $O(1)$ inverse lookups.
 * - Space Complexity: $O(N)$ auxiliary allocation for immutable frozen output vectors.
 *
 * @example
 * ```typescript
 * import { MultiWheelRotation } from "./multi-wheel-rotation.ts";
 *
 * const rotorI = { forward: [1, 2, ..., 0], turnoverNotches: [16] };
 * const reflector = [21, 20, ..., 0];
 * const cipher = new MultiWheelRotation({
 *   rotors: [rotorI],
 *   initialPositions: [0],
 *   reflector,
 *   alphabetSize: 22,
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const plaintext = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class MultiWheelRotation
  implements MultiWheelRotationInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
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
   * Immutable ring settings (Ringstellung) vector $\mathbf{r}$.
   */
  readonly ringSettings: readonly number[];

  /**
   * Immutable reflector permutation table ($U$).
   */
  readonly reflector: readonly number[];

  /**
   * Immutable collection of plugboard pair swaps ($S$).
   */
  readonly plugboard: readonly (readonly [number, number])[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total number of mechanical rotors installed in the machine ($K = |\text{rotors}|$).
   */
  readonly rotorCount: number;

  /**
   * Precomputed inverse permutation tables for $O(1)$ rotor backward pass.
   */
  private readonly inverseRotors: readonly (readonly number[])[];

  /**
   * Precomputed direct lookup table for $O(1)$ plugboard involution.
   */
  private readonly plugboardMap: readonly number[];

  /**
   * Instantiates a new MultiWheelRotation cipher instance from a configuration object.
   *
   * @param config Complete configuration options record.
   * @throws {VectorDimensionMismatchError} If rotors or reflector dimensions are invalid.
   * @throws {InvalidModulusError} If alphabetSize is non-integer or $< 2$.
   * @throws {UnmappedNumberError} If any character index or position is out of bounds.
   * @throws {ConstraintUnsatisfiableError} If reflector has fixed points or is not an involution.
   */
  constructor(config: MultiWheelRotationConfig);

  /**
   * Instantiates a new MultiWheelRotation cipher instance from positional parameters.
   *
   * @param rotors Array of rotor wiring definitions.
   * @param initialPositions Array of initial rotor rotational positions.
   * @param reflector Array representing the reflector permutation table.
   * @param ringSettings Optional array of ring settings (defaults to all zeros).
   * @param plugboard Optional array of plugboard pair swaps (defaults to none).
   * @param alphabetSize Optional alphabet modulus (defaults to 22 for Hebrew).
   */
  constructor(
    rotors: readonly RotorWiring[],
    initialPositions: readonly number[],
    reflector: readonly number[],
    ringSettings?: readonly number[],
    plugboard?: readonly (readonly [number, number])[],
    alphabetSize?: number
  );

  /**
   * Master constructor implementation supporting flexible overloads.
   *
   * Step-by-Step Logic:
   * 1. Discriminate between configuration record object vs positional arguments.
   * 2. Validate alphabet modulus $m \ge 2$, throwing `InvalidModulusError` if invalid.
   * 3. Validate rotor count $K \ge 1$ and each rotor forward permutation bijection.
   * 4. Precompute inverse permutation tables for $O(1)$ reverse rotor lookups.
   * 5. Validate initial positions vector length and element ranges in $[0, m-1]$.
   * 6. Validate or default ring settings vector $\mathbf{r}$ in $[0, m-1]^K$.
   * 7. Validate reflector $U$ as a fixed-point free involution (derangement) of size $m$.
   * 8. Validate plugboard swaps as disjoint reciprocal pairs and build $O(1)$ lookup table.
   * 9. Deeply freeze all internal collections and configuration records.
   *
   * @param configOrRotors Configuration record or array of rotor wirings.
   * @param maybePositions Positional initial positions array if first param is rotors array.
   * @param maybeReflector Positional reflector array if first param is rotors array.
   * @param maybeRingSettings Positional ring settings array if first param is rotors array.
   * @param maybePlugboard Positional plugboard pairs if first param is rotors array.
   * @param maybeAlphabetSize Positional alphabet modulus if first param is rotors array.
   */
  constructor(
    configOrRotors: MultiWheelRotationConfig | readonly RotorWiring[],
    maybePositions?: readonly number[],
    maybeReflector?: readonly number[],
    maybeRingSettings?: readonly number[],
    maybePlugboard?: readonly (readonly [number, number])[],
    maybeAlphabetSize?: number
  ) {
    let rawRotors: readonly RotorWiring[];
    let rawPositions: readonly number[];
    let rawReflector: readonly number[];
    let rawRingSettings: readonly number[] | undefined;
    let rawPlugboard: readonly (readonly [number, number])[] | undefined;
    let alphSize: number;

    if (isConfigObject(configOrRotors)) {
      rawRotors = configOrRotors.rotors;
      rawPositions = configOrRotors.initialPositions;
      rawReflector = configOrRotors.reflector;
      rawRingSettings = configOrRotors.ringSettings;
      rawPlugboard = configOrRotors.plugboard;
      alphSize = configOrRotors.alphabetSize ?? maybeAlphabetSize ?? 22;
    } else if (Array.isArray(configOrRotors)) {
      rawRotors = configOrRotors;
      rawPositions = maybePositions as readonly number[];
      rawReflector = maybeReflector as readonly number[];
      rawRingSettings = maybeRingSettings;
      rawPlugboard = maybePlugboard;
      alphSize = maybeAlphabetSize ?? 22;
    } else {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Rotors collection must be provided as a non-empty array or within configuration object",
      });
    }

    // 1. Modulus validation
    if (
      typeof alphSize !== "number" ||
      !Number.isFinite(alphSize) ||
      !Number.isInteger(alphSize) ||
      alphSize < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof alphSize === "number" && Number.isFinite(alphSize)
            ? alphSize
            : 0,
        message: `Alphabet size must be an integer >= 2, received ${String(alphSize)}`,
      });
    }
    this.alphabetSize = alphSize;

    // 2. Rotors validation
    if (!Array.isArray(rawRotors) || rawRotors.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(rawRotors) ? rawRotors.length : 0,
        message: "Rotors collection must be a non-empty array",
      });
    }
    this.rotorCount = rawRotors.length;

    const validatedRotors: RotorWiring[] = [];
    const computedInverseRotors: (readonly number[])[] = [];

    for (let r = 0; r < rawRotors.length; r++) {
      const rotor = rawRotors[r];
      if (!rotor || typeof rotor !== "object" || !Array.isArray(rotor.forward)) {
        throw new VectorDimensionMismatchError({
          expectedLength: alphSize,
          actualLength: 0,
          message: `Rotor at index ${r} must contain a valid forward wiring array`,
        });
      }

      if (rotor.forward.length !== alphSize) {
        throw new VectorDimensionMismatchError({
          expectedLength: alphSize,
          actualLength: rotor.forward.length,
          message: `Rotor at index ${r} forward wiring length mismatch: expected ${alphSize}, received ${rotor.forward.length}`,
        });
      }

      const seen = new Set<number>();
      const inv: number[] = new Array(alphSize);

      for (let pin = 0; pin < alphSize; pin++) {
        const val = rotor.forward[pin];
        if (
          typeof val !== "number" ||
          !Number.isFinite(val) ||
          !Number.isInteger(val) ||
          val < 0 ||
          val >= alphSize
        ) {
          throw new UnmappedNumberError({
            message: `Rotor ${r} element at pin ${pin} (${String(val)}) is out of bounds for alphabet size ${alphSize}`,
            value: typeof val === "number" && Number.isFinite(val) ? val : NaN,
            alphabetName: "Hebrew",
          });
        }
        if (seen.has(val)) {
          throw new VectorDimensionMismatchError({
            expectedLength: alphSize,
            actualLength: seen.size,
            message: `Rotor ${r} forward wiring is not a bijection: duplicate element ${val} found at pin ${pin}`,
          });
        }
        seen.add(val);
        inv[val] = pin;
      }

      if (!Array.isArray(rotor.turnoverNotches)) {
        throw new VectorDimensionMismatchError({
          expectedLength: 0,
          actualLength: 0,
          message: `Rotor at index ${r} turnoverNotches must be an array`,
        });
      }

      for (let n = 0; n < rotor.turnoverNotches.length; n++) {
        const notch = rotor.turnoverNotches[n];
        if (
          typeof notch !== "number" ||
          !Number.isFinite(notch) ||
          !Number.isInteger(notch) ||
          notch < 0 ||
          notch >= alphSize
        ) {
          throw new UnmappedNumberError({
            message: `Rotor ${r} turnover notch at index ${n} (${String(notch)}) is out of bounds for alphabet size ${alphSize}`,
            value: typeof notch === "number" && Number.isFinite(notch) ? notch : NaN,
            alphabetName: "Hebrew",
          });
        }
      }

      validatedRotors.push(
        Object.freeze({
          forward: Object.freeze([...rotor.forward]),
          turnoverNotches: Object.freeze([...rotor.turnoverNotches]),
        })
      );
      computedInverseRotors.push(Object.freeze(inv));
    }
    this.rotors = Object.freeze(validatedRotors);
    this.inverseRotors = Object.freeze(computedInverseRotors);

    // 3. Initial positions validation
    if (!Array.isArray(rawPositions) || rawPositions.length !== this.rotorCount) {
      throw new VectorDimensionMismatchError({
        expectedLength: this.rotorCount,
        actualLength: Array.isArray(rawPositions) ? rawPositions.length : 0,
        message: `Initial positions vector length must match rotor count: expected ${this.rotorCount}, received ${Array.isArray(rawPositions) ? rawPositions.length : 0}`,
      });
    }

    const validatedPositions: number[] = [];
    for (let r = 0; r < this.rotorCount; r++) {
      const pos = rawPositions[r];
      if (
        typeof pos !== "number" ||
        !Number.isFinite(pos) ||
        !Number.isInteger(pos) ||
        pos < 0 ||
        pos >= alphSize
      ) {
        throw new UnmappedNumberError({
          message: `Initial position for rotor ${r} (${String(pos)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof pos === "number" && Number.isFinite(pos) ? pos : NaN,
          alphabetName: "Hebrew",
        });
      }
      validatedPositions.push(pos);
    }
    this.initialPositions = Object.freeze(validatedPositions);

    // 4. Ring settings validation
    const validatedRingSettings: number[] = [];
    if (rawRingSettings !== undefined) {
      if (!Array.isArray(rawRingSettings) || rawRingSettings.length !== this.rotorCount) {
        throw new VectorDimensionMismatchError({
          expectedLength: this.rotorCount,
          actualLength: Array.isArray(rawRingSettings) ? rawRingSettings.length : 0,
          message: `Ring settings vector length must match rotor count: expected ${this.rotorCount}, received ${Array.isArray(rawRingSettings) ? rawRingSettings.length : 0}`,
        });
      }
      for (let r = 0; r < this.rotorCount; r++) {
        const ring = rawRingSettings[r];
        if (
          typeof ring !== "number" ||
          !Number.isFinite(ring) ||
          !Number.isInteger(ring) ||
          ring < 0 ||
          ring >= alphSize
        ) {
          throw new UnmappedNumberError({
            message: `Ring setting for rotor ${r} (${String(ring)}) is out of bounds for alphabet size ${alphSize}`,
            value: typeof ring === "number" && Number.isFinite(ring) ? ring : NaN,
            alphabetName: "Hebrew",
          });
        }
        validatedRingSettings.push(ring);
      }
    } else {
      for (let r = 0; r < this.rotorCount; r++) {
        validatedRingSettings.push(0);
      }
    }
    this.ringSettings = Object.freeze(validatedRingSettings);

    // 5. Reflector validation
    if (!Array.isArray(rawReflector) || rawReflector.length !== alphSize) {
      throw new VectorDimensionMismatchError({
        expectedLength: alphSize,
        actualLength: Array.isArray(rawReflector) ? rawReflector.length : 0,
        message: `Reflector wiring length must match alphabet size: expected ${alphSize}, received ${Array.isArray(rawReflector) ? rawReflector.length : 0}`,
      });
    }

    const reflectorSeen = new Set<number>();
    for (let i = 0; i < alphSize; i++) {
      const target = rawReflector[i];
      if (
        typeof target !== "number" ||
        !Number.isFinite(target) ||
        !Number.isInteger(target) ||
        target < 0 ||
        target >= alphSize
      ) {
        throw new UnmappedNumberError({
          message: `Reflector element at index ${i} (${String(target)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof target === "number" && Number.isFinite(target) ? target : NaN,
          alphabetName: "Hebrew",
        });
      }
      if (reflectorSeen.has(target)) {
        throw new VectorDimensionMismatchError({
          expectedLength: alphSize,
          actualLength: reflectorSeen.size,
          message: `Reflector wiring is not a bijection: duplicate element ${target} at index ${i}`,
        });
      }
      reflectorSeen.add(target);

      // Derangement check (no fixed points)
      if (target === i) {
        throw new ConstraintUnsatisfiableError({
          constraintName: "ReflectorDerangement",
          message: `Reflector cannot have fixed points: index ${i} maps to itself`,
        });
      }
    }

    // Involution check (self-inverse)
    for (let i = 0; i < alphSize; i++) {
      const target = rawReflector[i]!;
      if (rawReflector[target] !== i) {
        throw new ConstraintUnsatisfiableError({
          constraintName: "ReflectorInvolution",
          message: `Reflector must be self-inverse: index ${i} maps to ${target} which maps to ${rawReflector[target]}`,
        });
      }
    }
    this.reflector = Object.freeze([...rawReflector]);

    // 6. Plugboard validation
    const map = new Array<number>(alphSize);
    for (let i = 0; i < alphSize; i++) {
      map[i] = i;
    }

    const frozenPlugboard: (readonly [number, number])[] = [];
    if (rawPlugboard !== undefined) {
      if (!Array.isArray(rawPlugboard)) {
        throw new VectorDimensionMismatchError({
          expectedLength: 0,
          actualLength: 0,
          message: "Plugboard must be an array of pair tuples",
        });
      }

      const pluggedSockets = new Set<number>();
      for (let p = 0; p < rawPlugboard.length; p++) {
        const pair = rawPlugboard[p];
        if (!Array.isArray(pair) || pair.length !== 2) {
          throw new VectorDimensionMismatchError({
            expectedLength: 2,
            actualLength: Array.isArray(pair) ? pair.length : 0,
            message: `Plugboard entry at index ${p} must be a 2-tuple pair`,
          });
        }

        const [a, b] = pair;
        if (
          typeof a !== "number" ||
          !Number.isFinite(a) ||
          !Number.isInteger(a) ||
          a < 0 ||
          a >= alphSize
        ) {
          throw new UnmappedNumberError({
            message: `Plugboard pair at index ${p} first element (${String(a)}) is out of bounds for alphabet size ${alphSize}`,
            value: typeof a === "number" && Number.isFinite(a) ? a : NaN,
            alphabetName: "Hebrew",
          });
        }

        if (
          typeof b !== "number" ||
          !Number.isFinite(b) ||
          !Number.isInteger(b) ||
          b < 0 ||
          b >= alphSize
        ) {
          throw new UnmappedNumberError({
            message: `Plugboard pair at index ${p} second element (${String(b)}) is out of bounds for alphabet size ${alphSize}`,
            value: typeof b === "number" && Number.isFinite(b) ? b : NaN,
            alphabetName: "Hebrew",
          });
        }

        if (a === b) {
          throw new VectorDimensionMismatchError({
            expectedLength: 2,
            actualLength: 1,
            message: `Plugboard pair at index ${p} cannot connect a socket to itself: [${a}, ${b}]`,
          });
        }

        if (pluggedSockets.has(a)) {
          throw new VectorDimensionMismatchError({
            expectedLength: alphSize,
            actualLength: pluggedSockets.size,
            message: `Plugboard socket ${a} is already connected to another plug`,
          });
        }
        if (pluggedSockets.has(b)) {
          throw new VectorDimensionMismatchError({
            expectedLength: alphSize,
            actualLength: pluggedSockets.size,
            message: `Plugboard socket ${b} is already connected to another plug`,
          });
        }

        pluggedSockets.add(a);
        pluggedSockets.add(b);
        map[a] = b;
        map[b] = a;
        frozenPlugboard.push(Object.freeze([a, b] as const));
      }
    }
    this.plugboard = Object.freeze(frozenPlugboard);
    this.plugboardMap = Object.freeze(map);

    // 7. Store canonical frozen config record
    this.config = Object.freeze({
      rotors: this.rotors,
      initialPositions: this.initialPositions,
      ringSettings: this.ringSettings,
      reflector: this.reflector,
      plugboard: this.plugboard,
      alphabetSize: this.alphabetSize,
    });

    Object.freeze(this);
  }

  /**
   * Static factory method creating a MultiWheelRotation instance from a configuration object.
   *
   * @param config Configuration options record.
   * @returns Newly initialized, deeply frozen MultiWheelRotation instance.
   *
   * @example
   * ```typescript
   * const cipher = MultiWheelRotation.create({
   *   rotors: [rotorI, rotorII, rotorIII],
   *   initialPositions: [0, 0, 0],
   *   reflector: reflectorB,
   * });
   * ```
   */
  static create(config: MultiWheelRotationConfig): MultiWheelRotation;

  /**
   * Static factory method creating a MultiWheelRotation instance from positional arguments.
   *
   * @param rotors Array of rotor wiring definitions.
   * @param initialPositions Array of initial rotor rotational positions.
   * @param reflector Array representing the reflector permutation table.
   * @param ringSettings Optional array of ring settings (defaults to all zeros).
   * @param plugboard Optional array of plugboard pair swaps (defaults to none).
   * @param alphabetSize Optional alphabet modulus (defaults to 22 for Hebrew).
   * @returns Newly initialized, deeply frozen MultiWheelRotation instance.
   */
  static create(
    rotors: readonly RotorWiring[],
    initialPositions: readonly number[],
    reflector: readonly number[],
    ringSettings?: readonly number[],
    plugboard?: readonly (readonly [number, number])[],
    alphabetSize?: number
  ): MultiWheelRotation;

  static create(
    configOrRotors: MultiWheelRotationConfig | readonly RotorWiring[],
    maybePositions?: readonly number[],
    maybeReflector?: readonly number[],
    maybeRingSettings?: readonly number[],
    maybePlugboard?: readonly (readonly [number, number])[],
    maybeAlphabetSize?: number
  ): MultiWheelRotation {
    if (isConfigObject(configOrRotors)) {
      return new MultiWheelRotation(configOrRotors);
    }
    return new MultiWheelRotation(
      configOrRotors,
      maybePositions as readonly number[],
      maybeReflector as readonly number[],
      maybeRingSettings,
      maybePlugboard,
      maybeAlphabetSize
    );
  }

  /**
   * Encrypts a plaintext numerical vector into an enciphered ciphertext vector.
   *
   * Algorithm:
   * 1. Validate all elements in plaintext vector as integers in $[0, m-1]$.
   * 2. Initialize working rotor positions $\mathbf{\theta}$ from `initialPositions`.
   * 3. For each character $p_t$:
   *    a. Advance rotor positions via `stepRotors` (fast rotor steps; double stepping on middle notch).
   *    b. Substitute via entry plugboard $S(p_t)$.
   *    c. Pass through rotors $0 \to K-1$ with dynamic offset $\Delta_j = (\theta_j - r_j) \pmod m$.
   *    d. Reflect via reversing wheel $U$.
   *    e. Pass back through rotors $K-1 \to 0$ via inverse wiring $\sigma_j^{-1}$.
   *    f. Substitute via exit plugboard $S$.
   * 4. Return deeply frozen ciphertext vector.
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot K)$ where $N$ is vector length and $K$ is rotor count.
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
    const K = this.rotorCount;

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
          alphabetName: "Hebrew",
        });
      }
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const currentPositions = [...this.initialPositions];
    const output = new Array<number>(plaintext.length);

    for (let t = 0; t < plaintext.length; t++) {
      // 1. Advance rotors before enciphering
      stepRotors(currentPositions, this.rotors, m);

      // 2. Entry plugboard
      let signal = this.plugboardMap[plaintext[t]!]!;

      // 3. Forward through rotors 0 to K-1
      for (let r = 0; r < K; r++) {
        const offset = ((currentPositions[r]! - this.ringSettings[r]!) % m + m) % m;
        const pin = (signal + offset) % m;
        const wireOut = this.rotors[r]!.forward[pin]!;
        signal = ((wireOut - offset) % m + m) % m;
      }

      // 4. Reflector
      signal = this.reflector[signal]!;

      // 5. Backward through rotors K-1 down to 0
      for (let r = K - 1; r >= 0; r--) {
        const offset = ((currentPositions[r]! - this.ringSettings[r]!) % m + m) % m;
        const pin = (signal + offset) % m;
        const wireOut = this.inverseRotors[r]![pin]!;
        signal = ((wireOut - offset) % m + m) % m;
      }

      // 6. Exit plugboard
      signal = this.plugboardMap[signal]!;

      output[t] = signal;
    }

    return Object.freeze(output);
  }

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
   * - Space Complexity: $O(N)$ auxiliary allocation for the result array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any character index is non-integer or outside $[0, m-1]$.
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    return this.encrypt(ciphertext);
  }

  /**
   * Functional transformation pipeline executing the forward enciphering transformation.
   *
   * @param input Plaintext or ciphertext numerical vector.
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
   * Retrieves the initial position of a rotor at a specific index with negative indexing support.
   *
   * @param index Rotor index in $[-K, K-1]$. Negative values count backwards from `rotorCount`.
   * @returns Initial position $\theta_j(0) \in [0, m-1]$, or `undefined` if index is out of bounds.
   */
  at(index: number): number | undefined {
    if (typeof index !== "number" || !Number.isFinite(index) || !Number.isInteger(index)) {
      return undefined;
    }
    const resolved = index < 0 ? this.initialPositions.length + index : index;
    if (resolved < 0 || resolved >= this.initialPositions.length) {
      return undefined;
    }
    return this.initialPositions[resolved];
  }

  /**
   * Native iterable implementation traversing initial rotor positions.
   *
   * @returns Iterator yielding initial position of each rotor from fast to slow.
   */
  [Symbol.iterator](): Iterator<number> {
    let idx = 0;
    const positions = this.initialPositions;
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
   * @returns String summary e.g. "MultiWheelRotation(alphabetSize=22, rotorCount=3, positions=[0, 0, 0])".
   */
  toString(): string {
    return `MultiWheelRotation(alphabetSize=${this.alphabetSize}, rotorCount=${this.rotorCount}, positions=[${this.initialPositions.join(", ")}])`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, rotorCount, rotors, initialPositions, ringSettings, reflector, and plugboard.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      rotorCount: this.rotorCount,
      rotors: this.rotors.map(r => ({
        forward: [...r.forward],
        turnoverNotches: [...r.turnoverNotches],
      })),
      initialPositions: [...this.initialPositions],
      ringSettings: [...this.ringSettings],
      reflector: [...this.reflector],
      plugboard: this.plugboard.map(p => [p[0], p[1]]),
    };
  }

  /**
   * Generates a diagnostic ASCII table representation of the rotor configurations, turnover notches, and positions.
   *
   * @returns Multi-line ASCII table string showing rotor indices, positions, notches, and ring settings.
   */
  toDebugTable(): string {
    const lines: string[] = [
      "MultiWheelRotation State Matrix:",
      `Alphabet Size: ${this.alphabetSize} | Rotor Count: ${this.rotorCount}`,
      "----------------------------------------------------------------",
      "Rotor | Pos | Ring | Notches              | Core Sample [0..3]",
      "------+-----+------+----------------------+-------------------",
    ];

    for (let r = 0; r < this.rotorCount; r++) {
      const rotor = this.rotors[r]!;
      const pos = String(this.initialPositions[r]).padStart(3, " ");
      const ring = String(this.ringSettings[r]).padStart(4, " ");
      const notches = `[${rotor.turnoverNotches.join(", ")}]`.padEnd(20, " ");
      const sample = `[${rotor.forward.slice(0, 4).join(", ")}...]`;
      lines.push(`  ${r}   | ${pos} | ${ring} | ${notches} | ${sample}`);
    }

    lines.push("----------------------------------------------------------------");
    lines.push(`Plugboard Swaps (${this.plugboard.length}): [${this.plugboard.map(([a, b]) => `${a}<->${b}`).join(", ")}]`);
    lines.push(`Reflector Sample [0..5]: [${this.reflector.slice(0, 6).join(", ")}...]`);
    return lines.join("\n");
  }
}
