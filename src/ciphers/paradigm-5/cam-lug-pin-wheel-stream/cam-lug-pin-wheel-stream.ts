import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  PinWheelDefinition,
  DrumBarDefinition,
  CamLugPinWheelsConfig,
  CamLugPinWheelStreamInterface,
  EncryptResult,
  DecryptResult,
} from "./cam-lug-pin-wheel-stream.types.ts";

function isConfigObject(
  value: unknown
): value is CamLugPinWheelsConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "wheels" in value &&
    "bars" in value
  );
}

/**
 * Pure deterministic implementation of Cam Lug Pin Wheel Stream Quad (M-209 / Hagelin C-38).
 *
 * Mathematical Principles:
 * The Hagelin M-209 cipher machine operates via a mechanical pin-and-lug interaction to generate
 * a pseudo-random keystream of integer displacements.
 *
 * Pin Bank Dynamics:
 * A bank of $W$ rotating pin-wheels with mutually coprime sizes $S_0, S_1, \dots, S_{W-1}$ advances
 * synchronously by 1 pin position per enciphered character. For character step $t \ge 0$, wheel $i$
 * presents the pin at rotational index:
 * $$\text{pinIndex}(i, t) = (I_i + t) \pmod{S_i}$$
 * where $I_i$ is the initial starting pin position of wheel $i$.
 *
 * Drum Bar Actuation:
 * A rotating cylindrical drum contains $B$ axial bars, each equipped with movable guide lugs
 * positioned opposite specific pin-wheels. A bar $k$ is actuated if AT LEAST ONE of its lugs
 * engages an active (protruding) pin on the corresponding wheel:
 * $$\mathbb{I}(\text{bar } k \text{ actuated at step } t) = \begin{cases} 1 & \text{if } \exists w \in \text{bar}_k.\text{lugs} \text{ such that } \text{isActive}(w, t) = \text{true} \\ 0 & \text{otherwise} \end{cases}$$
 *
 * Keystream Displacement ($s_t$):
 * Each actuated bar kicks an intermediate gear train, advancing the character print wheel by 1 tooth.
 * The instantaneous keystream shift value $s_t$ is the sum of all actuated drum bars:
 * $$s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t), \quad 0 \le s_t \le B$$
 *
 * Reciprocal Beaufort Transformation:
 * Encryption subtracts the plaintext letter index $p_t$ from keystream $s_t$ modulo $m$:
 * $$c_t \equiv (s_t - p_t + m) \pmod m$$
 *
 * Decryption is mathematically reciprocal (involutory with identical keystream):
 * $$p_t \equiv (s_t - c_t + m) \pmod m$$
 *
 * Euclidean Residue Normalization:
 * To guarantee non-negative residues in Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for Hebrew):
 * $$\text{safeMod}(x, m) = ((x \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Encryption / Decryption Time: $O(N \cdot B \cdot L_{\max})$ where $N$ is vector length, $B$ is bar count, and $L_{\max}$ is max lugs per bar.
 * - Auxiliary Space: $O(N)$ for allocating deeply frozen output arrays.
 *
 * @example
 * ```typescript
 * import { CamLugPinWheelStream } from "./cam-lug-pin-wheel-stream.ts";
 *
 * const cipher = new CamLugPinWheelStream({
 *   wheels: [
 *     { size: 3, activePins: [true, false, true] },
 *     { size: 4, activePins: [false, true, true, false] },
 *   ],
 *   bars: [
 *     { lugs: [0] },
 *     { lugs: [1] },
 *     { lugs: [0, 1] },
 *   ],
 * });
 *
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const plaintext = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class CamLugPinWheelStream
  implements CamLugPinWheelStreamInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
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
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly alphabetSize: number;

  /**
   * Total number of mechanical pin-wheels $W$.
   */
  readonly wheelCount: number;

  /**
   * Total number of drum bars $B$.
   */
  readonly barCount: number;

  /**
   * Instantiates a new CamLugPinWheelStream cipher from a configuration object.
   *
   * @param config Configuration options containing wheels, bars, and optional alphabetSize.
   */
  constructor(config: CamLugPinWheelsConfig);

  /**
   * Instantiates a new CamLugPinWheelStream cipher directly from positional parameters.
   *
   * @param wheels Collection of mechanical pin-wheels.
   * @param bars Collection of drum bars.
   * @param alphabetSize Optional modular alphabet ring order (defaults to 22).
   */
  constructor(
    wheels: readonly PinWheelDefinition[],
    bars: readonly DrumBarDefinition[],
    alphabetSize?: number
  );

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrWheels Configuration record or pin-wheels array.
   * @param maybeBars Drum bars array when using positional parameters.
   * @param maybeAlphabetSize Modular ring order when using positional parameters.
   * @throws {VectorDimensionMismatchError} If config, wheels, or bars is missing, empty, or misconfigured.
   * @throws {InvalidModulusError} If wheel size < 1 or alphabetSize < 2.
   * @throws {UnmappedNumberError} If wheel initialPosition or bar lug indices are out of range.
   */
  constructor(
    configOrWheels: CamLugPinWheelsConfig | readonly PinWheelDefinition[],
    maybeBars?: readonly DrumBarDefinition[],
    maybeAlphabetSize?: number
  ) {
    let rawWheels: readonly PinWheelDefinition[];
    let rawBars: readonly DrumBarDefinition[];
    let rawAlphabetSize: number;

    if (isConfigObject(configOrWheels)) {
      rawWheels = configOrWheels.wheels;
      rawBars = configOrWheels.bars;
      rawAlphabetSize = configOrWheels.alphabetSize ?? 22;
    } else if (Array.isArray(configOrWheels)) {
      rawWheels = configOrWheels;
      rawBars = (maybeBars ?? []) as readonly DrumBarDefinition[];
      rawAlphabetSize = maybeAlphabetSize ?? 22;
    } else {
      throw new VectorDimensionMismatchError({
        expectedLength: 2,
        actualLength: 0,
        message: "Configuration must be an object containing wheels and bars",
      });
    }

    // Validate alphabetSize
    if (
      typeof rawAlphabetSize !== "number" ||
      !Number.isFinite(rawAlphabetSize) ||
      !Number.isInteger(rawAlphabetSize) ||
      rawAlphabetSize < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof rawAlphabetSize === "number" && Number.isFinite(rawAlphabetSize)
            ? rawAlphabetSize
            : 0,
        message: `Alphabet size must be an integer >= 2, received ${String(rawAlphabetSize)}`,
      });
    }

    // Validate wheels
    if (!Array.isArray(rawWheels) || rawWheels.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(rawWheels) ? rawWheels.length : 0,
        message: "Wheels collection must be a non-empty array",
      });
    }

    const clonedWheels: PinWheelDefinition[] = [];
    for (let i = 0; i < rawWheels.length; i++) {
      const wheel = rawWheels[i];
      if (!wheel || typeof wheel !== "object") {
        throw new VectorDimensionMismatchError({
          expectedLength: 2,
          actualLength: 0,
          message: `Wheel ${i} configuration is invalid`,
        });
      }

      if (
        typeof wheel.size !== "number" ||
        !Number.isFinite(wheel.size) ||
        !Number.isInteger(wheel.size) ||
        wheel.size < 1
      ) {
        throw new InvalidModulusError({
          modulus:
            typeof wheel.size === "number" && Number.isFinite(wheel.size)
              ? wheel.size
              : 0,
          message: `Wheel ${i} size must be an integer >= 1, received ${String(wheel.size)}`,
        });
      }

      if (!Array.isArray(wheel.activePins) || wheel.activePins.length !== wheel.size) {
        throw new VectorDimensionMismatchError({
          expectedLength: wheel.size,
          actualLength: Array.isArray(wheel.activePins) ? wheel.activePins.length : 0,
          message: `Wheel ${i} activePins length does not match wheel size ${wheel.size}`,
        });
      }

      const initialPos = wheel.initialPosition ?? 0;
      if (
        typeof initialPos !== "number" ||
        !Number.isFinite(initialPos) ||
        !Number.isInteger(initialPos) ||
        initialPos < 0 ||
        initialPos >= wheel.size
      ) {
        throw new UnmappedNumberError({
          value:
            typeof initialPos === "number" && Number.isFinite(initialPos)
              ? initialPos
              : NaN,
          message: `Wheel ${i} initial position ${String(initialPos)} out of bounds for wheel size ${wheel.size}`,
          alphabetName: "Hebrew",
        });
      }

      clonedWheels.push(
        Object.freeze({
          size: wheel.size,
          activePins: Object.freeze([...wheel.activePins]),
          initialPosition: initialPos,
        })
      );
    }

    // Validate bars
    if (!Array.isArray(rawBars) || rawBars.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(rawBars) ? rawBars.length : 0,
        message: "Bars collection must be a non-empty array",
      });
    }

    const clonedBars: DrumBarDefinition[] = [];
    for (let k = 0; k < rawBars.length; k++) {
      const bar = rawBars[k];
      if (!bar || typeof bar !== "object" || !Array.isArray(bar.lugs)) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message: `Bar ${k} configuration is invalid`,
        });
      }

      for (let l = 0; l < bar.lugs.length; l++) {
        const lug = bar.lugs[l];
        if (
          typeof lug !== "number" ||
          !Number.isFinite(lug) ||
          !Number.isInteger(lug) ||
          lug < 0 ||
          lug >= clonedWheels.length
        ) {
          throw new UnmappedNumberError({
            value: typeof lug === "number" && Number.isFinite(lug) ? lug : NaN,
            message: `Lug wheel index ${String(lug)} on bar ${k} is out of bounds for wheel count ${clonedWheels.length}`,
            alphabetName: "Hebrew",
          });
        }
      }

      clonedBars.push(
        Object.freeze({
          lugs: Object.freeze([...bar.lugs]),
        })
      );
    }

    this.alphabetSize = rawAlphabetSize;
    this.wheels = Object.freeze(clonedWheels);
    this.bars = Object.freeze(clonedBars);
    this.wheelCount = clonedWheels.length;
    this.barCount = clonedBars.length;

    this.config = Object.freeze({
      wheels: this.wheels,
      bars: this.bars,
      alphabetSize: this.alphabetSize,
    });
  }

  /**
   * Static factory method for fluent instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh CamLugPinWheelStream instance.
   */
  static create(config: CamLugPinWheelsConfig): CamLugPinWheelStream;

  /**
   * Static factory method for fluent instantiation via positional arguments.
   *
   * @param wheels Collection of mechanical pin-wheels.
   * @param bars Collection of drum bars.
   * @param alphabetSize Optional modular alphabet ring order (defaults to 22).
   * @returns Fresh CamLugPinWheelStream instance.
   */
  static create(
    wheels: readonly PinWheelDefinition[],
    bars: readonly DrumBarDefinition[],
    alphabetSize?: number
  ): CamLugPinWheelStream;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrWheels Configuration record or pin-wheels array.
   * @param maybeBars Drum bars array when using positional arguments.
   * @param maybeAlphabetSize Modular ring order when using positional arguments.
   * @returns Fresh CamLugPinWheelStream instance.
   *
   * @example
   * ```typescript
   * const cipher = CamLugPinWheelStream.create({ wheels, bars });
   * ```
   */
  static create(
    configOrWheels: CamLugPinWheelsConfig | readonly PinWheelDefinition[],
    maybeBars?: readonly DrumBarDefinition[],
    maybeAlphabetSize?: number
  ): CamLugPinWheelStream {
    if (isConfigObject(configOrWheels)) {
      return new CamLugPinWheelStream(configOrWheels);
    }
    return new CamLugPinWheelStream(
      configOrWheels,
      (maybeBars ?? []) as readonly DrumBarDefinition[],
      maybeAlphabetSize
    );
  }

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers.
   *
   * Formula:
   * $$((x \pmod m) + m) \pmod m$$
   *
   * @param value Real or integer number.
   * @param modulus Positive modulus base $m$.
   * @returns Positive residue in $[0, m - 1]$.
   */
  private safeMod(value: number, modulus: number): number {
    return ((value % modulus) + modulus) % modulus;
  }

  /**
   * Validates that an element is a valid numerical symbol in $[0, alphabetSize - 1]$.
   *
   * @param value Candidate letter index.
   * @throws {UnmappedNumberError} If value is non-integer, non-finite, or outside $[0, alphabetSize - 1]$.
   */
  private validateElement(value: number): void {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      !Number.isInteger(value) ||
      value < 0 ||
      value >= this.alphabetSize
    ) {
      throw new UnmappedNumberError({
        value: typeof value === "number" && Number.isFinite(value) ? value : NaN,
        message: `Element ${String(value)} is out of bounds for alphabet size ${this.alphabetSize}`,
        alphabetName: "Hebrew",
      });
    }
  }

  /**
   * Determines whether wheel $w$ has an active pin engaging drum lugs at character step $t$.
   *
   * Formula:
   * $$\text{pinIndex}(w, t) = (I_w + t) \pmod{S_w}$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param wheelIndex Wheel index in $[0, W - 1]$.
   * @param step Non-negative character step $t \ge 0$.
   * @returns True if pin at $(I_w + t) \pmod{S_w}$ is active, false otherwise.
   * @throws {VectorDimensionMismatchError} If wheelIndex is out of range $[0, W - 1]$.
   */
  isPinActive(wheelIndex: number, step: number): boolean {
    const wheel = this.wheels[wheelIndex];
    if (!wheel) {
      throw new VectorDimensionMismatchError({
        expectedLength: this.wheelCount,
        actualLength: wheelIndex,
        message: `Wheel index ${wheelIndex} is out of bounds [0, ${this.wheelCount - 1}]`,
      });
    }
    const pinIdx = this.safeMod((wheel.initialPosition ?? 0) + step, wheel.size);
    return wheel.activePins[pinIdx] === true;
  }

  /**
   * Determines whether drum bar $k$ is actuated at character step $t$.
   *
   * A bar is actuated if AT LEAST ONE lug on the bar aligns with an active pin on its corresponding wheel:
   * $$\mathbb{I}(\text{bar } k \text{ actuated at step } t) = \begin{cases} 1 & \text{if } \exists w \in \text{bar}_k.\text{lugs} \text{ such that } \text{isActive}(w, t) = \text{true} \\ 0 & \text{otherwise} \end{cases}$$
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L$ is lug count on bar $k$.
   * - Space Complexity: $O(1)$.
   *
   * @param barIndex Bar index in $[0, B - 1]$.
   * @param step Non-negative character step $t \ge 0$.
   * @returns True if bar $k$ is actuated at step $t$, false otherwise.
   * @throws {VectorDimensionMismatchError} If barIndex is out of range $[0, B - 1]$.
   */
  isBarActuated(barIndex: number, step: number): boolean {
    const bar = this.bars[barIndex];
    if (!bar) {
      throw new VectorDimensionMismatchError({
        expectedLength: this.barCount,
        actualLength: barIndex,
        message: `Bar index ${barIndex} is out of bounds [0, ${this.barCount - 1}]`,
      });
    }
    for (let i = 0; i < bar.lugs.length; i++) {
      const w = bar.lugs[i]!;
      if (this.isPinActive(w, step)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Computes the raw keystream displacement value $s_t$ at character step $t$.
   *
   * Formula:
   * $$s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t)$$
   *
   * Complexity:
   * - Time Complexity: $O(B \cdot L_{\max})$ where $B$ is bar count and $L_{\max}$ is max lugs per bar.
   * - Space Complexity: $O(1)$.
   *
   * @param step Non-negative character step index $t \ge 0$.
   * @returns Total number of actuated drum bars $s_t \in [0, B]$.
   */
  getKeystreamAt(step: number): number {
    let actuatedCount = 0;
    for (let k = 0; k < this.barCount; k++) {
      if (this.isBarActuated(k, step)) {
        actuatedCount++;
      }
    }
    return actuatedCount;
  }

  /**
   * Retrieves a physical pin-wheel definition by index.
   *
   * @param wheelIndex Wheel index in $[0, W - 1]$.
   * @returns Immutable PinWheelDefinition.
   * @throws {VectorDimensionMismatchError} If index is out of bounds.
   */
  getWheelAt(wheelIndex: number): PinWheelDefinition {
    const wheel = this.wheels[wheelIndex];
    if (!wheel) {
      throw new VectorDimensionMismatchError({
        expectedLength: this.wheelCount,
        actualLength: wheelIndex,
        message: `Wheel index ${wheelIndex} is out of bounds [0, ${this.wheelCount - 1}]`,
      });
    }
    return wheel;
  }

  /**
   * Retrieves a drum bar definition by index.
   *
   * @param barIndex Bar index in $[0, B - 1]$.
   * @returns Immutable DrumBarDefinition.
   * @throws {VectorDimensionMismatchError} If index is out of bounds.
   */
  getBarAt(barIndex: number): DrumBarDefinition {
    const bar = this.bars[barIndex];
    if (!bar) {
      throw new VectorDimensionMismatchError({
        expectedLength: this.barCount,
        actualLength: barIndex,
        message: `Bar index ${barIndex} is out of bounds [0, ${this.barCount - 1}]`,
      });
    }
    return bar;
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via reciprocal Beaufort subtraction.
   *
   * Transformation Rule:
   * $$c_t \equiv (s_t - p_t + m) \pmod m, \quad s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t)$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot B \cdot L_{\max})$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @param startOffset Optional character step offset to start encryption from (defaults to 0).
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[], startOffset = 0): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    for (let t = 0; t < len; t++) {
      const p = plaintext[t]!;
      this.validateElement(p);

      const step = startOffset + t;
      const s = this.getKeystreamAt(step);
      result[t] = this.safeMod(s - p, this.alphabetSize);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector via reciprocal Beaufort subtraction.
   *
   * Inversion Rule:
   * $$p_t \equiv (s_t - c_t + m) \pmod m, \quad s_t = \sum_{k=0}^{B-1} \mathbb{I}(\text{bar } k \text{ actuated at step } t)$$
   *
   * Roundtrip Identity:
   * $$\text{safeMod}(s_t - \text{safeMod}(s_t - p_t, m), m) = \text{safeMod}(p_t, m) = p_t$$
   *
   * Complexity:
   * - Time Complexity: $O(N \cdot B \cdot L_{\max})$.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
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
  decrypt(ciphertext: readonly number[], startOffset = 0): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    for (let t = 0; t < len; t++) {
      const c = ciphertext[t]!;
      this.validateElement(c);

      const step = startOffset + t;
      const s = this.getKeystreamAt(step);
      result[t] = this.safeMod(s - c, this.alphabetSize);
    }

    return Object.freeze(result);
  }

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
  transform(input: readonly number[], startOffset = 0): readonly number[] {
    return this.encrypt(input, startOffset);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @param startOffset Optional step offset.
   * @returns EncryptResult containing frozen ciphertext.
   */
  encryptDetailed(plaintext: readonly number[], startOffset = 0): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext, startOffset),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @param startOffset Optional step offset.
   * @returns DecryptResult containing frozen plaintext.
   */
  decryptDetailed(ciphertext: readonly number[], startOffset = 0): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext, startOffset),
    });
  }

  /**
   * Retrieves the keystream value $s_t$ at step index with negative indexing support.
   *
   * Negative indices count backwards from `alphabetSize`: $[-m, m - 1]$.
   *
   * Complexity:
   * - Time Complexity: $O(B \cdot L_{\max})$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Step index in $[-m, m - 1]$.
   * @returns Keystream value $s_t$ or undefined if out of bounds.
   *
   * @example
   * ```typescript
   * const s0 = cipher.at(0);
   * const sLast = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    const resolvedIndex = index < 0 ? this.alphabetSize + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= this.alphabetSize) {
      return undefined;
    }
    return this.getKeystreamAt(resolvedIndex);
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "CamLugPinWheelStream(wheelCount=6, barCount=27, alphabetSize=22)".
   */
  toString(): string {
    return `CamLugPinWheelStream(wheelCount=${this.wheelCount}, barCount=${this.barCount}, alphabetSize=${this.alphabetSize})`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, wheelCount, barCount, wheels, and bars.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      wheelCount: this.wheelCount,
      barCount: this.barCount,
      wheels: this.wheels.map((w) => ({
        size: w.size,
        activePins: [...w.activePins],
        initialPosition: w.initialPosition ?? 0,
      })),
      bars: this.bars.map((b) => ({
        lugs: [...b.lugs],
      })),
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the wheels, bars, and keystream steps.
   *
   * Complexity:
   * - Time Complexity: $O(\text{steps} \cdot B \cdot L_{\max})$.
   * - Space Complexity: $O(\text{steps} \cdot W)$ string output buffer.
   *
   * @param steps Optional number of character steps to visualize (default 10).
   * @returns Multi-line ASCII table string showing step, active pins, actuated bars, and keystream values.
   */
  toDebugTable(steps = 10): string {
    const lines: string[] = [
      `CamLugPinWheelStream (wheelCount=${this.wheelCount}, barCount=${this.barCount}, alphabetSize=${this.alphabetSize})`,
      "Step | Active Pins (W0..Wn) | Keystream (s_t) | Keystream mod m",
      "-----+----------------------+-----------------+----------------",
    ];

    for (let t = 0; t < steps; t++) {
      const pinStates = this.wheels
        .map((_, wIdx) => (this.isPinActive(wIdx, t) ? "1" : "0"))
        .join("");
      const st = this.getKeystreamAt(t);
      const stMod = this.safeMod(st, this.alphabetSize);

      const stepCol = t.toString().padStart(4, " ");
      const pinsCol = pinStates.padEnd(20, " ");
      const stCol = st.toString().padStart(15, " ");
      const modCol = stMod.toString().padStart(15, " ");

      lines.push(`${stepCol} | ${pinsCol} | ${stCol} | ${modCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over keystream values for steps $0 \dots \text{alphabetSize} - 1$.
   *
   * @returns Iterator yielding keystream values $s_t$.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.alphabetSize; i++) {
      yield this.getKeystreamAt(i);
    }
  }
}
