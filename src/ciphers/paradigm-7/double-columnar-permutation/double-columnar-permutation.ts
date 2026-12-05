/**
 * @file double-columnar-permutation.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/double-columnar-permutation
 * @description
 * Pure functional, deterministic implementation of the Double Columnar Permutation Quad
 * (Double Columnar Transposition), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundation:
 * - Double Columnar Transposition: Arranges plaintext numerical vectors into a 2D matrix of width $W_1 = |K_1|$,
 *   reads out columns in order of $\text{RankSort}(K_1)$ to generate intermediate vector $C_1$, then arranges $C_1$
 *   into a second 2D matrix of width $W_2 = |K_2|$ and reads out columns in order of $\text{RankSort}(K_2)$:
 *   $$C = P_{K_2}(P_{K_1}(P))$$
 * - Inversion / Decryption: Inverts each stage in reverse order using inverse permutations:
 *   $$P = P_{K_1}^{-1}(P_{K_2}^{-1}(C))$$
 * - Regular vs Irregular Grids:
 *   - When `padNulls` is false, columns in both stages have irregular variable heights based on vector remainder.
 *   - When `padNulls` is true, vectors are padded with `nullValue` to the least common multiple $\text{lcm}(W_1, W_2)$
 *     to ensure both matrices form full rectangular grids.
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import { ColumnarMatrixPermutation } from "../columnar-matrix-permutation/columnar-matrix-permutation.ts";
import type {
  DoubleColumnarConfig,
  EncryptResult,
  DecryptResult,
  DoubleColumnarPermutationInterface,
} from "./double-columnar-permutation.types.ts";

/**
 * Computes the greatest common divisor of two non-negative integers via Euclidean algorithm.
 *
 * @param a First integer.
 * @param b Second integer.
 * @returns Greatest common divisor.
 */
function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Computes the least common multiple of two positive integers.
 *
 * @param a First positive integer.
 * @param b Second positive integer.
 * @returns Least common multiple.
 */
function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) {
    return 0;
  }
  return Math.abs((a * b) / gcd(a, b));
}

/**
 * Type guard validating if an unknown input matches the DoubleColumnarConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to DoubleColumnarConfig.
 */
function isConfigObject(value: unknown): value is DoubleColumnarConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "key1" in value &&
    "key2" in value
  );
}

/**
 * Validates and defensively extracts a transposition key vector.
 *
 * Mathematical Invariants:
 * - Key vector must be an array of length $W \ge 1$.
 * - Every element must be a finite integer representing rank weight or column index.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(W)$ where $W = |K|$.
 * - Space Complexity: $O(W)$ for defensive copy.
 *
 * @param key Candidate key array.
 * @param keyName Identifier name for diagnostic error reporting.
 * @returns Validated, frozen numerical key array.
 * @throws {MatrixDimensionError} If key is empty or not an array.
 * @throws {UnmappedNumberError} If any key element is non-finite or non-integer.
 */
function validateKey(key: unknown, keyName: string): readonly number[] {
  if (!Array.isArray(key) || key.length === 0) {
    throw new MatrixDimensionError({
      message: `${keyName} must be a non-empty array of numbers, received ${String(key)}`,
      expectedCols: 1,
      actualCols: 0,
    });
  }

  const cloned = new Array<number>(key.length);
  for (let i = 0; i < key.length; i++) {
    const val = key[i];
    if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
      throw new UnmappedNumberError({
        message: `${keyName} contains invalid element at index ${i}: ${String(val)}`,
        value: typeof val === "number" && Number.isFinite(val) ? val : 0,
        alphabetName: "KeyIndex",
      });
    }
    cloned[i] = val;
  }

  return Object.freeze(cloned);
}

/**
 * Derives the column permutation sequence by rank-sorting the key vector.
 *
 * Mathematical Invariants:
 * - Rank-sort yields the sequence of column indices in ascending order of key values:
 *   $$\text{RankSort}(K) = \text{argsort}(K)$$
 * - Stable sort is enforced: duplicate key values preserve their original left-to-right order.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(W \log W)$ where $W = |K|$.
 * - Space Complexity: $O(W)$ for indexed pair array.
 *
 * @param key Immutable numerical key vector.
 * @returns Frozen array of column indices in readout order.
 */
function computeRankSort(key: readonly number[]): readonly number[] {
  const pairs: Array<{ readonly val: number; readonly idx: number }> = key.map(
    (val, idx) => ({ val, idx })
  );

  pairs.sort((a, b) => (a.val === b.val ? a.idx - b.idx : a.val - b.val));

  return Object.freeze(pairs.map((p) => p.idx));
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
 * Validates and normalizes the null padding value.
 *
 * Mathematical Invariants:
 * - Null value must be a finite integer.
 * - Normalized into quotient ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * @param nullValue Candidate padding value.
 * @param modulus Quotient ring modulus.
 * @returns Normalized null value residue.
 * @throws {UnmappedNumberError} If nullValue is not a finite integer.
 */
function validateNullValue(nullValue: unknown, modulus: number): number {
  if (nullValue === undefined) {
    return 0;
  }
  if (
    typeof nullValue !== "number" ||
    !Number.isFinite(nullValue) ||
    !Number.isInteger(nullValue)
  ) {
    throw new UnmappedNumberError({
      message: `nullValue must be a finite integer, received ${String(nullValue)}`,
      value: 0,
      alphabetName: "NullValue",
    });
  }
  return ((nullValue % modulus) + modulus) % modulus;
}

/**
 * Validates that an input numerical vector consists of valid finite integers.
 *
 * Mathematical Invariants:
 * - Input must be a valid array.
 * - Every element must be a finite integer.
 *
 * @param vector Candidate numerical array.
 * @param vectorName Descriptive name for error messages.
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
 * Double Columnar Permutation Quad (Double Columnar Transposition).
 *
 * Encapsulates deterministic geometric matrix transposition where plaintext vectors
 * are subjected to two sequential columnar matrix transpositions:
 * $$C = P_{K_2}(P_{K_1}(P))$$
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { DoubleColumnarPermutation } from "./double-columnar-permutation.ts";
 *
 * const cipher = new DoubleColumnarPermutation({
 *   key1: [3, 1, 4, 2],
 *   key2: [2, 0, 1],
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class DoubleColumnarPermutation
  implements DoubleColumnarPermutationInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: DoubleColumnarConfig;

  /**
   * Immutable numerical transposition key vector for Stage 1.
   */
  readonly key1: readonly number[];

  /**
   * Immutable numerical transposition key vector for Stage 2.
   */
  readonly key2: readonly number[];

  /**
   * Column width $W_1 = |K_1| \ge 1$ of the Stage 1 transposition matrix.
   */
  readonly width1: number;

  /**
   * Column width $W_2 = |K_2| \ge 1$ of the Stage 2 transposition matrix.
   */
  readonly width2: number;

  /**
   * Resolved zero-indexed column readout permutation sequence for Stage 1.
   */
  readonly columnOrder1: readonly number[];

  /**
   * Resolved zero-indexed column readout permutation sequence for Stage 2.
   */
  readonly columnOrder2: readonly number[];

  /**
   * Resolved flag indicating whether irregular trailing cells are padded.
   */
  readonly padNulls: boolean;

  /**
   * Resolved filler value used for grid padding when `padNulls` is true.
   */
  readonly nullValue: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Internal ColumnarMatrixPermutation engine for Stage 1.
   */
  private readonly stage1: ColumnarMatrixPermutation;

  /**
   * Internal ColumnarMatrixPermutation engine for Stage 2.
   */
  private readonly stage2: ColumnarMatrixPermutation;

  /**
   * Instantiates a new DoubleColumnarPermutation cipher instance via configuration record.
   *
   * @param config Configuration options containing key1, key2, and optional settings.
   *
   * @example
   * ```typescript
   * const cipher = new DoubleColumnarPermutation({ key1: [3, 1, 4, 2], key2: [2, 0, 1] });
   * ```
   */
  constructor(config: DoubleColumnarConfig);

  /**
   * Instantiates a new DoubleColumnarPermutation cipher instance via positional parameters.
   *
   * @param key1 Transposition key vector for Stage 1 ($|K_1| \ge 1$).
   * @param key2 Transposition key vector for Stage 2 ($|K_2| \ge 1$).
   * @param padNulls Whether to pad incomplete trailing rows (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new DoubleColumnarPermutation([3, 1, 4, 2], [2, 0, 1], false, 0, 22);
   * ```
   */
  constructor(
    key1: readonly number[],
    key2: readonly number[],
    padNulls?: boolean,
    nullValue?: number,
    modulus?: number
  );

  /**
   * Universal constructor implementation.
   *
   * @param configOrKey1 Configuration record or Stage 1 key vector.
   * @param maybeKey2 Optional Stage 2 key vector if positional parameters are passed.
   * @param maybePadNulls Optional padNulls if positional parameters are passed.
   * @param maybeNullValue Optional nullValue if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   */
  constructor(
    configOrKey1: DoubleColumnarConfig | readonly number[],
    maybeKey2?: readonly number[],
    maybePadNulls?: boolean,
    maybeNullValue?: number,
    maybeModulus?: number
  ) {
    let rawKey1: unknown;
    let rawKey2: unknown;
    let rawPadNulls: boolean | undefined;
    let rawNullValue: number | undefined;
    let rawModulus: number | undefined;

    if (isConfigObject(configOrKey1)) {
      rawKey1 = configOrKey1.key1;
      rawKey2 = configOrKey1.key2;
      rawPadNulls = configOrKey1.padNulls;
      rawNullValue = configOrKey1.nullValue;
      rawModulus = configOrKey1.modulus;
    } else if (Array.isArray(configOrKey1)) {
      if (!Array.isArray(maybeKey2)) {
        throw new MatrixDimensionError({
          message: `Second key 'key2' must be a non-empty array of numbers, received ${String(maybeKey2)}`,
          expectedCols: 1,
          actualCols: 0,
        });
      }
      rawKey1 = configOrKey1;
      rawKey2 = maybeKey2;
      rawPadNulls = maybePadNulls;
      rawNullValue = maybeNullValue;
      rawModulus = maybeModulus;
    } else {
      throw new MatrixDimensionError({
        message: "Configuration must be an object with 'key1' and 'key2', or key arrays passed as positional arguments",
        expectedCols: 2,
        actualCols: 0,
      });
    }

    const validatedKey1 = validateKey(rawKey1, "key1");
    const validatedKey2 = validateKey(rawKey2, "key2");
    const resolvedModulus = validateModulus(rawModulus);
    const resolvedPadNulls = rawPadNulls === true;
    const resolvedNullValue = validateNullValue(rawNullValue, resolvedModulus);
    const resolvedColumnOrder1 = computeRankSort(validatedKey1);
    const resolvedColumnOrder2 = computeRankSort(validatedKey2);

    this.key1 = validatedKey1;
    this.key2 = validatedKey2;
    this.width1 = validatedKey1.length;
    this.width2 = validatedKey2.length;
    this.padNulls = resolvedPadNulls;
    this.nullValue = resolvedNullValue;
    this.modulus = resolvedModulus;
    this.columnOrder1 = resolvedColumnOrder1;
    this.columnOrder2 = resolvedColumnOrder2;

    this.config = Object.freeze({
      key1: validatedKey1,
      key2: validatedKey2,
      padNulls: resolvedPadNulls,
      nullValue: resolvedNullValue,
      modulus: resolvedModulus,
    });

    this.stage1 = new ColumnarMatrixPermutation({
      key: validatedKey1,
      padNulls: false,
      nullValue: resolvedNullValue,
      modulus: resolvedModulus,
    });

    this.stage2 = new ColumnarMatrixPermutation({
      key: validatedKey2,
      padNulls: false,
      nullValue: resolvedNullValue,
      modulus: resolvedModulus,
    });
  }

  /**
   * Static factory method to instantiate a new DoubleColumnarPermutation cipher from a config record.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(W_1 \log W_1 + W_2 \log W_2)$ where $W_1 = |K_1|, W_2 = |K_2|$.
   * - Space Complexity: $O(W_1 + W_2)$ for state allocation.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated DoubleColumnarPermutation instance.
   *
   * @example
   * ```typescript
   * const cipher = DoubleColumnarPermutation.create({ key1: [3, 1, 4, 2], key2: [2, 0, 1] });
   * ```
   */
  static create(config: DoubleColumnarConfig): DoubleColumnarPermutation;

  /**
   * Static factory method to instantiate a new DoubleColumnarPermutation cipher via positional parameters.
   *
   * @param key1 Transposition key vector for Stage 1 ($|K_1| \ge 1$).
   * @param key2 Transposition key vector for Stage 2 ($|K_2| \ge 1$).
   * @param padNulls Whether to pad incomplete trailing rows (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated DoubleColumnarPermutation instance.
   *
   * @example
   * ```typescript
   * const cipher = DoubleColumnarPermutation.create([3, 1, 4, 2], [2, 0, 1]);
   * ```
   */
  static create(
    key1: readonly number[],
    key2: readonly number[],
    padNulls?: boolean,
    nullValue?: number,
    modulus?: number
  ): DoubleColumnarPermutation;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrKey1 Configuration record or Stage 1 key vector.
   * @param maybeKey2 Optional Stage 2 key vector if positional parameters are passed.
   * @param maybePadNulls Optional padNulls if positional parameters are passed.
   * @param maybeNullValue Optional nullValue if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   * @returns Newly instantiated DoubleColumnarPermutation instance.
   */
  static create(
    configOrKey1: DoubleColumnarConfig | readonly number[],
    maybeKey2?: readonly number[],
    maybePadNulls?: boolean,
    maybeNullValue?: number,
    maybeModulus?: number
  ): DoubleColumnarPermutation {
    if (isConfigObject(configOrKey1)) {
      return new DoubleColumnarPermutation(configOrKey1);
    }
    if (!maybeKey2) {
      throw new MatrixDimensionError({
        message:
          "Second key 'key2' must be a non-empty array of numbers, received undefined",
        expectedCols: 1,
        actualCols: 0,
      });
    }
    return new DoubleColumnarPermutation(
      configOrKey1,
      maybeKey2,
      maybePadNulls,
      maybeNullValue,
      maybeModulus
    );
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
   * DoubleColumnarPermutation.safeMod(-1, 22); // Returns 21
   * ```
   */
  static safeMod(n: number, m = 22): number {
    return ((n % m) + m) % m;
  }

  /**
   * Computes the canonical non-negative modular residue using this cipher's resolved modulus.
   *
   * @param n Input integer scalar.
   * @param m Optional modulus overriding the instance modulus.
   * @returns Canonical residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // Returns 21
   * ```
   */
  safeMod(n: number, m?: number): number {
    const mod = m ?? this.modulus;
    return ((n % mod) + mod) % mod;
  }

  /**
   * Encrypts a plaintext numerical vector into a doubly transposed ciphertext vector.
   *
   * Algorithmic Steps:
   * 1. Validates input vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. If vector is empty or length 1, returns immediate normalized result.
   * 3. If `padNulls` is true, pads vector with `nullValue` to the least common multiple $\text{lcm}(W_1, W_2)$.
   * 4. Executes Stage 1 columnar matrix transposition with key $K_1$: $C_1 = P_{K_1}(P)$.
   * 5. Executes Stage 2 columnar matrix transposition with key $K_2$: $C = P_{K_2}(C_1)$.
   * 6. Returns deeply frozen immutable array.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for allocated ciphertext array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    validateVector(plaintext, "plaintext");

    const N = plaintext.length;
    if (N === 0) {
      return Object.freeze([]);
    }
    if (N === 1) {
      return Object.freeze([this.safeMod(plaintext[0]!)]);
    }

    let input = plaintext;

    if (this.padNulls) {
      const commonMultiple = lcm(this.width1, this.width2);
      const rem = N % commonMultiple;
      if (rem !== 0) {
        const paddedLength = Math.ceil(N / commonMultiple) * commonMultiple;
        const padded = new Array<number>(paddedLength);
        for (let i = 0; i < N; i++) {
          padded[i] = plaintext[i]!;
        }
        for (let i = N; i < paddedLength; i++) {
          padded[i] = this.nullValue;
        }
        input = padded;
      }
    }

    // Stage 1: Columnar Transposition with Key 1
    const intermediate = this.stage1.encrypt(input);

    // Stage 2: Columnar Transposition with Key 2
    const ciphertext = this.stage2.encrypt(intermediate);

    return ciphertext;
  }

  /**
   * Decrypts a doubly transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Steps:
   * 1. Validates ciphertext vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$.
   * 2. If vector is empty or length 1, returns immediate normalized result.
   * 3. If `padNulls` is true, verifies that ciphertext length is divisible by $\text{lcm}(W_1, W_2)$.
   * 4. Inverts Stage 2 columnar matrix transposition with key $K_2$: $C_1 = P_{K_2}^{-1}(C)$.
   * 5. Inverts Stage 1 columnar matrix transposition with key $K_1$: $P = P_{K_1}^{-1}(C_1)$.
   * 6. Returns deeply frozen immutable array.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for allocated plaintext array.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array or has invalid length under `padNulls`.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    validateVector(ciphertext, "ciphertext");

    const N = ciphertext.length;
    if (N === 0) {
      return Object.freeze([]);
    }
    if (N === 1) {
      return Object.freeze([this.safeMod(ciphertext[0]!)]);
    }

    if (this.padNulls) {
      const commonMultiple = lcm(this.width1, this.width2);
      if (N % commonMultiple !== 0) {
        throw new MatrixDimensionError({
          message: `Ciphertext length ${N} must be a multiple of lcm(${this.width1}, ${this.width2}) = ${commonMultiple} when padNulls is enabled`,
          expectedCols: commonMultiple,
          actualCols: N % commonMultiple,
        });
      }
    }

    // Invert Stage 2: Inverse Columnar Transposition with Key 2
    const intermediate = this.stage2.decrypt(ciphertext);

    // Invert Stage 1: Inverse Columnar Transposition with Key 1
    const plaintext = this.stage1.decrypt(intermediate);

    return plaintext;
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
   * Retrieves a column index from the combined Stage 1 and Stage 2 column orders.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Column rank index (negative indices count backwards from combined width).
   * @returns Column index or undefined if out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // First column in Stage 1 readout sequence
   * cipher.at(-1); // Last column in Stage 2 readout sequence
   * ```
   */
  at(index: number): number | undefined {
    const total = this.width1 + this.width2;
    const resolved = index < 0 ? total + index : index;
    if (resolved < 0 || resolved >= total) {
      return undefined;
    }
    if (resolved < this.width1) {
      return this.columnOrder1[resolved];
    }
    return this.columnOrder2[resolved - this.width1];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "DoubleColumnarPermutation(width1=4, width2=3, modulus=22, padNulls=false)".
   */
  toString(): string {
    return `DoubleColumnarPermutation(width1=${this.width1}, width2=${this.width2}, modulus=${this.modulus}, padNulls=${this.padNulls})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing key1, key2, columnOrder1, columnOrder2, width1, width2, padNulls, nullValue, and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      key1: [...this.key1],
      key2: [...this.key2],
      columnOrder1: [...this.columnOrder1],
      columnOrder2: [...this.columnOrder2],
      width1: this.width1,
      width2: this.width2,
      padNulls: this.padNulls,
      nullValue: this.nullValue,
      modulus: this.modulus,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the two columnar transposition matrices.
   *
   * @param vector Optional vector to display packed into matrix rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `DoubleColumnarPermutation (width1=${this.width1}, width2=${this.width2}, modulus=${this.modulus}, padNulls=${this.padNulls})`,
      `Key 1: [${this.key1.join(", ")}] -> Column Order 1: [${this.columnOrder1.join(", ")}]`,
      `Key 2: [${this.key2.join(", ")}] -> Column Order 2: [${this.columnOrder2.join(", ")}]`,
    ];

    if (!vector || vector.length === 0) {
      lines.push("No vector provided for matrix layout rendering.");
      return lines.join("\n");
    }

    lines.push("--- Stage 1 Transposition Grid ---");
    lines.push(this.stage1.toDebugTable(vector));

    const intermediate = this.stage1.encrypt(vector);
    lines.push("--- Stage 2 Transposition Grid ---");
    lines.push(this.stage2.toDebugTable(intermediate));

    return lines.join("\n");
  }

  /**
   * Native iterator yielding column indices in Stage 1 followed by Stage 2 permutation readout order.
   *
   * @returns Generator yielding column indices.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.width1; i++) {
      yield this.columnOrder1[i]!;
    }
    for (let i = 0; i < this.width2; i++) {
      yield this.columnOrder2[i]!;
    }
  }
}
