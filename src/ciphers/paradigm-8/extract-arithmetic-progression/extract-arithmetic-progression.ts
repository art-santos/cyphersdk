/**
 * @file extract-arithmetic-progression.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/extract-arithmetic-progression
 * @description
 * Pure functional, deterministic implementation of the Extract Arithmetic Progression Quad
 * (Dilug / ELS - Equidistant Letter Sequences), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The Equidistant Letter Sequence (ELS / Dilug - דילוג) extracts characters from a text or vector
 * along an arithmetic progression defined by initial index $a$ (startIndex) and step $d$ (skipStep):
 *
 * $$I_n = a + n \cdot d, \quad n \in [0..k-1], \quad a = \text{startIndex}, d = \text{skipStep}$$
 *
 * In historical cryptanalysis and Kabbalistic hermeneutics, ELS samplings uncover hidden acrostics,
 * steganographic watermarks, and equidistant permutations across holy texts and ciphertext ribbons.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * Transformed character values are canonically normalized using Euclidean residue arithmetic:
 *
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Canonically $m = 22$ for the classical Hebrew consonantal alphabet quotient ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Inversion & Decryption:
 * Decryption scatters ciphertext elements back into their original arithmetic progression coordinates:
 *
 * $$p_{I_n} \equiv c_n \pmod m$$
 *
 * Roundtrip Algebraic Identity:
 * For all permutations or bijective sampling configurations (e.g. $d = 1$, $d = -1$, or $\gcd(|d|, N) = 1$ toroidal):
 *
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  ExtractArithmeticProgressionConfig,
  ExtractArithmeticProgressionInterface,
  EncryptResult,
  DecryptResult,
} from "./extract-arithmetic-progression.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid ExtractArithmeticProgressionConfig record.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(
  value: unknown
): value is ExtractArithmeticProgressionConfig {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validates that an input array element is a finite integer.
 *
 * @param value Candidate scalar value.
 * @param index Array index for error diagnostics.
 * @throws {UnmappedNumberError} If value is not a finite integer.
 */
function validateScalar(value: number, index: number): void {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value)
  ) {
    throw new UnmappedNumberError({
      message: `Element at index ${index} (${String(value)}) is not a finite integer`,
      value: typeof value === "number" && !Number.isNaN(value) ? value : 0,
      alphabetName: "Hebrew-Z22",
    });
  }
}

/**
 * Pure deterministic implementation of the Extract Arithmetic Progression Quad (Dilug / ELS).
 *
 * Satisfies the complete contract of `ExtractArithmeticProgressionInterface` and `Iterable<number>`.
 *
 * Algorithmic Characteristics:
 * - Pure functional, deterministic vector extraction with zero side effects.
 * - Exact modular reduction over Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Boundary-checked linear traversal and optional toroidal cyclic index wrapping.
 * - Deeply frozen immutability on all configuration and output vectors.
 * - Rich DevEx support with native iterable ergonomics, negative index lookups, and diagnostic formatters.
 *
 * @example
 * ```typescript
 * import { ExtractArithmeticProgression } from "./extract-arithmetic-progression.ts";
 *
 * const cipher = new ExtractArithmeticProgression({ startIndex: 0, skipStep: 2 });
 * const ciphertext = cipher.encrypt([10, 20, 30, 40, 50, 60]);
 * console.log(ciphertext); // [10, 30, 50]
 * ```
 */
export class ExtractArithmeticProgression
  implements ExtractArithmeticProgressionInterface, Iterable<number>
{
  /**
   * Resolved deeply frozen configuration record.
   */
  readonly config: ExtractArithmeticProgressionConfig;

  /**
   * Starting index $a$ for the arithmetic progression.
   */
  readonly startIndex: number;

  /**
   * Skip interval step $d \ne 0$ between consecutive sampled elements.
   */
  readonly skipStep: number;

  /**
   * Optional maximum count limit $k$ of elements to extract.
   */
  readonly maxCount?: number;

  /**
   * Whether toroidal cyclic wrapping modulo $N$ is enabled.
   */
  readonly wrapToroidal: boolean;

  /**
   * Order of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   */
  readonly alphabetSize: number;

  /**
   * Instantiates a new ExtractArithmeticProgression cipher from a configuration object.
   *
   * @param config Optional configuration options record.
   */
  constructor(config?: ExtractArithmeticProgressionConfig);

  /**
   * Instantiates a new ExtractArithmeticProgression cipher directly from positional parameters.
   *
   * @param startIndex Starting index $a$ (defaults to 0).
   * @param skipStep Skip interval step $d \ne 0$ (defaults to 1).
   * @param maxCount Optional maximum element count limit.
   * @param wrapToroidal Optional toroidal wrapping flag.
   * @param alphabetSize Optional alphabet modulus (defaults to 22).
   */
  constructor(
    startIndex?: number,
    skipStep?: number,
    maxCount?: number,
    wrapToroidal?: boolean,
    alphabetSize?: number
  );

  /**
   * Universal constructor implementation resolving configuration or positional parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$ parameter validation and field assignment.
   * - Space Complexity: $O(1)$ auxiliary allocation.
   *
   * @param configOrStart Optional configuration record or numeric starting index.
   * @param maybeSkipStep Optional skip step if first argument is numeric startIndex.
   * @param maybeMaxCount Optional maximum count if using positional parameters.
   * @param maybeWrapToroidal Optional toroidal wrap flag if using positional parameters.
   * @param maybeAlphabetSize Optional alphabet modulus if using positional parameters.
   * @throws {VectorDimensionMismatchError} If configuration is not an object or numeric startIndex.
   * @throws {UnmappedNumberError} If startIndex or skipStep is non-integer or non-finite.
   * @throws {ConstraintUnsatisfiableError} If skipStep is zero ($d \ne 0$).
   * @throws {VectorDimensionMismatchError} If maxCount is non-positive or non-integer.
   * @throws {InvalidModulusError} If alphabetSize is less than 2 or non-integer.
   */
  constructor(
    configOrStart?: ExtractArithmeticProgressionConfig | number,
    maybeSkipStep?: number,
    maybeMaxCount?: number,
    maybeWrapToroidal?: boolean,
    maybeAlphabetSize?: number
  ) {
    let resolvedStart: number;
    let resolvedSkip: number;
    let resolvedMaxCount: number | undefined;
    let resolvedWrap: boolean;
    let resolvedAlphabetSize: number;

    if (configOrStart === undefined) {
      resolvedStart = 0;
      resolvedSkip = 1;
      resolvedMaxCount = undefined;
      resolvedWrap = false;
      resolvedAlphabetSize = 22;
    } else if (typeof configOrStart === "number") {
      resolvedStart = configOrStart;
      resolvedSkip = maybeSkipStep ?? 1;
      resolvedMaxCount = maybeMaxCount;
      resolvedWrap = maybeWrapToroidal ?? false;
      resolvedAlphabetSize = maybeAlphabetSize ?? 22;
    } else if (isConfigObject(configOrStart)) {
      resolvedStart = configOrStart.startIndex ?? 0;
      resolvedSkip = configOrStart.skipStep ?? 1;
      resolvedMaxCount = configOrStart.maxCount;
      resolvedWrap = configOrStart.wrapToroidal ?? false;
      resolvedAlphabetSize = configOrStart.alphabetSize ?? 22;
    } else {
      throw new VectorDimensionMismatchError({
        message:
          "Configuration must be an options object or numeric startIndex",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    // 1. Validate startIndex
    if (
      typeof resolvedStart !== "number" ||
      !Number.isFinite(resolvedStart) ||
      !Number.isInteger(resolvedStart)
    ) {
      throw new UnmappedNumberError({
        message: `startIndex must be a finite integer, received ${String(resolvedStart)}`,
        value: typeof resolvedStart === "number" && !Number.isNaN(resolvedStart) ? resolvedStart : 0,
        alphabetName: "Hebrew-Z22",
      });
    }

    // 2. Validate skipStep
    if (
      typeof resolvedSkip !== "number" ||
      !Number.isFinite(resolvedSkip) ||
      !Number.isInteger(resolvedSkip)
    ) {
      throw new UnmappedNumberError({
        message: `skipStep must be a finite integer, received ${String(resolvedSkip)}`,
        value: typeof resolvedSkip === "number" && !Number.isNaN(resolvedSkip) ? resolvedSkip : 0,
        alphabetName: "Hebrew-Z22",
      });
    }

    if (resolvedSkip === 0) {
      throw new ConstraintUnsatisfiableError({
        message: "skipStep cannot be zero (d != 0)",
        constraintName: "NonZeroSkipStep",
      });
    }

    // 3. Validate maxCount (if defined)
    if (resolvedMaxCount !== undefined) {
      if (
        typeof resolvedMaxCount !== "number" ||
        !Number.isFinite(resolvedMaxCount) ||
        !Number.isInteger(resolvedMaxCount) ||
        resolvedMaxCount <= 0
      ) {
        throw new VectorDimensionMismatchError({
          message: `maxCount must be a positive integer >= 1, received ${String(resolvedMaxCount)}`,
          expectedLength: 1,
          actualLength: 0,
        });
      }
    }

    // 4. Validate alphabetSize
    if (
      typeof resolvedAlphabetSize !== "number" ||
      !Number.isFinite(resolvedAlphabetSize) ||
      !Number.isInteger(resolvedAlphabetSize) ||
      resolvedAlphabetSize < 2
    ) {
      throw new InvalidModulusError({
        message: `alphabetSize must be an integer >= 2, received ${String(resolvedAlphabetSize)}`,
        modulus:
          typeof resolvedAlphabetSize === "number" && !Number.isNaN(resolvedAlphabetSize)
            ? resolvedAlphabetSize
            : 0,
      });
    }

    this.startIndex = resolvedStart;
    this.skipStep = resolvedSkip;
    this.maxCount = resolvedMaxCount;
    this.wrapToroidal = resolvedWrap;
    this.alphabetSize = resolvedAlphabetSize;

    this.config = Object.freeze({
      startIndex: this.startIndex,
      skipStep: this.skipStep,
      maxCount: this.maxCount,
      wrapToroidal: this.wrapToroidal,
      alphabetSize: this.alphabetSize,
    });
  }

  /**
   * Static factory method creating a fresh ExtractArithmeticProgression instance.
   *
   * @param config Optional configuration options record.
   * @returns Fresh ExtractArithmeticProgression instance.
   */
  static create(
    config?: ExtractArithmeticProgressionConfig
  ): ExtractArithmeticProgression;

  /**
   * Static factory method creating a fresh ExtractArithmeticProgression instance from positional parameters.
   *
   * @param startIndex Starting index $a$ (defaults to 0).
   * @param skipStep Skip interval step $d \ne 0$ (defaults to 1).
   * @param maxCount Optional maximum element count limit.
   * @param wrapToroidal Optional toroidal wrap flag.
   * @param alphabetSize Optional alphabet modulus (defaults to 22).
   * @returns Fresh ExtractArithmeticProgression instance.
   */
  static create(
    startIndex?: number,
    skipStep?: number,
    maxCount?: number,
    wrapToroidal?: boolean,
    alphabetSize?: number
  ): ExtractArithmeticProgression;

  /**
   * Static factory implementation handling all overloads.
   *
   * @param configOrStart Optional configuration record or numeric starting index.
   * @param maybeSkipStep Optional skip step if first argument is numeric startIndex.
   * @param maybeMaxCount Optional maximum count if using positional parameters.
   * @param maybeWrapToroidal Optional toroidal wrap flag if using positional parameters.
   * @param maybeAlphabetSize Optional alphabet modulus if using positional parameters.
   * @returns Fresh ExtractArithmeticProgression instance.
   *
   * @example
   * ```typescript
   * const cipher = ExtractArithmeticProgression.create({ startIndex: 0, skipStep: 2 });
   * ```
   */
  static create(
    configOrStart?: ExtractArithmeticProgressionConfig | number,
    maybeSkipStep?: number,
    maybeMaxCount?: number,
    maybeWrapToroidal?: boolean,
    maybeAlphabetSize?: number
  ): ExtractArithmeticProgression {
    if (typeof configOrStart === "number") {
      return new ExtractArithmeticProgression(
        configOrStart,
        maybeSkipStep,
        maybeMaxCount,
        maybeWrapToroidal,
        maybeAlphabetSize
      );
    }
    return new ExtractArithmeticProgression(configOrStart);
  }

  /**
   * Computes the positive modular residue in Ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Mathematical Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param n Integer value to normalize.
   * @param m Ring modulus (defaults to 22).
   * @returns Positive residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * ExtractArithmeticProgression.safeMod(-1, 22); // 21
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
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param n Integer value to reduce.
   * @param m Optional ring modulus (defaults to instance alphabetSize).
   * @returns Normalized positive residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // 21
   * ```
   */
  safeMod(n: number, m?: number): number {
    const mod = m ?? this.alphabetSize;
    return ((n % mod) + mod) % mod;
  }

  /**
   * Computes the sequence of zero-based progression indices for a given vector length.
   *
   * Mathematical Extraction:
   * - Non-toroidal: $I_n = a + n \cdot d$ while $0 \le I_n < L$ and $n < k$.
   * - Toroidal: $I_n = ((a + n \cdot d) \pmod L + L) \pmod L$ for $n \in [0, k-1]$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(k)$ where $k$ is number of extracted indices.
   * - Space Complexity: $O(k)$ auxiliary allocation for indices array.
   *
   * @param length Length of the target vector.
   * @returns Deeply frozen array of progression indices.
   *
   * @example
   * ```typescript
   * const indices = cipher.getIndices(6); // [0, 2, 4]
   * ```
   */
  getIndices(length: number): readonly number[] {
    if (length <= 0) {
      return Object.freeze([]);
    }

    const indices: number[] = [];

    if (!this.wrapToroidal) {
      let current = this.startIndex;
      const limit = this.maxCount !== undefined ? this.maxCount : length;
      while (current >= 0 && current < length && indices.length < limit) {
        indices.push(current);
        current += this.skipStep;
      }
    } else {
      const limit = this.maxCount !== undefined ? this.maxCount : length;
      for (let n = 0; n < limit; n++) {
        const idx =
          (((this.startIndex + n * this.skipStep) % length) + length) % length;
        indices.push(idx);
      }
    }

    return Object.freeze(indices);
  }

  /**
   * Extracts characters from an input vector along the arithmetic progression sequence.
   *
   * Mathematical Formula:
   * $$c_n = p_{I_n} \pmod m, \quad I_n = a + n \cdot d$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(k)$ where $k$ is the number of sampled elements.
   * - Space Complexity: $O(k)$ auxiliary allocation for the frozen result array.
   *
   * @param input Input numerical vector.
   * @returns Deeply frozen array of sampled values normalized into $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If input is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   *
   * @example
   * ```typescript
   * const sampled = cipher.extract([10, 20, 30, 40, 50, 60]);
   * ```
   */
  extract(input: readonly number[]): readonly number[] {
    if (!Array.isArray(input)) {
      throw new VectorDimensionMismatchError({
        message: "Input must be an array of numbers",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    const n = input.length;
    if (n === 0) {
      return Object.freeze([]);
    }

    for (let i = 0; i < n; i++) {
      validateScalar(input[i]!, i);
    }

    const indices = this.getIndices(n);
    const result: number[] = new Array<number>(indices.length);

    for (let i = 0; i < indices.length; i++) {
      const charIdx = indices[i]!;
      result[i] = this.safeMod(input[charIdx]!);
    }

    return Object.freeze(result);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector by sampling along the progression.
   *
   * Mathematical Formula:
   * $$c_n = p_{I_n} \pmod m, \quad I_n = a + n \cdot d$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(k)$ where $k$ is the number of sampled elements.
   * - Space Complexity: $O(k)$ auxiliary allocation for the frozen ciphertext array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of sampled ciphertext letter indices.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or non-finite.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    return this.extract(plaintext);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector by scattering elements to progression coordinates.
   *
   * Mathematical Inversion:
   * Places each ciphertext element $c_n$ back into its corresponding progression coordinate $I_n$:
   * $$p_{I_n} \equiv c_n \pmod m$$
   *
   * When the arithmetic progression forms a permutation over the vector (e.g. $d = 1$, $d = -1$, or $\gcd(|d|, N) = 1$ toroidal):
   * $$\text{decrypt}(\text{encrypt}(P)) \equiv P$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is reconstructed vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the reconstructed array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext letter indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or non-finite.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        message: "Ciphertext must be an array of numbers",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    const n = ciphertext.length;
    if (n === 0) {
      return Object.freeze([]);
    }

    for (let i = 0; i < n; i++) {
      validateScalar(ciphertext[i]!, i);
    }

    if (n === 1) {
      return Object.freeze([this.safeMod(ciphertext[0]!)]);
    }

    if (this.wrapToroidal) {
      const result = new Array<number>(n).fill(0);
      for (let i = 0; i < n; i++) {
        const idx =
          (((this.startIndex + i * this.skipStep) % n) + n) % n;
        result[idx] = this.safeMod(ciphertext[i]!);
      }
      return Object.freeze(result);
    }

    const indices: number[] = [];
    for (let i = 0; i < n; i++) {
      indices.push(this.startIndex + i * this.skipStep);
    }

    const maxIdx = Math.max(...indices);
    const len = Math.max(n, maxIdx + 1);
    const result = new Array<number>(len).fill(0);

    for (let i = 0; i < n; i++) {
      const targetIdx = indices[i]!;
      if (targetIdx >= 0 && targetIdx < len) {
        result[targetIdx] = this.safeMod(ciphertext[i]!);
      }
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(k)$
   * - Space Complexity: $O(k)$
   *
   * @param input Numerical vector to transform.
   * @returns Fresh deeply frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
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
   * const { plaintext } = cipher.decryptDetailed(ciphertext);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the progression index at the specified positional offset, supporting negative indices.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param index Positional offset.
   * @returns The progression index or undefined if out of range.
   *
   * @example
   * ```typescript
   * const firstIndex = cipher.at(0); // startIndex
   * const secondIndex = cipher.at(1); // startIndex + skipStep
   * const lastIndex = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    if (!Number.isInteger(index)) {
      return undefined;
    }

    const effectiveCount = this.maxCount ?? this.alphabetSize;
    let normalized = index;
    if (normalized < 0) {
      normalized = effectiveCount + normalized;
    }

    if (normalized < 0 || normalized >= effectiveCount) {
      return undefined;
    }

    if (this.wrapToroidal) {
      return (
        (((this.startIndex + normalized * this.skipStep) % this.alphabetSize) +
          this.alphabetSize) %
        this.alphabetSize
      );
    }

    return this.startIndex + normalized * this.skipStep;
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string {
    return `ExtractArithmeticProgression(startIndex=${this.startIndex}, skipStep=${this.skipStep}, maxCount=${String(this.maxCount)}, wrapToroidal=${this.wrapToroidal}, alphabetSize=${this.alphabetSize})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration state.
   */
  toJSON(): Record<string, unknown> {
    return {
      name: "ExtractArithmeticProgression",
      startIndex: this.startIndex,
      skipStep: this.skipStep,
      maxCount: this.maxCount ?? null,
      wrapToroidal: this.wrapToroidal,
      alphabetSize: this.alphabetSize,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the arithmetic progression mapping.
   *
   * @param vector Optional sample vector to display alongside progression indices.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const effectiveCount = Math.min(this.maxCount ?? this.alphabetSize, 12);
    const lines: string[] = [
      `┌────────────────────────────────────────────────────────┐`,
      `│ ExtractArithmeticProgression (Dilug / ELS)             │`,
      `│ Start: ${String(this.startIndex).padEnd(6)} Skip: ${String(this.skipStep).padEnd(6)} Wrap: ${String(this.wrapToroidal).padEnd(6)} Mod: ${String(this.alphabetSize).padEnd(5)}│`,
      `├───────┬────────────────────┬───────────────────────────┤`,
      `│ Step  │ Progression Formula│ Sampled Index (I_n)       │`,
      `├───────┼────────────────────┼───────────────────────────┤`,
    ];

    for (let n = 0; n < effectiveCount; n++) {
      const formula = `${this.startIndex} + ${n} * ${this.skipStep}`;
      const idxVal = this.at(n);
      lines.push(
        `│ ${String(n).padStart(5)} │ ${formula.padEnd(18)} │ ${String(idxVal).padStart(25)} │`
      );
    }

    if ((this.maxCount ?? this.alphabetSize) > 12) {
      lines.push(`│   ... │ ...                │ ...                       │`);
    }

    lines.push(`└───────┴────────────────────┴───────────────────────────┘`);

    if (vector && Array.isArray(vector) && vector.length > 0) {
      lines.push("");
      lines.push("Vector Extraction Sample:");
      lines.push(`  Input:     [${vector.join(", ")}]`);
      try {
        const extracted = this.extract(vector);
        lines.push(`  Extracted: [${extracted.join(", ")}]`);
      } catch (err: unknown) {
        lines.push(
          `  Error: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding each arithmetic progression index sequentially.
   *
   * @returns Iterator yielding progression indices.
   */
  *[Symbol.iterator](): Iterator<number> {
    const count = this.maxCount ?? this.alphabetSize;
    for (let i = 0; i < count; i++) {
      yield this.at(i)!;
    }
  }
}
