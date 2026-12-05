/**
 * @file inner-product.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/inner-product
 * @description
 * Pure functional, deterministic implementation of the Inner Product Quad
 * (Haka'ah Dot Product / Bilinear Dot Product), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The Bilinear Dot Product (Haka'ah Dot Product) performs scalar contraction or modular weighting
 * across numerical character vectors:
 *
 * $$\mathbf{u} \cdot \mathbf{v} = \sum_{j=0}^{n-1} u_j v_j \pmod m$$
 *
 * In historical Hebrew Kabbalistic and gematria cryptanalysis (Haka'ah Pratit / Bilinear Haka'ah),
 * characters or letter positions of two words or vectors are multiplied together to produce
 * higher-order harmonic resonances and scalar invariants.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * When operating over quotient rings (default $m = 22$ for the classical Hebrew consonantal alphabet),
 * operations strictly apply Euclidean residue normalization:
 *
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Multiplicative Inversion:
 * For any scalar multiplier $k \in \mathbb{Z}/m\mathbb{Z}$ with $\gcd(k, m) = 1$, the Extended Euclidean
 * Algorithm computes the modular inverse $k^{-1}$:
 *
 * $$k \cdot k^{-1} \equiv 1 \pmod m$$
 *
 * Roundtrip Algebraic Identity:
 * For all plaintext vectors $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^N$:
 * $$\text{decrypt}(\text{encrypt}(\mathbf{p})) \equiv \mathbf{p}$$
 */

import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  InnerProductConfig,
  InnerProductInterface,
  EncryptResult,
  DecryptResult,
} from "./inner-product.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid InnerProductConfig record.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(value: unknown): value is InnerProductConfig {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Type guard verifying whether an unknown value is a readonly number array.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is an array.
 */
function isNumberArray(value: unknown): value is readonly number[] {
  return Array.isArray(value);
}

/**
 * Extended Euclidean Algorithm computing greatest common divisor and Bézout coefficients.
 *
 * Mathematical Formulation:
 * Computes integers $(g, x, y)$ such that:
 * $$a \cdot x + b \cdot y = g = \gcd(a, b)$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(\log(\min(a, b)))$
 * - Space Complexity: $O(1)$
 *
 * @param a First integer.
 * @param b Second integer.
 * @returns Object containing gcd and coefficients x, y.
 */
function extendedGCD(
  a: number,
  b: number
): { gcd: number; x: number; y: number } {
  let oldR = a;
  let r = b;
  let oldS = 1;
  let s = 0;
  let oldT = 0;
  let t = 1;

  while (r !== 0) {
    const quotient = Math.floor(oldR / r);

    const tempR = oldR - quotient * r;
    oldR = r;
    r = tempR;

    const tempS = oldS - quotient * s;
    oldS = s;
    s = tempS;

    const tempT = oldT - quotient * t;
    oldT = t;
    t = tempT;
  }

  return { gcd: oldR, x: oldS, y: oldT };
}

/**
 * Pure deterministic implementation of the Inner Product Quad (Haka'ah Dot Product / Bilinear Dot Product).
 *
 * Satisfies the complete contract of `InnerProductInterface` and `Iterable<number>`.
 *
 * Algorithmic Characteristics:
 * - Pure functional, deterministic vector inner product with zero side effects.
 * - Exact modular reduction over Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Unreduced integer scalar contraction over $\mathbb{Z}$.
 * - Deeply frozen immutability on all configuration, key vectors, and transformed outputs.
 * - Rich DevEx support with native iterable ergonomics, negative index lookups, and diagnostic formatters.
 *
 * @example
 * ```typescript
 * import { InnerProduct } from "./inner-product.ts";
 *
 * const cipher = new InnerProduct({ modulo: 22 });
 * const dot = cipher.dotProduct([1, 2, 3], [4, 5, 6]); // 10
 * const unreduced = cipher.dotProductUnreduced([1, 2, 3], [4, 5, 6]); // 32
 * ```
 */
export class InnerProduct implements InnerProductInterface, Iterable<number> {
  /**
   * Resolved deeply frozen configuration record.
   */
  readonly config: InnerProductConfig;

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
   * Optional reference or key vector configured on the instance.
   */
  readonly vector: readonly number[] | undefined;

  /**
   * Coprime scalar multiplier key for vector transformations.
   */
  readonly multiplier: number;

  /**
   * Instantiates a new InnerProduct cipher from a configuration object.
   *
   * @param config Optional configuration options containing modulo, vector, or multiplier.
   */
  constructor(config?: InnerProductConfig);

  /**
   * Instantiates a new InnerProduct cipher directly from a numeric modulus.
   *
   * @param modulo Modular quotient ring order ($m \ge 2$, defaults to 22).
   */
  constructor(modulo?: number);

  /**
   * Instantiates a new InnerProduct cipher with a reference vector and optional modulus.
   *
   * @param vector Numerical reference or key vector.
   * @param modulo Optional ring modulus ($m \ge 2$, defaults to 22).
   */
  constructor(vector?: readonly number[], modulo?: number);

  /**
   * Universal constructor implementation resolving configuration, vector, or numeric parameters.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L)$ where $L$ is vector length (if provided) for validation and defensive copy.
   * - Space Complexity: $O(L)$ auxiliary allocation for defensive copy.
   *
   * @param configOrModuloOrVector Configuration record, numeric modulus, or numerical vector.
   * @param maybeModulo Optional modulus parameter if first argument is a vector.
   * @throws {VectorDimensionMismatchError} If parameter is invalid non-object, non-number or vector is empty array.
   * @throws {InvalidModulusError} If modulo is less than 2, non-integer, or non-finite.
   * @throws {UnmappedNumberError} If any vector element is non-integer, non-finite, or NaN.
   * @throws {ConstraintUnsatisfiableError} If configured multiplier is not coprime to modulo.
   */
  constructor(
    configOrModuloOrVector?: InnerProductConfig | number | readonly number[],
    maybeModulo?: number
  ) {
    let m: number;
    let vec: readonly number[] | undefined;
    let mult = 1;

    if (configOrModuloOrVector === undefined) {
      m = 22;
      vec = undefined;
      mult = 1;
    } else if (typeof configOrModuloOrVector === "number") {
      m = configOrModuloOrVector;
      vec = undefined;
      mult = 1;
    } else if (Array.isArray(configOrModuloOrVector)) {
      vec = configOrModuloOrVector;
      m = maybeModulo ?? 22;
      mult = 1;
    } else if (isConfigObject(configOrModuloOrVector)) {
      m = configOrModuloOrVector.modulo ?? 22;
      vec =
        configOrModuloOrVector.vector ?? configOrModuloOrVector.keyVector;
      mult = configOrModuloOrVector.multiplier ?? 1;
    } else {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: 0,
        message:
          "Configuration must be an object, a numeric modulus, or a vector array",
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

    if (
      typeof mult !== "number" ||
      !Number.isFinite(mult) ||
      !Number.isInteger(mult)
    ) {
      throw new UnmappedNumberError({
        message: `Multiplier must be a finite integer, received ${mult}`,
        value: typeof mult === "number" && !Number.isNaN(mult) ? mult : 0,
      });
    }

    // Verify multiplier is coprime to modulo
    const normMult = ((mult % m) + m) % m;
    const gcdResult = extendedGCD(normMult, m);
    if (gcdResult.gcd !== 1) {
      throw new ConstraintUnsatisfiableError({
        message: `Multiplier ${mult} is not coprime to modulo ${m} (gcd=${gcdResult.gcd})`,
        constraintName: "CoprimeMultiplier",
      });
    }

    let frozenVec: readonly number[] | undefined;
    if (vec !== undefined) {
      if (!Array.isArray(vec)) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message: "Vector parameter must be an array of numbers",
        });
      }

      if (vec.length === 0) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message: "Vector cannot be an empty array",
        });
      }

      for (let i = 0; i < vec.length; i++) {
        const item = vec[i];
        if (
          typeof item !== "number" ||
          !Number.isFinite(item) ||
          !Number.isInteger(item)
        ) {
          throw new UnmappedNumberError({
            message: `Vector element at index ${i} (${String(item)}) must be a finite integer`,
            value: typeof item === "number" && !Number.isNaN(item) ? item : 0,
          });
        }
      }

      frozenVec = Object.freeze([...vec]);
    }

    this.modulo = m;
    this.length = m;
    this.multiplier = mult;
    this.vector = frozenVec;

    this.config = Object.freeze({
      modulo: m,
      multiplier: mult,
      vector: frozenVec,
    });
  }

  /**
   * Static factory method to instantiate an InnerProduct instance.
   *
   * @param configOrModuloOrVector Optional configuration record, numeric modulus, or vector.
   * @param maybeModulo Optional numeric modulus when first parameter is a vector.
   * @returns Fresh InnerProduct instance.
   */
  /**
   * Static factory method to instantiate an InnerProduct instance from a configuration record.
   *
   * @param config Optional configuration options.
   * @returns Fresh InnerProduct instance.
   */
  static create(config?: InnerProductConfig): InnerProduct;

  /**
   * Static factory method to instantiate an InnerProduct instance from a numeric modulus.
   *
   * @param modulo Modular quotient ring order ($m \ge 2$, defaults to 22).
   * @returns Fresh InnerProduct instance.
   */
  static create(modulo?: number): InnerProduct;

  /**
   * Static factory method to instantiate an InnerProduct instance from a vector and optional modulus.
   *
   * @param vector Numerical reference or key vector.
   * @param modulo Optional ring modulus ($m \ge 2$, defaults to 22).
   * @returns Fresh InnerProduct instance.
   */
  static create(vector?: readonly number[], modulo?: number): InnerProduct;

  /**
   * Universal static factory method implementation.
   *
   * @param configOrModuloOrVector Optional configuration record, numeric modulus, or vector.
   * @param maybeModulo Optional numeric modulus when first parameter is a vector.
   * @returns Fresh InnerProduct instance.
   */
  static create(
    configOrModuloOrVector?: InnerProductConfig | number | readonly number[],
    maybeModulo?: number
  ): InnerProduct {
    if (configOrModuloOrVector === undefined) {
      return new InnerProduct();
    }
    if (typeof configOrModuloOrVector === "number") {
      return new InnerProduct(configOrModuloOrVector);
    }
    if (isNumberArray(configOrModuloOrVector)) {
      return new InnerProduct(configOrModuloOrVector, maybeModulo);
    }
    return new InnerProduct(configOrModuloOrVector);
  }

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Mathematical Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param n Input integer (may be negative).
   * @param m Optional ring modulus (defaults to instance modulo).
   * @returns Non-negative residue in $[0, m - 1]$.
   */
  safeMod(n: number, m?: number): number {
    const mod = m ?? this.modulo;
    return ((n % mod) + mod) % mod;
  }

  /**
   * Checks whether a scalar $a$ is coprime to the ring modulus $m$ ($\gcd(a, m) = 1$).
   *
   * @param a Scalar value to test.
   * @param m Optional ring modulus (defaults to instance modulo).
   * @returns True if $\gcd(a, m) = 1$.
   */
  isCoprime(a: number, m?: number): boolean {
    const mod = m ?? this.modulo;
    const val = this.safeMod(a, mod);
    return extendedGCD(val, mod).gcd === 1;
  }

  /**
   * Computes the modular multiplicative inverse $a^{-1} \pmod m$ via the Extended Euclidean Algorithm.
   *
   * Mathematical Formula:
   * Finds $a^{-1} \in [1, m - 1]$ satisfying:
   * $$a \cdot a^{-1} \equiv 1 \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(\log m)$
   * - Space Complexity: $O(1)$
   *
   * @param a Scalar value.
   * @param m Optional ring modulus (defaults to instance modulo).
   * @returns Unique inverse $a^{-1} \in [1, m - 1]$.
   * @throws {ConstraintUnsatisfiableError} If $\gcd(a, m) \ne 1$.
   */
  modularInverse(a: number, m?: number): number {
    const mod = m ?? this.modulo;
    const val = this.safeMod(a, mod);
    const { gcd, x } = extendedGCD(val, mod);

    if (gcd !== 1) {
      throw new ConstraintUnsatisfiableError({
        message: `Value ${a} has no modular inverse under modulo ${mod} (gcd=${gcd})`,
        constraintName: "ModularInverseExists",
      });
    }

    return ((x % mod) + mod) % mod;
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Mathematical Transformation:
   * When a key vector $\mathbf{v}$ is configured:
   * $$c_i \equiv (p_i \cdot v_{i \pmod L}) \pmod m$$
   * When no key vector is configured:
   * $$c_i \equiv (p_i \cdot k) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the frozen ciphertext array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const cipher = new InnerProduct({ modulo: 22 });
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Plaintext must be an array of numbers",
      });
    }

    const result: number[] = new Array(plaintext.length);
    const m = this.modulo;
    const vec = this.vector;
    const mult = this.multiplier;

    for (let i = 0; i < plaintext.length; i++) {
      const p = plaintext[i];
      if (
        typeof p !== "number" ||
        !Number.isFinite(p) ||
        !Number.isInteger(p)
      ) {
        throw new UnmappedNumberError({
          message: `Plaintext element at index ${i} (${String(p)}) must be a finite integer`,
          value: typeof p === "number" && !Number.isNaN(p) ? p : 0,
        });
      }

      const normP = this.safeMod(p, m);
      if (vec !== undefined && vec.length > 0) {
        const factor = vec[i % vec.length]!;
        result[i] = this.safeMod(normP * factor, m);
      } else {
        result[i] = this.safeMod(normP * mult, m);
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * When a key vector $\mathbf{v}$ is configured:
   * $$p_i \equiv (c_i \cdot v_{i \pmod L}^{-1}) \pmod m$$
   * When no key vector is configured:
   * $$p_i \equiv (c_i \cdot k^{-1}) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N \log m)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   * @throws {ConstraintUnsatisfiableError} If a key vector element has no modular inverse.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "Ciphertext must be an array of numbers",
      });
    }

    const result: number[] = new Array(ciphertext.length);
    const m = this.modulo;
    const vec = this.vector;
    const multInv = this.modularInverse(this.multiplier, m);

    for (let i = 0; i < ciphertext.length; i++) {
      const c = ciphertext[i];
      if (
        typeof c !== "number" ||
        !Number.isFinite(c) ||
        !Number.isInteger(c)
      ) {
        throw new UnmappedNumberError({
          message: `Ciphertext element at index ${i} (${String(c)}) must be a finite integer`,
          value: typeof c === "number" && !Number.isNaN(c) ? c : 0,
        });
      }

      const normC = this.safeMod(c, m);
      if (vec !== undefined && vec.length > 0) {
        const factor = vec[i % vec.length]!;
        const factorInv = this.modularInverse(factor, m);
        result[i] = this.safeMod(normC * factorInv, m);
      } else {
        result[i] = this.safeMod(normC * multInv, m);
      }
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
   * Validates and resolves a pair of vectors for dot product evaluation.
   *
   * @param u First input vector.
   * @param v Optional second input vector.
   * @returns Resolved tuple `[uValid, vValid]`.
   */
  #resolveVectors(
    u: readonly number[],
    v?: readonly number[]
  ): [readonly number[], readonly number[]] {
    if (!Array.isArray(u)) {
      throw new VectorDimensionMismatchError({
        expectedLength: 0,
        actualLength: 0,
        message: "First vector parameter must be an array of numbers",
      });
    }

    let vTarget: readonly number[];
    if (v !== undefined) {
      if (!Array.isArray(v)) {
        throw new VectorDimensionMismatchError({
          expectedLength: u.length,
          actualLength: 0,
          message: "Second vector parameter must be an array of numbers",
        });
      }
      vTarget = v;
    } else if (this.vector !== undefined) {
      vTarget = this.vector;
    } else {
      vTarget = u;
    }

    if (u.length !== vTarget.length) {
      throw new VectorDimensionMismatchError({
        expectedLength: u.length,
        actualLength: vTarget.length,
        message: `Vector dimension mismatch: expected ${u.length}, received ${vTarget.length}`,
      });
    }

    for (let i = 0; i < u.length; i++) {
      const uVal = u[i];
      if (
        typeof uVal !== "number" ||
        !Number.isFinite(uVal) ||
        !Number.isInteger(uVal)
      ) {
        throw new UnmappedNumberError({
          message: `First vector element at index ${i} (${String(uVal)}) must be a finite integer`,
          value: typeof uVal === "number" && !Number.isNaN(uVal) ? uVal : 0,
        });
      }

      const vVal = vTarget[i];
      if (
        typeof vVal !== "number" ||
        !Number.isFinite(vVal) ||
        !Number.isInteger(vVal)
      ) {
        throw new UnmappedNumberError({
          message: `Second vector element at index ${i} (${String(vVal)}) must be a finite integer`,
          value: typeof vVal === "number" && !Number.isNaN(vVal) ? vVal : 0,
        });
      }
    }

    return [u, vTarget];
  }

  /**
   * Computes the scalar bilinear dot product of two vectors under modular reduction.
   *
   * Mathematical Formula:
   * $$\mathbf{u} \cdot \mathbf{v} = \sum_{j=0}^{n-1} u_j v_j \pmod m$$
   *
   * If `v` is omitted:
   * - If instance `vector` is configured, uses instance `vector` (asserting dimension match).
   * - Otherwise, computes self dot product $\mathbf{u} \cdot \mathbf{u} = \sum_{j=0}^{n-1} u_j^2 \pmod m$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector dimension.
   * - Space Complexity: $O(1)$ scalar accumulator.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @param modulo Optional override for modular reduction order.
   * @returns Scalar dot product residue in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If vectors differ in dimension or if input is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const dot = cipher.dotProduct([1, 2, 3], [4, 5, 6]); // (4 + 10 + 18) % 22 = 10
   * ```
   */
  dotProduct(
    u: readonly number[],
    v?: readonly number[],
    modulo?: number
  ): number {
    const [uValid, vValid] = this.#resolveVectors(u, v);
    const mod = modulo ?? this.modulo;

    let sum = 0;
    for (let i = 0; i < uValid.length; i++) {
      sum += uValid[i]! * vValid[i]!;
    }

    return this.safeMod(sum, mod);
  }

  /**
   * Alias for `dotProduct`.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @param modulo Optional override for modular reduction order.
   * @returns Scalar dot product residue in $[0, m - 1]$.
   */
  innerProduct(
    u: readonly number[],
    v?: readonly number[],
    modulo?: number
  ): number {
    return this.dotProduct(u, v, modulo);
  }

  /**
   * Computes the unreduced integer scalar dot product of two vectors over $\mathbb{Z}$.
   *
   * Mathematical Formula:
   * $$\mathbf{u} \cdot \mathbf{v} = \sum_{j=0}^{n-1} u_j v_j \in \mathbb{Z}$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector dimension.
   * - Space Complexity: $O(1)$ scalar accumulator.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @returns Unreduced integer scalar dot product in $\mathbb{Z}$.
   * @throws {VectorDimensionMismatchError} If vectors differ in dimension or if input is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or NaN.
   *
   * @example
   * ```typescript
   * const dot = cipher.dotProductUnreduced([1, 2, 3], [4, 5, 6]); // 4 + 10 + 18 = 32
   * ```
   */
  dotProductUnreduced(u: readonly number[], v?: readonly number[]): number {
    const [uValid, vValid] = this.#resolveVectors(u, v);

    let sum = 0;
    for (let i = 0; i < uValid.length; i++) {
      sum += uValid[i]! * vValid[i]!;
    }

    return sum;
  }

  /**
   * Computes the bilinear form product $\mathbf{u} \cdot \mathbf{v} \pmod m$.
   * Alias for `dotProduct`.
   *
   * @param u First numerical vector $\mathbf{u}$.
   * @param v Optional second numerical vector $\mathbf{v}$.
   * @param modulo Optional override for modular reduction order.
   * @returns Modular scalar residue.
   */
  bilinearProduct(
    u: readonly number[],
    v?: readonly number[],
    modulo?: number
  ): number {
    return this.dotProduct(u, v, modulo);
  }

  /**
   * Retrieves the modular transformation of the alphabet character at the specified index,
   * supporting negative index offsets.
   *
   * @param index Zero-based or negative index offset in alphabet ring.
   * @returns Transformed residue or undefined if out of range $[-m, m - 1]$.
   *
   * @example
   * ```typescript
   * const first = cipher.at(0);
   * const last = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    const m = this.modulo;
    if (index >= 0 && index < m) {
      return this.safeMod(index * this.multiplier, m);
    }
    if (index < 0 && index >= -m) {
      return this.safeMod((m + index) * this.multiplier, m);
    }
    return undefined;
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Clean diagnostic summary string.
   *
   * @example
   * ```typescript
   * console.log(cipher.toString()); // "InnerProduct(modulo=22, multiplier=1)"
   * ```
   */
  toString(): string {
    if (this.vector !== undefined) {
      return `InnerProduct(modulo=${this.modulo}, vector=[${this.vector.join(", ")}])`;
    }
    return `InnerProduct(modulo=${this.modulo}, multiplier=${this.multiplier})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration state.
   *
   * @example
   * ```typescript
   * console.log(cipher.toJSON());
   * ```
   */
  toJSON(): Record<string, unknown> {
    return {
      name: "InnerProduct",
      modulo: this.modulo,
      length: this.length,
      multiplier: this.multiplier,
      vector: this.vector ? [...this.vector] : undefined,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the Inner Product dot product and vector mappings.
   *
   * @param vector Optional vector to display mapped against alphabet indices.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [];
    lines.push("┌────────────────────────────────────────────────────────────────┐");
    lines.push(
      `│ InnerProduct (Haka'ah Dot Product) - Modulo ${String(this.modulo).padEnd(16)}│`
    );
    lines.push("├────────────┬──────────────┬───────────────┬────────────────────┤");
    lines.push("│ Index      │ Raw Input    │ Transform     │ Transformed (Z/mZ) │");
    lines.push("├────────────┼──────────────┼───────────────┼────────────────────┤");

    const sample = vector ?? [0, 1, 2, 3, 4, 5];
    for (let i = 0; i < sample.length; i++) {
      const raw = sample[i]!;
      const transformed = this.at(raw) ?? this.safeMod(raw * this.multiplier);
      lines.push(
        `│ ${String(i).padEnd(10)} │ ${String(raw).padEnd(12)} │ ${String(raw * this.multiplier).padEnd(13)} │ ${String(transformed).padEnd(18)} │`
      );
    }

    lines.push("└────────────┴──────────────┴───────────────┴────────────────────┘");
    return lines.join("\n");
  }

  /**
   * Native iterator yielding each alphabet character's transformation sequentially for $j \in [0, m - 1]$.
   *
   * @returns Iterator yielding numbers in $[0, m - 1]$.
   */
  *[Symbol.iterator](): Iterator<number> {
    const m = this.modulo;
    for (let j = 0; j < m; j++) {
      yield this.safeMod(j * this.multiplier, m);
    }
  }
}
