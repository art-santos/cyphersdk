import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  TwoLetterTableInvolutionConfig,
  TwoLetterTableInvolutionInterface,
} from "./two-letter-table-involution.types.ts";

/**
 * Pure deterministic implementation of the Two Letter Table Involution cipher (Porta Polyalphabetic Substitution).
 *
 * Mathematical Principles:
 * The Porta cipher is an involutory (self-reciprocal) polyalphabetic substitution cipher
 * operating over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for
 * the canonical Hebrew alphabet space, where $m$ must be an even integer).
 * The alphabet is partitioned into two equal disjoint halves of size $H = m / 2$:
 * - Lower half: $[0, H - 1]$ (e.g. $[0..10]$ when $m = 22$)
 * - Upper half: $[H, m - 1]$ (e.g. $[11..21]$ when $m = 22$)
 *
 * A repeating numerical key vector $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$ of period length $L$
 * selects the shift parameter $s$ at each character position $i$.
 * In Della Porta's two-letter scheme, consecutive key pairs (e.g. 0 and 1, 2 and 3)
 * select the identical shift parameter:
 * $$s(i) = \lfloor k_{i \pmod L} / 2 \rfloor \pmod H$$
 * where $s(i) \in [0, H - 1]$.
 *
 * Transformation Formula:
 * For each character position $i$ and shift parameter $s$:
 * $$c_i = \begin{cases}
 * H + ((p_i - s) \pmod H + H) \pmod H & \text{if } p_i < H \\
 * ((p_i - H + s) \pmod H + H) \pmod H & \text{if } p_i \ge H
 * \end{cases}$$
 *
 * Involutory (Self-Reciprocal) Property:
 * Applying the transformation twice returns the original plaintext:
 * $$E(E(p_i)) \equiv p_i \pmod m$$
 * Consequently, encryption and decryption are mathematically identical operations ($E = D$).
 *
 * Complexity:
 * - Time Complexity: $O(N)$ where $N$ is vector length.
 * - Space Complexity: $O(N)$ to allocate frozen immutable result vectors.
 *
 * @example
 * ```typescript
 * import { TwoLetterTableInvolution } from "./two-letter-table-involution.ts";
 *
 * const cipher = new TwoLetterTableInvolution({ key: [0, 2] });
 * const ciphertext = cipher.encrypt([1, 13]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13]
 * ```
 */
export class TwoLetterTableInvolution
  implements TwoLetterTableInvolutionInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: TwoLetterTableInvolutionConfig;

  /**
   * Immutable numerical key vector of length $L$.
   */
  readonly key: readonly number[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Half alphabet partition size $H = m / 2$.
   */
  readonly halfAlphabetSize: number;

  /**
   * Key period length $L = |\mathbf{k}|$.
   */
  readonly period: number;

  /**
   * Instantiates a new TwoLetterTableInvolution cipher from a configuration object.
   *
   * @param config Configuration options containing key vector and optional alphabet size.
   */
  constructor(config: TwoLetterTableInvolutionConfig);

  /**
   * Instantiates a new TwoLetterTableInvolution cipher directly from a key array.
   *
   * @param key Numerical key vector of character indices.
   * @param alphabetSize Optional alphabet size (must be even, defaults to 22).
   */
  constructor(key: readonly number[], alphabetSize?: number);

  /**
   * Internal constructor implementation resolving configuration or array parameters.
   *
   * @param configOrKey Configuration record or numerical key array.
   * @param maybeAlphabetSize Optional alphabet size if first parameter is array.
   * @throws {VectorDimensionMismatchError} If key is empty, undefined, or not an array.
   * @throws {InvalidModulusError} If alphabetSize is less than 2, non-integer, non-finite, or odd.
   * @throws {UnmappedNumberError} If any key element is non-integer, non-finite, or outside $[0, m-1]$.
   */
  constructor(
    configOrKey: TwoLetterTableInvolutionConfig | readonly number[],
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
      alphSize < 2 ||
      alphSize % 2 !== 0
    ) {
      throw new InvalidModulusError({
        modulus: typeof alphSize === "number" && Number.isFinite(alphSize) ? alphSize : 0,
        message: `Alphabet size must be an even integer >= 2, received ${String(alphSize)}`,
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
    this.halfAlphabetSize = alphSize / 2;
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
   * @returns Fresh TwoLetterTableInvolution instance.
   */
  static create(config: TwoLetterTableInvolutionConfig): TwoLetterTableInvolution;

  /**
   * Static factory method for fluent cipher instantiation via key array.
   *
   * @param key Numerical key vector.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   * @returns Fresh TwoLetterTableInvolution instance.
   */
  static create(key: readonly number[], alphabetSize?: number): TwoLetterTableInvolution;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrKey Configuration record or numerical key array.
   * @param maybeAlphabetSize Optional alphabet size.
   * @returns Fresh TwoLetterTableInvolution instance.
   *
   * @example
   * ```typescript
   * const cipher = TwoLetterTableInvolution.create({ key: [0, 2], alphabetSize: 22 });
   * const cipherAlt = TwoLetterTableInvolution.create([0, 2]);
   * ```
   */
  static create(
    configOrKey: TwoLetterTableInvolutionConfig | readonly number[],
    maybeAlphabetSize?: number
  ): TwoLetterTableInvolution {
    if (Array.isArray(configOrKey)) {
      return new TwoLetterTableInvolution(configOrKey, maybeAlphabetSize);
    }
    return new TwoLetterTableInvolution(configOrKey as TwoLetterTableInvolutionConfig);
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
   * Computes the shift parameter $s$ for a given zero-indexed character position $i$.
   *
   * Mathematical Formula:
   * $$s(i) = \lfloor k_{i \pmod L} / 2 \rfloor \pmod H$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Character position $i$.
   * @returns Normalized shift parameter in $[0, H-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new TwoLetterTableInvolution([0, 1, 2, 3]);
   * console.log(cipher.getKeyShiftAt(0)); // 0 (from key 0)
   * console.log(cipher.getKeyShiftAt(1)); // 0 (from key 1)
   * console.log(cipher.getKeyShiftAt(2)); // 1 (from key 2)
   * console.log(cipher.getKeyShiftAt(3)); // 1 (from key 3)
   * ```
   */
  getKeyShiftAt(index: number): number {
    const normalizedIndex = ((index % this.period) + this.period) % this.period;
    const rawKey = this.key[normalizedIndex]!;
    return Math.floor(rawKey / 2) % this.halfAlphabetSize;
  }

  /**
   * Retrieves the raw key element at a specified index with negative indexing support.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Key index (negative values count backwards from period $L$).
   * @returns Raw key residue or undefined if out of range $[-L, L-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new TwoLetterTableInvolution([0, 2, 4]);
   * console.log(cipher.at(-1)); // 4
   * console.log(cipher.at(0));  // 0
   * ```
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
   * Encrypts a plaintext numerical vector into a ciphertext vector using two-letter table involution.
   *
   * Transformation Rule:
   * $$c_i = \begin{cases}
   * H + ((p_i - s) \pmod H + H) \pmod H & \text{if } p_i < H \\
   * ((p_i - H + s) \pmod H + H) \pmod H & \text{if } p_i \ge H
   * \end{cases}$$
   * where $H = m / 2$ and $s = \lfloor k_{i \pmod L} / 2 \rfloor \pmod H$.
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
   * const cipher = new TwoLetterTableInvolution([0, 2]);
   * const ciphertext = cipher.encrypt([1, 13]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const H = this.halfAlphabetSize;
    const result: number[] = new Array(len);

    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      this.validateElement(p);
      const s = this.getKeyShiftAt(i);

      if (p < H) {
        result[i] = H + (((p - s) % H + H) % H);
      } else {
        result[i] = (((p - H + s) % H + H) % H);
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * Due to self-reciprocity of Della Porta substitution, decryption evaluates the identical
   * two-letter table transformation:
   * $$p_i = \begin{cases}
   * H + ((c_i - s) \pmod H + H) \pmod H & \text{if } c_i < H \\
   * ((c_i - H + s) \pmod H + H) \pmod H & \text{if } c_i \ge H
   * \end{cases}$$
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
   * const cipher = new TwoLetterTableInvolution([0, 2]);
   * const plaintext = cipher.decrypt([12, 3]);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    return this.encrypt(ciphertext);
  }

  /**
   * Executes forward two-letter table involution transformation (alias for `encrypt`).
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
   * @returns String summary e.g. "TwoLetterTableInvolution(alphabetSize=22, period=3, key=[0, 1, 2])".
   */
  toString(): string {
    return `TwoLetterTableInvolution(alphabetSize=${this.alphabetSize}, period=${this.period}, key=[${this.key.join(", ")}])`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, halfAlphabetSize, period, and key.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      halfAlphabetSize: this.halfAlphabetSize,
      period: this.period,
      key: [...this.key],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the two-letter table mappings.
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L = \text{period}$.
   * - Space Complexity: $O(L)$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing index, key element, shift parameter, and sample mapping.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `TwoLetterTableInvolution (alphabetSize=${this.alphabetSize}, halfSize=${this.halfAlphabetSize}, period=${this.period}, key=[${this.key.join(", ")}])`,
      "Index | Key Element | Shift (s) | Sample Map (0 -> c)",
      "------+-------------+-----------+--------------------",
    ];

    const displayCount = Math.min(this.period, 22);
    for (let i = 0; i < displayCount; i++) {
      const rawKey = this.key[i]!;
      const s = this.getKeyShiftAt(i);
      const mapped = this.halfAlphabetSize + (((0 - s) % this.halfAlphabetSize + this.halfAlphabetSize) % this.halfAlphabetSize);
      const idxCol = i.toString().padStart(5, " ");
      const keyCol = rawKey.toString().padStart(11, " ");
      const shiftCol = s.toString().padStart(9, " ");
      const mapCol = mapped.toString().padStart(19, " ");
      lines.push(`${idxCol} | ${keyCol} | ${shiftCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over key elements for $i \in [0, L-1]$.
   *
   * @returns Iterator yielding key elements across one period.
   */
  *[Symbol.iterator](): Iterator<number> {
    yield* this.key;
  }
}
