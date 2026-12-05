import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  DualClockworkGearsConfig,
  DualClockworkGearHandInterface,
} from "./dual-clockwork-gear-hand.types.ts";

/**
 * Pure deterministic implementation of the Dual Clockwork Gear Hand cipher (Wheatstone Cryptograph).
 *
 * Mathematical Principles:
 * The Wheatstone Cryptograph, invented by Sir Charles Wheatstone in 1867, operates via two
 * concentric dials with coprime divisions: an outer dial with $T_{\text{outer}}$ divisions and an inner
 * dial with $T_{\text{inner}}$ divisions. Two hands pivoted at the center are mechanically connected
 * through a differential gear train.
 *
 * Forward Transformation (Encryption):
 * For each character position $t \ge 0$, the operator moves the outer hand clockwise from its
 * prior position $\theta_{\text{outer}}(t-1)$ to point to plaintext letter $p_t \in [0, T_{\text{outer}} - 1]$.
 * The clockwise angular step on the outer dial is:
 * $$\Delta \theta_{\text{outer}} = ((p_t - \theta_{\text{outer}}(t-1)) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
 *
 * The differential gear train advances the inner hand proportionally:
 * $$\theta_{\text{inner}}(t) = \left(\theta_{\text{inner}}(t-1) + \Delta \theta_{\text{outer}} \cdot \frac{T_{\text{outer}}}{T_{\text{inner}}}\right) \pmod{T_{\text{inner}}}$$
 * The enciphered symbol $c_t$ is read directly from the inner hand position:
 * $$c_t = \theta_{\text{inner}}(t)$$
 *
 * Inverse Transformation (Decryption):
 * Given ciphertext symbol $c_t$, the angular displacement of the inner hand from $\theta_{\text{inner}}(t-1)$ is:
 * $$\Delta \theta_{\text{inner}} = ((c_t - \theta_{\text{inner}}(t-1)) \pmod{T_{\text{inner}}} + T_{\text{inner}}) \pmod{T_{\text{inner}}}$$
 * The outer hand advance is reconstructed via the inverse gear ratio:
 * $$\Delta \theta_{\text{outer}} = \Delta \theta_{\text{inner}} \cdot \frac{T_{\text{inner}}}{T_{\text{outer}}}$$
 * $$p_t = ((\theta_{\text{outer}}(t-1) + \Delta \theta_{\text{outer}}) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
 *
 * Complexity:
 * - Time Complexity: $O(N)$ for message length $N$.
 * - Space Complexity: $O(N)$ auxiliary allocation for immutable frozen output vectors.
 *
 * @example
 * ```typescript
 * import { DualClockworkGearHand } from "./dual-clockwork-gear-hand.ts";
 *
 * const cipher = new DualClockworkGearHand({
 *   outerSize: 22,
 *   innerSize: 22,
 *   initialOuterPos: 0,
 *   initialInnerPos: 5,
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const plaintext = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class DualClockworkGearHand
  implements DualClockworkGearHandInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: DualClockworkGearsConfig;

  /**
   * Number of divisions $T_{\text{outer}}$ on the outer plaintext dial.
   */
  readonly outerSize: number;

  /**
   * Number of divisions $T_{\text{inner}}$ on the inner ciphertext dial.
   */
  readonly innerSize: number;

  /**
   * Resolved initial position $\theta_{\text{outer}}(-1)$ of the outer hand.
   */
  readonly initialOuterPos: number;

  /**
   * Resolved initial position $\theta_{\text{inner}}(-1)$ of the inner hand.
   */
  readonly initialInnerPos: number;

  /**
   * Instantiates a new DualClockworkGearHand cipher from a configuration object.
   *
   * @param config Configuration options containing outerSize, innerSize, and optional initial positions.
   */
  constructor(config: DualClockworkGearsConfig);

  /**
   * Instantiates a new DualClockworkGearHand cipher directly from positional parameters.
   *
   * @param outerSize Number of divisions on the outer plaintext dial.
   * @param innerSize Number of divisions on the inner ciphertext dial.
   * @param initialOuterPos Optional initial position of outer hand (defaults to 0).
   * @param initialInnerPos Optional initial position of inner hand (defaults to 0).
   */
  constructor(
    outerSize: number,
    innerSize: number,
    initialOuterPos?: number,
    initialInnerPos?: number
  );

  /**
   * Internal constructor resolving configuration or positional parameters.
   *
   * @param configOrOuterSize Configuration record or outer dial size.
   * @param maybeInnerSize Inner dial size if positional arguments are used.
   * @param maybeInitialOuterPos Initial outer hand position if positional arguments are used.
   * @param maybeInitialInnerPos Initial inner hand position if positional arguments are used.
   * @throws {VectorDimensionMismatchError} If config is missing or invalid.
   * @throws {InvalidModulusError} If outerSize or innerSize is less than 2 or non-integer.
   * @throws {UnmappedNumberError} If initialOuterPos or initialInnerPos is out of range or non-integer.
   */
  constructor(
    configOrOuterSize: DualClockworkGearsConfig | number,
    maybeInnerSize?: number,
    maybeInitialOuterPos?: number,
    maybeInitialInnerPos?: number
  ) {
    let rawOuterSize: number;
    let rawInnerSize: number;
    let rawInitialOuterPos: number;
    let rawInitialInnerPos: number;

    if (typeof configOrOuterSize === "number") {
      rawOuterSize = configOrOuterSize;
      rawInnerSize = maybeInnerSize as number;
      rawInitialOuterPos = maybeInitialOuterPos ?? 0;
      rawInitialInnerPos = maybeInitialInnerPos ?? 0;
    } else {
      if (
        !configOrOuterSize ||
        typeof configOrOuterSize !== "object" ||
        !("outerSize" in configOrOuterSize) ||
        !("innerSize" in configOrOuterSize)
      ) {
        throw new VectorDimensionMismatchError({
          expectedLength: 2,
          actualLength: 0,
          message:
            "Configuration must be an object containing outerSize and innerSize",
        });
      }
      rawOuterSize = configOrOuterSize.outerSize;
      rawInnerSize = configOrOuterSize.innerSize;
      rawInitialOuterPos = configOrOuterSize.initialOuterPos ?? 0;
      rawInitialInnerPos = configOrOuterSize.initialInnerPos ?? 0;
    }

    if (
      typeof rawOuterSize !== "number" ||
      !Number.isFinite(rawOuterSize) ||
      !Number.isInteger(rawOuterSize) ||
      rawOuterSize < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof rawOuterSize === "number" && Number.isFinite(rawOuterSize)
            ? rawOuterSize
            : 0,
        message: `Outer dial size (outerSize) must be an integer >= 2, received ${String(rawOuterSize)}`,
      });
    }

    if (
      typeof rawInnerSize !== "number" ||
      !Number.isFinite(rawInnerSize) ||
      !Number.isInteger(rawInnerSize) ||
      rawInnerSize < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof rawInnerSize === "number" && Number.isFinite(rawInnerSize)
            ? rawInnerSize
            : 0,
        message: `Inner dial size (innerSize) must be an integer >= 2, received ${String(rawInnerSize)}`,
      });
    }

    if (
      typeof rawInitialOuterPos !== "number" ||
      !Number.isFinite(rawInitialOuterPos) ||
      !Number.isInteger(rawInitialOuterPos) ||
      rawInitialOuterPos < 0 ||
      rawInitialOuterPos >= rawOuterSize
    ) {
      throw new UnmappedNumberError({
        value:
          typeof rawInitialOuterPos === "number" &&
          Number.isFinite(rawInitialOuterPos)
            ? rawInitialOuterPos
            : NaN,
        message: `Initial outer position (${String(rawInitialOuterPos)}) out of bounds for outer dial size ${rawOuterSize}`,
        alphabetName: "Hebrew",
      });
    }

    if (
      typeof rawInitialInnerPos !== "number" ||
      !Number.isFinite(rawInitialInnerPos) ||
      !Number.isInteger(rawInitialInnerPos) ||
      rawInitialInnerPos < 0 ||
      rawInitialInnerPos >= rawInnerSize
    ) {
      throw new UnmappedNumberError({
        value:
          typeof rawInitialInnerPos === "number" &&
          Number.isFinite(rawInitialInnerPos)
            ? rawInitialInnerPos
            : NaN,
        message: `Initial inner position (${String(rawInitialInnerPos)}) out of bounds for inner dial size ${rawInnerSize}`,
        alphabetName: "Hebrew",
      });
    }

    this.outerSize = rawOuterSize;
    this.innerSize = rawInnerSize;
    this.initialOuterPos = rawInitialOuterPos;
    this.initialInnerPos = rawInitialInnerPos;

    this.config = Object.freeze({
      outerSize: rawOuterSize,
      innerSize: rawInnerSize,
      initialOuterPos: rawInitialOuterPos,
      initialInnerPos: rawInitialInnerPos,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh DualClockworkGearHand instance.
   */
  static create(config: DualClockworkGearsConfig): DualClockworkGearHand;

  /**
   * Static factory method for fluent cipher instantiation via positional parameters.
   *
   * @param outerSize Number of divisions on the outer dial.
   * @param innerSize Number of divisions on the inner dial.
   * @param initialOuterPos Optional initial outer hand position.
   * @param initialInnerPos Optional initial inner hand position.
   * @returns Fresh DualClockworkGearHand instance.
   */
  static create(
    outerSize: number,
    innerSize: number,
    initialOuterPos?: number,
    initialInnerPos?: number
  ): DualClockworkGearHand;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrOuterSize Configuration record or outer dial size.
   * @param maybeInnerSize Inner dial size if positional arguments are used.
   * @param maybeInitialOuterPos Initial outer hand position.
   * @param maybeInitialInnerPos Initial inner hand position.
   * @returns Fresh DualClockworkGearHand instance.
   *
   * @example
   * ```typescript
   * const cipher = DualClockworkGearHand.create({
   *   outerSize: 22,
   *   innerSize: 23,
   *   initialOuterPos: 0,
   *   initialInnerPos: 0,
   * });
   * ```
   */
  static create(
    configOrOuterSize: DualClockworkGearsConfig | number,
    maybeInnerSize?: number,
    maybeInitialOuterPos?: number,
    maybeInitialInnerPos?: number
  ): DualClockworkGearHand {
    if (typeof configOrOuterSize === "number") {
      return new DualClockworkGearHand(
        configOrOuterSize,
        maybeInnerSize as number,
        maybeInitialOuterPos,
        maybeInitialInnerPos
      );
    }
    return new DualClockworkGearHand(configOrOuterSize);
  }

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers.
   *
   * Formula:
   * $$((x \pmod m) + m) \pmod m$$
   *
   * @param value Real or integer number.
   * @param modulus Positive modulus base $m$.
   * @returns Positive residue in $[0, m)$.
   */
  private safeMod(value: number, modulus: number): number {
    return ((value % modulus) + modulus) % modulus;
  }

  /**
   * Validates that an element is a valid plaintext residue in $[0, outerSize - 1]$.
   *
   * @param value Candidate plaintext index.
   * @throws {UnmappedNumberError} If value is non-integer, non-finite, or outside $[0, outerSize - 1]$.
   */
  private validatePlaintextElement(value: number): void {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      !Number.isInteger(value) ||
      value < 0 ||
      value >= this.outerSize
    ) {
      throw new UnmappedNumberError({
        value: typeof value === "number" && Number.isFinite(value) ? value : NaN,
        message: `Plaintext element ${String(value)} is out of bounds for outer dial size ${this.outerSize}`,
        alphabetName: "Hebrew",
      });
    }
  }

  /**
   * Validates that an element is a valid ciphertext residue in $[0, innerSize)$.
   *
   * @param value Candidate ciphertext symbol.
   * @throws {UnmappedNumberError} If value is non-finite or outside $[0, innerSize)$.
   */
  private validateCiphertextElement(value: number): void {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value >= this.innerSize
    ) {
      throw new UnmappedNumberError({
        value: typeof value === "number" && Number.isFinite(value) ? value : NaN,
        message: `Ciphertext element ${String(value)} is out of bounds for inner dial size ${this.innerSize}`,
        alphabetName: "Hebrew",
      });
    }
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$\Delta \theta_{\text{outer}} = ((p_t - \theta_{\text{outer}}(t-1)) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
   * $$\theta_{\text{inner}}(t) = \left(\theta_{\text{inner}}(t-1) + \Delta \theta_{\text{outer}} \cdot \frac{T_{\text{outer}}}{T_{\text{inner}}}\right) \pmod{T_{\text{inner}}}$$
   * $$c_t = \theta_{\text{inner}}(t)$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, T_{\text{outer}} - 1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, T_{\text{outer}} - 1]$.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    let prevOuter = this.initialOuterPos;
    let prevInner = this.initialInnerPos;

    const ratio = this.outerSize / this.innerSize;
    const isSameModulus = this.outerSize === this.innerSize;

    for (let t = 0; t < len; t++) {
      const p = plaintext[t]!;
      this.validatePlaintextElement(p);

      const deltaOuter = this.safeMod(p - prevOuter, this.outerSize);
      const deltaInner = deltaOuter * ratio;
      let nextInner = this.safeMod(prevInner + deltaInner, this.innerSize);

      if (isSameModulus) {
        nextInner = Math.round(nextInner);
      }

      result[t] = nextInner;
      prevOuter = p;
      prevInner = nextInner;
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$\Delta \theta_{\text{inner}} = ((c_t - \theta_{\text{inner}}(t-1)) \pmod{T_{\text{inner}}} + T_{\text{inner}}) \pmod{T_{\text{inner}}}$$
   * $$\Delta \theta_{\text{outer}} = \Delta \theta_{\text{inner}} \cdot \frac{T_{\text{inner}}}{T_{\text{outer}}}$$
   * $$p_t = ((\theta_{\text{outer}}(t-1) + \Delta \theta_{\text{outer}}) \pmod{T_{\text{outer}}} + T_{\text{outer}}) \pmod{T_{\text{outer}}}$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, T_{\text{inner}} - 1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, T_{\text{inner}} - 1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    let prevOuter = this.initialOuterPos;
    let prevInner = this.initialInnerPos;

    const inverseRatio = this.innerSize / this.outerSize;

    for (let t = 0; t < len; t++) {
      const c = ciphertext[t]!;
      this.validateCiphertextElement(c);

      const deltaInner = this.safeMod(c - prevInner, this.innerSize);
      const deltaOuter = deltaInner * inverseRatio;
      const unroundedP = this.safeMod(prevOuter + deltaOuter, this.outerSize);
      const recoveredP = Math.round(unroundedP) % this.outerSize;

      result[t] = recoveredP;
      prevOuter = recoveredP;
      prevInner = c;
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation.
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]).map(v => ((v % 22) + 22) % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Retrieves the inner hand position corresponding to a direct outer hand move from `initialOuterPos` to `index`.
   *
   * Supports negative indexing (negative values count backwards from `outerSize`).
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Outer dial division index in $[0, T_{\text{outer}} - 1]$.
   * @returns Inner hand position or undefined if index is out of bounds.
   *
   * @example
   * ```typescript
   * const innerPos = cipher.at(0);
   * const lastInnerPos = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    const resolvedIndex = index < 0 ? this.outerSize + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= this.outerSize) {
      return undefined;
    }

    const deltaOuter = this.safeMod(
      resolvedIndex - this.initialOuterPos,
      this.outerSize
    );
    const ratio = this.outerSize / this.innerSize;
    const deltaInner = deltaOuter * ratio;
    const innerPos = this.safeMod(this.initialInnerPos + deltaInner, this.innerSize);

    return this.outerSize === this.innerSize ? Math.round(innerPos) : innerPos;
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "DualClockworkGearHand(outerSize=22, innerSize=23, initialOuterPos=0, initialInnerPos=0)".
   */
  toString(): string {
    return `DualClockworkGearHand(outerSize=${this.outerSize}, innerSize=${this.innerSize}, initialOuterPos=${this.initialOuterPos}, initialInnerPos=${this.initialInnerPos})`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing outerSize, innerSize, initialOuterPos, and initialInnerPos.
   */
  toJSON(): Record<string, unknown> {
    return {
      outerSize: this.outerSize,
      innerSize: this.innerSize,
      initialOuterPos: this.initialOuterPos,
      initialInnerPos: this.initialInnerPos,
    };
  }

  /**
   * Generates a diagnostic ASCII table representation of the gear ratios and step mappings.
   *
   * Complexity:
   * - Time Complexity: $O(T_{\text{outer}})$.
   * - Space Complexity: $O(T_{\text{outer}})$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing step indices, outer positions, and inner hand positions.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `DualClockworkGearHand (outerSize=${this.outerSize}, innerSize=${this.innerSize}, initialOuterPos=${this.initialOuterPos}, initialInnerPos=${this.initialInnerPos})`,
      "Outer Pos | Delta Outer | Inner Hand Pos | Transformed",
      "----------+-------------+----------------+------------",
    ];

    const displayCount = Math.min(this.outerSize, 22);
    for (let p = 0; p < displayCount; p++) {
      const deltaOuter = this.safeMod(p - this.initialOuterPos, this.outerSize);
      const innerPos = this.at(p)!;
      const pCol = p.toString().padStart(9, " ");
      const dCol = deltaOuter.toString().padStart(11, " ");
      const iCol = (typeof innerPos === "number"
        ? Number.isInteger(innerPos)
          ? innerPos.toString()
          : innerPos.toFixed(4)
        : "N/A"
      ).padStart(14, " ");
      const tCol = (typeof innerPos === "number"
        ? (Math.round(innerPos) % this.innerSize).toString()
        : "N/A"
      ).padStart(11, " ");
      lines.push(`${pCol} | ${dCol} | ${iCol} | ${tCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over inner hand positions across all outer dial divisions.
   *
   * @returns Iterator yielding inner hand positions for outer divisions $0, \dots, T_{\text{outer}} - 1$.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.outerSize; i++) {
      yield this.at(i)!;
    }
  }
}
