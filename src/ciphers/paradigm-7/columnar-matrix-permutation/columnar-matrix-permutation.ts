/**
 * @file columnar-matrix-permutation.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/columnar-matrix-permutation
 * @description
 * Pure functional, deterministic implementation of the Columnar Matrix Permutation Quad
 * (Single Columnar Transposition), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundation:
 * - Single Columnar Transposition: Arranges plaintext numerical vectors into a 2D matrix of width $W = |K|$.
 * - Transposition Grid: Plaintext $P$ of length $N$ is written row-by-row into an $R \times W$ grid ($R = \lceil N / W \rceil$).
 * - Column Permutation: Columns are extracted in the order of the permutation defined by rank-sorting the key vector:
 *   $$C = \text{Concat}_{k \in \text{RankSort}(K)}(\text{Matrix}[:, k])$$
 * - Regular vs Irregular Grids:
 *   - When `padNulls` is false, columns in an irregular grid have variable heights:
 *     columns $0 \dots (N \pmod W - 1)$ have height $R$, while remaining columns have height $R - 1$.
 *   - When `padNulls` is true, the matrix is padded with `nullValue` to a uniform $R \times W$ grid.
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  ColumnarMatrixConfig,
  EncryptResult,
  DecryptResult,
  ColumnarMatrixPermutationInterface,
} from "./columnar-matrix-permutation.types.ts";

/**
 * Type guard validating if an unknown input matches the ColumnarMatrixConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to ColumnarMatrixConfig.
 */
function isConfigObject(value: unknown): value is ColumnarMatrixConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "key" in value
  );
}

/**
 * Validates and defensively extracts the transposition key vector.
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
 * @returns Validated, frozen numerical key array.
 * @throws {MatrixDimensionError} If key is empty or not an array.
 * @throws {UnmappedNumberError} If any key element is non-finite or non-integer.
 */
function validateKey(key: unknown): readonly number[] {
  if (!Array.isArray(key) || key.length === 0) {
    throw new MatrixDimensionError({
      message: `Key must be a non-empty array of numbers, received ${String(key)}`,
      expectedCols: 1,
      actualCols: 0,
    });
  }

  const cloned = new Array<number>(key.length);
  for (let i = 0; i < key.length; i++) {
    const val = key[i];
    if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
      throw new UnmappedNumberError({
        message: `Key contains invalid element at index ${i}: ${String(val)}`,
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
 * Columnar Matrix Permutation Quad (Single Columnar Transposition).
 *
 * Encapsulates deterministic geometric matrix transposition where plaintext vectors
 * are written row-by-row into an $R \times W$ grid, and read out column-by-column
 * in the order determined by rank-sorting the key vector:
 * $$C = \text{Concat}_{k \in \text{RankSort}(K)}(\text{Matrix}[:, k])$$
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { ColumnarMatrixPermutation } from "./columnar-matrix-permutation.ts";
 *
 * const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2] });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class ColumnarMatrixPermutation
  implements ColumnarMatrixPermutationInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: ColumnarMatrixConfig;

  /**
   * Immutable numerical transposition key vector.
   */
  readonly key: readonly number[];

  /**
   * Column width $W = |K| \ge 1$ of the transposition matrix.
   */
  readonly width: number;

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
   * Resolved zero-indexed column readout permutation sequence derived via $\text{RankSort}(K)$.
   */
  readonly columnOrder: readonly number[];

  /**
   * Instantiates a new ColumnarMatrixPermutation cipher instance via configuration record.
   *
   * @param config Configuration options containing key and optional flags.
   *
   * @example
   * ```typescript
   * const cipher = new ColumnarMatrixPermutation({ key: [3, 1, 4, 2], padNulls: false });
   * ```
   */
  constructor(config: ColumnarMatrixConfig);

  /**
   * Instantiates a new ColumnarMatrixPermutation cipher instance via positional parameters.
   *
   * @param key Transposition key vector ($|K| \ge 1$).
   * @param padNulls Whether to pad incomplete trailing rows (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new ColumnarMatrixPermutation([3, 1, 4, 2], true, 0, 22);
   * ```
   */
  constructor(
    key: readonly number[],
    padNulls?: boolean,
    nullValue?: number,
    modulus?: number
  );

  /**
   * Universal constructor implementation.
   *
   * @param configOrKey Configuration record or numerical key vector.
   * @param maybePadNulls Optional padNulls if positional parameters are passed.
   * @param maybeNullValue Optional nullValue if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   */
  constructor(
    configOrKey: ColumnarMatrixConfig | readonly number[],
    maybePadNulls?: boolean,
    maybeNullValue?: number,
    maybeModulus?: number
  ) {
    let rawKey: unknown;
    let rawPadNulls: boolean | undefined;
    let rawNullValue: number | undefined;
    let rawModulus: number | undefined;

    if (isConfigObject(configOrKey)) {
      rawKey = configOrKey.key;
      rawPadNulls = configOrKey.padNulls;
      rawNullValue = configOrKey.nullValue;
      rawModulus = configOrKey.modulus;
    } else if (Array.isArray(configOrKey)) {
      rawKey = configOrKey;
      rawPadNulls = maybePadNulls;
      rawNullValue = maybeNullValue;
      rawModulus = maybeModulus;
    } else {
      throw new MatrixDimensionError({
        message: "Configuration must be an object with 'key' or a key array",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const validatedKey = validateKey(rawKey);
    const resolvedModulus = validateModulus(rawModulus);
    const resolvedPadNulls = rawPadNulls === true;
    const resolvedNullValue = validateNullValue(rawNullValue, resolvedModulus);
    const resolvedColumnOrder = computeRankSort(validatedKey);

    this.key = validatedKey;
    this.width = validatedKey.length;
    this.padNulls = resolvedPadNulls;
    this.nullValue = resolvedNullValue;
    this.modulus = resolvedModulus;
    this.columnOrder = resolvedColumnOrder;

    this.config = Object.freeze({
      key: validatedKey,
      padNulls: resolvedPadNulls,
      nullValue: resolvedNullValue,
      modulus: resolvedModulus,
    });
  }

  /**
   * Static factory method to instantiate a new ColumnarMatrixPermutation cipher from a config record.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(W \log W)$ where $W = |K|$.
   * - Space Complexity: $O(W)$ for state allocation.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated ColumnarMatrixPermutation instance.
   *
   * @example
   * ```typescript
   * const cipher = ColumnarMatrixPermutation.create({ key: [3, 1, 4, 2] });
   * ```
   */
  static create(config: ColumnarMatrixConfig): ColumnarMatrixPermutation;

  /**
   * Static factory method to instantiate a new ColumnarMatrixPermutation cipher via positional parameters.
   *
   * @param key Transposition key vector ($|K| \ge 1$).
   * @param padNulls Whether to pad incomplete trailing rows (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated ColumnarMatrixPermutation instance.
   *
   * @example
   * ```typescript
   * const cipher = ColumnarMatrixPermutation.create([3, 1, 4, 2]);
   * ```
   */
  static create(
    key: readonly number[],
    padNulls?: boolean,
    nullValue?: number,
    modulus?: number
  ): ColumnarMatrixPermutation;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrKey Configuration record or numerical key vector.
   * @param maybePadNulls Optional padNulls if positional parameters are passed.
   * @param maybeNullValue Optional nullValue if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   * @returns Newly instantiated ColumnarMatrixPermutation instance.
   */
  static create(
    configOrKey: ColumnarMatrixConfig | readonly number[],
    maybePadNulls?: boolean,
    maybeNullValue?: number,
    maybeModulus?: number
  ): ColumnarMatrixPermutation {
    if (isConfigObject(configOrKey)) {
      return new ColumnarMatrixPermutation(configOrKey);
    }
    return new ColumnarMatrixPermutation(
      configOrKey,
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
   * ColumnarMatrixPermutation.safeMod(-1, 22); // Returns 21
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
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Algorithmic Steps:
   * 1. Validates input vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. Computes matrix dimensions: $W = |K|$, $rows = \lceil N / W \rceil$, $rem = N \pmod W$.
   * 3. If `padNulls` is true:
   *    - Determines padded total length $total = rows \times W$.
   *    - Reads out all $W$ columns with uniform height $rows$ in the order $\text{RankSort}(K)$.
   *    - Trailing padded positions are populated with `nullValue`.
   * 4. If `padNulls` is false:
   *    - Accommodates irregular trailing row cells: column $c$ has height $rows$ if $c < rem$ (or $rem = 0$),
   *      and height $rows - 1$ otherwise.
   *    - Reads out columns sequentially in order of $\text{RankSort}(K)$.
   * 5. Returns deeply frozen immutable array.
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

    const W = this.width;
    const rows = Math.ceil(N / W);
    const rem = N % W;

    if (this.padNulls) {
      const paddedLen = rem === 0 ? N : rows * W;
      const result = new Array<number>(paddedLen);
      let outIdx = 0;

      for (let i = 0; i < W; i++) {
        const col = this.columnOrder[i]!;
        for (let row = 0; row < rows; row++) {
          const plainIdx = row * W + col;
          const val =
            plainIdx < N ? this.safeMod(plaintext[plainIdx]!) : this.nullValue;
          result[outIdx++] = val;
        }
      }

      return Object.freeze(result);
    }

    // Irregular unpadded grid
    const result = new Array<number>(N);
    let outIdx = 0;

    for (let i = 0; i < W; i++) {
      const col = this.columnOrder[i]!;
      const colLen = rem === 0 || col < rem ? rows : rows - 1;
      for (let row = 0; row < colLen; row++) {
        const plainIdx = row * W + col;
        result[outIdx++] = this.safeMod(plaintext[plainIdx]!);
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Steps:
   * 1. Validates ciphertext vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$.
   * 2. Computes matrix dimensions: $W = |K|$, $rows = \lceil N / W \rceil$, $rem = N \pmod W$.
   * 3. If `padNulls` is true:
   *    - Verifies $N \pmod W \equiv 0$; throws `MatrixDimensionError` if ciphertext length is not a multiple of $W$.
   *    - Calculates starting offset for each column in the ciphertext stream: column $i$ at index $i \times rows$.
   *    - Reconstructs plaintext in row-major order: cell $(row, col)$ is read from column $col$'s segment.
   * 4. If `padNulls` is false:
   *    - Calculates irregular column lengths: column $col$ contains $rows$ elements if $col < rem$ (or $rem = 0$),
   *      else $rows - 1$ elements.
   *    - Calculates contiguous starting offsets in ciphertext for each column in order of $\text{RankSort}(K)$.
   *    - Reconstructs plaintext in row-major order up to length $N$.
   * 5. Returns deeply frozen immutable array.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for allocated plaintext array.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array or has invalid length when `padNulls` is true.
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

    const W = this.width;

    if (this.padNulls && N % W !== 0) {
      throw new MatrixDimensionError({
        message: `Ciphertext length ${N} must be a multiple of key width ${W} when padNulls is enabled`,
        expectedCols: W,
        actualCols: N % W,
      });
    }

    const rows = Math.ceil(N / W);
    const rem = N % W;

    // Calculate column lengths and starting offsets in ciphertext stream
    const colLengths = new Array<number>(W);
    for (let col = 0; col < W; col++) {
      colLengths[col] = rem === 0 || col < rem ? rows : rows - 1;
    }

    const colStarts = new Array<number>(W);
    let currentOffset = 0;
    for (let i = 0; i < W; i++) {
      const col = this.columnOrder[i]!;
      colStarts[col] = currentOffset;
      currentOffset += colLengths[col]!;
    }

    const result = new Array<number>(N);
    let plainIdx = 0;

    // Reconstruct in row-major order
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < W; col++) {
        if (row < colLengths[col]!) {
          const cipherIdx = colStarts[col]! + row;
          result[plainIdx++] = this.safeMod(ciphertext[cipherIdx]!);
        }
      }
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
   * Retrieves a column index from the sorted column sequence with support for negative index offsets.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Column readout rank index (negative indices count backwards from width).
   * @returns Column index in $[0, width - 1]$ or undefined if out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // First column in readout sequence
   * cipher.at(-1); // Last column in readout sequence
   * ```
   */
  at(index: number): number | undefined {
    const len = this.width;
    const resolved = index < 0 ? len + index : index;
    if (resolved < 0 || resolved >= len) {
      return undefined;
    }
    return this.columnOrder[resolved];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "ColumnarMatrixPermutation(width=4, modulus=22, padNulls=false)".
   */
  toString(): string {
    return `ColumnarMatrixPermutation(width=${this.width}, modulus=${this.modulus}, padNulls=${this.padNulls})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing key, columnOrder, width, padNulls, nullValue, and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      key: [...this.key],
      columnOrder: [...this.columnOrder],
      width: this.width,
      padNulls: this.padNulls,
      nullValue: this.nullValue,
      modulus: this.modulus,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the columnar transposition matrix.
   *
   * @param vector Optional vector to display packed into matrix rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const W = this.width;
    const lines: string[] = [
      `ColumnarMatrixPermutation (width=${W}, modulus=${this.modulus}, padNulls=${this.padNulls})`,
      `Key: [${this.key.join(", ")}]`,
      `Column Order: [${this.columnOrder.join(", ")}]`,
    ];

    if (!vector || vector.length === 0) {
      lines.push("No vector provided for matrix layout rendering.");
      return lines.join("\n");
    }

    const N = vector.length;
    const rows = Math.ceil(N / W);

    // Build header row
    const headerCols = ["Row \\ Col"];
    for (let c = 0; c < W; c++) {
      headerCols.push(`Col ${c} (k=${this.key[c]})`.padStart(14, " "));
    }
    lines.push(headerCols.join(" | "));
    lines.push("-".repeat(lines[lines.length - 1]!.length));

    // Build grid rows
    for (let r = 0; r < rows; r++) {
      const rowCols = [`Row ${r}`.padEnd(9, " ")];
      for (let c = 0; c < W; c++) {
        const idx = r * W + c;
        if (idx < N) {
          rowCols.push(String(vector[idx]).padStart(14, " "));
        } else {
          rowCols.push("  -   ".padStart(14, " "));
        }
      }
      lines.push(rowCols.join(" | "));
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding column indices in permutation readout order $[k_0, k_1, \dots, k_{W-1}]$.
   *
   * @returns Generator yielding column indices.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.width; i++) {
      yield this.columnOrder[i]!;
    }
  }
}
