import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  PlaintextExtendedKeyConfig,
  PlaintextExtendedKeyShiftInterface,
} from "./plaintext-extended-key-shift.types.ts";

/**
 * Pure deterministic implementation of the Plaintext Extended Key Shift cipher (Autokey Polyalphabetic Substitution).
 *
 * Mathematical Principles:
 * The Autokey cipher operates over the finite modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for the canonical Hebrew alphabet space).
 * Instead of repeating a short periodic key (which introduces Kasiski periodicity and index-of-coincidence spikes),
 * the Autokey cipher begins keystream generation with an initial primer key vector
 * $\mathbf{k} = (k_0, k_1, \dots, k_{L-1})$ of length $L$. Subsequent shift offsets are generated
 * by directly concatenating the plaintext vector $\mathbf{p}$:
 * $$K = \mathbf{k} \mathbin{\Vert} \mathbf{p}$$
 *
 * Forward Transformation (Encryption):
 * For each zero-indexed character position $i \ge 0$:
 * $$c_i \equiv (p_i + K_i) \pmod m$$
 * where:
 * $$K_i = \begin{cases}
 * k_i & \text{if } 0 \le i < L \\
 * p_{i - L} & \text{if } i \ge L
 * \end{cases}$$
 *
 * Inverse Transformation (Decryption):
 * Plaintext recovery proceeds sequentially because each deciphered plaintext element
 * $p_{i-L}$ dynamically extends the keystream for subsequent positions:
 * $$p_i \equiv (c_i - K_i) \pmod m$$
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
 * import { PlaintextExtendedKeyShift } from "./plaintext-extended-key-shift.ts";
 *
 * const cipher = new PlaintextExtendedKeyShift({ primerKey: [3, 7] });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]); // [4, 20, 21, 3, 9, 16]
 * const plaintext = cipher.decrypt(ciphertext);             // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class PlaintextExtendedKeyShift
  implements PlaintextExtendedKeyShiftInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: PlaintextExtendedKeyConfig;

  /**
   * Immutable numerical primer key vector of length $L$.
   */
  readonly primerKey: readonly number[];

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Primer key length $L = |\mathbf{k}|$.
   */
  readonly primerLength: number;

  /**
   * Instantiates a new PlaintextExtendedKeyShift cipher from a configuration object.
   *
   * @param config Configuration options containing primer key vector and optional alphabet size.
   */
  constructor(config: PlaintextExtendedKeyConfig);

  /**
   * Instantiates a new PlaintextExtendedKeyShift cipher directly from a primer key array.
   *
   * @param primerKey Numerical primer key vector of initial shift offsets.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   */
  constructor(primerKey: readonly number[], alphabetSize?: number);

  /**
   * Internal constructor implementation resolving configuration or array parameters.
   *
   * @param configOrKey Configuration record or numerical primer key array.
   * @param maybeAlphabetSize Optional alphabet size if first parameter is array.
   * @throws {VectorDimensionMismatchError} If primer key is empty, undefined, or not an array.
   * @throws {InvalidModulusError} If alphabetSize is less than 2, non-integer, or non-finite.
   * @throws {UnmappedNumberError} If any primer key element is non-integer, non-finite, or outside $[0, m-1]$.
   */
  constructor(
    configOrKey: PlaintextExtendedKeyConfig | readonly number[],
    maybeAlphabetSize?: number
  ) {
    let key: readonly number[];
    let alphSize: number;

    if (Array.isArray(configOrKey)) {
      key = configOrKey;
      alphSize = maybeAlphabetSize ?? 22;
    } else {
      if (!configOrKey || typeof configOrKey !== "object" || !("primerKey" in configOrKey)) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message: "Primer key must be provided as a non-empty array",
        });
      }
      key = configOrKey.primerKey;
      alphSize = configOrKey.alphabetSize ?? maybeAlphabetSize ?? 22;
    }

    if (!Array.isArray(key) || key.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(key) ? key.length : 0,
        message: "Primer key vector must be non-empty",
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
          message: `Primer key element at index ${i} (${String(k)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof k === "number" && Number.isFinite(k) ? k : NaN,
          alphabetName: "Hebrew",
        });
      }
    }

    this.alphabetSize = alphSize;
    const frozenKey = Object.freeze([...key]);
    this.primerKey = frozenKey;
    this.primerLength = frozenKey.length;
    this.config = Object.freeze({
      primerKey: frozenKey,
      alphabetSize: alphSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh PlaintextExtendedKeyShift instance.
   */
  static create(config: PlaintextExtendedKeyConfig): PlaintextExtendedKeyShift;

  /**
   * Static factory method for fluent cipher instantiation via primer key array.
   *
   * @param primerKey Numerical primer key vector.
   * @param alphabetSize Optional alphabet size (defaults to 22).
   * @returns Fresh PlaintextExtendedKeyShift instance.
   */
  static create(
    primerKey: readonly number[],
    alphabetSize?: number
  ): PlaintextExtendedKeyShift;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrKey Configuration record or numerical primer key array.
   * @param maybeAlphabetSize Optional alphabet size.
   * @returns Fresh PlaintextExtendedKeyShift instance.
   *
   * @example
   * ```typescript
   * const cipher = PlaintextExtendedKeyShift.create({ primerKey: [3, 7], alphabetSize: 22 });
   * const cipherAlt = PlaintextExtendedKeyShift.create([3, 7]);
   * ```
   */
  static create(
    configOrKey: PlaintextExtendedKeyConfig | readonly number[],
    maybeAlphabetSize?: number
  ): PlaintextExtendedKeyShift {
    if (Array.isArray(configOrKey)) {
      return new PlaintextExtendedKeyShift(configOrKey, maybeAlphabetSize);
    }
    return new PlaintextExtendedKeyShift(configOrKey as PlaintextExtendedKeyConfig);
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
   * Encrypts a plaintext numerical vector into a ciphertext vector using an autokey extension.
   *
   * Transformation Rule:
   * Keystream $K = \mathbf{k} \mathbin{\Vert} \mathbf{p}$:
   * $$c_i \equiv (p_i + K_i) \pmod m$$
   * where:
   * $$K_i = \begin{cases}
   * k_i & \text{if } 0 \le i < L \\
   * p_{i - L} & \text{if } i \ge L
   * \end{cases}$$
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
   * const cipher = new PlaintextExtendedKeyShift([3, 7]);
   * const ciphertext = cipher.encrypt([1, 13, 20, 12]); // [4, 20, 21, 3]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    const primerLen = this.primerLength;

    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      this.validateElement(p);
      const shift = i < primerLen ? this.primerKey[i]! : plaintext[i - primerLen]!;
      result[i] = this.safeMod(p + shift);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * Plaintext elements are recursively reconstructed sequentially:
   * $$p_i \equiv (c_i - K_i) \pmod m$$
   * where:
   * $$K_i = \begin{cases}
   * k_i & \text{if } 0 \le i < L \\
   * p_{i - L} & \text{if } i \ge L
   * \end{cases}$$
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
   * const cipher = new PlaintextExtendedKeyShift([3, 7]);
   * const plaintext = cipher.decrypt([4, 20, 21, 3]); // [1, 13, 20, 12]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    const primerLen = this.primerLength;

    for (let i = 0; i < len; i++) {
      const c = ciphertext[i]!;
      this.validateElement(c);
      const shift = i < primerLen ? this.primerKey[i]! : result[i - primerLen]!;
      result[i] = this.safeMod(c - shift);
    }

    return Object.freeze(result);
  }

  /**
   * Executes forward autokey transformation (alias for `encrypt`).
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
   * Generates the dynamic autokey keystream $K = \mathbf{k} \mathbin{\Vert} \mathbf{p}$
   * for a given input vector and operating mode.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen keystream vector.
   *
   * @param input Input vector (plaintext if mode="encrypt", ciphertext if mode="decrypt").
   * @param mode Operating mode ("encrypt" | "decrypt", defaults to "encrypt").
   * @returns Deeply frozen immutable keystream array of identical length to the input.
   *
   * @example
   * ```typescript
   * const cipher = new PlaintextExtendedKeyShift([3, 7]);
   * const keyStream = cipher.getKeyStream([1, 13, 20, 12]); // [3, 7, 1, 13]
   * ```
   */
  getKeyStream(
    input: readonly number[],
    mode: "encrypt" | "decrypt" = "encrypt"
  ): readonly number[] {
    const len = input.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const resolvedPlaintext = mode === "decrypt" ? this.decrypt(input) : input;
    if (mode === "encrypt") {
      for (let i = 0; i < len; i++) {
        this.validateElement(input[i]!);
      }
    }

    const keyStream: number[] = new Array(len);
    const primerLen = this.primerLength;

    for (let i = 0; i < len; i++) {
      keyStream[i] =
        i < primerLen ? this.primerKey[i]! : resolvedPlaintext[i - primerLen]!;
    }

    return Object.freeze(keyStream);
  }

  /**
   * Retrieves the shift offset for a specific character position $i$.
   *
   * Mathematical Formula:
   * $$K_i = \begin{cases}
   * k_i & \text{if } 0 \le i < L \\
   * p_{i - L} & \text{if } i \ge L \text{ and context provided} \\
   * k_{i \pmod L} & \text{otherwise fallback}
   * \end{cases}$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Character position $i$.
   * @param streamContext Optional plaintext stream context for $i \ge L$.
   * @returns Shift offset in $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const cipher = new PlaintextExtendedKeyShift([3, 7]);
   * console.log(cipher.getKeyShiftAt(0)); // 3
   * console.log(cipher.getKeyShiftAt(2, [1, 13, 20])); // 1 (p_0)
   * ```
   */
  getKeyShiftAt(index: number, streamContext?: readonly number[]): number {
    const primerLen = this.primerLength;
    if (index >= 0 && index < primerLen) {
      return this.primerKey[index]!;
    }

    if (index < 0 && index >= -primerLen) {
      return this.primerKey[primerLen + index]!;
    }

    if (streamContext) {
      const offset = index - primerLen;
      if (offset >= 0 && offset < streamContext.length) {
        return this.safeMod(streamContext[offset]!);
      }
    }

    const normalizedIndex = ((index % primerLen) + primerLen) % primerLen;
    return this.primerKey[normalizedIndex]!;
  }

  /**
   * Retrieves the primer key element at a specified index with negative indexing support.
   *
   * @param index Primer key index (negative values count backwards from primerLength $L$).
   * @returns Primer key residue or undefined if out of range $[-L, L-1]$.
   */
  at(index: number): number | undefined {
    const len = this.primerLength;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.primerKey[resolvedIndex];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "PlaintextExtendedKeyShift(alphabetSize=22, primerLength=2, primerKey=[3, 7])".
   */
  toString(): string {
    return `PlaintextExtendedKeyShift(alphabetSize=${this.alphabetSize}, primerLength=${this.primerLength}, primerKey=[${this.primerKey.join(", ")}])`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, primerLength, and primerKey.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      primerLength: this.primerLength,
      primerKey: [...this.primerKey],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the autokey shifts.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is display length.
   * - Space Complexity: $O(N)$ string buffer.
   *
   * @param samplePlaintext Optional sample plaintext vector to demonstrate dynamic keystream extension.
   * @returns Multi-line ASCII table string showing index, primer/keystream, and transformation.
   */
  toDebugTable(samplePlaintext?: readonly number[]): string {
    const lines: string[] = [
      `PlaintextExtendedKeyShift (alphabetSize=${this.alphabetSize}, primerLength=${this.primerLength}, primerKey=[${this.primerKey.join(", ")}])`,
    ];

    if (samplePlaintext && samplePlaintext.length > 0) {
      lines.push("Index | Plaintext (p) | Keystream (K) | Ciphertext (c)");
      lines.push("------+---------------+---------------+---------------");
      const keyStream = this.getKeyStream(samplePlaintext, "encrypt");
      const cipher = this.encrypt(samplePlaintext);
      const count = Math.min(samplePlaintext.length, 22);

      for (let i = 0; i < count; i++) {
        const idxCol = i.toString().padStart(5, " ");
        const pCol = samplePlaintext[i]!.toString().padStart(13, " ");
        const kCol = keyStream[i]!.toString().padStart(13, " ");
        const cCol = cipher[i]!.toString().padStart(14, " ");
        lines.push(`${idxCol} | ${pCol} | ${kCol} | ${cCol}`);
      }
    } else {
      lines.push("Index | Primer Key | Sample Shift (0 -> c)");
      lines.push("------+------------+----------------------");
      const count = Math.min(this.primerLength, 22);
      for (let i = 0; i < count; i++) {
        const shift = this.primerKey[i]!;
        const mapped = this.safeMod(shift);
        const idxCol = i.toString().padStart(5, " ");
        const shiftCol = shift.toString().padStart(10, " ");
        const mapCol = mapped.toString().padStart(20, " ");
        lines.push(`${idxCol} | ${shiftCol} | ${mapCol}`);
      }
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over primer key elements for $i \in [0, L-1]$.
   *
   * @returns Iterator yielding primer key elements.
   */
  *[Symbol.iterator](): Iterator<number> {
    yield* this.primerKey;
  }
}
