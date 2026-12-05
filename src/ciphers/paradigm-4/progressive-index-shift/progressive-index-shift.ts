import { InvalidModulusError, UnmappedNumberError } from "../../../domain/errors/index.ts";
import type {
  ProgressiveIndexShiftConfig,
  ProgressiveIndexShiftInterface,
} from "./progressive-index-shift.types.ts";

/**
 * Pure deterministic implementation of the Progressive Index Shift cipher (Trithemius Tabula Recta).
 *
 * Mathematical Principles:
 * Trithemius polyalphabetic substitution applies a dynamically increasing modular shift
 * to each letter in the message vector based on its sequence position.
 * For a character at zero-indexed position $i$, the progression is defined by:
 * $$s(i) \equiv (\text{initialShift} + i \cdot \text{step}) \pmod m$$
 *
 * Forward Transformation (Encryption):
 * $$c_i \equiv (p_i + s(i)) \pmod m$$
 *
 * Inverse Transformation (Decryption):
 * $$p_i \equiv (c_i - s(i)) \pmod m$$
 *
 * Ring Invariants:
 * In the Hebrew canonical space, $m = 22$. Negative residues resulting from modular
 * subtraction are normalized using the safe Euclidean residue:
 * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is vector length.
 * - Space Complexity: $O(N)$ to allocate frozen immutable result vectors.
 *
 * @example
 * ```typescript
 * import { ProgressiveIndexShift } from "./progressive-index-shift.ts";
 *
 * const cipher = new ProgressiveIndexShift();
 * const ciphertext = cipher.encrypt([1, 13, 20]); // [1, 14, 0]
 * const plaintext = cipher.decrypt(ciphertext);  // [1, 13, 20]
 * ```
 */
export class ProgressiveIndexShift implements ProgressiveIndexShiftInterface, Iterable<number> {
  /**
   * Resolved immutable configuration options.
   */
  readonly config: ProgressiveIndexShiftConfig;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Initial shift applied at zero-index ($i = 0$).
   */
  readonly initialShift: number;

  /**
   * Progressive shift delta per character position.
   */
  readonly step: number;

  /**
   * Instantiates a new ProgressiveIndexShift cipher with defensive validation.
   *
   * @param config Optional configuration options defining alphabet size, initial shift, and step.
   * @throws {InvalidModulusError} If `alphabetSize` is less than 2, non-integer, or non-finite.
   */
  constructor(config?: ProgressiveIndexShiftConfig) {
    const alphabetSize = config?.alphabetSize ?? 22;
    const initialShift = config?.initialShift ?? 0;
    const step = config?.step ?? 1;

    if (
      typeof alphabetSize !== "number" ||
      !Number.isFinite(alphabetSize) ||
      !Number.isInteger(alphabetSize) ||
      alphabetSize < 2
    ) {
      throw new InvalidModulusError({
        message: `Alphabet size (modulus) must be an integer >= 2, received ${String(alphabetSize)}`,
        modulus: typeof alphabetSize === "number" && Number.isFinite(alphabetSize) ? alphabetSize : 0,
      });
    }

    if (
      typeof initialShift !== "number" ||
      !Number.isFinite(initialShift) ||
      !Number.isInteger(initialShift)
    ) {
      throw new InvalidModulusError({
        message: `Initial shift must be a finite integer, received ${String(initialShift)}`,
        modulus: alphabetSize,
      });
    }

    if (
      typeof step !== "number" ||
      !Number.isFinite(step) ||
      !Number.isInteger(step)
    ) {
      throw new InvalidModulusError({
        message: `Progression step must be a finite integer, received ${String(step)}`,
        modulus: alphabetSize,
      });
    }

    this.alphabetSize = alphabetSize;
    this.initialShift = initialShift;
    this.step = step;

    this.config = Object.freeze({
      alphabetSize,
      initialShift,
      step,
    });
  }

  /**
   * Static factory method for fluent construction.
   *
   * @param config Optional cipher configuration record.
   * @returns Fresh ProgressiveIndexShift instance.
   *
   * @example
   * ```typescript
   * const cipher = ProgressiveIndexShift.create({ alphabetSize: 22, initialShift: 3 });
   * ```
   */
  static create(config?: ProgressiveIndexShiftConfig): ProgressiveIndexShift {
    return new ProgressiveIndexShift(config);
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
    return ((value % this.alphabetSize) + this.alphabetSize) % this.alphabetSize;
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
        value: typeof value === "number" && Number.isFinite(value) ? value : NaN,
        alphabetName: "Hebrew",
      });
    }
  }

  /**
   * Computes the progressive shift offset for a specific character position $i$.
   *
   * Mathematical Formula:
   * $$s(i) = ((\text{initialShift} + i \cdot \text{step}) \pmod m + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Zero-indexed character position $i \ge 0$.
   * @returns Normalized shift offset in $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new ProgressiveIndexShift({ initialShift: 1, step: 2 });
   * console.log(cipher.getShiftAt(0)); // 1
   * console.log(cipher.getShiftAt(1)); // 3
   * ```
   */
  getShiftAt(index: number): number {
    return this.safeMod(this.initialShift + index * this.step);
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
   * $$c_i \equiv (p_i + \text{initialShift} + i \cdot \text{step}) \pmod m$$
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
   * const cipher = new ProgressiveIndexShift();
   * const ciphertext = cipher.encrypt([0, 0, 0]); // [0, 1, 2]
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
      result[i] = this.safeMod(p + this.getShiftAt(i));
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - (\text{initialShift} + i \cdot \text{step})) \pmod m$$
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
   * const cipher = new ProgressiveIndexShift();
   * const plaintext = cipher.decrypt([0, 1, 2]); // [0, 0, 0]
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
      result[i] = this.safeMod(c - this.getShiftAt(i));
    }

    return Object.freeze(result);
  }

  /**
   * Executes forward progressive index shift transformation (alias for `encrypt`).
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
   * @returns String summary e.g. "ProgressiveIndexShift(alphabetSize=22, initialShift=0, step=1)".
   */
  toString(): string {
    return `ProgressiveIndexShift(alphabetSize=${this.alphabetSize}, initialShift=${this.initialShift}, step=${this.step})`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, initialShift, and step.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      initialShift: this.initialShift,
      step: this.step,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the Trithemius progressive shifts.
   *
   * Complexity:
   * - Time Complexity: $O(m)$ where $m = \text{alphabetSize}$.
   * - Space Complexity: $O(m)$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing index, progressive shift, and mapping.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `ProgressiveIndexShift (alphabetSize=${this.alphabetSize}, initialShift=${this.initialShift}, step=${this.step})`,
      "Index | Shift | Forward Map (0 -> c)",
      "------+-------+---------------------",
    ];

    const displayCount = Math.min(this.alphabetSize, 22);
    for (let i = 0; i < displayCount; i++) {
      const shift = this.getShiftAt(i);
      const mapped = this.safeMod(shift);
      const idxCol = i.toString().padStart(5, " ");
      const shiftCol = shift.toString().padStart(5, " ");
      const mapCol = mapped.toString().padStart(19, " ");
      lines.push(`${idxCol} | ${shiftCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over the progressive shifts for $i \in [0, m-1]$.
   *
   * @returns Iterator yielding shift offsets for each position across one period of the alphabet.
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
