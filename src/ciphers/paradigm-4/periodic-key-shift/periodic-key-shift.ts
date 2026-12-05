import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  PeriodicKeyShiftConfig,
  PeriodicKeyShiftInterface,
} from "./periodic-key-shift.types.ts";

/**
 * Pure deterministic implementation of the Periodic Key Shift cipher (Vigenère Polyalphabetic Substitution).
 *
 * Mathematical Principles:
 * The Vigenère polyalphabetic cipher operates over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Hebrew alphabet space).
 * A repeating numerical key vector $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$ of period length $L$
 * dictates the shift offset at each zero-indexed character position $i$:
 * $$s(i) \equiv k_{i \pmod L} \pmod m$$
 *
 * Forward Transformation (Encryption):
 * For each zero-indexed character position $i$, the shift is determined by $k_{i \pmod L}$:
 * $$c_i \equiv (p_i + k_{i \pmod L}) \pmod m$$
 *
 * Inverse Transformation (Decryption):
 * The inverse recovers plaintext by subtracting the periodic key shift:
 * $$p_i \equiv (c_i - k_{i \pmod L}) \pmod m$$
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
 * import { PeriodicKeyShift } from "./periodic-key-shift.ts";
 *
 * const cipher = new PeriodicKeyShift({ key: [3, 7, 12] });
 * const ciphertext = cipher.encrypt([1, 13, 20]); // [4, 20, 10]
 * const plaintext = cipher.decrypt(ciphertext);  // [1, 13, 20]
 * ```
 */
export class PeriodicKeyShift implements PeriodicKeyShiftInterface, Iterable<number> {
  /**
   * Resolved immutable configuration record.
   */
  readonly config: PeriodicKeyShiftConfig;

  /**
   * Immutable numerical key vector of length $L$.
   */
  readonly key: readonly number[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Key period length $L = |\mathbf{k}|$.
   */
  readonly period: number;

  /**
   * Instantiates a new PeriodicKeyShift cipher from a configuration object.
   *
   * @param config Configuration options containing key vector and optional alphabet size.
   */
  constructor(config: PeriodicKeyShiftConfig);

  /**
   * Instantiates a new PeriodicKeyShift cipher directly from a key array.
   *
   * @param key Numerical key vector of shift offsets.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   */
  constructor(key: readonly number[], alphabetSize?: number);

  /**
   * Internal constructor implementation resolving configuration or array parameters.
   *
   * @param configOrKey Configuration record or numerical key array.
   * @param maybeAlphabetSize Optional alphabet size if first parameter is array.
   * @throws {VectorDimensionMismatchError} If key is empty, undefined, or not an array.
   * @throws {InvalidModulusError} If alphabetSize is less than 2, non-integer, or non-finite.
   * @throws {UnmappedNumberError} If any key element is non-integer, non-finite, or outside $[0, m-1]$.
   */
  constructor(
    configOrKey: PeriodicKeyShiftConfig | readonly number[],
    maybeAlphabetSize?: number
  ) {
    let key: readonly number[];
    let alphSize: number;

    if (Array.isArray(configOrKey)) {
      key = configOrKey;
      alphSize = maybeAlphabetSize ?? 22;
    } else {
      if (!configOrKey || typeof configOrKey !== "object" || !("key" in configOrKey)) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message: "Key must be provided as a non-empty array",
        });
      }
      key = configOrKey.key;
      alphSize = configOrKey.alphabetSize ?? maybeAlphabetSize ?? 22;
    }

    if (!Array.isArray(key) || key.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(key) ? key.length : 0,
        message: "Key vector must be non-empty",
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

    for (let i = 0; i < key.length; i++) {
      const k = key[i];
      if (
        typeof k !== "number" ||
        !Number.isFinite(k) ||
        !Number.isInteger(k) ||
        k < 0 ||
        k >= alphSize
      ) {
        throw new UnmappedNumberError({
          message: `Key element at index ${i} (${String(k)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof k === "number" && Number.isFinite(k) ? k : NaN,
          alphabetName: "Hebrew",
        });
      }
    }

    this.alphabetSize = alphSize;
    const frozenKey = Object.freeze([...key]);
    this.key = frozenKey;
    this.period = frozenKey.length;
    this.config = Object.freeze({
      key: frozenKey,
      alphabetSize: alphSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh PeriodicKeyShift instance.
   */
  static create(config: PeriodicKeyShiftConfig): PeriodicKeyShift;

  /**
   * Static factory method for fluent cipher instantiation via key array.
   *
   * @param key Numerical key vector.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   * @returns Fresh PeriodicKeyShift instance.
   */
  static create(key: readonly number[], alphabetSize?: number): PeriodicKeyShift;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrKey Configuration record or numerical key array.
   * @param maybeAlphabetSize Optional alphabet size.
   * @returns Fresh PeriodicKeyShift instance.
   *
   * @example
   * ```typescript
   * const cipher = PeriodicKeyShift.create({ key: [3, 7, 11], alphabetSize: 22 });
   * const cipherAlt = PeriodicKeyShift.create([3, 7, 11]);
   * ```
   */
  static create(
    configOrKey: PeriodicKeyShiftConfig | readonly number[],
    maybeAlphabetSize?: number
  ): PeriodicKeyShift {
    if (Array.isArray(configOrKey)) {
      return new PeriodicKeyShift(configOrKey, maybeAlphabetSize);
    }
    return new PeriodicKeyShift(configOrKey as PeriodicKeyShiftConfig);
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
   * $$s(i) = ((k_{i \pmod L} \pmod m) + m) \pmod m$$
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
   * const cipher = new PeriodicKeyShift([3, 7, 11]);
   * console.log(cipher.getKeyShiftAt(0)); // 3
   * console.log(cipher.getKeyShiftAt(3)); // 3 (wrapped mod 3)
   * ```
   */
  getKeyShiftAt(index: number): number {
    const normalizedIndex = ((index % this.period) + this.period) % this.period;
    return this.key[normalizedIndex]!;
  }

  /**
   * Retrieves the key element at a specified index with negative indexing support.
   *
   * @param index Key index (negative values count backwards from period $L$).
   * @returns Shift offset or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined {
    const len = this.period;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.key[resolvedIndex];
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + k_{i \pmod L}) \pmod m$$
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
   * const cipher = new PeriodicKeyShift([1, 2]);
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
      const shift = this.getKeyShiftAt(i);
      result[i] = this.safeMod(p + shift);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - k_{i \pmod L}) \pmod m$$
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
   * const cipher = new PeriodicKeyShift([1, 2]);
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
      const shift = this.getKeyShiftAt(i);
      result[i] = this.safeMod(c - shift);
    }

    return Object.freeze(result);
  }

  /**
   * Executes forward periodic key shift transformation (alias for `encrypt`).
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
   * @returns String summary e.g. "PeriodicKeyShift(alphabetSize=22, period=3, key=[1, 2, 3])".
   */
  toString(): string {
    return `PeriodicKeyShift(alphabetSize=${this.alphabetSize}, period=${this.period}, key=[${this.key.join(", ")}])`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, period, and key.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      period: this.period,
      key: [...this.key],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the periodic key shifts.
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L = \text{period}$.
   * - Space Complexity: $O(L)$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing index, key shift, and sample forward mapping.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `PeriodicKeyShift (alphabetSize=${this.alphabetSize}, period=${this.period}, key=[${this.key.join(", ")}])`,
      "Index | Key Shift | Forward Map (0 -> c)",
      "------+-----------+---------------------",
    ];

    const displayCount = Math.min(this.period, 22);
    for (let i = 0; i < displayCount; i++) {
      const shift = this.getKeyShiftAt(i);
      const mapped = this.safeMod(shift);
      const idxCol = i.toString().padStart(5, " ");
      const shiftCol = shift.toString().padStart(9, " ");
      const mapCol = mapped.toString().padStart(19, " ");
      lines.push(`${idxCol} | ${shiftCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over key shifts for $i \in [0, L-1]$.
   *
   * @returns Iterator yielding key elements across one period.
   */
  *[Symbol.iterator](): Iterator<number> {
    yield* this.key;
  }
}
