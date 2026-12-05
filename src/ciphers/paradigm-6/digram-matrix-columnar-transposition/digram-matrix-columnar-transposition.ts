import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  CoordinatePair,
  DigramMatrixColumnarConfig,
  DigramMatrixColumnarTranspositionInterface,
  EncryptResult,
  DecryptResult,
} from "./digram-matrix-columnar-transposition.types.ts";

/**
 * Type guard validating if an input value is a DigramMatrixColumnarConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value conforms to DigramMatrixColumnarConfig.
 */
function isConfigObject(value: unknown): value is DigramMatrixColumnarConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "grid" in value &&
    "headers" in value &&
    "transpositionKey" in value
  );
}

/**
 * Pure deterministic implementation of Digram Matrix Columnar Transposition Quad (ADFGVX Cipher).
 *
 * Mathematical Principles:
 * The ADFGVX cipher combines Polybius square coordinate fractionation with keyed columnar transposition.
 * It operates in two sequential stages:
 * 1. 2D Coordinate Fractionation:
 *    Each plaintext character scalar $p_i$ is mapped to its Cartesian grid position $(r_i, c_i)$ where
 *    $\mathcal{G}[r_i, c_i] = p_i$. It fractionates into a digram of coordinate header symbols:
 *    $$p_i \mapsto (H_{r_i}, H_{c_i})$$
 *    For vector $\mathbf{p} = (p_0, \dots, p_{N-1})$, this produces a stream of length $2N$:
 *    $$\mathbf{D} = (H_{r_0}, H_{c_0}, H_{r_1}, H_{c_1}, \dots, H_{r_{N-1}}, H_{c_{N-1}})$$
 *
 * 2. Keyed Columnar Transposition:
 *    The fractionated digram stream $\mathbf{D}$ is packed row-by-row into a matrix of width $W = |\mathbf{k}|$.
 *    The columns are then read out sequentially in ascending order of the key values $\mathbf{k}$:
 *    $$\mathbf{c} = \text{Concat}_{j \in \text{RankSort}(\mathbf{k})}(\text{Matrix}[:, j])$$
 *
 * Inversion (Decryption):
 * The column lengths are computed from ciphertext length $M = 2N$ and key width $W$.
 * Columns are reconstructed from the sorted key order and read row-by-row to recover digrams $\mathbf{D}$.
 * Each consecutive header pair $(H_{r_i}, H_{c_i})$ is inverted via header lookup back to $\mathcal{G}[r_i, c_i] = p_i$.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Encryption Time: $O(N + W \log W)$ where $N$ is plaintext length and $W$ is key width.
 * - Decryption Time: $O(N + W \log W)$ where $N = \text{ciphertext.length} / 2$.
 * - Auxiliary Space: $O(N)$ for deeply frozen output arrays.
 *
 * @example
 * ```typescript
 * import { DigramMatrixColumnarTransposition } from "./digram-matrix-columnar-transposition.ts";
 *
 * const cipher = new DigramMatrixColumnarTransposition({
 *   grid: [
 *     [0, 1, 2],
 *     [3, 4, 5],
 *     [6, 7, 8],
 *   ],
 *   headers: [0, 1, 2],
 *   transpositionKey: [2, 0, 1],
 * });
 *
 * const ciphertext = cipher.encrypt([4, 1]);
 * const decrypted = cipher.decrypt(ciphertext); // [4, 1]
 * ```
 */
export class DigramMatrixColumnarTransposition
  implements
    DigramMatrixColumnarTranspositionInterface,
    Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: DigramMatrixColumnarConfig;

  /**
   * Number of rows in the coordinate grid ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Number of columns in the coordinate grid ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Deeply frozen array of distinct header coordinate symbols.
   */
  readonly headers: readonly number[];

  /**
   * Deeply frozen array of transposition key elements.
   */
  readonly transpositionKey: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly modulus: number;

  /**
   * Deeply frozen immutable 2D coordinate grid matrix.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Internal fast reverse lookup index: character scalar -> [row, col].
   */
  private readonly charToCoord: Map<number, CoordinatePair>;

  /**
   * Internal fast lookup index: header symbol -> index in headers array.
   */
  private readonly headerToIndex: Map<number, number>;

  /**
   * Cached array of column indices sorted stably by transpositionKey values.
   */
  private readonly sortedKeyIndices: readonly number[];

  /**
   * Instantiates a new DigramMatrixColumnarTransposition cipher from a configuration object.
   *
   * @param config Configuration record containing grid, headers, transpositionKey, and optional rows, cols, modulus.
   */
  constructor(config: DigramMatrixColumnarConfig);

  /**
   * Instantiates a new DigramMatrixColumnarTransposition cipher directly from positional parameters.
   *
   * @param grid 2D array of character scalars.
   * @param headers Array of distinct coordinate header symbols.
   * @param transpositionKey Array of transposition key values defining width and column ordering.
   * @param rows Optional declared row dimension.
   * @param cols Optional declared column dimension.
   * @param modulus Optional modular ring order (defaults to 22).
   */
  constructor(
    grid: readonly (readonly number[])[],
    headers: readonly number[],
    transpositionKey: readonly number[],
    rows?: number,
    cols?: number,
    modulus?: number
  );

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrGrid Configuration record or 2D grid array.
   * @param maybeHeaders Optional headers array when using positional arguments.
   * @param maybeKey Optional transpositionKey array when using positional arguments.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @throws {MatrixDimensionError} If grid is empty, ragged, or dimensions mismatch.
   * @throws {VectorDimensionMismatchError} If headers or transpositionKey are empty or invalid.
   * @throws {InvalidModulusError} If modulus < 2.
   * @throws {UnmappedNumberError} If any grid cell, header, or key element is non-integer or non-finite.
   */
  constructor(
    configOrGrid:
      | DigramMatrixColumnarConfig
      | readonly (readonly number[])[],
    maybeHeaders?: readonly number[],
    maybeKey?: readonly number[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ) {
    let rawGrid: readonly (readonly number[])[];
    let rawHeaders: readonly number[] | undefined;
    let rawKey: readonly number[] | undefined;
    let rawRows: number | undefined;
    let rawCols: number | undefined;
    let rawModulus: number;

    if (isConfigObject(configOrGrid)) {
      rawGrid = configOrGrid.grid;
      rawHeaders = configOrGrid.headers;
      rawKey = configOrGrid.transpositionKey;
      rawRows = configOrGrid.rows;
      rawCols = configOrGrid.cols;
      rawModulus = configOrGrid.modulus ?? 22;
    } else if (Array.isArray(configOrGrid)) {
      rawGrid = configOrGrid;
      rawHeaders = maybeHeaders;
      rawKey = maybeKey;
      rawRows = maybeRows;
      rawCols = maybeCols;
      rawModulus = maybeModulus ?? 22;
    } else {
      throw new MatrixDimensionError({
        message: "Grid configuration must be an object or a 2D array",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    // Validate modulus
    if (
      typeof rawModulus !== "number" ||
      !Number.isFinite(rawModulus) ||
      !Number.isInteger(rawModulus) ||
      rawModulus < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof rawModulus === "number" && Number.isFinite(rawModulus)
            ? rawModulus
            : 0,
        message: `Modulus must be an integer >= 2, received ${String(rawModulus)}`,
      });
    }

    // Validate grid is non-empty array
    if (!Array.isArray(rawGrid) || rawGrid.length === 0) {
      throw new MatrixDimensionError({
        message: "Grid must be a non-empty 2D array",
        expectedRows: 1,
        actualRows: Array.isArray(rawGrid) ? rawGrid.length : 0,
      });
    }

    const actualRows = rawGrid.length;
    const firstRow = rawGrid[0];
    if (!Array.isArray(firstRow) || firstRow.length === 0) {
      throw new MatrixDimensionError({
        message: "Grid rows must be non-empty arrays",
        expectedCols: 1,
        actualCols: Array.isArray(firstRow) ? firstRow.length : 0,
      });
    }
    const actualCols = firstRow.length;

    // Validate declared rows
    const resolvedRows = rawRows ?? actualRows;
    if (
      typeof resolvedRows !== "number" ||
      !Number.isFinite(resolvedRows) ||
      !Number.isInteger(resolvedRows) ||
      resolvedRows <= 0
    ) {
      throw new MatrixDimensionError({
        message: `Row count must be a positive integer, received ${String(resolvedRows)}`,
        expectedRows: 1,
        actualRows:
          typeof resolvedRows === "number" && Number.isFinite(resolvedRows)
            ? resolvedRows
            : 0,
      });
    }
    if (resolvedRows !== actualRows) {
      throw new MatrixDimensionError({
        message: `Declared rows ${resolvedRows} does not match actual grid row count ${actualRows}`,
        expectedRows: resolvedRows,
        actualRows,
      });
    }

    // Validate declared cols
    const resolvedCols = rawCols ?? actualCols;
    if (
      typeof resolvedCols !== "number" ||
      !Number.isFinite(resolvedCols) ||
      !Number.isInteger(resolvedCols) ||
      resolvedCols <= 0
    ) {
      throw new MatrixDimensionError({
        message: `Column count must be a positive integer, received ${String(resolvedCols)}`,
        expectedCols: 1,
        actualCols:
          typeof resolvedCols === "number" && Number.isFinite(resolvedCols)
            ? resolvedCols
            : 0,
      });
    }
    if (resolvedCols !== actualCols) {
      throw new MatrixDimensionError({
        message: `Declared cols ${resolvedCols} does not match actual grid column count ${actualCols}`,
        expectedCols: resolvedCols,
        actualCols,
      });
    }

    // Validate and clone grid
    const clonedGrid: (readonly number[])[] = [];
    const charToCoordMap = new Map<number, CoordinatePair>();

    for (let r = 0; r < actualRows; r++) {
      const row = rawGrid[r];
      if (!Array.isArray(row)) {
        throw new MatrixDimensionError({
          message: `Grid row ${r} must be an array`,
          expectedRows: actualRows,
          actualRows: r,
        });
      }
      if (row.length !== actualCols) {
        throw new MatrixDimensionError({
          message: `Grid row ${r} length ${row.length} does not match expected column count ${actualCols}`,
          expectedCols: actualCols,
          actualCols: row.length,
        });
      }

      const clonedRow: number[] = new Array(actualCols);
      for (let c = 0; c < actualCols; c++) {
        const val = row[c];
        if (
          typeof val !== "number" ||
          !Number.isFinite(val) ||
          !Number.isInteger(val)
        ) {
          throw new UnmappedNumberError({
            value: typeof val === "number" && Number.isFinite(val) ? val : NaN,
            message: `Grid cell at [${r}, ${c}] must be a finite integer, received ${String(val)}`,
            alphabetName: "Hebrew",
          });
        }
        clonedRow[c] = val;

        const coord: CoordinatePair = Object.freeze([r, c]);
        if (!charToCoordMap.has(val)) {
          charToCoordMap.set(val, coord);
        }
      }
      clonedGrid.push(Object.freeze(clonedRow));
    }

    // Validate headers
    if (!Array.isArray(rawHeaders) || rawHeaders.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(rawHeaders) ? rawHeaders.length : 0,
        message: "Headers must be a non-empty array",
      });
    }

    if (rawHeaders.length < actualRows || rawHeaders.length < actualCols) {
      throw new MatrixDimensionError({
        message: `Headers length (${rawHeaders.length}) is insufficient for grid dimensions ${actualRows}x${actualCols}`,
        expectedRows: Math.max(actualRows, actualCols),
        actualRows: rawHeaders.length,
      });
    }

    const clonedHeaders: number[] = new Array(rawHeaders.length);
    const headerToIndexMap = new Map<number, number>();

    for (let i = 0; i < rawHeaders.length; i++) {
      const h = rawHeaders[i];
      if (
        typeof h !== "number" ||
        !Number.isFinite(h) ||
        !Number.isInteger(h)
      ) {
        throw new UnmappedNumberError({
          value: typeof h === "number" && Number.isFinite(h) ? h : NaN,
          message: `Header symbol at index ${i} must be a finite integer, received ${String(h)}`,
          alphabetName: "Headers",
        });
      }
      if (headerToIndexMap.has(h)) {
        throw new VectorDimensionMismatchError({
          expectedLength: rawHeaders.length,
          actualLength: headerToIndexMap.size,
          message: `Header symbols must be distinct, duplicate found: ${h}`,
        });
      }
      headerToIndexMap.set(h, i);
      clonedHeaders[i] = h;
    }

    // Validate transpositionKey
    if (!Array.isArray(rawKey) || rawKey.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(rawKey) ? rawKey.length : 0,
        message: "Transposition key must be a non-empty array",
      });
    }

    const clonedKey: number[] = new Array(rawKey.length);
    for (let i = 0; i < rawKey.length; i++) {
      const k = rawKey[i];
      if (
        typeof k !== "number" ||
        !Number.isFinite(k) ||
        !Number.isInteger(k)
      ) {
        throw new UnmappedNumberError({
          value: typeof k === "number" && Number.isFinite(k) ? k : NaN,
          message: `Transposition key element at index ${i} must be a finite integer, received ${String(k)}`,
          alphabetName: "TranspositionKey",
        });
      }
      clonedKey[i] = k;
    }

    // Compute stably sorted key indices for columnar transposition
    const keyWidth = clonedKey.length;
    const sortedIndices = Array.from({ length: keyWidth }, (_, i) => i).sort(
      (a, b) => clonedKey[a]! - clonedKey[b]!
    );

    this.rows = resolvedRows;
    this.cols = resolvedCols;
    this.modulus = rawModulus;
    this.grid = Object.freeze(clonedGrid);
    this.headers = Object.freeze(clonedHeaders);
    this.transpositionKey = Object.freeze(clonedKey);
    this.charToCoord = charToCoordMap;
    this.headerToIndex = headerToIndexMap;
    this.sortedKeyIndices = Object.freeze(sortedIndices);

    this.config = Object.freeze({
      grid: this.grid,
      headers: this.headers,
      transpositionKey: this.transpositionKey,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
    });
  }

  /**
   * Static factory method for instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh DigramMatrixColumnarTransposition instance.
   */
  static create(
    config: DigramMatrixColumnarConfig
  ): DigramMatrixColumnarTransposition;

  /**
   * Static factory method for instantiation via positional arguments.
   *
   * @param grid 2D array of character scalars.
   * @param headers Array of distinct coordinate header symbols.
   * @param transpositionKey Key defining column permutation and grid width.
   * @param rows Optional row dimension.
   * @param cols Optional column dimension.
   * @param modulus Optional modular ring order.
   * @returns Fresh DigramMatrixColumnarTransposition instance.
   */
  static create(
    grid: readonly (readonly number[])[],
    headers: readonly number[],
    transpositionKey: readonly number[],
    rows?: number,
    cols?: number,
    modulus?: number
  ): DigramMatrixColumnarTransposition;

  /**
   * Static factory implementation handling both config and positional overloads.
   *
   * @param configOrGrid Configuration record or grid array.
   * @param maybeHeaders Headers array when using positional arguments.
   * @param maybeKey Transposition key array when using positional arguments.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order.
   * @returns Fresh DigramMatrixColumnarTransposition instance.
   */
  static create(
    configOrGrid:
      | DigramMatrixColumnarConfig
      | readonly (readonly number[])[],
    maybeHeaders?: readonly number[],
    maybeKey?: readonly number[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ): DigramMatrixColumnarTransposition {
    if (isConfigObject(configOrGrid)) {
      return new DigramMatrixColumnarTransposition(configOrGrid);
    }
    return new DigramMatrixColumnarTransposition(
      configOrGrid,
      maybeHeaders!,
      maybeKey!,
      maybeRows,
      maybeCols,
      maybeModulus
    );
  }

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param value Real or integer number.
   * @param modulus Positive modulus base $m$ (defaults to 22).
   * @returns Positive residue in $[0, m - 1]$.
   */
  static safeMod(value: number, modulus = 22): number {
    return ((value % modulus) + modulus) % modulus;
  }

  /**
   * Computes the positive Euclidean modular residue using instance configured modulus.
   *
   * @param value Number to reduce.
   * @param modulus Optional overriding modulus base (defaults to this.modulus).
   * @returns Positive residue in $[0, modulus - 1]$.
   */
  safeMod(value: number, modulus = this.modulus): number {
    return DigramMatrixColumnarTransposition.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a transposed header coordinate stream.
   *
   * Transformation Process:
   * 1. Plaintext characters $p_i$ fractionate into coordinate header digrams $(H_{r_i}, H_{c_i})$.
   * 2. The digram stream of length $2N$ is packed row-by-row into a matrix of width $W = |\mathbf{k}|$.
   * 3. Columns are read out sequentially in sorted transposition key order.
   *
   * Complexity:
   * - Time Complexity: $O(N + W \log W)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(2N)$ auxiliary allocation for output.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed header coordinate scalars.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the grid.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20, 12]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Method implementation for encrypt.
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    // Step 1: Fractionation into coordinate header digrams
    const digramCount = len * 2;
    const digrams: number[] = new Array(digramCount);

    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      const [hRow, hCol] = this.projectCharacter(p);
      digrams[i * 2] = hRow;
      digrams[i * 2 + 1] = hCol;
    }

    // Step 2: Keyed Columnar Transposition
    const keyWidth = this.transpositionKey.length;
    const fullRows = Math.floor(digramCount / keyWidth);
    const remainder = digramCount % keyWidth;

    const output: number[] = new Array(digramCount);
    let outIdx = 0;

    for (let s = 0; s < keyWidth; s++) {
      const colIdx = this.sortedKeyIndices[s]!;
      const colLen = fullRows + (colIdx < remainder ? 1 : 0);
      for (let r = 0; r < colLen; r++) {
        output[outIdx++] = digrams[r * keyWidth + colIdx]!;
      }
    }

    return Object.freeze(output);
  }

  /**
   * Decrypts a transposed header coordinate stream back into plaintext character scalars.
   *
   * Inversion Process:
   * 1. Determine column lengths from ciphertext length $M$ and key width $W$.
   * 2. Partition ciphertext into columns in sorted key order.
   * 3. Read row-by-row to reconstruct original digram sequence $(H_{r_i}, H_{c_i})$.
   * 4. Invert each header pair back to grid cell $(r_i, c_i)$ and character scalar $p_i$.
   *
   * Complexity:
   * - Time Complexity: $O(N + W \log W)$ where $N = \text{ciphertext.length} / 2$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of serialized header pairs. Length must be even.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext length is odd.
   * @throws {UnmappedNumberError} If any header coordinate is unmapped or invalid.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Method implementation for decrypt.
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    if (len % 2 !== 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: len + 1,
        actualLength: len,
        message: `Ciphertext length must be even (pairs of header digrams), received length ${len}`,
      });
    }

    // Step 1: Inverse Columnar Transposition
    const keyWidth = this.transpositionKey.length;
    const fullRows = Math.floor(len / keyWidth);
    const remainder = len % keyWidth;

    const digrams: number[] = new Array(len);
    let inIdx = 0;

    for (let s = 0; s < keyWidth; s++) {
      const colIdx = this.sortedKeyIndices[s]!;
      const colLen = fullRows + (colIdx < remainder ? 1 : 0);
      for (let r = 0; r < colLen; r++) {
        digrams[r * keyWidth + colIdx] = ciphertext[inIdx++]!;
      }
    }

    // Step 2: Inverse Fractionation
    const plainLen = len / 2;
    const output: number[] = new Array(plainLen);

    for (let i = 0; i < plainLen; i++) {
      const hRow = digrams[i * 2]!;
      const hCol = digrams[i * 2 + 1]!;
      output[i] = this.invertHeaders(hRow, hCol);
    }

    return Object.freeze(output);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical coordinate stream.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 13, 20]);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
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
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Transposed header coordinate vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Projects a single character scalar to its coordinate header pair [headerRow, headerCol].
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen tuple [headerRow, headerCol].
   * @throws {UnmappedNumberError} If character is not a finite integer or not found in grid.
   *
   * @example
   * ```typescript
   * const [hRow, hCol] = cipher.projectCharacter(13);
   * ```
   */
  projectCharacter(
    char: number
  ): readonly [headerRow: number, headerCol: number] {
    if (
      typeof char !== "number" ||
      !Number.isFinite(char) ||
      !Number.isInteger(char)
    ) {
      throw new UnmappedNumberError({
        value: typeof char === "number" && Number.isFinite(char) ? char : NaN,
        message: `Plaintext character must be a finite integer, received ${String(char)}`,
        alphabetName: "Hebrew",
      });
    }

    let coord = this.charToCoord.get(char);

    // If not found directly and negative, attempt modular reduction
    if (!coord && char < 0) {
      const normalized = this.safeMod(char, this.modulus);
      coord = this.charToCoord.get(normalized);
    }

    if (!coord) {
      throw new UnmappedNumberError({
        value: char,
        message: `Character scalar ${char} is not mapped in the grid`,
        alphabetName: "Hebrew",
      });
    }

    const [r, c] = coord;
    const headerRow = this.headers[r]!;
    const headerCol = this.headers[c]!;

    return Object.freeze([headerRow, headerCol]);
  }

  /**
   * Inverts a coordinate header pair [headerRow, headerCol] back to its character scalar.
   *
   * @param headerRow Header symbol corresponding to row index.
   * @param headerCol Header symbol corresponding to column index.
   * @returns Character scalar residing at grid cell [r, c].
   * @throws {UnmappedNumberError} If header symbols are invalid or coordinate is out of bounds.
   *
   * @example
   * ```typescript
   * const val = cipher.invertHeaders(5, 3);
   * ```
   */
  invertHeaders(headerRow: number, headerCol: number): number {
    if (
      typeof headerRow !== "number" ||
      !Number.isFinite(headerRow) ||
      !Number.isInteger(headerRow)
    ) {
      throw new UnmappedNumberError({
        value:
          typeof headerRow === "number" && Number.isFinite(headerRow)
            ? headerRow
            : NaN,
        message: `Row header symbol must be a finite integer, received ${String(headerRow)}`,
        alphabetName: "Headers",
      });
    }

    if (
      typeof headerCol !== "number" ||
      !Number.isFinite(headerCol) ||
      !Number.isInteger(headerCol)
    ) {
      throw new UnmappedNumberError({
        value:
          typeof headerCol === "number" && Number.isFinite(headerCol)
            ? headerCol
            : NaN,
        message: `Column header symbol must be a finite integer, received ${String(headerCol)}`,
        alphabetName: "Headers",
      });
    }

    let r = this.headerToIndex.get(headerRow);
    if (r === undefined && headerRow < 0) {
      const norm = this.safeMod(headerRow, this.modulus);
      r = this.headerToIndex.get(norm);
    }

    let c = this.headerToIndex.get(headerCol);
    if (c === undefined && headerCol < 0) {
      const norm = this.safeMod(headerCol, this.modulus);
      c = this.headerToIndex.get(norm);
    }

    if (r === undefined) {
      throw new UnmappedNumberError({
        value: headerRow,
        message: `Header symbol ${headerRow} is not valid`,
        alphabetName: "Headers",
      });
    }

    if (c === undefined) {
      throw new UnmappedNumberError({
        value: headerCol,
        message: `Header symbol ${headerCol} is not valid`,
        alphabetName: "Headers",
      });
    }

    if (r >= this.rows || c >= this.cols) {
      throw new UnmappedNumberError({
        value: headerRow,
        message: `Header coordinate [${r}, ${c}] is out of bounds for grid dimensions ${this.rows}x${this.cols}`,
        alphabetName: "Headers",
      });
    }

    return this.grid[r]![c]!;
  }

  /**
   * Checks whether a character scalar is mapped in the grid.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in grid, false otherwise.
   */
  hasCharacter(char: number): boolean {
    if (
      typeof char !== "number" ||
      !Number.isFinite(char) ||
      !Number.isInteger(char)
    ) {
      return false;
    }

    if (this.charToCoord.has(char)) {
      return true;
    }
    if (char < 0) {
      const normalized = this.safeMod(char, this.modulus);
      return this.charToCoord.has(normalized);
    }
    return false;
  }

  /**
   * Checks whether a scalar is a recognized header symbol.
   *
   * @param header Header scalar to test.
   * @returns True if header exists in headers array, false otherwise.
   */
  hasHeader(header: number): boolean {
    if (
      typeof header !== "number" ||
      !Number.isFinite(header) ||
      !Number.isInteger(header)
    ) {
      return false;
    }

    if (this.headerToIndex.has(header)) {
      return true;
    }
    if (header < 0) {
      const normalized = this.safeMod(header, this.modulus);
      return this.headerToIndex.has(normalized);
    }
    return false;
  }

  /**
   * Retrieves grid row at given index with negative indexing support.
   *
   * @param index Row index (negative values count backwards from $R$).
   * @returns Row array or undefined if index is out of bounds.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Retrieves grid cell at (row, col) with negative indexing support.
   *
   * @param row Row index (negative values count backwards from $R$).
   * @param col Column index (negative values count backwards from $C$).
   * @returns Cell scalar value or undefined if out of bounds.
   */
  at(row: number, col: number): number | undefined;

  /**
   * Overloaded row or cell access implementation.
   *
   * @param row Row index (negative values count backwards from $R$).
   * @param col Optional column index (negative values count backwards from $C$).
   * @returns Row array, cell scalar, or undefined if out of bounds.
   */
  at(row: number, col?: number): readonly number[] | number | undefined {
    const resolvedRow = row < 0 ? this.rows + row : row;
    if (resolvedRow < 0 || resolvedRow >= this.rows) {
      return undefined;
    }
    const rowData = this.grid[resolvedRow];
    if (!rowData) {
      return undefined;
    }
    if (col === undefined) {
      return rowData;
    }
    const resolvedCol = col < 0 ? this.cols + col : col;
    if (resolvedCol < 0 || resolvedCol >= this.cols) {
      return undefined;
    }
    return rowData[resolvedCol];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "DigramMatrixColumnarTransposition(rows=6, cols=6, modulus=22, keyWidth=4)".
   */
  toString(): string {
    return `DigramMatrixColumnarTransposition(rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus}, keyWidth=${this.transpositionKey.length})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, grid, headers, and transpositionKey.
   */
  toJSON(): Record<string, unknown> {
    return {
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      grid: this.grid.map((r) => [...r]),
      headers: [...this.headers],
      transpositionKey: [...this.transpositionKey],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid with headers.
   *
   * Complexity:
   * - Time Complexity: $O(R \times C)$.
   * - Space Complexity: $O(R \times C)$ string output buffer.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const colHeaders = this.headers
      .slice(0, this.cols)
      .map((h) => h.toString().padStart(4, " "))
      .join(" ");
    const separator = "-".repeat(10 + this.cols * 5);
    const lines: string[] = [
      `DigramMatrixColumnarTransposition (rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus}, keyWidth=${this.transpositionKey.length})`,
      `Headers: [${this.headers.join(", ")}]`,
      `Transposition Key: [${this.transpositionKey.join(", ")}]`,
      `Row \\ Col | ${colHeaders}`,
      separator,
    ];

    for (let r = 0; r < this.rows; r++) {
      const rowHeader = (this.headers[r] ?? r).toString().padStart(8, " ");
      const rowCells = this.grid[r]!
        .map((val) => val.toString().padStart(4, " "))
        .join(" ");
      lines.push(`${rowHeader} | ${rowCells}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over grid rows.
   *
   * @returns Iterator yielding each row array in the grid.
   */
  [Symbol.iterator](): Iterator<readonly number[]> {
    return this.grid[Symbol.iterator]();
  }
}
