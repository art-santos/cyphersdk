/**
 * @file hadamard-square.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/hadamard-square
 * @description
 * Pure functional, deterministic implementation of the Hadamard Square Quad
 * (Haka'ah Self-Multiplication), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The Hadamard self-product (Haka'ah Self-Multiplication) performs element-wise self-multiplication
 * (squaring) on numerical character vectors:
 *
 * $$\mathbf{u} \odot \mathbf{u} = [u_0^2, u_1^2, \dots, u_{n-1}^2] \pmod m$$
 *
 * In historical Hebrew Kabbalistic and gematria cryptanalysis (Haka'ah Pratit), each character's
 * numerical index is multiplied by itself to produce higher-order expansion vectors.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * When operating over quotient rings (default $m = 22$ for the classical Hebrew consonantal alphabet),
 * operations strictly apply Euclidean residue normalization:
 *
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Inversion & Decryption:
 * Decryption computes the modular principal square root for each quadratic residue in $\mathbb{Z}/m\mathbb{Z}$:
 *
 * $$p_i = \min \{ r \in [0, m-1] \mid r^2 \equiv c_i \pmod m \}$$
 *
 * For unreduced integer gematria vectors, decryption applies exact integer square root extraction ($\sqrt{c_i}$).
 *
 * Bijective Roundtrip Algebraic Identity:
 * For all representative vectors $\mathbf{p} \in [0, \lfloor m/2 \rfloor]^N$ in Ring $\mathbb{Z}/m\mathbb{Z}$:
 * $$\text{decrypt}(\text{encrypt}(\mathbf{p})) \equiv \mathbf{p}$$
 * And for all non-negative integer vectors $\mathbf{p} \in \mathbb{N}^N$:
 * $$\text{decryptUnreduced}(\text{encryptUnreduced}(\mathbf{p})) \equiv \mathbf{p}$$
 */

import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  HadamardSquareConfig,
  HadamardSquareInterface,
  EncryptResult,
  DecryptResult,
} from "./hadamard-square.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid HadamardSquareConfig record.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(value: unknown): value is HadamardSquareConfig {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Pure deterministic implementation of the Hadamard Square Quad (Haka'ah Self-Multiplication).
 *
 * Satisfies the complete contract of `HadamardSquareInterface` and `Iterable<number>`.
 *
 * Algorithmic Characteristics:
 * - Pure functional, deterministic vector squaring with zero side effects.
 * - Exact modular reduction over Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Precomputed quadratic residue root tables for $O(1)$ scalar root lookup and validation.
 * - Deeply frozen immutability on all configuration and transformed vectors.
 * - Rich DevEx support with native iterable ergonomics, negative index lookups, and diagnostic formatters.
 *
 * @example
 * ```typescript
 * import { HadamardSquare } from "./hadamard-square.ts";
 *
 * const cipher = new HadamardSquare({ modulo: 22 });
 * const ciphertext = cipher.encrypt([1, 2, 3, 4, 5]);
 * console.log(ciphertext); // [1, 4, 9, 16, 3]
 *
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted); // [1, 2, 3, 4, 5]
 * ```
 */
export class HadamardSquare implements HadamardSquareInterface, Iterable<number> {
  /**
   * Resolved deeply frozen configuration record.
   */
  readonly config: HadamardSquareConfig;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   */
  readonly modulo: number;

  /**
   * Total number of elements in the alphabet quotient ring ($m$).
   * Alias for `modulo`.
   */
  readonly length: number;

  /**
   * Precomputed quadratic residue lookup table mapping each residue to all its modular roots.
   */
  readonly #rootsTable: ReadonlyMap<number, readonly number[]>;

  /**
   * Instantiates a new HadamardSquare cipher from a configuration object.
   *
   * @param config Optional configuration options containing modulo.
   */
  constructor(config?: HadamardSquareConfig);

  /**
   * Instantiates a new HadamardSquare cipher directly from a numeric modulus.
   *
   * @param modulo Modular quotient ring order ($m \ge 2$, defaults to 22).
   */
  constructor(modulo?: number);

  /**
   * Universal constructor implementation resolving configuration or numeric parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(m)$ to validate and precompute the quadratic residue lookup table.
   * - Space Complexity: $O(m)$ auxiliary allocation for the precomputed roots table.
   *
   * @param configOrModulo Configuration record or numeric modulus.
   * @throws {VectorDimensionMismatchError} If parameter is neither a valid config object nor a number/undefined.
   * @throws {InvalidModulusError} If modulo is less than 2, non-integer, or non-finite.
   */
  constructor(configOrModulo?: HadamardSquareConfig | number) {
    let m: number;

    if (configOrModulo === undefined) {
      m = 22;
    } else if (typeof configOrModulo === "number") {
      m = configOrModulo;
    } else if (isConfigObject(configOrModulo)) {
      m = configOrModulo.modulo ?? 22;
    } else {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message: "Configuration must be an object with 'modulo' or a numeric modulus",
      });
    }

    if (
      typeof m !== "number" ||
      !Number.isFinite(m) ||
      !Number.isInteger(m) ||
      m < 2
    ) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${m}`,
        modulus: typeof m === "number" && !Number.isNaN(m) ? m : 0,
      });
    }

    this.modulo = m;
    this.length = m;
    this.config = Object.freeze({ modulo: m });

    // Precompute quadratic residue lookup table for Z/mZ
    const rootsMap = new Map<number, number[]>();
    for (let i = 0; i < m; i++) {
      const sq = ((i * i) % m + m) % m;
      const existing = rootsMap.get(sq);
      if (existing) {
        existing.push(i);
      } else {
        rootsMap.set(sq, [i]);
      }
    }

    const frozenMap = new Map<number, readonly number[]>();
    for (const [key, roots] of rootsMap.entries()) {
      frozenMap.set(key, Object.freeze(roots));
    }
    this.#rootsTable = frozenMap;
  }

  /**
   * Static factory method to instantiate a HadamardSquare instance.
   *
   * @param configOrModulo Optional configuration record or numeric modulus.
   * @returns Fresh HadamardSquare instance.
   */
  static create(configOrModulo?: HadamardSquareConfig | number): HadamardSquare {
    if (typeof configOrModulo === "number" || configOrModulo === undefined) {
      return new HadamardSquare(configOrModulo);
    }
    return new HadamardSquare(configOrModulo);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via modular Hadamard self-squaring.
   *
   * Mathematical Formula:
   * $$c_i \equiv u_i^2 \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Plaintext must be an array of numbers",
      });
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const m = this.modulo;
    const result = new Array<number>(plaintext.length);

    for (let i = 0; i < plaintext.length; i++) {
      const val = plaintext[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val)
      ) {
        throw new UnmappedNumberError({
          value: typeof val === "number" && !Number.isNaN(val) ? val : 0,
          message: `Plaintext element at index ${i} (${val}) must be a finite integer`,
        });
      }
      const norm = ((val % m) + m) % m;
      result[i] = ((norm * norm) % m + m) % m;
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector via principal modular square root extraction.
   *
   * Mathematical Formula:
   * $$p_i = \min \{ r \in [0, m-1] \mid r^2 \equiv c_i \pmod m \}$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length, using $O(1)$ precomputed root lookup.
   * - Space Complexity: $O(N)$ auxiliary allocation for the deeply frozen result array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   * @throws {ConstraintUnsatisfiableError} If any ciphertext element is not a quadratic residue modulo $m$.
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Ciphertext must be an array of numbers",
      });
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const result = new Array<number>(ciphertext.length);

    for (let i = 0; i < ciphertext.length; i++) {
      const val = ciphertext[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val)
      ) {
        throw new UnmappedNumberError({
          value: typeof val === "number" && !Number.isNaN(val) ? val : 0,
          message: `Ciphertext element at index ${i} (${val}) must be a finite integer`,
        });
      }
      result[i] = this.squareRoot(val);
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh deeply frozen transformed numerical array.
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext via unreduced integer gematria squaring ($u_i^2$).
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for frozen output array.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns Deeply frozen unreduced squared numerical array.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   */
  encryptUnreduced(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Plaintext must be an array of numbers",
      });
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const result = new Array<number>(plaintext.length);
    for (let i = 0; i < plaintext.length; i++) {
      const val = plaintext[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val)
      ) {
        throw new UnmappedNumberError({
          value: typeof val === "number" && !Number.isNaN(val) ? val : 0,
          message: `Plaintext element at index ${i} (${val}) must be a finite integer`,
        });
      }
      result[i] = val * val;
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts unreduced squared integer gematria values via exact integer square roots ($\sqrt{c_i}$).
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for frozen output array.
   *
   * @param ciphertext Ciphertext numerical vector of perfect squares.
   * @returns Deeply frozen recovered integer vector.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer or non-finite.
   * @throws {ConstraintUnsatisfiableError} If any element is negative or not a perfect integer square.
   */
  decryptUnreduced(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Ciphertext must be an array of numbers",
      });
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const result = new Array<number>(ciphertext.length);
    for (let i = 0; i < ciphertext.length; i++) {
      const val = ciphertext[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val)
      ) {
        throw new UnmappedNumberError({
          value: typeof val === "number" && !Number.isNaN(val) ? val : 0,
          message: `Ciphertext element at index ${i} (${val}) must be a finite integer`,
        });
      }
      if (val < 0) {
        throw new ConstraintUnsatisfiableError({
          message: `Cannot extract square root from negative value ${val} at index ${i}`,
          constraintName: "NonNegativeSquare",
        });
      }
      const root = Math.round(Math.sqrt(val));
      if (root * root !== val) {
        throw new ConstraintUnsatisfiableError({
          message: `Value ${val} at index ${i} is not a perfect integer square`,
          constraintName: "PerfectSquare",
        });
      }
      result[i] = root;
    }

    return Object.freeze(result);
  }

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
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
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Computes the scalar square of an integer modulo $m$.
   *
   * Formula:
   * $$\text{square}(n) = \text{safeMod}(n^2, m)$$
   *
   * @param n Input integer scalar.
   * @returns Modular quadratic residue in $[0, m - 1]$.
   * @throws {UnmappedNumberError} If n is non-integer or non-finite.
   */
  square(n: number): number {
    if (typeof n !== "number" || !Number.isFinite(n) || !Number.isInteger(n)) {
      throw new UnmappedNumberError({
        value: typeof n === "number" && !Number.isNaN(n) ? n : 0,
        message: `Scalar value (${n}) must be a finite integer`,
      });
    }
    const norm = ((n % this.modulo) + this.modulo) % this.modulo;
    return ((norm * norm) % this.modulo + this.modulo) % this.modulo;
  }

  /**
   * Computes the principal modular square root of a quadratic residue modulo $m$.
   *
   * @param c Quadratic residue scalar.
   * @returns Smallest non-negative modular root in $[0, \lfloor m/2 \rfloor]$.
   * @throws {UnmappedNumberError} If c is non-integer or non-finite.
   * @throws {ConstraintUnsatisfiableError} If c is not a quadratic residue modulo $m$.
   */
  squareRoot(c: number): number {
    if (typeof c !== "number" || !Number.isFinite(c) || !Number.isInteger(c)) {
      throw new UnmappedNumberError({
        value: typeof c === "number" && !Number.isNaN(c) ? c : 0,
        message: `Scalar residue (${c}) must be a finite integer`,
      });
    }
    const norm = ((c % this.modulo) + this.modulo) % this.modulo;
    const roots = this.#rootsTable.get(norm);
    if (!roots || roots.length === 0) {
      throw new ConstraintUnsatisfiableError({
        message: `Value ${c} (residue ${norm}) is not a quadratic residue modulo ${this.modulo}`,
        constraintName: "QuadraticResidue",
      });
    }
    const firstRoot = roots[0];
    if (firstRoot === undefined) {
      throw new ConstraintUnsatisfiableError({
        message: `Value ${c} (residue ${norm}) has no root in table`,
        constraintName: "QuadraticResidue",
      });
    }
    return firstRoot;
  }

  /**
   * Determines whether a given scalar is a quadratic residue modulo $m$.
   *
   * @param c Scalar residue to inspect.
   * @returns True if a modular square root exists in $\mathbb{Z}/m\mathbb{Z}$.
   */
  hasSquareRoot(c: number): boolean {
    if (typeof c !== "number" || !Number.isFinite(c) || !Number.isInteger(c)) {
      return false;
    }
    const norm = ((c % this.modulo) + this.modulo) % this.modulo;
    return this.#rootsTable.has(norm);
  }

  /**
   * Enumerates all distinct square roots of a residue modulo $m$.
   *
   * @param c Scalar residue to inspect.
   * @returns Deeply frozen array of all roots $r \in [0, m - 1]$ satisfying $r^2 \equiv c \pmod m$.
   */
  getSquareRoots(c: number): readonly number[] {
    if (typeof c !== "number" || !Number.isFinite(c) || !Number.isInteger(c)) {
      return Object.freeze([]);
    }
    const norm = ((c % this.modulo) + this.modulo) % this.modulo;
    return this.#rootsTable.get(norm) ?? Object.freeze([]);
  }

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Optional ring modulus (defaults to instance modulo).
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number {
    const modulus = m ?? this.modulo;
    return ((n % modulus) + modulus) % modulus;
  }

  /**
   * Retrieves the square of the alphabet character at the specified index, supporting negative indices.
   *
   * @param index Zero-based or negative index offset.
   * @returns The modular square or undefined if out of range.
   */
  at(index: number): number | undefined {
    if (!Number.isInteger(index)) {
      return undefined;
    }
    const normalized = index < 0 ? this.modulo + index : index;
    if (normalized < 0 || normalized >= this.modulo) {
      return undefined;
    }
    return this.square(normalized);
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   */
  toString(): string {
    return `HadamardSquare(modulo=${this.modulo})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration state.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      name: "HadamardSquare",
      modulo: this.modulo,
      length: this.modulo,
    });
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the Hadamard squaring mappings.
   *
   * @param vector Optional vector to display alongside the alphabet squares.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `┌────────────────────────────────────────────────────────┐`,
      `│ HadamardSquare (Haka'ah Self) - Modulo ${String(this.modulo).padEnd(16)}│`,
      `├───────┬────────────┬─────────────┬─────────────────────┤`,
      `│ Index │ Scalar (x) │ Square (x²) │ Roots mod ${String(this.modulo).padEnd(10)}│`,
      `├───────┼────────────┼─────────────┼─────────────────────┤`,
    ];

    const displayCount = Math.min(this.modulo, 12);
    for (let i = 0; i < displayCount; i++) {
      const sq = this.square(i);
      const roots = this.getSquareRoots(sq).join(", ");
      lines.push(
        `│ ${String(i).padStart(5)} │ ${String(i).padStart(10)} │ ${String(sq).padStart(11)} │ ${roots.padEnd(19)} │`
      );
    }

    if (this.modulo > 12) {
      lines.push(`│   ... │        ... │         ... │ ...                 │`);
    }

    lines.push(`└───────┴────────────┴─────────────┴─────────────────────┘`);

    if (vector && Array.isArray(vector) && vector.length > 0) {
      lines.push(`Input Vector Transformation:`);
      const enc = this.encrypt(vector);
      lines.push(`  Input:  [${vector.join(", ")}]`);
      lines.push(`  Square: [${enc.join(", ")}]`);
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding each alphabet character's square sequentially for $j \in [0, m-1]$.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.modulo; i++) {
      yield this.square(i);
    }
  }
}
