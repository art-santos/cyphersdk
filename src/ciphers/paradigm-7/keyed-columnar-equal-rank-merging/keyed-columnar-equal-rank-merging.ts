/**
 * @file keyed-columnar-equal-rank-merging.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/keyed-columnar-equal-rank-merging
 * @description
 * Pure functional, deterministic implementation of the Keyed Columnar Equal Rank Merging Quad
 * (Myszkowski Transposition), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundation:
 * - Myszkowski Transposition: Arranges plaintext numerical vectors into a 2D matrix of width $W = |K|$.
 * - Equal Rank Columns: Duplicate key values receive identical ranks.
 * - Transposition Readout Rule:
 *   - Columns with unique ranks are read out vertically (down the column).
 *   - Columns with identical (tied) ranks are read out horizontally across tied columns row-by-row:
 *     $$C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$$
 * - Regular vs Irregular Grids:
 *   - When `padNulls` is false, irregular grids are handled without padding:
 *     cell $(i, c)$ exists if and only if $i \times W + c < N$.
 *   - When `padNulls` is true, the matrix is padded with `nullValue` to a multiple of $W$.
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  KeyedColumnarMergingConfig,
  EncryptResult,
  DecryptResult,
  KeyedColumnarEqualRankMergingInterface,
} from "./keyed-columnar-equal-rank-merging.types.ts";

/**
 * Type guard validating if an unknown input matches the KeyedColumnarMergingConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to KeyedColumnarMergingConfig.
 */
function isConfigObject(value: unknown): value is KeyedColumnarMergingConfig {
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
 * - Every element must be a finite integer representing rank weight.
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
 * Computes rank assignments for each column where duplicate key values receive identical ranks.
 *
 * Mathematical Invariants:
 * - Sorts distinct values in the key in ascending order to assign ranks $0, 1, \dots, R_{\max}$.
 * - Ranks array length equals $W = |K|$.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(W \log W)$ where $W = |K|$.
 * - Space Complexity: $O(W)$ for distinct value maps.
 *
 * @param key Immutable numerical key vector.
 * @returns Tuple containing [ranks array, uniqueRanks array, columnOrder array].
 */
function computeRanks(key: readonly number[]): {
  readonly ranks: readonly number[];
  readonly uniqueRanks: readonly number[];
  readonly columnOrder: readonly number[];
} {
  const distinctSorted = Array.from(new Set(key)).sort((a, b) => a - b);
  const rankMap = new Map<number, number>();
  for (let r = 0; r < distinctSorted.length; r++) {
    rankMap.set(distinctSorted[r]!, r);
  }

  const ranks = key.map((val) => rankMap.get(val)!);
  const uniqueRanks = distinctSorted.map((_, r) => r);

  const columnOrder: number[] = [];
  for (let r = 0; r < uniqueRanks.length; r++) {
    for (let c = 0; c < key.length; c++) {
      if (ranks[c] === r) {
        columnOrder.push(c);
      }
    }
  }

  return {
    ranks: Object.freeze(ranks),
    uniqueRanks: Object.freeze(uniqueRanks),
    columnOrder: Object.freeze(columnOrder),
  };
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
 * Keyed Columnar Equal Rank Merging Quad (Myszkowski Transposition).
 *
 * Encapsulates deterministic geometric matrix transposition where columns with duplicate key
 * values share identical rank and are read out horizontally across tied columns row-by-row:
 * $$C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$$
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { KeyedColumnarEqualRankMerging } from "./keyed-columnar-equal-rank-merging.ts";
 *
 * const cipher = new KeyedColumnarEqualRankMerging({ key: [2, 1, 2] });
 * const ciphertext = cipher.encrypt([0, 1, 2, 3, 4, 5, 6, 7]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [0, 1, 2, 3, 4, 5, 6, 7]
 * ```
 */
export class KeyedColumnarEqualRankMerging
  implements KeyedColumnarEqualRankMergingInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: KeyedColumnarMergingConfig;

  /**
   * Immutable numerical transposition key vector.
   */
  readonly key: readonly number[];

  /**
   * Column width $W = |K| \ge 1$ of the transposition matrix.
   */
  readonly width: number;

  /**
   * Resolved zero-indexed ranks assigned to each column $0 \dots W-1$.
   */
  readonly ranks: readonly number[];

  /**
   * Distinct ranks occurring in the key in ascending order.
   */
  readonly uniqueRanks: readonly number[];

  /**
   * Resolved zero-indexed column readout order grouped by rank.
   */
  readonly columnOrder: readonly number[];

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
   * Pre-computed array mapping rank $r$ to all column indices having that rank.
   */
  private readonly rankColumns: ReadonlyArray<readonly number[]>;

  /**
   * Instantiates a new KeyedColumnarEqualRankMerging cipher instance via configuration record.
   *
   * @param config Configuration options containing key and optional settings.
   *
   * @example
   * ```typescript
   * const cipher = new KeyedColumnarEqualRankMerging({ key: [2, 1, 2] });
   * ```
   */
  constructor(config: KeyedColumnarMergingConfig);

  /**
   * Instantiates a new KeyedColumnarEqualRankMerging cipher instance via positional parameters.
   *
   * @param key Transposition key vector ($|K| \ge 1$).
   * @param padNulls Whether to pad incomplete trailing rows (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new KeyedColumnarEqualRankMerging([2, 1, 2], false, 0, 22);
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
    configOrKey: KeyedColumnarMergingConfig | readonly number[],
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
        message: "Configuration must be an object with 'key', or a key array passed as first argument",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const validatedKey = validateKey(rawKey);
    const resolvedModulus = validateModulus(rawModulus);
    const resolvedPadNulls = rawPadNulls === true;
    const resolvedNullValue = validateNullValue(rawNullValue, resolvedModulus);
    const { ranks, uniqueRanks, columnOrder } = computeRanks(validatedKey);

    const rankColumns: Array<readonly number[]> = new Array(uniqueRanks.length);
    for (let r = 0; r < uniqueRanks.length; r++) {
      const cols: number[] = [];
      for (let c = 0; c < validatedKey.length; c++) {
        if (ranks[c] === r) {
          cols.push(c);
        }
      }
      rankColumns[r] = Object.freeze(cols);
    }

    this.key = validatedKey;
    this.width = validatedKey.length;
    this.ranks = ranks;
    this.uniqueRanks = uniqueRanks;
    this.columnOrder = columnOrder;
    this.padNulls = resolvedPadNulls;
    this.nullValue = resolvedNullValue;
    this.modulus = resolvedModulus;
    this.rankColumns = Object.freeze(rankColumns);

    this.config = Object.freeze({
      key: validatedKey,
      padNulls: resolvedPadNulls,
      nullValue: resolvedNullValue,
      modulus: resolvedModulus,
    });
  }

  /**
   * Static factory method to instantiate a new KeyedColumnarEqualRankMerging cipher from a config record.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(W \log W)$ where $W = |K|$.
   * - Space Complexity: $O(W)$ for rank mapping state.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated KeyedColumnarEqualRankMerging instance.
   *
   * @example
   * ```typescript
   * const cipher = KeyedColumnarEqualRankMerging.create({ key: [2, 1, 2] });
   * ```
   */
  static create(config: KeyedColumnarMergingConfig): KeyedColumnarEqualRankMerging;

  /**
   * Static factory method to instantiate a new KeyedColumnarEqualRankMerging cipher via positional parameters.
   *
   * @param key Transposition key vector ($|K| \ge 1$).
   * @param padNulls Whether to pad incomplete trailing rows (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated KeyedColumnarEqualRankMerging instance.
   *
   * @example
   * ```typescript
   * const cipher = KeyedColumnarEqualRankMerging.create([2, 1, 2]);
   * ```
   */
  static create(
    key: readonly number[],
    padNulls?: boolean,
    nullValue?: number,
    modulus?: number
  ): KeyedColumnarEqualRankMerging;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrKey Configuration record or numerical key vector.
   * @param maybePadNulls Optional padNulls if positional parameters are passed.
   * @param maybeNullValue Optional nullValue if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   * @returns Newly instantiated KeyedColumnarEqualRankMerging instance.
   */
  static create(
    configOrKey: KeyedColumnarMergingConfig | readonly number[],
    maybePadNulls?: boolean,
    maybeNullValue?: number,
    maybeModulus?: number
  ): KeyedColumnarEqualRankMerging {
    if (isConfigObject(configOrKey)) {
      return new KeyedColumnarEqualRankMerging(configOrKey);
    }
    return new KeyedColumnarEqualRankMerging(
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
   * KeyedColumnarEqualRankMerging.safeMod(-1, 22); // Returns 21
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
   * Transformation Rule:
   * 1. Maps each plaintext scalar to its canonical residue in $\mathbb{Z}/m\mathbb{Z}$ via safeMod.
   * 2. Packs values row-by-row into an $R \times W$ grid where $R = \lceil N / W \rceil$.
   * 3. For each rank $r$ in ascending order:
   *    - Unique rank: read vertically down the column.
   *    - Tied rank: read horizontally across tied columns row-by-row:
   *      $$C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for output vector allocation.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([0, 1, 2, 3, 4, 5, 6, 7]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: Ingest plaintext and execute Myszkowski readout.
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

      for (let r = 0; r < this.uniqueRanks.length; r++) {
        const cols = this.rankColumns[r]!;
        for (let row = 0; row < rows; row++) {
          for (let ci = 0; ci < cols.length; ci++) {
            const col = cols[ci]!;
            const plainIdx = row * W + col;
            const val =
              plainIdx < N ? this.safeMod(plaintext[plainIdx]!) : this.nullValue;
            result[outIdx++] = val;
          }
        }
      }

      return Object.freeze(result);
    }

    // Irregular unpadded grid
    const result = new Array<number>(N);
    let outIdx = 0;

    for (let r = 0; r < this.uniqueRanks.length; r++) {
      const cols = this.rankColumns[r]!;
      for (let row = 0; row < rows; row++) {
        for (let ci = 0; ci < cols.length; ci++) {
          const col = cols[ci]!;
          const plainIdx = row * W + col;
          if (plainIdx < N) {
            result[outIdx++] = this.safeMod(plaintext[plainIdx]!);
          }
        }
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Validates ciphertext vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$.
   * 2. Reconstructs each cell's position by reversing the Myszkowski rank traversal order.
   * 3. Allocates ciphertext elements back to their original matrix row and column positions.
   * 4. Returns deeply frozen immutable array.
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
    // IMPLEMENTER INSTRUCTIONS: Ingest ciphertext and invert Myszkowski readout.
    validateVector(ciphertext, "ciphertext");

    const N = ciphertext.length;
    if (N === 0) {
      return Object.freeze([]);
    }
    if (N === 1) {
      return Object.freeze([this.safeMod(ciphertext[0]!)]);
    }

    const W = this.width;
    const rows = Math.ceil(N / W);
    const rem = N % W;

    if (this.padNulls) {
      if (rem !== 0) {
        throw new MatrixDimensionError({
          message: `Ciphertext length ${N} must be a multiple of key width ${W} when padNulls is enabled`,
          expectedCols: W,
          actualCols: rem,
        });
      }

      const plaintext = new Array<number>(N);
      let inIdx = 0;

      for (let r = 0; r < this.uniqueRanks.length; r++) {
        const cols = this.rankColumns[r]!;
        for (let row = 0; row < rows; row++) {
          for (let ci = 0; ci < cols.length; ci++) {
            const col = cols[ci]!;
            const plainIdx = row * W + col;
            plaintext[plainIdx] = this.safeMod(ciphertext[inIdx++]!);
          }
        }
      }

      return Object.freeze(plaintext);
    }

    // Irregular unpadded grid
    const plaintext = new Array<number>(N);
    let inIdx = 0;

    for (let r = 0; r < this.uniqueRanks.length; r++) {
      const cols = this.rankColumns[r]!;
      for (let row = 0; row < rows; row++) {
        for (let ci = 0; ci < cols.length; ci++) {
          const col = cols[ci]!;
          const plainIdx = row * W + col;
          if (plainIdx < N) {
            plaintext[plainIdx] = this.safeMod(ciphertext[inIdx++]!);
          }
        }
      }
    }

    return Object.freeze(plaintext);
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
   * Retrieves a column index from the grouped column sequence with support for negative index offsets.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Column rank index (negative indices count backwards from width).
   * @returns Column index in $[0, width - 1]$ or undefined if out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // First column in rank readout order
   * cipher.at(-1); // Last column in rank readout order
   * ```
   */
  at(index: number): number | undefined {
    const total = this.width;
    const resolved = index < 0 ? total + index : index;
    if (resolved < 0 || resolved >= total) {
      return undefined;
    }
    return this.columnOrder[resolved];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "KeyedColumnarEqualRankMerging(width=3, modulus=22, padNulls=false)".
   */
  toString(): string {
    return `KeyedColumnarEqualRankMerging(width=${this.width}, modulus=${this.modulus}, padNulls=${this.padNulls})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing key, ranks, uniqueRanks, columnOrder, width, padNulls, nullValue, and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      key: [...this.key],
      ranks: [...this.ranks],
      uniqueRanks: [...this.uniqueRanks],
      columnOrder: [...this.columnOrder],
      width: this.width,
      padNulls: this.padNulls,
      nullValue: this.nullValue,
      modulus: this.modulus,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the Myszkowski transposition matrix.
   *
   * @param vector Optional vector to display packed into matrix rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const W = this.width;
    const lines: string[] = [
      `KeyedColumnarEqualRankMerging (width=${W}, modulus=${this.modulus}, padNulls=${this.padNulls})`,
      `Key: [${this.key.join(", ")}]`,
      `Ranks: [${this.ranks.join(", ")}]`,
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
      headerCols.push(`Col ${c} (k=${this.key[c]}, r=${this.ranks[c]})`.padStart(18, " "));
    }
    lines.push(headerCols.join(" | "));
    lines.push("-".repeat(lines[lines.length - 1]!.length));

    // Build grid rows
    for (let r = 0; r < rows; r++) {
      const rowCols = [`Row ${r}`.padEnd(9, " ")];
      for (let c = 0; c < W; c++) {
        const idx = r * W + c;
        if (idx < N) {
          rowCols.push(String(vector[idx]).padStart(18, " "));
        } else {
          rowCols.push("  -   ".padStart(18, " "));
        }
      }
      lines.push(rowCols.join(" | "));
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding column indices in rank readout order.
   *
   * @returns Generator yielding column indices.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.width; i++) {
      yield this.columnOrder[i]!;
    }
  }
}
