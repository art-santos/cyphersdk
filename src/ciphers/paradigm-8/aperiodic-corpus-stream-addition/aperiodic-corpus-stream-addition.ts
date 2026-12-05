/**
 * @file aperiodic-corpus-stream-addition.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/aperiodic-corpus-stream-addition
 * @description
 * Pure functional, deterministic implementation of the Aperiodic Corpus Stream Addition Quad
 * (Running Key Cipher), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic).
 *
 * Mathematical Principles:
 * The Running Key Cipher operates over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for the Hebrew consonantal alphabet space).
 * A non-repeating continuous literature stream $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$
 * enciphers character vectors via linear modular addition at each zero-indexed position $i$:
 * $$c_i \equiv (p_i + k_i) \pmod m$$
 *
 * Inversion (Decryption):
 * Plaintext recovery evaluates modular subtraction:
 * $$p_i \equiv (c_i - k_i) \pmod m$$
 *
 * Information-Theoretic Security & Stream Invariant:
 * The keystream vector length $L$ must be at least as large as the input length $N$ ($L \ge N$).
 * Because natural language literature text is aperiodic, autocorrelation displays low periodicity
 * compared to polyalphabetic ciphers with short repeating periods (e.g. Vigenère).
 * If the input vector length exceeds the keystream length, a `VectorDimensionMismatchError` is thrown.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * In the Hebrew canonical space, $m = 22$. Negative residues resulting from modular subtraction
 * are normalized using Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 */

import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  AperiodicStreamConfig,
  AperiodicCorpusStreamAdditionInterface,
  EncryptResult,
  DecryptResult,
} from "./aperiodic-corpus-stream-addition.types.ts";

/**
 * Validates if an unknown candidate is an AperiodicStreamConfig object.
 *
 * @param value Unknown input value.
 * @returns True if value is an object containing 'keyStream'.
 */
function isConfigObject(value: unknown): value is AperiodicStreamConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "keyStream" in value
  );
}

/**
 * Pure deterministic implementation of the Aperiodic Corpus Stream Addition Quad (Running Key Cipher).
 *
 * Satisfies the complete contract of `AperiodicCorpusStreamAdditionInterface` and `Iterable<number>`.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { AperiodicCorpusStreamAddition } from "./aperiodic-corpus-stream-addition.ts";
 *
 * const cipher = new AperiodicCorpusStreamAddition({
 *   keyStream: [1, 19, 0, 20, 9, 21], // Literature stream
 *   alphabetSize: 22,
 * });
 * const ciphertext = cipher.encrypt([0, 1, 2, 3, 4, 5]);
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted); // [0, 1, 2, 3, 4, 5]
 * ```
 */
export class AperiodicCorpusStreamAddition
  implements AperiodicCorpusStreamAdditionInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: AperiodicStreamConfig;

  /**
   * Immutable numerical keystream vector of length $L$.
   */
  readonly keyStream: readonly number[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total length of the keystream vector $L = |\mathbf{k}|$.
   */
  readonly length: number;

  /**
   * Instantiates a new AperiodicCorpusStreamAddition cipher from a configuration object.
   *
   * @param config Configuration options containing keystream vector and optional alphabet size.
   */
  constructor(config: AperiodicStreamConfig);

  /**
   * Instantiates a new AperiodicCorpusStreamAddition cipher directly from a keystream array.
   *
   * @param keyStream Numerical keystream vector.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   */
  constructor(keyStream: readonly number[], alphabetSize?: number);

  /**
   * Universal constructor implementation resolving configuration or array parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L)$ where $L = |\mathbf{k}|$ to validate and clone keystream.
   * - Space Complexity: $O(L)$ for deeply frozen defensive clone.
   *
   * @param configOrKeyStream Configuration record or numerical keystream array.
   * @param maybeAlphabetSize Optional alphabet size if first parameter is array.
   * @throws {VectorDimensionMismatchError} If keyStream is empty, undefined, or not an array.
   * @throws {InvalidModulusError} If alphabetSize is less than 2, non-integer, or non-finite.
   * @throws {UnmappedNumberError} If any key element is non-integer, non-finite, or outside $[0, m-1]$.
   */
  constructor(
    configOrKeyStream: AperiodicStreamConfig | readonly number[],
    maybeAlphabetSize?: number
  ) {
    let key: readonly number[];
    let alphSize: number;

    if (Array.isArray(configOrKeyStream)) {
      key = configOrKeyStream;
      alphSize = maybeAlphabetSize ?? 22;
    } else {
      if (!isConfigObject(configOrKeyStream)) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message:
            "Configuration must be an object with 'keyStream' or a keyStream array",
        });
      }
      key = configOrKeyStream.keyStream;
      alphSize = configOrKeyStream.alphabetSize ?? maybeAlphabetSize ?? 22;
    }

    if (!Array.isArray(key) || key.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(key) ? key.length : 0,
        message: "Keystream vector must be a non-empty array",
      });
    }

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
          message: `Keystream element at index ${i} (${String(k)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof k === "number" && Number.isFinite(k) ? k : NaN,
          alphabetName: "Hebrew-Z22",
        });
      }
    }

    this.alphabetSize = alphSize;
    const frozenKey = Object.freeze([...key]);
    this.keyStream = frozenKey;
    this.length = frozenKey.length;
    this.config = Object.freeze({
      keyStream: frozenKey,
      alphabetSize: alphSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh AperiodicCorpusStreamAddition instance.
   */
  static create(config: AperiodicStreamConfig): AperiodicCorpusStreamAddition;

  /**
   * Static factory method for fluent cipher instantiation via keystream array.
   *
   * @param keyStream Numerical keystream vector.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   * @returns Fresh AperiodicCorpusStreamAddition instance.
   */
  static create(
    keyStream: readonly number[],
    alphabetSize?: number
  ): AperiodicCorpusStreamAddition;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrKeyStream Configuration record or numerical keystream array.
   * @param maybeAlphabetSize Optional alphabet size.
   * @returns Fresh AperiodicCorpusStreamAddition instance.
   *
   * @example
   * ```typescript
   * const cipher = AperiodicCorpusStreamAddition.create({ keyStream: [3, 7, 11] });
   * const cipherAlt = AperiodicCorpusStreamAddition.create([3, 7, 11]);
   * ```
   */
  static create(
    configOrKeyStream: AperiodicStreamConfig | readonly number[],
    maybeAlphabetSize?: number
  ): AperiodicCorpusStreamAddition {
    if (isConfigObject(configOrKeyStream)) {
      return new AperiodicCorpusStreamAddition(configOrKeyStream);
    }
    return new AperiodicCorpusStreamAddition(
      configOrKeyStream,
      maybeAlphabetSize
    );
  }

  /**
   * Computes the positive modular residue in Ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Static Mathematical Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param n Integer value to normalize.
   * @param m Ring modulus (defaults to 22).
   * @returns Positive residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * AperiodicCorpusStreamAddition.safeMod(-1, 22); // 21
   * ```
   */
  static safeMod(n: number, m = 22): number {
    return ((n % m) + m) % m;
  }

  /**
   * Computes the positive modular residue in the instance quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Mathematical Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param value Integer value to reduce.
   * @param m Optional ring modulus (defaults to instance alphabetSize).
   * @returns Normalized positive residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // 21
   * ```
   */
  safeMod(value: number, m?: number): number {
    const mod = m !== undefined ? m : this.alphabetSize;
    return ((value % mod) + mod) % mod;
  }

  /**
   * Validates that an element is a valid numerical residue within $[0, m - 1]$.
   *
   * @param value Candidate character index.
   * @throws {UnmappedNumberError} If value is non-integer, non-finite, or outside $[0, m - 1]$.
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
        alphabetName: "Hebrew-Z22",
      });
    }
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector using modular keystream addition.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + k_i) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for deeply frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext length exceeds keystream length or if input is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, assert length <= keystream, add mod alphabetSize, freeze result.
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Plaintext must be an array",
      });
    }

    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    if (len > this.length) {
      throw new VectorDimensionMismatchError({
        expectedLength: len,
        actualLength: this.length,
        message: `Keystream length (${this.length}) is shorter than input plaintext length (${len})`,
      });
    }

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      this.validateElement(p);
      const k = this.keyStream[i]!;
      result[i] = this.safeMod(p + k);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector using modular keystream subtraction.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - k_i) \pmod m$$
   *
   * Modular reduction strictly normalizes negative values via:
   * $$\text{safeMod}(x, m) = ((x \pmod m) + m) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for deeply frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext length exceeds keystream length or if input is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, assert length <= keystream, subtract mod alphabetSize, freeze result.
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Ciphertext must be an array",
      });
    }

    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    if (len > this.length) {
      throw new VectorDimensionMismatchError({
        expectedLength: len,
        actualLength: this.length,
        message: `Keystream length (${this.length}) is shorter than input ciphertext length (${len})`,
      });
    }

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const c = ciphertext[i]!;
      this.validateElement(c);
      const k = this.keyStream[i]!;
      result[i] = this.safeMod(c - k);
    }

    return Object.freeze(result);
  }

  /**
   * Executes forward running key transformation pipeline (alias for `encrypt`).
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
    // IMPLEMENTER INSTRUCTIONS: Alias to encrypt.
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   *
   * @example
   * ```typescript
   * const { ciphertext } = cipher.encryptDetailed([1, 2, 3]);
   * ```
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    // IMPLEMENTER INSTRUCTIONS: Encapsulate encrypt output into frozen EncryptResult.
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed([4, 5, 6]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    // IMPLEMENTER INSTRUCTIONS: Encapsulate decrypt output into frozen DecryptResult.
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the keystream element for a given character position $i$.
   *
   * Mathematical Formula:
   * $$k_i \in [0, m - 1]$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Character position $i$ in $[0, L - 1]$.
   * @returns Keystream residue in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If index is out of bounds $[0, L - 1]$ or non-integer.
   *
   * @example
   * ```typescript
   * console.log(cipher.getKeyAt(0));
   * ```
   */
  getKeyAt(index: number): number {
    // IMPLEMENTER INSTRUCTIONS: Bounds check index, return element.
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
        message: `Keystream index ${index} out of bounds for keystream of length ${this.length}`,
      });
    }
    return this.keyStream[index]!;
  }

  /**
   * Retrieves the keystream element at a specified index with negative indexing support.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Keystream index (negative values count backwards from length $L$).
   * @returns Keystream residue or undefined if out of range $[-L, L - 1]$.
   *
   * @example
   * ```typescript
   * const last = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    // IMPLEMENTER INSTRUCTIONS: Resolve negative index, return element or undefined.
    const len = this.length;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.keyStream[resolvedIndex];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "AperiodicCorpusStreamAddition(alphabetSize=22, length=3, keyStream=[1, 2, 3])".
   */
  toString(): string {
    // IMPLEMENTER INSTRUCTIONS: Return formatted string representation.
    return `AperiodicCorpusStreamAddition(alphabetSize=${this.alphabetSize}, length=${this.length}, keyStream=[${this.keyStream.join(", ")}])`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, length, and keyStream.
   */
  toJSON(): Record<string, unknown> {
    // IMPLEMENTER INSTRUCTIONS: Return plain record with defensive clone of keyStream.
    return {
      alphabetSize: this.alphabetSize,
      length: this.length,
      keyStream: [...this.keyStream],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the running keystream mappings.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \min(L, 22)$.
   * - Space Complexity: $O(N)$ string output buffer.
   *
   * @param vector Optional vector to display mapped against keystream indices.
   * @returns Multi-line ASCII table string showing index, keystream element, and sample/vector mapping.
   */
  toDebugTable(vector?: readonly number[]): string {
    // IMPLEMENTER INSTRUCTIONS: Format diagnostic table lines.
    if (vector && vector.length > 0) {
      const lines: string[] = [
        `AperiodicCorpusStreamAddition (alphabetSize=${this.alphabetSize}, length=${this.length})`,
        `Vector Length: ${vector.length}`,
        "Index | Plaintext | Keystream | Ciphertext",
        "------+-----------+-----------+-----------",
      ];
      const count = Math.min(vector.length, this.length);
      for (let i = 0; i < count; i++) {
        const p = vector[i]!;
        const k = this.keyStream[i]!;
        const c = this.safeMod(p + k);
        const idxCol = String(i).padStart(5, " ");
        const pCol = String(p).padStart(9, " ");
        const kCol = String(k).padStart(9, " ");
        const cCol = String(c).padStart(9, " ");
        lines.push(`${idxCol} | ${pCol} | ${kCol} | ${cCol}`);
      }
      return lines.join("\n");
    }

    const lines: string[] = [
      `AperiodicCorpusStreamAddition (alphabetSize=${this.alphabetSize}, length=${this.length}, keyStream=[${this.keyStream.join(", ")}])`,
      "Index | Keystream Element | Sample Shift (0 -> c)",
      "------+-------------------+----------------------",
    ];

    const displayCount = Math.min(this.length, 22);
    for (let i = 0; i < displayCount; i++) {
      const keyVal = this.keyStream[i]!;
      const mapped = this.safeMod(keyVal);
      const idxCol = i.toString().padStart(5, " ");
      const keyCol = keyVal.toString().padStart(17, " ");
      const mapCol = mapped.toString().padStart(22, " ");
      lines.push(`${idxCol} | ${keyCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over keystream elements for $i \in [0, L - 1]$.
   *
   * @returns Iterator yielding keystream elements in sequential order.
   */
  *[Symbol.iterator](): Iterator<number> {
    // IMPLEMENTER INSTRUCTIONS: Yield keystream elements sequentially.
    yield* this.keyStream;
  }
}
