import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  ModularOneTimePadConfig,
  ModularOneTimePadInterface,
} from "./modular-one-time-pad.types.ts";

/**
 * Pure deterministic implementation of the Modular One-Time Pad stream cipher (Vernam OTP).
 *
 * Mathematical Principles:
 * The One-Time Pad operates over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Hebrew alphabet space).
 * A non-repeating numerical key stream $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$
 * enciphers character vectors via linear modular addition at each zero-indexed position $i$:
 * $$c_i \equiv (p_i + k_i) \pmod m$$
 *
 * Inversion (Decryption):
 * plaintext recovery evaluates modular subtraction:
 * $$p_i \equiv (c_i - k_i) \pmod m$$
 *
 * Information-Theoretic Security & Stream Invariant:
 * The key vector length $L$ must be at least as large as the input length $N$ ($L \ge N$).
 * Reusing keys or wrapping offsets modulo $L$ violates the non-reuse invariant.
 * If the input vector length exceeds the key length, a `VectorDimensionMismatchError` is raised.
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
 * import { ModularOneTimePad } from "./modular-one-time-pad.ts";
 *
 * const cipher = new ModularOneTimePad({ key: [3, 7, 11] });
 * const ciphertext = cipher.encrypt([1, 13, 20]); // [4, 20, 9]
 * const plaintext = cipher.decrypt(ciphertext);    // [1, 13, 20]
 * ```
 */
export class ModularOneTimePad
  implements ModularOneTimePadInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: ModularOneTimePadConfig;

  /**
   * Immutable numerical key pad vector of length $L$.
   */
  readonly key: readonly number[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total length of the key pad vector $L = |\mathbf{k}|$.
   */
  readonly length: number;

  /**
   * Instantiates a new ModularOneTimePad cipher from a configuration object.
   *
   * @param config Configuration options containing key pad vector and optional alphabet size.
   */
  constructor(config: ModularOneTimePadConfig);

  /**
   * Instantiates a new ModularOneTimePad cipher directly from a key pad array.
   *
   * @param key Numerical key pad vector.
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
    configOrKey: ModularOneTimePadConfig | readonly number[],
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
    this.length = frozenKey.length;
    this.config = Object.freeze({
      key: frozenKey,
      alphabetSize: alphSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh ModularOneTimePad instance.
   */
  static create(config: ModularOneTimePadConfig): ModularOneTimePad;

  /**
   * Static factory method for fluent cipher instantiation via key array.
   *
   * @param key Numerical key vector.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   * @returns Fresh ModularOneTimePad instance.
   */
  static create(key: readonly number[], alphabetSize?: number): ModularOneTimePad;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrKey Configuration record or numerical key array.
   * @param maybeAlphabetSize Optional alphabet size.
   * @returns Fresh ModularOneTimePad instance.
   *
   * @example
   * ```typescript
   * const cipher = ModularOneTimePad.create({ key: [3, 7, 11], alphabetSize: 22 });
   * const cipherAlt = ModularOneTimePad.create([3, 7, 11]);
   * ```
   */
  static create(
    configOrKey: ModularOneTimePadConfig | readonly number[],
    maybeAlphabetSize?: number
  ): ModularOneTimePad {
    if (Array.isArray(configOrKey)) {
      return new ModularOneTimePad(configOrKey, maybeAlphabetSize);
    }
    return new ModularOneTimePad(configOrKey as ModularOneTimePadConfig);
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
   * Retrieves the key element for a given character position $i$.
   *
   * Mathematical Formula:
   * $$k_i \in [0, m-1]$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Character position $i$ in $[0, L-1]$.
   * @returns Key residue in $[0, m-1]$.
   * @throws {VectorDimensionMismatchError} If index is out of bounds $[0, L-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new ModularOneTimePad([3, 7, 11]);
   * console.log(cipher.getKeyAt(0)); // 3
   * console.log(cipher.getKeyAt(2)); // 11
   * ```
   */
  getKeyAt(index: number): number {
    if (
      typeof index !== "number" ||
      !Number.isFinite(index) ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= this.length
    ) {
      throw new VectorDimensionMismatchError({
        expectedLength: index + 1,
        actualLength: this.length,
        message: `Key index ${index} out of bounds for key of length ${this.length}`,
      });
    }
    return this.key[index]!;
  }

  /**
   * Retrieves the key element at a specified index with negative indexing support.
   *
   * @param index Key index (negative values count backwards from length $L$).
   * @returns Key residue or undefined if out of range $[-L, L-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new ModularOneTimePad([4, 8, 12]);
   * console.log(cipher.at(-1)); // 12
   * console.log(cipher.at(0));  // 4
   * ```
   */
  at(index: number): number | undefined {
    const len = this.length;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.key[resolvedIndex];
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector using one-time pad key addition.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + k_i) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext length exceeds key length.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new ModularOneTimePad([10, 15]);
   * const ciphertext = cipher.encrypt([1, 13]); // [11, 6] (mod 22)
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }
    if (len > this.length) {
      throw new VectorDimensionMismatchError({
        expectedLength: len,
        actualLength: this.length,
        message: `Key length (${this.length}) is shorter than input plaintext length (${len})`,
      });
    }

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      this.validateElement(p);
      const k = this.key[i]!;
      result[i] = this.safeMod(p + k);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector using one-time pad key subtraction.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - k_i) \pmod m$$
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
   * @throws {VectorDimensionMismatchError} If ciphertext length exceeds key length.
   * @throws {UnmappedNumberError} If any element is non-integer or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new ModularOneTimePad([10, 15]);
   * const plaintext = cipher.decrypt([11, 6]); // [1, 13]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }
    if (len > this.length) {
      throw new VectorDimensionMismatchError({
        expectedLength: len,
        actualLength: this.length,
        message: `Key length (${this.length}) is shorter than input ciphertext length (${len})`,
      });
    }

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const c = ciphertext[i]!;
      this.validateElement(c);
      const k = this.key[i]!;
      result[i] = this.safeMod(c - k);
    }

    return Object.freeze(result);
  }

  /**
   * Executes forward one-time pad transformation (alias for `encrypt`).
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
   * @returns String summary e.g. "ModularOneTimePad(alphabetSize=22, length=3, key=[1, 2, 3])".
   */
  toString(): string {
    return `ModularOneTimePad(alphabetSize=${this.alphabetSize}, length=${this.length}, key=[${this.key.join(", ")}])`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, length, and key.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      length: this.length,
      key: [...this.key],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the modular one-time pad mappings.
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L = \text{length}$.
   * - Space Complexity: $O(L)$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing index, key element, and forward sample mapping.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `ModularOneTimePad (alphabetSize=${this.alphabetSize}, length=${this.length}, key=[${this.key.join(", ")}])`,
      "Index | Key Element | Sample Shift (0 -> c)",
      "------+-------------+----------------------",
    ];

    const displayCount = Math.min(this.length, 22);
    for (let i = 0; i < displayCount; i++) {
      const keyVal = this.key[i]!;
      const mapped = this.safeMod(keyVal);
      const idxCol = i.toString().padStart(5, " ");
      const keyCol = keyVal.toString().padStart(11, " ");
      const mapCol = mapped.toString().padStart(22, " ");
      lines.push(`${idxCol} | ${keyCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over key pad elements for $i \in [0, L-1]$.
   *
   * @returns Iterator yielding key pad elements in sequential order.
   */
  *[Symbol.iterator](): Iterator<number> {
    yield* this.key;
  }
}
