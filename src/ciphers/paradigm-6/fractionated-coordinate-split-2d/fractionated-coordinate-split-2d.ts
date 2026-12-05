import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  CoordinatePair,
  Fractionated2DConfig,
  FractionatedCoordinateSplit2DInterface,
  EncryptResult,
  DecryptResult,
} from "./fractionated-coordinate-split-2d.types.ts";

/**
 * Type guard validating if an input value is a Fractionated2DConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a valid configuration record.
 */
function isConfigObject(value: unknown): value is Fractionated2DConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "grid" in value &&
    "period" in value
  );
}

/**
 * Pure deterministic implementation of Fractionated Coordinate Split 2D Quad (Bifid Cipher).
 *
 * Mathematical Principles:
 * The Bifid Cipher (invented by Félix Delastelle c. 1901) is a classical fractionating cipher combining
 * Polybius square coordinate projection with block-based horizontal transposition. Plaintext characters
 * are converted into 2D Cartesian coordinates $(r_i, c_i)$, segmented into blocks of size $P$ (period),
 * serialized into a concatenated coordinate stream $[r_0, \dots, r_{L-1}, c_0, \dots, c_{L-1}]$, and
 * re-paired into new coordinates $[(r'_0, c'_0), \dots]$ to reconstruct ciphertext scalars.
 *
 * Forward Fractionation (Encryption):
 * For each block of length $L \le P$:
 * $$[p_0..p_{L-1}] \to \begin{pmatrix} r_0 & \dots & r_{L-1} \\ c_0 & \dots & c_{L-1} \end{pmatrix} \to [r_0..r_{L-1}, c_0..c_{L-1}] \to [p'_0..p'_{L-1}]$$
 *
 * Inverse Fractionation (Decryption):
 * For each block of length $L \le P$:
 * $$[p'_0..p'_{L-1}] \to [r'_0, c'_0, \dots, r'_{L-1}, c'_{L-1}] \to \begin{pmatrix} r_0 & \dots & r_{L-1} \\ c_0 & \dots & c_{L-1} \end{pmatrix} \to [p_0..p_{L-1}]$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Encryption Time: $O(N)$ where $N$ is vector length, via $O(1)$ coordinate map lookups.
 * - Decryption Time: $O(N)$ where $N$ is ciphertext vector length.
 * - Auxiliary Space: $O(N)$ for allocating deeply frozen output arrays.
 *
 * @example
 * ```typescript
 * import { FractionatedCoordinateSplit2D } from "./fractionated-coordinate-split-2d.ts";
 *
 * const cipher = new FractionatedCoordinateSplit2D({
 *   grid: [
 *     [1, 13, 20, 12],
 *     [11, 4, 14, 9],
 *     [0, 21, 5, 8],
 *     [2, 3, 6, 7],
 *   ],
 *   period: 4,
 * });
 *
 * const ciphertext = cipher.encrypt([1, 13, 20, 12]);
 * const decrypted = cipher.decrypt(ciphertext); // [1, 13, 20, 12]
 * ```
 */
export class FractionatedCoordinateSplit2D
  implements FractionatedCoordinateSplit2DInterface, Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: Fractionated2DConfig;

  /**
   * Period block size $P$ for coordinate fractionation grouping ($P \ge 1$).
   */
  readonly period: number;

  /**
   * Number of rows in the coordinate grid ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Number of columns in the coordinate grid ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly modulus: number;

  /**
   * Deeply frozen immutable 2D grid matrix.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Internal fast reverse lookup index: scalar -> coordinate pair.
   */
  private readonly charToCoord: Map<number, CoordinatePair>;

  /**
   * Instantiates a new FractionatedCoordinateSplit2D cipher from a configuration object.
   *
   * @param config Configuration options record containing grid, period, and optional rows, cols, modulus.
   */
  constructor(config: Fractionated2DConfig);

  /**
   * Instantiates a new FractionatedCoordinateSplit2D cipher directly from positional parameters.
   *
   * @param grid 2D array of character scalars.
   * @param period Fractionation period block size.
   * @param rows Optional declared row count.
   * @param cols Optional declared column count.
   * @param modulus Optional modular quotient ring order (defaults to 22).
   */
  constructor(
    grid: readonly (readonly number[])[],
    period: number,
    rows?: number,
    cols?: number,
    modulus?: number
  );

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrGrid Configuration record or 2D grid array.
   * @param maybePeriod Period block size when using positional arguments.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @throws {MatrixDimensionError} If grid is empty, ragged, non-square, or dimensions mismatch.
   * @throws {VectorDimensionMismatchError} If period is not a positive integer.
   * @throws {InvalidModulusError} If modulus < 2.
   * @throws {UnmappedNumberError} If any grid cell is non-integer or non-finite.
   */
  constructor(
    configOrGrid:
      | Fractionated2DConfig
      | readonly (readonly number[])[],
    maybePeriod?: number,
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ) {
    let rawGrid: readonly (readonly number[])[];
    let rawPeriod: number | undefined;
    let rawRows: number | undefined;
    let rawCols: number | undefined;
    let rawModulus: number;

    if (isConfigObject(configOrGrid)) {
      rawGrid = configOrGrid.grid;
      rawPeriod = configOrGrid.period;
      rawRows = configOrGrid.rows;
      rawCols = configOrGrid.cols;
      rawModulus = configOrGrid.modulus ?? 22;
    } else if (Array.isArray(configOrGrid)) {
      rawGrid = configOrGrid;
      rawPeriod = maybePeriod;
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

    // Validate period
    if (
      typeof rawPeriod !== "number" ||
      !Number.isFinite(rawPeriod) ||
      !Number.isInteger(rawPeriod) ||
      rawPeriod <= 0
    ) {
      throw new VectorDimensionMismatchError({
        message: `Period must be a positive integer, received ${String(rawPeriod)}`,
        expectedLength: 1,
        actualLength:
          typeof rawPeriod === "number" && Number.isFinite(rawPeriod)
            ? rawPeriod
            : 0,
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

    // Validate square grid invariant for Bifid cipher
    if (actualRows !== actualCols) {
      throw new MatrixDimensionError({
        message: `Bifid cipher grid must be square (rows === cols), received ${actualRows}x${actualCols}`,
        expectedRows: actualCols,
        actualRows: actualRows,
        expectedCols: actualCols,
        actualCols: actualCols,
      });
    }

    // Resolve or validate row count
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

    // Resolve or validate column count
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

    // Defensive clone of grid and validation of each row and cell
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

    this.period = rawPeriod;
    this.rows = resolvedRows;
    this.cols = resolvedCols;
    this.modulus = rawModulus;
    this.grid = Object.freeze(clonedGrid);
    this.charToCoord = charToCoordMap;

    this.config = Object.freeze({
      grid: this.grid,
      period: this.period,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
    });
  }

  /**
   * Static factory method for instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh FractionatedCoordinateSplit2D instance.
   */
  static create(config: Fractionated2DConfig): FractionatedCoordinateSplit2D;

  /**
   * Static factory method for instantiation via positional arguments.
   *
   * @param grid 2D array of character scalars.
   * @param period Fractionation period block size.
   * @param rows Optional row dimension.
   * @param cols Optional column dimension.
   * @param modulus Optional modular ring order.
   * @returns Fresh FractionatedCoordinateSplit2D instance.
   */
  static create(
    grid: readonly (readonly number[])[],
    period: number,
    rows?: number,
    cols?: number,
    modulus?: number
  ): FractionatedCoordinateSplit2D;

  /**
   * Static factory implementation handling both config and positional overloads.
   *
   * @param configOrGrid Configuration record or grid array.
   * @param maybePeriod Fractionation period block size.
   * @param maybeRows Optional row count.
   * @param maybeCols Optional column count.
   * @param maybeModulus Optional modular ring order.
   * @returns Fresh FractionatedCoordinateSplit2D instance.
   */
  static create(
    configOrGrid:
      | Fractionated2DConfig
      | readonly (readonly number[])[],
    maybePeriod?: number,
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ): FractionatedCoordinateSplit2D {
    if (isConfigObject(configOrGrid)) {
      return new FractionatedCoordinateSplit2D(configOrGrid);
    }
    return new FractionatedCoordinateSplit2D(
      configOrGrid,
      maybePeriod ?? 1,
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
    return FractionatedCoordinateSplit2D.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a fractionated ciphertext vector.
   *
   * Transformation Rule:
   * Plaintext is partitioned into contiguous blocks of length $P$. Within each block of length $L$:
   * 1. Symbols are converted to row and column vectors: $\mathbf{r} = [r_0..r_{L-1}], \mathbf{c} = [c_0..c_{L-1}]$.
   * 2. Rows and cols are serialized into stream $\mathbf{S} = [r_0..r_{L-1}, c_0..c_{L-1}]$.
   * 3. Stream pairs $(S[2j], S[2j+1])$ are queried in grid $\mathcal{G}$ to yield cipher symbols $p'_j$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for output.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of fractionated ciphertext scalars.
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
    const totalLen = plaintext.length;
    if (totalLen === 0) {
      return Object.freeze([]);
    }

    const output: number[] = new Array(totalLen);
    let offset = 0;

    while (offset < totalLen) {
      const blockLen = Math.min(this.period, totalLen - offset);

      // Extract row and column coordinates for current block
      const rows: number[] = new Array(blockLen);
      const cols: number[] = new Array(blockLen);

      for (let i = 0; i < blockLen; i++) {
        const p = plaintext[offset + i]!;
        const [r, c] = this.projectCharacter(p);
        rows[i] = r;
        cols[i] = c;
      }

      // Serialize [r_0..r_{L-1}, c_0..c_{L-1}]
      const stream: number[] = new Array(blockLen * 2);
      for (let i = 0; i < blockLen; i++) {
        stream[i] = rows[i]!;
        stream[blockLen + i] = cols[i]!;
      }

      // Regroup consecutive pairs and invert through grid
      for (let j = 0; j < blockLen; j++) {
        const rNew = stream[j * 2]!;
        const cNew = stream[j * 2 + 1]!;
        output[offset + j] = this.invertCoordinate(rNew, cNew);
      }

      offset += blockLen;
    }

    return Object.freeze(output);
  }

  /**
   * Decrypts a fractionated ciphertext vector back into plaintext character scalars.
   *
   * Inversion Rule:
   * Ciphertext is partitioned into blocks of length $P$. Within each block of length $L$:
   * 1. Cipher symbols are mapped to coordinate pairs forming stream $\mathbf{S} = [r'_0, c'_0, \dots, r'_{L-1}, c'_{L-1}]$.
   * 2. Stream is split into original row coordinates $\mathbf{r} = S[0..L-1]$ and column coordinates $\mathbf{c} = S[L..2L-1]$.
   * 3. Original coordinate pairs $(r_i, c_i)$ are queried in grid $\mathcal{G}$ to recover plaintext symbols $p_i$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for plaintext array.
   *
   * @param ciphertext Immutable numerical array of fractionated ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If any ciphertext character is non-integer or unmapped in the grid.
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
    const totalLen = ciphertext.length;
    if (totalLen === 0) {
      return Object.freeze([]);
    }

    const output: number[] = new Array(totalLen);
    let offset = 0;

    while (offset < totalLen) {
      const blockLen = Math.min(this.period, totalLen - offset);

      // Serialize coordinate stream from ciphertext pairs
      const stream: number[] = new Array(blockLen * 2);
      for (let j = 0; j < blockLen; j++) {
        const cVal = ciphertext[offset + j]!;
        const [rPair, cPair] = this.projectCharacter(cVal);
        stream[j * 2] = rPair;
        stream[j * 2 + 1] = cPair;
      }

      // Recover original row and column coordinates
      for (let i = 0; i < blockLen; i++) {
        const rOrig = stream[i]!;
        const cOrig = stream[blockLen + i]!;
        output[offset + i] = this.invertCoordinate(rOrig, cOrig);
      }

      offset += blockLen;
    }

    return Object.freeze(output);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 13, 20, 12]);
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
   * @param ciphertext Linearized coordinate vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Projects a single character scalar to its coordinate pair [row, col].
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen coordinate pair tuple [row, col].
   * @throws {UnmappedNumberError} If character is not a finite integer or not found in grid.
   *
   * @example
   * ```typescript
   * const [r, c] = cipher.projectCharacter(13);
   * ```
   */
  projectCharacter(char: number): CoordinatePair {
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

    // If not found directly, and char is negative, try safeMod
    if (!coord && char < 0) {
      const normalized = FractionatedCoordinateSplit2D.safeMod(
        char,
        this.modulus
      );
      coord = this.charToCoord.get(normalized);
    }

    if (!coord) {
      throw new UnmappedNumberError({
        value: char,
        message: `Character scalar ${char} is not mapped in the grid`,
        alphabetName: "Hebrew",
      });
    }

    return coord;
  }

  /**
   * Inverts a coordinate pair [row, col] back to its character scalar.
   *
   * @param row Zero-indexed row coordinate $r \in [0, R - 1]$.
   * @param col Zero-indexed column coordinate $c \in [0, C - 1]$.
   * @returns Character scalar residing at $\mathcal{G}[r, c]$.
   * @throws {UnmappedNumberError} If coordinate is out of bounds $[0, R - 1] \times [0, C - 1]$.
   *
   * @example
   * ```typescript
   * const val = cipher.invertCoordinate(0, 1);
   * ```
   */
  invertCoordinate(row: number, col: number): number {
    if (
      typeof row !== "number" ||
      !Number.isFinite(row) ||
      !Number.isInteger(row) ||
      row < 0 ||
      row >= this.rows ||
      typeof col !== "number" ||
      !Number.isFinite(col) ||
      !Number.isInteger(col) ||
      col < 0 ||
      col >= this.cols
    ) {
      throw new UnmappedNumberError({
        value: typeof row === "number" && Number.isFinite(row) ? row : NaN,
        message: `Coordinate [${String(row)}, ${String(col)}] is out of bounds for grid dimensions ${this.rows}x${this.cols}`,
        alphabetName: "Hebrew",
      });
    }

    return this.grid[row]![col]!;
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
      const normalized = FractionatedCoordinateSplit2D.safeMod(
        char,
        this.modulus
      );
      return this.charToCoord.has(normalized);
    }
    return false;
  }

  /**
   * Checks whether a coordinate pair falls within valid grid dimensions.
   *
   * @param row Row index.
   * @param col Column index.
   * @returns True if $0 \le row < R$ and $0 \le col < C$, false otherwise.
   */
  hasCoordinate(row: number, col: number): boolean {
    return (
      typeof row === "number" &&
      Number.isFinite(row) &&
      Number.isInteger(row) &&
      row >= 0 &&
      row < this.rows &&
      typeof col === "number" &&
      Number.isFinite(col) &&
      Number.isInteger(col) &&
      col >= 0 &&
      col < this.cols
    );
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
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "FractionatedCoordinateSplit2D(period=4, rows=4, cols=4, modulus=22)".
   */
  toString(): string {
    return `FractionatedCoordinateSplit2D(period=${this.period}, rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing period, rows, cols, modulus, and grid.
   */
  toJSON(): Record<string, unknown> {
    return {
      period: this.period,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      grid: this.grid.map((r) => [...r]),
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid.
   *
   * Complexity:
   * - Time Complexity: $O(R \times C)$.
   * - Space Complexity: $O(R \times C)$ string output buffer.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const colHeaders = Array.from({ length: this.cols }, (_, c) =>
      c.toString().padStart(4, " ")
    ).join(" ");
    const separator = "-".repeat(10 + this.cols * 5);
    const lines: string[] = [
      `FractionatedCoordinateSplit2D (period=${this.period}, rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`,
      `Row \\ Col | ${colHeaders}`,
      separator,
    ];

    for (let r = 0; r < this.rows; r++) {
      const rowHeader = r.toString().padStart(8, " ");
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
