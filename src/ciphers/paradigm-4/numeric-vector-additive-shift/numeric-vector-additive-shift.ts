import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  NumericVectorShiftConfig,
  NumericVectorAdditiveShiftInterface,
} from "./numeric-vector-additive-shift.types.ts";

/**
 * Pure deterministic implementation of the Numeric Vector Additive Shift cipher (Gronsfeld Polyalphabetic Substitution).
 *
 * Mathematical Principles:
 * The Gronsfeld polyalphabetic cipher operates over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Hebrew alphabet space).
 * A repeating numerical key vector $\mathbf{d} = (d_0, d_1, \dots, d_{L-1})$ of period length $L$
 * dictates the shift offset at each zero-indexed character position $i$, where each digit
 * is strictly constrained to single-digit integers $d_j \in \{0, 1, \dots, 9\}$:
 * $$s(i) \equiv d_{i \pmod L} \pmod m$$
 *
 * Forward Transformation (Encryption):
 * For each zero-indexed character position $i$, the shift is determined by $d_{i \pmod L}$:
 * $$c_i \equiv (p_i + d_{i \pmod L}) \pmod m$$
 *
 * Inverse Transformation (Decryption):
 * The inverse recovers plaintext by subtracting the numeric vector shift:
 * $$p_i \equiv (c_i - d_{i \pmod L}) \pmod m$$
 *
 * Ring Invariants:
 * In the Hebrew canonical space, $m = 22$. Negative residues resulting from modular
 * subtraction are normalized using Euclidean residue reduction:
 * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is vector length.
 * - Space Complexity: $O(N)$ to allocate frozen immutable result vectors.
 *
 * @example
 * ```typescript
 * import { NumericVectorAdditiveShift } from "./numeric-vector-additive-shift.ts";
 *
 * const cipher = new NumericVectorAdditiveShift({ digits: [3, 7, 2] });
 * const ciphertext = cipher.encrypt([1, 13, 20]); // [4, 20, 0]
 * const plaintext = cipher.decrypt(ciphertext);  // [1, 13, 20]
 * ```
 */
export class NumericVectorAdditiveShift
  implements NumericVectorAdditiveShiftInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: NumericVectorShiftConfig;

  /**
   * Immutable numerical key vector of shift digits of length $L$.
   */
  readonly digits: readonly number[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Key period length $L = |\mathbf{d}|$.
   */
  readonly period: number;

  /**
   * Instantiates a new NumericVectorAdditiveShift cipher from a configuration object.
   *
   * @param config Configuration options containing digits vector and optional alphabet size.
   */
  constructor(config: NumericVectorShiftConfig);

  /**
   * Instantiates a new NumericVectorAdditiveShift cipher directly from a digits array.
   *
   * @param digits Numerical vector of single-digit shift offsets.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   */
  constructor(digits: readonly number[], alphabetSize?: number);

  /**
   * Internal constructor implementation resolving configuration or array parameters.
   *
   * @param configOrDigits Configuration record or numerical digits array.
   * @param maybeAlphabetSize Optional alphabet size if first parameter is array.
   * @throws {VectorDimensionMismatchError} If digits is empty, undefined, or not an array.
   * @throws {InvalidModulusError} If alphabetSize is less than 2, non-integer, or non-finite.
   * @throws {UnmappedNumberError} If any digit element is non-integer, non-finite, outside $[0, 9]$, or $\ge m$.
   */
  constructor(
    configOrDigits: NumericVectorShiftConfig | readonly number[],
    maybeAlphabetSize?: number
  ) {
    let digits: readonly number[];
    let alphSize: number;

    if (Array.isArray(configOrDigits)) {
      digits = configOrDigits;
      alphSize = maybeAlphabetSize ?? 22;
    } else if (
      configOrDigits &&
      typeof configOrDigits === "object" &&
      "digits" in configOrDigits &&
      Array.isArray(configOrDigits.digits)
    ) {
      digits = configOrDigits.digits;
      alphSize = configOrDigits.alphabetSize ?? maybeAlphabetSize ?? 22;
    } else {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Digits must be provided as a non-empty array",
      });
    }

    if (digits.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Digits vector must be non-empty",
      });
    }

    if (
      typeof alphSize !== "number" ||
      !Number.isFinite(alphSize) ||
      !Number.isInteger(alphSize) ||
      alphSize < 2
    ) {
      throw new InvalidModulusError({
        modulus: typeof alphSize === "number" && Number.isFinite(alphSize) ? alphSize : 0,
        message: `Alphabet size must be an integer >= 2, received ${String(alphSize)}`,
      });
    }

    for (let i = 0; i < digits.length; i++) {
      const d = digits[i];
      if (
        typeof d !== "number" ||
        !Number.isFinite(d) ||
        !Number.isInteger(d) ||
        d < 0 ||
        d > 9 ||
        d >= alphSize
      ) {
        throw new UnmappedNumberError({
          message: `Digit element at index ${i} (${String(d)}) is out of bounds for alphabet size ${alphSize} [0..9]`,
          value: typeof d === "number" && Number.isFinite(d) ? d : NaN,
          alphabetName: "Hebrew",
        });
      }
    }

    this.alphabetSize = alphSize;
    const frozenDigits = Object.freeze([...digits]);
    this.digits = frozenDigits;
    this.period = frozenDigits.length;
    this.config = Object.freeze({
      digits: frozenDigits,
      alphabetSize: alphSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh NumericVectorAdditiveShift instance.
   */
  static create(config: NumericVectorShiftConfig): NumericVectorAdditiveShift;

  /**
   * Static factory method for fluent cipher instantiation via digits array.
   *
   * @param digits Numerical digits vector.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   * @returns Fresh NumericVectorAdditiveShift instance.
   */
  static create(digits: readonly number[], alphabetSize?: number): NumericVectorAdditiveShift;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrDigits Configuration record or numerical digits array.
   * @param maybeAlphabetSize Optional alphabet size.
   * @returns Fresh NumericVectorAdditiveShift instance.
   *
   * @example
   * ```typescript
   * const cipher = NumericVectorAdditiveShift.create({ digits: [3, 7, 2], alphabetSize: 22 });
   * const cipherAlt = NumericVectorAdditiveShift.create([3, 7, 2]);
   * ```
   */
  static create(
    configOrDigits: NumericVectorShiftConfig | readonly number[],
    maybeAlphabetSize?: number
  ): NumericVectorAdditiveShift {
    if (Array.isArray(configOrDigits)) {
      return new NumericVectorAdditiveShift(configOrDigits, maybeAlphabetSize);
    }
    return new NumericVectorAdditiveShift(configOrDigits as NumericVectorShiftConfig);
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
   * Computes the modular shift offset for a given character position $i$.
   *
   * Mathematical Formula:
   * $$s(i) = ((d_{i \pmod L} \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Character position $i$.
   * @returns Normalized shift offset in $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new NumericVectorAdditiveShift([3, 7, 2]);
   * console.log(cipher.getShiftAt(0)); // 3
   * console.log(cipher.getShiftAt(3)); // 3 (wrapped mod 3)
   * ```
   */
  getShiftAt(index: number): number {
    const normalizedIndex = ((index % this.period) + this.period) % this.period;
    return this.digits[normalizedIndex]!;
  }

  /**
   * Retrieves the digit element at a specified index with negative indexing support.
   *
   * @param index Digit index (negative values count backwards from period $L$).
   * @returns Shift digit or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined {
    const len = this.period;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.digits[resolvedIndex];
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + d_{i \pmod L}) \pmod m$$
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
   * const cipher = new NumericVectorAdditiveShift([1, 2]);
   * const ciphertext = cipher.encrypt([0, 1, 2, 3]); // [1, 3, 3, 5]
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
   * $$p_i \equiv (c_i - d_{i \pmod L}) \pmod m$$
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
   * const cipher = new NumericVectorAdditiveShift([1, 2]);
   * const plaintext = cipher.decrypt([1, 3, 3, 5]); // [0, 1, 2, 3]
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
   * Executes forward numeric vector shift transformation (alias for `encrypt`).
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
   * @returns String summary e.g. "NumericVectorAdditiveShift(alphabetSize=22, period=3, digits=[1, 2, 3])".
   */
  toString(): string {
    return `NumericVectorAdditiveShift(alphabetSize=${this.alphabetSize}, period=${this.period}, digits=[${this.digits.join(", ")}])`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, period, and digits.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      period: this.period,
      digits: [...this.digits],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the numeric vector shifts.
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L = \text{period}$.
   * - Space Complexity: $O(L)$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing index, digit shift, and sample forward mapping.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `NumericVectorAdditiveShift (alphabetSize=${this.alphabetSize}, period=${this.period}, digits=[${this.digits.join(", ")}])`,
      "Index | Digit Shift | Forward Map (0 -> c)",
      "------+-------------+---------------------",
    ];

    const displayCount = Math.min(this.period, 22);
    for (let i = 0; i < displayCount; i++) {
      const shift = this.getShiftAt(i);
      const mapped = this.safeMod(shift);
      const idxCol = i.toString().padStart(5, " ");
      const shiftCol = shift.toString().padStart(11, " ");
      const mapCol = mapped.toString().padStart(19, " ");
      lines.push(`${idxCol} | ${shiftCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over shift digits for $i \in [0, L-1]$.
   *
   * @returns Iterator yielding digit elements across one period.
   */
  *[Symbol.iterator](): Iterator<number> {
    yield* this.digits;
  }
}
