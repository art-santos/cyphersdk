/**
 * @file boustrophedon-triads.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/boustrophedon-triads
 * @description
 * Pure functional, deterministic implementation of the Boustrophedon Triads Quad
 * (Shem HaMephorash 72-Triad Formation), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The Shem HaMephorash (72 Names of God) is derived from Exodus 14:19-21, where each verse
 * comprises exactly 72 letters in the Masoretic text. The letters are aligned into a $3 \times 72$
 * matrix wherein the second row is written in boustrophedon (reversed / right-to-left) order:
 *
 * $$M = \begin{pmatrix} v_1[0] & v_1[1] & \dots & v_1[L-1] \\ v_2[L-1] & v_2[L-2] & \dots & v_2[0] \\ v_3[0] & v_3[1] & \dots & v_3[L-1] \end{pmatrix} \in (\mathbb{Z}/m\mathbb{Z})^{3 \times L}$$
 *
 * Each column $j \in [0, L-1]$ forms a three-letter vertical triad:
 * $$\text{Triad}_j = M[:, j] = \begin{pmatrix} v_1[j] \\ v_2[L - 1 - j] \\ v_3[j] \end{pmatrix}$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * In the Hebrew canonical space, $m = 22$. Negative residues resulting from modular subtraction
 * are normalized using Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Additive Keystream Transformation:
 * Transposing $M$ and reading it in row-major order linearizes the triads into a continuous
 * keystream $\mathbf{k} \in (\mathbb{Z}/m\mathbb{Z})^{3L}$:
 * $$k_{3j + 0} = v_1[j], \quad k_{3j + 1} = v_2[L - 1 - j], \quad k_{3j + 2} = v_3[j]$$
 *
 * Encryption:
 * $$c_i \equiv (p_i + k_{i \pmod{3L}}) \pmod m$$
 *
 * Decryption (Inversion):
 * $$p_i \equiv (c_i - k_{i \pmod{3L}}) \pmod m$$
 *
 * Bijective Roundtrip Algebraic Identity:
 * For all valid plaintext vectors $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^N$:
 * $$\text{decrypt}(\text{encrypt}(\mathbf{p})) \equiv \mathbf{p}$$
 */

import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  TriadRecord,
  BoustrophedonTriadsConfig,
  EncryptResult,
  DecryptResult,
  BoustrophedonTriadsInterface,
} from "./boustrophedon-triads.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid BoustrophedonTriadsConfig record.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(value: unknown): value is BoustrophedonTriadsConfig {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Pure deterministic implementation of the Boustrophedon Triads Quad (Shem HaMephorash).
 *
 * Satisfies the complete contract of `BoustrophedonTriadsInterface` and `Iterable<TriadRecord>`.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { BoustrophedonTriads } from "./boustrophedon-triads.ts";
 *
 * const cipher = new BoustrophedonTriads({
 *   verse1: [0, 1, 2],
 *   verse2: [3, 4, 5],
 *   verse3: [6, 7, 8],
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted); // [1, 13, 20]
 * ```
 */
export class BoustrophedonTriads
  implements BoustrophedonTriadsInterface, Iterable<TriadRecord>
{
  /**
   * Resolved deeply frozen configuration record.
   */
  readonly config: BoustrophedonTriadsConfig;

  /**
   * First verse vector $\mathbf{v}_1$, forward orientation ($0 \dots L-1$).
   */
  readonly verse1: readonly number[];

  /**
   * Second verse vector $\mathbf{v}_2$, reverse/boustrophedon orientation ($L-1 \dots 0$).
   */
  readonly verse2: readonly number[];

  /**
   * Third verse vector $\mathbf{v}_3$, forward orientation ($0 \dots L-1$).
   */
  readonly verse3: readonly number[];

  /**
   * Deeply frozen array of $L$ triad column tuples `[v1[j], v2[L-1-j], v3[j]]`.
   */
  readonly triads: readonly TriadRecord[];

  /**
   * Linearized triad keystream vector of length $3L$.
   */
  readonly keyStream: readonly number[];

  /**
   * Number of triads $L = |\mathbf{v}_1| = |\mathbf{v}_2| = |\mathbf{v}_3|$.
   */
  readonly length: number;

  /**
   * Total count of vertical triads ($L$).
   */
  readonly triadCount: number;

  /**
   * Total number of letters across all triads ($3L$).
   */
  readonly totalLetters: number;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Instantiates a new BoustrophedonTriads cipher from a configuration object.
   *
   * @param config Configuration options containing verse1, verse2, verse3, and optional alphabetSize.
   */
  constructor(config: BoustrophedonTriadsConfig);

  /**
   * Instantiates a new BoustrophedonTriads cipher directly from three verse arrays.
   *
   * @param verse1 First verse numerical vector.
   * @param verse2 Second verse numerical vector (reversed internally).
   * @param verse3 Third verse numerical vector.
   * @param alphabetSize Optional alphabet ring modulus (defaults to 22).
   */
  constructor(
    verse1: readonly number[],
    verse2: readonly number[],
    verse3: readonly number[],
    alphabetSize?: number
  );

  /**
   * Universal constructor implementation resolving configuration or array parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L)$ where $L$ is verse length to validate, reverse, and assemble triads.
   * - Space Complexity: $O(L)$ auxiliary allocation for frozen triad records and linearized keystream.
   *
   * @param configOrVerse1 Configuration record or first verse numerical array.
   * @param maybeVerse2 Second verse numerical array if first param is array.
   * @param maybeVerse3 Third verse numerical array if first param is array.
   * @param maybeAlphabetSize Optional alphabet size (defaults to 22).
   * @throws {VectorDimensionMismatchError} If any verse is missing, empty, or lengths are mismatched.
   * @throws {InvalidModulusError} If alphabetSize is less than 2, non-integer, or non-finite.
   * @throws {UnmappedNumberError} If any verse scalar is non-integer, non-finite, or outside $[0, m-1]$.
   */
  constructor(
    configOrVerse1: BoustrophedonTriadsConfig | readonly number[],
    maybeVerse2?: readonly number[],
    maybeVerse3?: readonly number[],
    maybeAlphabetSize?: number
  ) {
    let v1: readonly number[];
    let v2: readonly number[];
    let v3: readonly number[];
    let alphSize: number;

    if (isConfigObject(configOrVerse1)) {
      v1 = configOrVerse1.verse1;
      v2 = configOrVerse1.verse2;
      v3 = configOrVerse1.verse3;
      alphSize = configOrVerse1.alphabetSize ?? 22;
    } else {
      v1 = configOrVerse1;
      v2 = maybeVerse2 ?? [];
      v3 = maybeVerse3 ?? [];
      alphSize = maybeAlphabetSize ?? 22;
    }

    // 1. Modulus validation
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
        message: `Alphabet modulus must be an integer >= 2, received ${String(alphSize)}`,
      });
    }

    // 2. Verse vector validation
    if (!Array.isArray(v1) || !Array.isArray(v2) || !Array.isArray(v3)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Verse 1, Verse 2, and Verse 3 must all be arrays",
      });
    }

    if (v1.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Verse vectors must be non-empty arrays",
      });
    }

    if (v2.length !== v1.length) {
      throw new VectorDimensionMismatchError({
        expectedLength: v1.length,
        actualLength: v2.length,
        message: `Verse 2 length (${v2.length}) does not match Verse 1 length (${v1.length})`,
      });
    }

    if (v3.length !== v1.length) {
      throw new VectorDimensionMismatchError({
        expectedLength: v1.length,
        actualLength: v3.length,
        message: `Verse 3 length (${v3.length}) does not match Verse 1 length (${v1.length})`,
      });
    }

    const L = v1.length;

    // Validate elements in all 3 verses
    for (let j = 0; j < L; j++) {
      const e1 = v1[j];
      if (
        typeof e1 !== "number" ||
        !Number.isFinite(e1) ||
        !Number.isInteger(e1) ||
        e1 < 0 ||
        e1 >= alphSize
      ) {
        throw new UnmappedNumberError({
          message: `Verse 1 element at index ${j} (${String(e1)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof e1 === "number" && Number.isFinite(e1) ? e1 : NaN,
          alphabetName: "Hebrew-Z22",
        });
      }

      const e2 = v2[j];
      if (
        typeof e2 !== "number" ||
        !Number.isFinite(e2) ||
        !Number.isInteger(e2) ||
        e2 < 0 ||
        e2 >= alphSize
      ) {
        throw new UnmappedNumberError({
          message: `Verse 2 element at index ${j} (${String(e2)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof e2 === "number" && Number.isFinite(e2) ? e2 : NaN,
          alphabetName: "Hebrew-Z22",
        });
      }

      const e3 = v3[j];
      if (
        typeof e3 !== "number" ||
        !Number.isFinite(e3) ||
        !Number.isInteger(e3) ||
        e3 < 0 ||
        e3 >= alphSize
      ) {
        throw new UnmappedNumberError({
          message: `Verse 3 element at index ${j} (${String(e3)}) is out of bounds for alphabet size ${alphSize}`,
          value: typeof e3 === "number" && Number.isFinite(e3) ? e3 : NaN,
          alphabetName: "Hebrew-Z22",
        });
      }
    }

    this.alphabetSize = alphSize;
    this.length = L;
    this.triadCount = L;
    this.totalLetters = 3 * L;

    const frozenV1 = Object.freeze([...v1]);
    const frozenV2 = Object.freeze([...v2]);
    const frozenV3 = Object.freeze([...v3]);

    this.verse1 = frozenV1;
    this.verse2 = frozenV2;
    this.verse3 = frozenV3;

    // 3. Assemble vertical triads and linearized keystream
    const assembledTriads: TriadRecord[] = new Array(L);
    const assembledKeyStream: number[] = new Array(3 * L);

    for (let j = 0; j < L; j++) {
      const char1 = frozenV1[j]!;
      const char2 = frozenV2[L - 1 - j]!;
      const char3 = frozenV3[j]!;

      assembledTriads[j] = Object.freeze([char1, char2, char3]);

      assembledKeyStream[3 * j + 0] = char1;
      assembledKeyStream[3 * j + 1] = char2;
      assembledKeyStream[3 * j + 2] = char3;
    }

    this.triads = Object.freeze(assembledTriads);
    this.keyStream = Object.freeze(assembledKeyStream);

    this.config = Object.freeze({
      verse1: frozenV1,
      verse2: frozenV2,
      verse3: frozenV3,
      alphabetSize: alphSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh BoustrophedonTriads instance.
   */
  static create(config: BoustrophedonTriadsConfig): BoustrophedonTriads;

  /**
   * Static factory method for fluent cipher instantiation via three verse arrays.
   *
   * @param verse1 First verse numerical vector.
   * @param verse2 Second verse numerical vector.
   * @param verse3 Third verse numerical vector.
   * @param alphabetSize Optional alphabet ring modulus.
   * @returns Fresh BoustrophedonTriads instance.
   */
  static create(
    verse1: readonly number[],
    verse2: readonly number[],
    verse3: readonly number[],
    alphabetSize?: number
  ): BoustrophedonTriads;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrVerse1 Configuration record or first verse array.
   * @param maybeVerse2 Optional second verse array.
   * @param maybeVerse3 Optional third verse array.
   * @param maybeAlphabetSize Optional alphabet modulus.
   * @returns Fresh BoustrophedonTriads instance.
   *
   * @example
   * ```typescript
   * const cipher = BoustrophedonTriads.create({
   *   verse1: [1, 2, 3],
   *   verse2: [4, 5, 6],
   *   verse3: [7, 8, 9],
   * });
   * ```
   */
  static create(
    configOrVerse1: BoustrophedonTriadsConfig | readonly number[],
    maybeVerse2?: readonly number[],
    maybeVerse3?: readonly number[],
    maybeAlphabetSize?: number
  ): BoustrophedonTriads {
    if (isConfigObject(configOrVerse1)) {
      return new BoustrophedonTriads(configOrVerse1);
    }
    return new BoustrophedonTriads(
      configOrVerse1,
      maybeVerse2 ?? [],
      maybeVerse3 ?? [],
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
   * BoustrophedonTriads.safeMod(-1, 22); // 21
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
   * Retrieves all vertical triads as a deeply frozen array.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @returns Deeply frozen array of $L$ triad tuples `[v1, v2_rev, v3]`.
   */
  getTriads(): readonly TriadRecord[] {
    return this.triads;
  }

  /**
   * Retrieves a single triad tuple at the specified zero-indexed column position $j \in [0, L-1]$.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param index Column index $j$ in $[0, L-1]$.
   * @returns Deeply frozen triad tuple `[v1[j], v2[L-1-j], v3[j]]`.
   * @throws {VectorDimensionMismatchError} If index is out of bounds or non-integer.
   *
   * @example
   * ```typescript
   * const triad0 = cipher.getTriadAt(0);
   * ```
   */
  getTriadAt(index: number): TriadRecord {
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
        message: `Triad index ${index} out of bounds for triad count ${this.length}`,
      });
    }
    return this.triads[index]!;
  }

  /**
   * Generates or extracts the linearized triad keystream of the requested length.
   * If length is omitted, returns the canonical $3L$ keystream vector.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is requested length.
   * - Space Complexity: $O(N)$ auxiliary allocation for keystream array.
   *
   * @param length Optional length of keystream to generate.
   * @returns Deeply frozen numerical keystream array.
   *
   * @example
   * ```typescript
   * const stream = cipher.getKeyStream(10);
   * ```
   */
  getKeyStream(length?: number): readonly number[] {
    if (length === undefined) {
      return this.keyStream;
    }
    if (length <= 0) {
      return Object.freeze([]);
    }
    const result: number[] = new Array(length);
    for (let i = 0; i < length; i++) {
      result[i] = this.keyStream[i % this.totalLetters]!;
    }
    return Object.freeze(result);
  }

  /**
   * Retrieves the triad at the specified index, supporting negative indices.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param index Zero-based or negative index offset.
   * @returns The TriadRecord or undefined if out of range.
   *
   * @example
   * ```typescript
   * const lastTriad = cipher.at(-1);
   * ```
   */
  at(index: number): TriadRecord | undefined {
    if (typeof index !== "number" || !Number.isInteger(index)) {
      return undefined;
    }
    const resolvedIndex = index < 0 ? this.length + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= this.length) {
      return undefined;
    }
    return this.triads[resolvedIndex];
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via triad keystream addition.
   *
   * Transformation Rule:
   * $$c_i \equiv (p_i + k_{i \pmod{3L}}) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ for deeply frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, validate elements, add mod alphabetSize, freeze result.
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

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      this.validateElement(p);
      const k = this.keyStream[i % this.totalLetters]!;
      result[i] = this.safeMod(p + k);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector via triad keystream subtraction.
   *
   * Inversion Rule:
   * $$p_i \equiv (c_i - k_{i \pmod{3L}}) \pmod m$$
   *
   * Modular reduction strictly normalizes negative values via:
   * $$\text{safeMod}(x, m) = ((x \pmod m) + m) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ for deeply frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Validate array, validate elements, subtract mod alphabetSize, freeze result.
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

    const result: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const c = ciphertext[i]!;
      this.validateElement(c);
      const k = this.keyStream[i % this.totalLetters]!;
      result[i] = this.safeMod(c - k);
    }

    return Object.freeze(result);
  }

  /**
   * Executes forward triad keystream transformation pipeline (alias for `encrypt`).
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
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "BoustrophedonTriads(alphabetSize=22, triadCount=72, totalLetters=216)".
   */
  toString(): string {
    return `BoustrophedonTriads(alphabetSize=${this.alphabetSize}, triadCount=${this.length}, totalLetters=${this.totalLetters})`;
  }

  /**
   * Serializes configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, length, triadCount, totalLetters, and defensive copies of verses.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      length: this.length,
      triadCount: this.triadCount,
      totalLetters: this.totalLetters,
      verse1: [...this.verse1],
      verse2: [...this.verse2],
      verse3: [...this.verse3],
      triads: this.triads.map((t) => [...t]),
    };
  }

  /**
   * Generates a diagnostic ASCII matrix/table representation of the boustrophedon triads.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \min(L, 22)$.
   * - Space Complexity: $O(N)$ string output buffer.
   *
   * @param vector Optional vector to display mapped against keystream indices.
   * @returns Multi-line ASCII table string showing column index, verse1, verse2 (reversed), verse3, and sample mapping.
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `BoustrophedonTriads (alphabetSize=${this.alphabetSize}, triads=${this.length}, letters=${this.totalLetters})`,
      "Col  | Verse 1 | Verse 2 (Rev) | Verse 3 | Triad [v1, v2_rev, v3]",
      "-----+---------+---------------+---------+-----------------------",
    ];

    const displayCount = Math.min(this.length, 22);
    for (let j = 0; j < displayCount; j++) {
      const triad = this.triads[j]!;
      const colCol = String(j).padStart(4, " ");
      const v1Col = String(triad[0]).padStart(7, " ");
      const v2Col = String(triad[1]).padStart(13, " ");
      const v3Col = String(triad[2]).padStart(7, " ");
      const triadCol = `[${triad[0]}, ${triad[1]}, ${triad[2]}]`.padStart(21, " ");
      lines.push(`${colCol} | ${v1Col} | ${v2Col} | ${v3Col} | ${triadCol}`);
    }

    if (vector && vector.length > 0) {
      lines.push("");
      lines.push("Vector Transformation Mapping:");
      lines.push("Index | Plaintext | Keystream | Ciphertext");
      lines.push("------+-----------+-----------+-----------");
      const vCount = Math.min(vector.length, 22);
      for (let i = 0; i < vCount; i++) {
        const p = vector[i]!;
        const k = this.keyStream[i % this.totalLetters]!;
        const c = this.safeMod(p + k);
        const idxCol = String(i).padStart(5, " ");
        const pCol = String(p).padStart(9, " ");
        const kCol = String(k).padStart(9, " ");
        const cCol = String(c).padStart(9, " ");
        lines.push(`${idxCol} | ${pCol} | ${kCol} | ${cCol}`);
      }
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over triad records for $j \in [0, L - 1]$.
   *
   * @returns Iterator yielding TriadRecord tuples in sequential order.
   */
  *[Symbol.iterator](): Iterator<TriadRecord> {
    yield* this.triads;
  }
}
