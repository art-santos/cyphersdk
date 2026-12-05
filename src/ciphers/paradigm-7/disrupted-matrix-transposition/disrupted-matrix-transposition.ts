/**
 * @file disrupted-matrix-transposition.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/disrupted-matrix-transposition
 * @description
 * Pure functional, deterministic implementation of the Disrupted Matrix Transposition Quad
 * (Übchi / Rasterschlüssel 44), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundation:
 * - Disrupted Matrix Transposition: Arranges plaintext numerical vectors into a 2D matrix of dimensions $R \times C$,
 *   skipping designated inactive cells $(r, c) \in \text{Mask}_{forbidden}$.
 * - Primary Transformation Formula:
 *   $$\text{Fill}(M, P) \quad \text{skipping } (r, c) \in \text{Mask}_{forbidden}$$
 * - Column Permutation Readout:
 *   Filled cells are read out column-by-column in the order defined by rank-sorting the key vector:
 *   $$C = \text{Concat}_{k \in \text{RankSort}(K)}(\{ M[r, k] \mid (r, k) \text{ is filled active cell} \})$$
 * - Inversion & Decryption:
 *   Reconstructs the set of filled active cells $S_{filled}$ from message length $N$, assigns ciphertext
 *   elements to columns in key order, and reads back in row-major active cell order.
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  DisruptedMatrixConfig,
  EncryptResult,
  DecryptResult,
  DisruptedMatrixTranspositionInterface,
} from "./disrupted-matrix-transposition.types.ts";

/**
 * Type guard validating if an unknown input matches the DisruptedMatrixConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to DisruptedMatrixConfig.
 */
function isConfigObject(value: unknown): value is DisruptedMatrixConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "key" in value &&
    "forbiddenCells" in value &&
    "rows" in value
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
 * Validates matrix dimensions $rows$ and $cols$.
 *
 * @param rows Number of rows in matrix grid.
 * @param cols Number of columns in matrix grid.
 * @param keyLength Length of key array.
 * @throws {MatrixDimensionError} If rows or cols are non-integer, <= 0, or if cols !== keyLength.
 */
function validateDimensions(rows: unknown, cols: unknown, keyLength: number): { rows: number; cols: number } {
  if (
    typeof rows !== "number" ||
    !Number.isFinite(rows) ||
    !Number.isInteger(rows) ||
    rows <= 0
  ) {
    throw new MatrixDimensionError({
      message: `Rows must be a positive integer, received ${String(rows)}`,
      expectedRows: 1,
      actualRows: typeof rows === "number" && Number.isFinite(rows) ? rows : 0,
    });
  }

  if (
    typeof cols !== "number" ||
    !Number.isFinite(cols) ||
    !Number.isInteger(cols) ||
    cols <= 0
  ) {
    throw new MatrixDimensionError({
      message: `Cols must be a positive integer, received ${String(cols)}`,
      expectedCols: 1,
      actualCols: typeof cols === "number" && Number.isFinite(cols) ? cols : 0,
    });
  }

  if (cols !== keyLength) {
    throw new MatrixDimensionError({
      message: `Matrix columns (${cols}) must match key length (${keyLength})`,
      expectedCols: cols,
      actualCols: keyLength,
    });
  }

  return { rows, cols };
}

/**
 * Validates, deduplicates, and extracts forbidden cell coordinates.
 *
 * @param forbiddenCells Candidate array of [row, col] coordinates.
 * @param rows Total row count.
 * @param cols Total column count.
 * @returns Deduplicated, frozen array of forbidden coordinates.
 * @throws {MatrixDimensionError} If forbiddenCells is not an array or contains out-of-bounds coords.
 * @throws {UnmappedNumberError} If any coordinate element is non-finite or non-integer.
 */
function validateForbiddenCells(
  forbiddenCells: unknown,
  rows: number,
  cols: number
): readonly (readonly [number, number])[] {
  if (!Array.isArray(forbiddenCells)) {
    throw new MatrixDimensionError({
      message: `forbiddenCells must be an array, received ${String(forbiddenCells)}`,
      expectedRows: 0,
      actualRows: 0,
    });
  }

  const seen = new Set<string>();
  const validated: Array<readonly [number, number]> = [];

  for (let i = 0; i < forbiddenCells.length; i++) {
    const item = forbiddenCells[i];
    if (!Array.isArray(item) || item.length !== 2) {
      throw new MatrixDimensionError({
        message: `forbiddenCells element at index ${i} must be a [row, col] tuple, received ${String(item)}`,
        expectedCols: 2,
        actualCols: Array.isArray(item) ? item.length : 0,
      });
    }

    const [r, c] = item;
    if (typeof r !== "number" || !Number.isFinite(r) || !Number.isInteger(r)) {
      throw new UnmappedNumberError({
        message: `Forbidden row coordinate at index ${i} must be a finite integer, received ${String(r)}`,
        value: typeof r === "number" && Number.isFinite(r) ? r : 0,
        alphabetName: "MatrixRow",
      });
    }

    if (typeof c !== "number" || !Number.isFinite(c) || !Number.isInteger(c)) {
      throw new UnmappedNumberError({
        message: `Forbidden col coordinate at index ${i} must be a finite integer, received ${String(c)}`,
        value: typeof c === "number" && Number.isFinite(c) ? c : 0,
        alphabetName: "MatrixCol",
      });
    }

    if (r < 0 || r >= rows || c < 0 || c >= cols) {
      throw new MatrixDimensionError({
        message: `Forbidden cell (${r}, ${c}) is out of bounds for matrix dimensions ${rows}x${cols}`,
        expectedRows: rows,
        actualRows: r,
        expectedCols: cols,
        actualCols: c,
      });
    }

    const key = `${r},${c}`;
    if (!seen.has(key)) {
      seen.add(key);
      validated.push(Object.freeze([r, c]));
    }
  }

  const totalCells = rows * cols;
  if (validated.length >= totalCells) {
    throw new MatrixDimensionError({
      message: `All ${totalCells} cells are designated as forbidden; matrix must have at least one active cell`,
      expectedRows: rows,
      actualRows: 0,
    });
  }

  return Object.freeze(validated);
}

/**
 * Validates and extracts the quotient ring modulus parameter.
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
 * Disrupted Matrix Transposition Quad (Übchi / Rasterschlüssel 44).
 *
 * Encapsulates deterministic geometric matrix transposition where plaintext vectors
 * are filled row-by-row into an $R \times C$ matrix skipping designated forbidden cells:
 * $$\text{Fill}(M, P) \quad \text{skipping } (r, c) \in \text{Mask}_{forbidden}$$
 * and read out column-by-column in the order of $\text{RankSort}(K)$.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { DisruptedMatrixTransposition } from "./disrupted-matrix-transposition.ts";
 *
 * const cipher = new DisruptedMatrixTransposition({
 *   key: [3, 1, 4, 2],
 *   forbiddenCells: [[0, 1], [1, 2], [2, 0]],
 *   rows: 3,
 *   cols: 4
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class DisruptedMatrixTransposition
  implements DisruptedMatrixTranspositionInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: DisruptedMatrixConfig;

  /**
   * Immutable numerical transposition key vector.
   */
  readonly key: readonly number[];

  /**
   * Immutable collection of forbidden cell coordinates $(r, c)$.
   */
  readonly forbiddenCells: readonly (readonly [number, number])[];

  /**
   * Total row count $R \ge 1$ of the transposition matrix.
   */
  readonly rows: number;

  /**
   * Total column count $C \ge 1$ of the transposition matrix.
   */
  readonly cols: number;

  /**
   * Alias for `cols`, indicating the matrix width.
   */
  readonly width: number;

  /**
   * Alias for `rows`, indicating the matrix height.
   */
  readonly height: number;

  /**
   * Total count of usable active cells in the matrix: $(R \times C) - |\text{Mask}_{forbidden}|$.
   */
  readonly activeCellCount: number;

  /**
   * Resolved zero-indexed column readout permutation sequence derived via $\text{RankSort}(K)$.
   */
  readonly columnOrder: readonly number[];

  /**
   * Resolved flag indicating whether trailing active cells are padded to capacity.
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
   * Internal precomputed lookup table indicating whether cell (r, c) is forbidden.
   */
  private readonly forbiddenMask: ReadonlyArray<ReadonlyArray<boolean>>;

  /**
   * Internal sequence of active cell coordinates in row-major fill order.
   */
  private readonly activeCells: ReadonlyArray<readonly [number, number]>;

  /**
   * Instantiates a new DisruptedMatrixTransposition cipher instance via configuration record.
   *
   * @param config Configuration options record.
   *
   * @example
   * ```typescript
   * const cipher = new DisruptedMatrixTransposition({
   *   key: [3, 1, 4, 2],
   *   forbiddenCells: [[0, 1], [1, 2], [2, 0]],
   *   rows: 3,
   *   cols: 4
   * });
   * ```
   */
  constructor(config: DisruptedMatrixConfig);

  /**
   * Instantiates a new DisruptedMatrixTransposition cipher instance via positional parameters.
   *
   * @param key Transposition key vector ($|K| \ge 1$).
   * @param forbiddenCells Designated forbidden cell coordinate pairs (defaults to empty array).
   * @param rows Matrix row count ($R \ge 1$).
   * @param cols Matrix column count ($C \ge 1$, defaults to key.length).
   * @param padNulls Whether to pad unfilled active cells to capacity (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new DisruptedMatrixTransposition([3, 1, 2], [[0, 0]], 2, 3);
   * ```
   */
  constructor(
    key: readonly number[],
    forbiddenCells?: readonly (readonly [number, number])[],
    rows?: number,
    cols?: number,
    padNulls?: boolean,
    nullValue?: number,
    modulus?: number
  );

  /**
   * Universal constructor implementation.
   *
   * @param configOrKey Configuration record or numerical key vector.
   * @param maybeForbiddenCells Optional forbidden cells if positional parameters are passed.
   * @param maybeRows Optional row count if positional parameters are passed.
   * @param maybeCols Optional col count if positional parameters are passed.
   * @param maybePadNulls Optional padNulls if positional parameters are passed.
   * @param maybeNullValue Optional nullValue if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   */
  constructor(
    configOrKey: DisruptedMatrixConfig | readonly number[],
    maybeForbiddenCells?: readonly (readonly [number, number])[],
    maybeRows?: number,
    maybeCols?: number,
    maybePadNulls?: boolean,
    maybeNullValue?: number,
    maybeModulus?: number
  ) {
    let rawKey: unknown;
    let rawForbidden: unknown;
    let rawRows: unknown;
    let rawCols: unknown;
    let rawPadNulls: boolean | undefined;
    let rawNullValue: number | undefined;
    let rawModulus: number | undefined;

    if (isConfigObject(configOrKey)) {
      rawKey = configOrKey.key;
      rawForbidden = configOrKey.forbiddenCells;
      rawRows = configOrKey.rows;
      rawCols = configOrKey.cols;
      rawPadNulls = configOrKey.padNulls;
      rawNullValue = configOrKey.nullValue;
      rawModulus = configOrKey.modulus;
    } else if (Array.isArray(configOrKey)) {
      rawKey = configOrKey;
      rawForbidden = maybeForbiddenCells;
      rawRows = maybeRows;
      rawCols = maybeCols !== undefined ? maybeCols : configOrKey.length;
      rawPadNulls = maybePadNulls;
      rawNullValue = maybeNullValue;
      rawModulus = maybeModulus;
    } else {
      throw new MatrixDimensionError({
        message: "Configuration must be an object with 'key', 'forbiddenCells', and 'rows', or positional parameters",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const validatedKey = validateKey(rawKey);
    const { rows, cols } = validateDimensions(rawRows, rawCols, validatedKey.length);
    const validatedForbidden = validateForbiddenCells(rawForbidden, rows, cols);
    const resolvedModulus = validateModulus(rawModulus);
    const resolvedPadNulls = rawPadNulls === true;
    const resolvedNullValue = validateNullValue(rawNullValue, resolvedModulus);
    const resolvedColumnOrder = computeRankSort(validatedKey);

    // Build boolean forbidden mask
    const mask: boolean[][] = Array.from({ length: rows }, () =>
      new Array<boolean>(cols).fill(false)
    );
    for (const [r, c] of validatedForbidden) {
      mask[r]![c] = true;
    }

    // Build active cell list in row-major order
    const activeList: Array<readonly [number, number]> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!mask[r]![c]) {
          activeList.push(Object.freeze([r, c]));
        }
      }
    }

    this.key = validatedKey;
    this.forbiddenCells = validatedForbidden;
    this.rows = rows;
    this.cols = cols;
    this.width = cols;
    this.height = rows;
    this.activeCellCount = activeList.length;
    this.columnOrder = resolvedColumnOrder;
    this.padNulls = resolvedPadNulls;
    this.nullValue = resolvedNullValue;
    this.modulus = resolvedModulus;
    this.forbiddenMask = Object.freeze(mask.map((row) => Object.freeze(row)));
    this.activeCells = Object.freeze(activeList);

    this.config = Object.freeze({
      key: validatedKey,
      forbiddenCells: validatedForbidden,
      rows,
      cols,
      padNulls: resolvedPadNulls,
      nullValue: resolvedNullValue,
      modulus: resolvedModulus,
    });
  }

  /**
   * Static factory method to instantiate a new DisruptedMatrixTransposition cipher from a config record.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated DisruptedMatrixTransposition instance.
   *
   * @example
   * ```typescript
   * const cipher = DisruptedMatrixTransposition.create({
   *   key: [3, 1, 4, 2],
   *   forbiddenCells: [[0, 1]],
   *   rows: 3,
   *   cols: 4
   * });
   * ```
   */
  static create(config: DisruptedMatrixConfig): DisruptedMatrixTransposition;

  /**
   * Static factory method to instantiate a new DisruptedMatrixTransposition cipher via positional parameters.
   *
   * @param key Transposition key vector ($|K| \ge 1$).
   * @param forbiddenCells Designated forbidden cell coordinate pairs (defaults to empty array).
   * @param rows Matrix row count ($R \ge 1$).
   * @param cols Matrix column count ($C \ge 1$, defaults to key.length).
   * @param padNulls Whether to pad unfilled active cells to capacity (defaults to false).
   * @param nullValue Null padding scalar (defaults to 0).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated DisruptedMatrixTransposition instance.
   *
   * @example
   * ```typescript
   * const cipher = DisruptedMatrixTransposition.create([3, 1, 2], [[0, 0]], 2, 3);
   * ```
   */
  static create(
    key: readonly number[],
    forbiddenCells?: readonly (readonly [number, number])[],
    rows?: number,
    cols?: number,
    padNulls?: boolean,
    nullValue?: number,
    modulus?: number
  ): DisruptedMatrixTransposition;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrKey Configuration record or numerical key vector.
   * @param maybeForbiddenCells Optional forbidden cells if positional parameters are passed.
   * @param maybeRows Optional row count if positional parameters are passed.
   * @param maybeCols Optional col count if positional parameters are passed.
   * @param maybePadNulls Optional padNulls if positional parameters are passed.
   * @param maybeNullValue Optional nullValue if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   * @returns Newly instantiated DisruptedMatrixTransposition instance.
   */
  static create(
    configOrKey: DisruptedMatrixConfig | readonly number[],
    maybeForbiddenCells?: readonly (readonly [number, number])[],
    maybeRows?: number,
    maybeCols?: number,
    maybePadNulls?: boolean,
    maybeNullValue?: number,
    maybeModulus?: number
  ): DisruptedMatrixTransposition {
    if (isConfigObject(configOrKey)) {
      return new DisruptedMatrixTransposition(configOrKey);
    }
    return new DisruptedMatrixTransposition(
      configOrKey,
      maybeForbiddenCells,
      maybeRows,
      maybeCols,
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
   * @param n Input integer scalar.
   * @param m Ring modulus (defaults to 22).
   * @returns Canonical residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * DisruptedMatrixTransposition.safeMod(-1, 22); // Returns 21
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
   * 1. Validates vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. Places characters row-by-row into active cells of the $R \times C$ grid skipping $\text{Mask}_{forbidden}$.
   * 3. If `padNulls` is true, pads remaining active cells with `nullValue`.
   * 4. Reads out filled active cells column-by-column in the order defined by $\text{RankSort}(K)$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $R, C$ are grid dimensions and $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid allocation and output vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext length exceeds active cell capacity.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: validate vector, fill active cells row-major skipping forbidden, readout in columnOrder
    validateVector(plaintext, "plaintext");

    const N = plaintext.length;
    if (N === 0) {
      return Object.freeze([]);
    }

    if (N > this.activeCellCount) {
      throw new MatrixDimensionError({
        message: `Plaintext length ${N} exceeds active cell capacity ${this.activeCellCount} of ${this.rows}x${this.cols} matrix`,
        expectedRows: this.rows,
        actualRows: N,
      });
    }

    const effectiveLength = this.padNulls ? this.activeCellCount : N;
    const grid: number[][] = Array.from({ length: this.rows }, () =>
      new Array<number>(this.cols).fill(-1)
    );

    // Fill active cells row-by-row
    for (let i = 0; i < effectiveLength; i++) {
      const [r, c] = this.activeCells[i]!;
      const val = i < N ? this.safeMod(plaintext[i]!) : this.nullValue;
      grid[r]![c] = val;
    }

    // Readout column-by-column in columnOrder
    const result = new Array<number>(effectiveLength);
    let outIdx = 0;

    for (let i = 0; i < this.cols; i++) {
      const c = this.columnOrder[i]!;
      for (let r = 0; r < this.rows; r++) {
        const val = grid[r]![c]!;
        if (val !== -1) {
          result[outIdx++] = val;
        }
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Rule:
   * 1. Validates ciphertext vector and checks length against active cell capacity.
   * 2. Determines the set of active cells that were filled based on ciphertext length $N$.
   * 3. Allocates ciphertext segments to columns in sorted order $\text{RankSort}(K)$.
   * 4. Reconstructs plaintext in row-major active cell order.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $R, C$ are grid dimensions and $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid allocation and output vector.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext length exceeds capacity or violates padding invariants.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    // IMPLEMENTER INSTRUCTIONS: validate vector, allocate ciphertext to filled cells in columnOrder, read row-major
    validateVector(ciphertext, "ciphertext");

    const N = ciphertext.length;
    if (N === 0) {
      return Object.freeze([]);
    }

    if (N > this.activeCellCount) {
      throw new MatrixDimensionError({
        message: `Ciphertext length ${N} exceeds active cell capacity ${this.activeCellCount} of ${this.rows}x${this.cols} matrix`,
        expectedRows: this.rows,
        actualRows: N,
      });
    }

    if (this.padNulls && N !== this.activeCellCount) {
      throw new MatrixDimensionError({
        message: `Ciphertext length ${N} must equal active cell capacity ${this.activeCellCount} when padNulls is enabled`,
        expectedRows: this.activeCellCount,
        actualRows: N,
      });
    }

    // Set of filled cells
    const filledSet = new Set<string>();
    for (let i = 0; i < N; i++) {
      const [r, c] = this.activeCells[i]!;
      filledSet.add(`${r},${c}`);
    }

    const grid: number[][] = Array.from({ length: this.rows }, () =>
      new Array<number>(this.cols).fill(-1)
    );

    // Populate grid in columnOrder
    let cipherIdx = 0;
    for (let i = 0; i < this.cols; i++) {
      const c = this.columnOrder[i]!;
      for (let r = 0; r < this.rows; r++) {
        if (filledSet.has(`${r},${c}`)) {
          grid[r]![c] = this.safeMod(ciphertext[cipherIdx++]!);
        }
      }
    }

    // Readout in row-major active cell order
    const result = new Array<number>(N);
    for (let i = 0; i < N; i++) {
      const [r, c] = this.activeCells[i]!;
      result[i] = grid[r]![c]!;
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
   * @param index Column readout rank index (negative indices count backwards from cols).
   * @returns Column index in $[0, cols - 1]$ or undefined if out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // First column in readout sequence
   * cipher.at(-1); // Last column in readout sequence
   * ```
   */
  at(index: number): number | undefined {
    const len = this.cols;
    const resolved = index < 0 ? len + index : index;
    if (resolved < 0 || resolved >= len) {
      return undefined;
    }
    return this.columnOrder[resolved];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "DisruptedMatrixTransposition(rows=3, cols=4, activeCells=9, modulus=22)".
   */
  toString(): string {
    return `DisruptedMatrixTransposition(rows=${this.rows}, cols=${this.cols}, activeCells=${this.activeCellCount}, modulus=${this.modulus})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing key, forbiddenCells, rows, cols, columnOrder, activeCellCount, padNulls, nullValue, and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      key: [...this.key],
      forbiddenCells: this.forbiddenCells.map((cell) => [...cell]),
      rows: this.rows,
      cols: this.cols,
      columnOrder: [...this.columnOrder],
      activeCellCount: this.activeCellCount,
      padNulls: this.padNulls,
      nullValue: this.nullValue,
      modulus: this.modulus,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the disrupted transposition matrix.
   *
   * @param vector Optional vector to display packed into active matrix cells.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `DisruptedMatrixTransposition (rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`,
      `Key: [${this.key.join(", ")}]`,
      `Column Order: [${this.columnOrder.join(", ")}]`,
      `Forbidden Cells: [${this.forbiddenCells.map(([r, c]) => `(${r}, ${c})`).join(", ")}]`,
      `Active Cells: ${this.activeCellCount}`,
    ];

    const R = this.rows;
    const C = this.cols;

    // Build header row
    const headerCols = ["Row \\ Col"];
    for (let c = 0; c < C; c++) {
      headerCols.push(`Col ${c} (k=${this.key[c]})`.padStart(14, " "));
    }
    lines.push(headerCols.join(" | "));
    lines.push("-".repeat(lines[lines.length - 1]!.length));

    // Map vector elements to active cells if vector provided
    const cellValues: Map<string, number> = new Map();
    if (vector && vector.length > 0) {
      const N = Math.min(vector.length, this.activeCellCount);
      for (let i = 0; i < N; i++) {
        const [r, c] = this.activeCells[i]!;
        cellValues.set(`${r},${c}`, vector[i]!);
      }
    }

    // Build grid rows
    for (let r = 0; r < R; r++) {
      const rowCols = [`Row ${r}`.padEnd(9, " ")];
      for (let c = 0; c < C; c++) {
        if (this.forbiddenMask[r]![c]) {
          rowCols.push("[FORBID]".padStart(14, " "));
        } else {
          const key = `${r},${c}`;
          if (cellValues.has(key)) {
            rowCols.push(String(cellValues.get(key)).padStart(14, " "));
          } else {
            rowCols.push("  .   ".padStart(14, " "));
          }
        }
      }
      lines.push(rowCols.join(" | "));
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding column indices in permutation readout order $[k_0, k_1, \dots, k_{C-1}]$.
   *
   * @returns Generator yielding column indices.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.cols; i++) {
      yield this.columnOrder[i]!;
    }
  }
}
