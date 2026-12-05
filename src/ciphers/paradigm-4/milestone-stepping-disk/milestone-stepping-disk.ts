import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  MilestoneSteppingDiskConfig,
  MilestoneSteppingDiskInterface,
} from "./milestone-stepping-disk.types.ts";

/**
 * Pure deterministic implementation of the Milestone Stepping Disk cipher (Alberti Cipher Disk).
 *
 * Mathematical Principles:
 * The Alberti stepping disk cipher operates over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Hebrew alphabet space).
 * It simulates concentric movable cipher disks. The outer fixed ring contains the plaintext alphabet,
 * while the inner movable disk advances by a rotational angle $\Delta$ (`stepAngle`) after every
 * milestone interval of $T$ (`steppingPeriod`) characters.
 *
 * At zero-indexed character position $i \ge 0$, the milestone index is given by:
 * $$\mu(i) = \left\lfloor \frac{i}{T} \right\rfloor$$
 * The rotational angular shift offset $\theta(i)$ is defined by:
 * $$\theta(i) \equiv \left(\text{initialOffset} + \mu(i) \cdot \text{stepAngle}\right) \pmod m$$
 *
 * Forward Transformation (Encryption):
 * For each plaintext letter index $p_i \in \mathbb{Z}/m\mathbb{Z}$:
 * $$c_i \equiv (p_i + \theta(i)) \pmod m$$
 *
 * Inverse Transformation (Decryption):
 * The inverse recovers plaintext by subtracting the angular shift:
 * $$p_i \equiv (c_i - \theta(i)) \pmod m$$
 *
 * Ring Invariants:
 * In the Hebrew canonical space, $m = 22$. Negative residues resulting from modular
 * subtraction are strictly normalized using Euclidean residue reduction:
 * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is vector length.
 * - Space Complexity: $O(N)$ to allocate frozen immutable result vectors.
 *
 * @example
 * ```typescript
 * import { MilestoneSteppingDisk } from "./milestone-stepping-disk.ts";
 *
 * const cipher = new MilestoneSteppingDisk({
 *   initialOffset: 2,
 *   steppingPeriod: 3,
 *   stepAngle: 4,
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20]); // [3, 15, 0]
 * const plaintext = cipher.decrypt(ciphertext);  // [1, 13, 20]
 * ```
 */
export class MilestoneSteppingDisk
  implements MilestoneSteppingDiskInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: MilestoneSteppingDiskConfig;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Initial rotational offset $\text{offset}_0$ applied at $i = 0$.
   */
  readonly initialOffset: number;

  /**
   * Stepping period length $T \ge 1$.
   */
  readonly steppingPeriod: number;

  /**
   * Rotational angle step increment $\Delta$ added per milestone.
   */
  readonly stepAngle: number;

  /**
   * Instantiates a new MilestoneSteppingDisk cipher from a configuration object.
   *
   * @param config Configuration options containing initialOffset, steppingPeriod, stepAngle, and optional alphabetSize.
   */
  constructor(config: MilestoneSteppingDiskConfig);

  /**
   * Instantiates a new MilestoneSteppingDisk cipher directly from numerical parameters.
   *
   * @param initialOffset Initial angular offset at character index $0$.
   * @param steppingPeriod Stepping milestone interval $T \ge 1$.
   * @param stepAngle Angular step increment $\Delta$.
   * @param alphabetSize Optional alphabet ring modulus $m$ (defaults to 22).
   */
  constructor(
    initialOffset: number,
    steppingPeriod: number,
    stepAngle: number,
    alphabetSize?: number
  );

  /**
   * Internal constructor implementation resolving configuration or positional parameters.
   *
   * @param configOrInitialOffset Configuration record or initial offset number.
   * @param maybeSteppingPeriod Stepping period if first parameter is number.
   * @param maybeStepAngle Step angle if first parameter is number.
   * @param maybeAlphabetSize Optional alphabet size if first parameter is number.
   * @throws {VectorDimensionMismatchError} If config is missing, not an object, or steppingPeriod < 1.
   * @throws {InvalidModulusError} If alphabetSize < 2, non-integer, or if initialOffset/stepAngle are non-integer/non-finite.
   */
  constructor(
    configOrInitialOffset: MilestoneSteppingDiskConfig | number,
    maybeSteppingPeriod?: number,
    maybeStepAngle?: number,
    maybeAlphabetSize?: number
  ) {
    let initialOffset: number;
    let steppingPeriod: number;
    let stepAngle: number;
    let alphabetSize: number;

    if (typeof configOrInitialOffset === "number") {
      initialOffset = configOrInitialOffset;
      steppingPeriod = maybeSteppingPeriod as number;
      stepAngle = maybeStepAngle as number;
      alphabetSize = maybeAlphabetSize ?? 22;
    } else {
      if (
        !configOrInitialOffset ||
        typeof configOrInitialOffset !== "object" ||
        !("initialOffset" in configOrInitialOffset) ||
        !("steppingPeriod" in configOrInitialOffset) ||
        !("stepAngle" in configOrInitialOffset)
      ) {
        throw new VectorDimensionMismatchError({
          expectedLength: 3,
          actualLength: 0,
          message:
            "Configuration must be an object containing initialOffset, steppingPeriod, and stepAngle",
        });
      }
      initialOffset = configOrInitialOffset.initialOffset;
      steppingPeriod = configOrInitialOffset.steppingPeriod;
      stepAngle = configOrInitialOffset.stepAngle;
      alphabetSize = configOrInitialOffset.alphabetSize ?? 22;
    }

    if (
      typeof alphabetSize !== "number" ||
      !Number.isFinite(alphabetSize) ||
      !Number.isInteger(alphabetSize) ||
      alphabetSize < 2
    ) {
      throw new InvalidModulusError({
        message: `Alphabet size (modulus) must be an integer >= 2, received ${String(alphabetSize)}`,
        modulus:
          typeof alphabetSize === "number" && Number.isFinite(alphabetSize)
            ? alphabetSize
            : 0,
      });
    }

    if (
      typeof steppingPeriod !== "number" ||
      !Number.isFinite(steppingPeriod) ||
      !Number.isInteger(steppingPeriod) ||
      steppingPeriod < 1
    ) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength:
          typeof steppingPeriod === "number" && Number.isFinite(steppingPeriod)
            ? steppingPeriod
            : 0,
        message: `Stepping period must be a positive integer >= 1, received ${String(steppingPeriod)}`,
      });
    }

    if (
      typeof initialOffset !== "number" ||
      !Number.isFinite(initialOffset) ||
      !Number.isInteger(initialOffset)
    ) {
      throw new InvalidModulusError({
        message: `Initial offset must be a finite integer, received ${String(initialOffset)}`,
        modulus: alphabetSize,
      });
    }

    if (
      typeof stepAngle !== "number" ||
      !Number.isFinite(stepAngle) ||
      !Number.isInteger(stepAngle)
    ) {
      throw new InvalidModulusError({
        message: `Step angle must be a finite integer, received ${String(stepAngle)}`,
        modulus: alphabetSize,
      });
    }

    this.alphabetSize = alphabetSize;
    this.initialOffset = initialOffset;
    this.steppingPeriod = steppingPeriod;
    this.stepAngle = stepAngle;

    this.config = Object.freeze({
      initialOffset,
      steppingPeriod,
      stepAngle,
      alphabetSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh MilestoneSteppingDisk instance.
   */
  static create(config: MilestoneSteppingDiskConfig): MilestoneSteppingDisk;

  /**
   * Static factory method for fluent cipher instantiation via positional parameters.
   *
   * @param initialOffset Initial angular offset.
   * @param steppingPeriod Stepping milestone interval $T \ge 1$.
   * @param stepAngle Angular step increment $\Delta$.
   * @param alphabetSize Optional alphabet ring modulus $m$ (defaults to 22).
   * @returns Fresh MilestoneSteppingDisk instance.
   */
  static create(
    initialOffset: number,
    steppingPeriod: number,
    stepAngle: number,
    alphabetSize?: number
  ): MilestoneSteppingDisk;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrInitialOffset Configuration record or initial offset number.
   * @param maybeSteppingPeriod Stepping period.
   * @param maybeStepAngle Step angle increment.
   * @param maybeAlphabetSize Optional alphabet size.
   * @returns Fresh MilestoneSteppingDisk instance.
   *
   * @example
   * ```typescript
   * const cipher = MilestoneSteppingDisk.create({
   *   initialOffset: 1,
   *   steppingPeriod: 4,
   *   stepAngle: 3,
   * });
   * const cipherAlt = MilestoneSteppingDisk.create(1, 4, 3);
   * ```
   */
  static create(
    configOrInitialOffset: MilestoneSteppingDiskConfig | number,
    maybeSteppingPeriod?: number,
    maybeStepAngle?: number,
    maybeAlphabetSize?: number
  ): MilestoneSteppingDisk {
    if (typeof configOrInitialOffset === "number") {
      return new MilestoneSteppingDisk(
        configOrInitialOffset,
        maybeSteppingPeriod as number,
        maybeStepAngle as number,
        maybeAlphabetSize
      );
    }
    return new MilestoneSteppingDisk(configOrInitialOffset);
  }

  /**
   * Computes the positive modular residue in Ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((x \pmod m) + m) \pmod m$$
   *
   * @param value Integer value to reduce.
   * @returns Normalized positive residue in $[0, m-1]$.
   */
  private safeMod(value: number): number {
    return (
      ((value % this.alphabetSize) + this.alphabetSize) % this.alphabetSize
    );
  }

  /**
   * Validates that an element is a valid numerical residue within $[0, m-1]$.
   *
   * @param value Candidate character index.
   * @throws {UnmappedNumberError} If value is non-integer, non-finite, or outside $[0, m-1]$.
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
        message: `Value ${String(value)} out of bounds for alphabet size ${this.alphabetSize}`,
        value:
          typeof value === "number" && Number.isFinite(value) ? value : NaN,
        alphabetName: "Hebrew",
      });
    }
  }

  /**
   * Computes the rotational angular shift offset $\theta(i)$ for a character position $i$.
   *
   * Mathematical Formula:
   * $$\mu(i) = \left\lfloor \frac{i}{T} \right\rfloor$$
   * $$\theta(i) \equiv \left(\text{initialOffset} + \mu(i) \cdot \text{stepAngle}\right) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Character position index $i$.
   * @returns Normalized rotational shift offset in $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 3, stepAngle: 2 });
   * console.log(cipher.getShiftAt(0)); // 1
   * console.log(cipher.getShiftAt(3)); // 3
   * ```
   */
  getShiftAt(index: number): number {
    const milestone = Math.floor(index / this.steppingPeriod);
    return this.safeMod(this.initialOffset + milestone * this.stepAngle);
  }

  /**
   * Semantic alias for `getShiftAt(index)` matching Alberti disk nomenclature.
   *
   * @param index Character position index $i$.
   * @returns Normalized rotational shift offset in $[0, m-1]$.
   */
  getOffsetAt(index: number): number {
    return this.getShiftAt(index);
  }

  /**
   * Retrieves the shift offset at a specified index with negative indexing support.
   *
   * @param index Character position (negative values count backwards from alphabetSize).
   * @returns Shift offset or undefined if out of range $[-m, m-1]$.
   */
  at(index: number): number | undefined {
    const len = this.alphabetSize;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.getShiftAt(resolvedIndex);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + \theta(i)) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 1 });
   * const ciphertext = cipher.encrypt([0, 1, 2, 3]); // [1, 2, 4, 5]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      this.validateElement(p);
      const shift = this.getShiftAt(i);
      result[i] = this.safeMod(p + shift);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - \theta(i)) \pmod m$$
   *
   * Modular reduction strictly normalizes negative values via:
   * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new MilestoneSteppingDisk({ initialOffset: 1, steppingPeriod: 2, stepAngle: 1 });
   * const plaintext = cipher.decrypt([1, 2, 4, 5]); // [0, 1, 2, 3]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const c = ciphertext[i]!;
      this.validateElement(c);
      const shift = this.getShiftAt(i);
      result[i] = this.safeMod(c - shift);
    }

    return Object.freeze(result);
  }

  /**
   * Executes forward stepping disk transformation (alias for `encrypt`).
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
   * const transformed = cipher.transform([1, 2, 3]).map(x => x % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "MilestoneSteppingDisk(alphabetSize=22, initialOffset=0, steppingPeriod=4, stepAngle=1)".
   */
  toString(): string {
    return `MilestoneSteppingDisk(alphabetSize=${this.alphabetSize}, initialOffset=${this.initialOffset}, steppingPeriod=${this.steppingPeriod}, stepAngle=${this.stepAngle})`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, initialOffset, steppingPeriod, and stepAngle.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      initialOffset: this.initialOffset,
      steppingPeriod: this.steppingPeriod,
      stepAngle: this.stepAngle,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the milestone stepping disk shifts.
   *
   * Complexity:
   * - Time Complexity: $O(m)$ where $m = \text{alphabetSize}$.
   * - Space Complexity: $O(m)$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing index, milestone, disk shift, and mapping.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `MilestoneSteppingDisk (alphabetSize=${this.alphabetSize}, initialOffset=${this.initialOffset}, steppingPeriod=${this.steppingPeriod}, stepAngle=${this.stepAngle})`,
      "Index | Milestone | Disk Shift | Forward Map (0 -> c)",
      "------+-----------+------------+---------------------",
    ];

    const displayCount = Math.min(this.alphabetSize, 22);
    for (let i = 0; i < displayCount; i++) {
      const milestone = Math.floor(i / this.steppingPeriod);
      const shift = this.getShiftAt(i);
      const mapped = this.safeMod(shift);
      const idxCol = i.toString().padStart(5, " ");
      const msCol = milestone.toString().padStart(9, " ");
      const shiftCol = shift.toString().padStart(10, " ");
      const mapCol = mapped.toString().padStart(19, " ");
      lines.push(`${idxCol} | ${msCol} | ${shiftCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over shifts for $i \in [0, m-1]$.
   *
   * @returns Iterator yielding shift offsets for each character index across one alphabet period.
   */
  [Symbol.iterator](): Iterator<number> {
    let index = 0;
    const alphabetSize = this.alphabetSize;
    const self = this;

    return {
      next(): IteratorResult<number> {
        if (index < alphabetSize) {
          const value = self.getShiftAt(index++);
          return { value, done: false };
        }
        return { value: undefined, done: true };
      },
    };
  }
}
