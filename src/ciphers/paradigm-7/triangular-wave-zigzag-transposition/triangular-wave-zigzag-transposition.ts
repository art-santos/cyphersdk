/**
 * @file triangular-wave-zigzag-transposition.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/triangular-wave-zigzag-transposition
 * @description
 * Pure functional, deterministic implementation of the Triangular Wave Zigzag Transposition Quad
 * (Rail Fence Cipher), operating at Step 37 of the 50-step deciphering lifecycle (Paradigm 7:
 * Transposition & Geometric Matrix Rearrangements).
 *
 * Mathematical Foundation:
 * - Rail Fence Oscillation: Letters are written sequentially along a zigzag triangular wave trajectory
 *   spanning $D$ rails (depth).
 * - Periodicity: For $D > 1$, the wave cycle repeats with period $P = 2(D - 1)$.
 * - Explicit Rail Trajectory Formula:
 *   $$\text{rail}(i) = (D - 1) - |((i + \text{offset}) \pmod{2(D - 1)}) - (D - 1)|$$
 * - Special Case $D = 1$: With a single rail, all characters map trivially to rail 0: $\text{rail}(i) = 0$.
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 * - Invariant Invertibility: Decryption reconstructs the triangular trajectory grid to invert the transformation:
 *   $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  TriangularWaveZigzagConfig,
  EncryptResult,
  DecryptResult,
  TriangularWaveZigzagTranspositionInterface,
} from "./triangular-wave-zigzag-transposition.types.ts";

/**
 * Type guard validating if an unknown input conforms to the TriangularWaveZigzagConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to TriangularWaveZigzagConfig.
 */
function isConfigObject(value: unknown): value is TriangularWaveZigzagConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "rails" in value
  );
}

/**
 * Validates and extracts the rails parameter ($D \ge 1$).
 *
 * Mathematical Invariants:
 * - Rails $D$ must be an integer $\ge 1$.
 * - Non-integer, non-finite, or values $< 1$ violate rail fence geometry.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param rails Candidate rails parameter.
 * @returns Validated positive integer rail count.
 * @throws {MatrixDimensionError} If rails is not an integer >= 1.
 */
function validateRails(rails: unknown): number {
  if (
    typeof rails !== "number" ||
    !Number.isFinite(rails) ||
    !Number.isInteger(rails) ||
    rails < 1
  ) {
    throw new MatrixDimensionError({
      message: `Rails must be an integer >= 1, received ${String(rails)}`,
      expectedRows: 1,
      actualRows:
        typeof rails === "number" && Number.isFinite(rails) ? rails : 0,
    });
  }
  return rails;
}

/**
 * Validates and extracts the phase offset parameter.
 *
 * Mathematical Invariants:
 * - Offset must be a finite integer (may be positive, negative, or zero).
 * - Defaults to 0 if omitted or undefined.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param offset Candidate phase offset parameter.
 * @returns Validated finite integer offset.
 * @throws {MatrixDimensionError} If offset is not a finite integer.
 */
function validateOffset(offset: unknown): number {
  if (offset === undefined) {
    return 0;
  }
  if (
    typeof offset !== "number" ||
    !Number.isFinite(offset) ||
    !Number.isInteger(offset)
  ) {
    throw new MatrixDimensionError({
      message: `Offset must be a finite integer, received ${String(offset)}`,
      expectedCols: 0,
      actualCols: 0,
    });
  }
  return offset;
}

/**
 * Validates and extracts the quotient ring modulus parameter.
 *
 * Mathematical Invariants:
 * - Modulus $m$ must be an integer $\ge 2$.
 * - Defaults to 22 (classical Hebrew alphabet cardinality).
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param modulus Candidate modulus parameter.
 * @returns Validated modulus integer >= 2.
 * @throws {InvalidModulusError} If modulus is not an integer >= 2.
 */
function validateModulus(modulus: unknown): number {
  if (modulus === undefined) {
    return 22;
  }
  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus < 2
  ) {
    throw new InvalidModulusError({
      message: `Modulus must be an integer >= 2, received ${String(modulus)}`,
      modulus:
        typeof modulus === "number" && Number.isFinite(modulus)
          ? modulus
          : 0,
    });
  }
  return modulus;
}

/**
 * Validates that an input numerical vector consists of valid finite integers.
 *
 * Mathematical Invariants:
 * - Input must be a valid array.
 * - Every element must be a finite integer representing a character or scalar index.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N)$ where $N$ is vector length.
 * - Space Complexity: $O(1)$.
 *
 * @param vector Candidate numerical array.
 * @param vectorName Descriptive name for error messages.
 * @returns Validated numerical array.
 * @throws {MatrixDimensionError} If input is not an array.
 * @throws {UnmappedNumberError} If any element is non-finite or non-integer.
 */
function validateVector(vector: unknown, vectorName: string): readonly number[] {
  if (!Array.isArray(vector)) {
    throw new MatrixDimensionError({
      message: `${vectorName} must be an array, received ${String(vector)}`,
      expectedRows: 1,
      actualRows: 0,
    });
  }
  for (let i = 0; i < vector.length; i++) {
    const val = vector[i];
    if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
      throw new UnmappedNumberError({
        message: `${vectorName} contains invalid element at index ${i}: ${String(val)}`,
        value: typeof val === "number" && Number.isFinite(val) ? val : 0,
        alphabetName: "Hebrew-Z22",
      });
    }
  }
  return vector;
}

/**
 * Triangular Wave Zigzag Transposition Quad (Rail Fence Cipher).
 *
 * Encapsulates deterministic geometric rail fence transposition where plaintext vectors
 * oscillate vertically across $D$ horizontal rails along a continuous triangular wave path
 * and are read out rail by rail from top to bottom.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { TriangularWaveZigzagTransposition } from "./triangular-wave-zigzag-transposition.ts";
 *
 * const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class TriangularWaveZigzagTransposition
  implements TriangularWaveZigzagTranspositionInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: TriangularWaveZigzagConfig;

  /**
   * Number of horizontal rails ($D \ge 1$).
   */
  readonly rails: number;

  /**
   * Phase offset along the wave trajectory.
   */
  readonly offset: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Instantiates a new TriangularWaveZigzagTransposition instance via configuration record.
   *
   * @param config Configuration options containing rail count, optional offset, and modulus.
   *
   * @example
   * ```typescript
   * const cipher = new TriangularWaveZigzagTransposition({ rails: 3, offset: 0, modulus: 22 });
   * ```
   */
  constructor(config: TriangularWaveZigzagConfig);

  /**
   * Instantiates a new TriangularWaveZigzagTransposition instance via positional parameters.
   *
   * @param rails Number of rails ($D \ge 1$).
   * @param offset Phase offset shift along the wave trajectory (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new TriangularWaveZigzagTransposition(3, 0, 22);
   * ```
   */
  constructor(rails: number, offset?: number, modulus?: number);

  /**
   * Universal constructor implementation supporting configuration objects or positional arguments.
   *
   * @param configOrRails Configuration record or rail count.
   * @param maybeOffset Optional phase offset if positional arguments are used.
   * @param maybeModulus Optional modulus if positional arguments are used.
   */
  constructor(
    configOrRails: TriangularWaveZigzagConfig | number,
    maybeOffset?: number,
    maybeModulus?: number
  ) {
    let rawRails: unknown;
    let rawOffset: unknown;
    let rawModulus: unknown;

    if (isConfigObject(configOrRails)) {
      rawRails = configOrRails.rails;
      rawOffset = configOrRails.offset;
      rawModulus = configOrRails.modulus;
    } else if (typeof configOrRails === "number") {
      rawRails = configOrRails;
      rawOffset = maybeOffset;
      rawModulus = maybeModulus;
    } else {
      throw new MatrixDimensionError({
        message: "Configuration must be an object with 'rails' or a number",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const resolvedRails = validateRails(rawRails);
    const resolvedOffset = validateOffset(rawOffset);
    const resolvedModulus = validateModulus(rawModulus);

    this.rails = resolvedRails;
    this.offset = resolvedOffset;
    this.modulus = resolvedModulus;
    this.config = Object.freeze({
      rails: resolvedRails,
      offset: resolvedOffset,
      modulus: resolvedModulus,
    });
  }

  /**
   * Static factory method to instantiate a new TriangularWaveZigzagTransposition cipher from a config record.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated TriangularWaveZigzagTransposition instance.
   *
   * @example
   * ```typescript
   * const cipher = TriangularWaveZigzagTransposition.create({ rails: 4 });
   * ```
   */
  static create(config: TriangularWaveZigzagConfig): TriangularWaveZigzagTransposition;

  /**
   * Static factory method to instantiate a new TriangularWaveZigzagTransposition cipher via positional arguments.
   *
   * @param rails Number of rails ($D \ge 1$).
   * @param offset Optional phase offset shift (defaults to 0).
   * @param modulus Optional alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated TriangularWaveZigzagTransposition instance.
   *
   * @example
   * ```typescript
   * const cipher = TriangularWaveZigzagTransposition.create(4, 1, 22);
   * ```
   */
  static create(
    rails: number,
    offset?: number,
    modulus?: number
  ): TriangularWaveZigzagTransposition;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrRails Configuration record or rail count.
   * @param maybeOffset Optional phase offset.
   * @param maybeModulus Optional ring modulus.
   * @returns Newly instantiated TriangularWaveZigzagTransposition instance.
   */
  static create(
    configOrRails: TriangularWaveZigzagConfig | number,
    maybeOffset?: number,
    maybeModulus?: number
  ): TriangularWaveZigzagTransposition {
    if (typeof configOrRails === "number") {
      return new TriangularWaveZigzagTransposition(
        configOrRails,
        maybeOffset,
        maybeModulus
      );
    }
    return new TriangularWaveZigzagTransposition(configOrRails);
  }

  /**
   * Computes the canonical non-negative modular residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param n Input integer scalar.
   * @param m Ring modulus (defaults to 22).
   * @returns Canonical residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * TriangularWaveZigzagTransposition.safeMod(-1, 22); // Returns 21
   * ```
   */
  static safeMod(n: number, m = 22): number {
    return ((n % m) + m) % m;
  }

  /**
   * Instance method computing the canonical non-negative modular residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * @param n Input integer scalar.
   * @param m Ring modulus (defaults to instance modulus).
   * @returns Canonical residue in $[0, m - 1]$.
   */
  safeMod(n: number, m = this.modulus): number {
    return ((n % m) + m) % m;
  }

  /**
   * Computes the rail index for a given character sequence index $i$.
   *
   * Mathematical Trajectory Formula:
   * For $D = 1$: $\text{rail}(i) = 0$.
   * For $D > 1$:
   * Period $P = 2(D - 1)$
   * Phase $t = ((i + \text{offset}) \pmod P + P) \pmod P$
   * $$\text{rail}(i) = (D - 1) - |t - (D - 1)|$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Character sequence index $i \ge 0$.
   * @returns Computed rail index in $[0, D - 1]$.
   *
   * @example
   * ```typescript
   * const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
   * console.log(cipher.getRail(0)); // 0
   * console.log(cipher.getRail(1)); // 1
   * console.log(cipher.getRail(2)); // 2
   * console.log(cipher.getRail(3)); // 1
   * ```
   */
  getRail(index: number): number {
    if (this.rails === 1) {
      return 0;
    }
    const period = 2 * (this.rails - 1);
    const phase = (((index + this.offset) % period) + period) % period;
    return this.rails - 1 - Math.abs(phase - (this.rails - 1));
  }

  /**
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Transformation Rule:
   * 1. Validates input vector format and numerical contents.
   * 2. Maps each scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$.
   * 3. Distributes elements onto $D$ horizontal rails along the triangular wave trajectory.
   * 4. Concatenates values rail by rail from top (rail 0) to bottom (rail $D - 1$).
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new TriangularWaveZigzagTransposition({ rails: 3 });
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    validateVector(plaintext, "Plaintext");
    const N = plaintext.length;
    if (N === 0) {
      return Object.freeze([]);
    }

    if (this.rails === 1) {
      const result = new Array<number>(N);
      for (let i = 0; i < N; i++) {
        result[i] = this.safeMod(plaintext[i]!);
      }
      return Object.freeze(result);
    }

    const railBuckets: number[][] = Array.from({ length: this.rails }, () => []);
    for (let i = 0; i < N; i++) {
      const r = this.getRail(i);
      railBuckets[r]!.push(this.safeMod(plaintext[i]!));
    }

    const result = new Array<number>(N);
    let outIdx = 0;
    for (let r = 0; r < this.rails; r++) {
      const bucket = railBuckets[r]!;
      for (let j = 0; j < bucket.length; j++) {
        result[outIdx++] = bucket[j]!;
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Validates ciphertext vector format and numerical contents.
   * 2. Computes the exact number of elements residing on each rail for input length $N$.
   * 3. Partitions ciphertext into contiguous segments corresponding to each rail.
   * 4. Interleaves characters following the original triangular wave trajectory.
   * 5. Normalizes all scalars into $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    validateVector(ciphertext, "Ciphertext");
    const N = ciphertext.length;
    if (N === 0) {
      return Object.freeze([]);
    }

    if (this.rails === 1) {
      const result = new Array<number>(N);
      for (let i = 0; i < N; i++) {
        result[i] = this.safeMod(ciphertext[i]!);
      }
      return Object.freeze(result);
    }

    // 1. Calculate element counts on each rail
    const railCounts = new Array<number>(this.rails).fill(0);
    for (let i = 0; i < N; i++) {
      railCounts[this.getRail(i)]!++;
    }

    // 2. Compute starting indices of each rail in ciphertext
    const railStarts = new Array<number>(this.rails);
    let currentStart = 0;
    for (let r = 0; r < this.rails; r++) {
      railStarts[r] = currentStart;
      currentStart += railCounts[r]!;
    }

    // 3. Track reading pointer for each rail
    const railPointers = new Array<number>(this.rails).fill(0);

    // 4. Interleave values in original sequential order
    const result = new Array<number>(N);
    for (let i = 0; i < N; i++) {
      const r = this.getRail(i);
      const cipherIdx = railStarts[r]! + railPointers[r]!;
      railPointers[r]!++;
      result[i] = this.safeMod(ciphertext[cipherIdx]!);
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform(plaintext).map(v => v % 22);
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
   * @param ciphertext Transposed ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed([1, 2, 3]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves a rail index with support for negative index offsets.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Rail index (negative indices count backwards from rails).
   * @returns Rail index in $[0, rails - 1]$ or undefined if out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // 0
   * cipher.at(-1); // rails - 1
   * ```
   */
  at(index: number): number | undefined {
    const len = this.rails;
    const resolved = index < 0 ? len + index : index;
    if (resolved < 0 || resolved >= len) {
      return undefined;
    }
    return resolved;
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "TriangularWaveZigzagTransposition(rails=3, offset=0, modulus=22)".
   */
  toString(): string {
    return `TriangularWaveZigzagTransposition(rails=${this.rails}, offset=${this.offset}, modulus=${this.modulus})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing rails, offset, and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      rails: this.rails,
      offset: this.offset,
      modulus: this.modulus,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the triangular wave rail grid.
   *
   * @param vector Optional vector to display placed along the zigzag trajectory.
   * @returns Formatted multi-line ASCII string.
   *
   * @example
   * ```typescript
   * console.log(cipher.toDebugTable([1, 2, 3, 4, 5, 6]));
   * ```
   */
  toDebugTable(vector?: readonly number[]): string {
    const D = this.rails;
    const lines: string[] = [
      `TriangularWaveZigzagTransposition (rails=${D}, offset=${this.offset}, modulus=${this.modulus})`,
    ];

    if (!vector || vector.length === 0) {
      lines.push(`Rails: ${D}, Offset: ${this.offset}`);
      lines.push("No vector provided for zigzag trajectory rendering.");
      return lines.join("\n");
    }

    const N = vector.length;
    const headerCols = ["Rail \\ Idx"];
    for (let i = 0; i < N; i++) {
      headerCols.push(String(i).padStart(4, " "));
    }
    lines.push(headerCols.join(" | "));
    lines.push("-".repeat(lines[lines.length - 1]!.length));

    for (let r = 0; r < D; r++) {
      const rowCols = [`Rail ${r}`.padEnd(10, " ")];
      for (let i = 0; i < N; i++) {
        const railForI = this.getRail(i);
        if (railForI === r) {
          rowCols.push(String(vector[i]).padStart(4, " "));
        } else {
          rowCols.push("   ·");
        }
      }
      lines.push(rowCols.join(" | "));
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding rail indices $[0, 1, \dots, rails - 1]$.
   *
   * @returns Generator yielding rail index numbers.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.rails; i++) {
      yield i;
    }
  }
}
