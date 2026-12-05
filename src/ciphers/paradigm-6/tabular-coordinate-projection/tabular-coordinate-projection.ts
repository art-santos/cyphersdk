import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  CoordinatePair,
  TabularCoordinateProjectionConfig,
  TabularCoordinateProjectionInterface,
  EncryptResult,
  DecryptResult,
} from "./tabular-coordinate-projection.types.ts";

/**
 * Type guard validating if an input value is a TabularCoordinateProjectionConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a valid configuration record.
 */
function isConfigObject(
  value: unknown
): value is TabularCoordinateProjectionConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "grid" in value
  );
}

/**
 * Pure deterministic implementation of Tabular Coordinate Projection Quad (Polybius Square).
 *
 * Mathematical Principles:
 * The Polybius Square is a foundational fractionation cipher establishing a bijective mapping
 * between a discrete 1D character scalar space $\mathcal{A}$ and a 2D Cartesian coordinate grid
 * $\mathcal{G} \in \mathcal{M}_{R \times C}(\mathbb{Z})$.
 *
 * Forward Projection (Encryption):
 * For each plaintext scalar $p_i$, the cipher identifies the unique cell $(r_i, c_i)$ such that:
 * $$p_i \mapsto (r_i, c_i) \quad \text{where } \mathcal{G}[r_i, c_i] = p_i$$
 *
 * The resulting serialized coordinate stream linearizes consecutive row/column residues:
 * $$\mathbf{c} = [r_0, c_0, r_1, c_1, \dots, r_{N-1}, c_{N-1}]$$
 *
 * Inverse Projection (Decryption):
 * Given an even-length sequence of coordinate pairs $[r_0, c_0, r_1, c_1, \dots]$, decryption
 * inverts the grid mapping to recover the original scalar sequence:
 * $$p_i = \mathcal{G}[r_i, c_i]$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Encryption Time: $O(N)$ where $N$ is vector length, via $O(1)$ coordinate map lookup.
 * - Decryption Time: $O(N)$ where $N = \text{ciphertext.length} / 2$, via $O(1)$ grid matrix indexing.
 * - Auxiliary Space: $O(N)$ for allocating deeply frozen output arrays.
 *
 * @example
 * ```typescript
 * import { TabularCoordinateProjection } from "./tabular-coordinate-projection.ts";
 *
 * const cipher = new TabularCoordinateProjection({
 *   grid: [
 *     [1, 13, 20, 12],
 *     [11, 4, 14, 9],
 *     [0, 21, 5, 8],
 *     [2, 3, 6, 7],
 *   ],
 *   rows: 4,
 *   cols: 4,
 * });
 *
 * const coords = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(coords); // [1, 13, 20]
 * ```
 */
export class TabularCoordinateProjection
  implements TabularCoordinateProjectionInterface, Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: TabularCoordinateProjectionConfig;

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
   * Optional additive key shift offset $s$ (defaults to 0).
   */
  readonly shift: number;

  /**
   * Deeply frozen immutable 2D grid matrix.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Internal fast reverse lookup index: scalar -> coordinate pair.
   */
  private readonly charToCoord: Map<number, CoordinatePair>;

  /**
   * Instantiates a new TabularCoordinateProjection cipher from a configuration object.
   *
   * @param config Configuration options record containing grid, rows, cols, and optional modulus/shift.
   */
  constructor(config: TabularCoordinateProjectionConfig);

  /**
   * Instantiates a new TabularCoordinateProjection cipher directly from positional parameters.
   *
   * @param grid 2D array of character scalars.
   * @param rows Optional declared row count (inferred from grid if omitted).
   * @param cols Optional declared column count (inferred from grid if omitted).
   * @param modulus Optional modular quotient ring order (defaults to 22).
   */
  constructor(
    grid: readonly (readonly number[])[],
    rows?: number,
    cols?: number,
    modulus?: number
  );

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrGrid Configuration record or 2D grid array.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @throws {MatrixDimensionError} If grid is empty, ragged, or dimensions mismatch.
   * @throws {InvalidModulusError} If modulus < 2.
   * @throws {UnmappedNumberError} If any grid cell is non-integer or non-finite.
   */
  constructor(
    configOrGrid:
      | TabularCoordinateProjectionConfig
      | readonly (readonly number[])[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ) {
    let rawGrid: readonly (readonly number[])[];
    let rawRows: number | undefined;
    let rawCols: number | undefined;
    let rawModulus: number;
    let rawShift: number;

    if (isConfigObject(configOrGrid)) {
      rawGrid = configOrGrid.grid;
      rawRows = configOrGrid.rows;
      rawCols = configOrGrid.cols;
      rawModulus = configOrGrid.modulus ?? 22;
      rawShift = configOrGrid.shift ?? 0;
    } else if (Array.isArray(configOrGrid)) {
      rawGrid = configOrGrid;
      rawRows = maybeRows;
      rawCols = maybeCols;
      rawModulus = maybeModulus ?? 22;
      rawShift = 0;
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

    // Validate shift
    if (
      typeof rawShift !== "number" ||
      !Number.isFinite(rawShift) ||
      !Number.isInteger(rawShift)
    ) {
      throw new UnmappedNumberError({
        value: typeof rawShift === "number" && Number.isFinite(rawShift) ? rawShift : NaN,
        message: `Shift must be a finite integer, received ${String(rawShift)}`,
        alphabetName: "Hebrew",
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
        actualRows: typeof resolvedRows === "number" && Number.isFinite(resolvedRows) ? resolvedRows : 0,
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
        actualCols: typeof resolvedCols === "number" && Number.isFinite(resolvedCols) ? resolvedCols : 0,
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

    this.rows = resolvedRows;
    this.cols = resolvedCols;
    this.modulus = rawModulus;
    this.shift = rawShift;
    this.grid = Object.freeze(clonedGrid);
    this.charToCoord = charToCoordMap;

    this.config = Object.freeze({
      grid: this.grid,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      shift: this.shift,
    });
  }

  /**
   * Static factory method for instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh TabularCoordinateProjection instance.
   */
  static create(
    config: TabularCoordinateProjectionConfig
  ): TabularCoordinateProjection;

  /**
   * Static factory method for instantiation via positional arguments.
   *
   * @param grid 2D array of character scalars.
   * @param rows Optional row dimension.
   * @param cols Optional column dimension.
   * @param modulus Optional modular ring order.
   * @returns Fresh TabularCoordinateProjection instance.
   */
  static create(
    grid: readonly (readonly number[])[],
    rows?: number,
    cols?: number,
    modulus?: number
  ): TabularCoordinateProjection;

  /**
   * Static factory implementation handling both config and positional overloads.
   *
   * @param configOrGrid Configuration record or grid array.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order.
   * @returns Fresh TabularCoordinateProjection instance.
   */
  static create(
    configOrGrid:
      | TabularCoordinateProjectionConfig
      | readonly (readonly number[])[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ): TabularCoordinateProjection {
    if (isConfigObject(configOrGrid)) {
      return new TabularCoordinateProjection(configOrGrid);
    }
    return new TabularCoordinateProjection(
      configOrGrid,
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
    return TabularCoordinateProjection.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a linearized coordinate stream.
   *
   * Transformation Rule:
   * Each scalar $p_i$ is mapped to coordinate pair $(r_i, c_i)$ via grid lookup:
   * $$p_i \mapsto (r_i, c_i) \quad \text{where } \mathcal{G}[r_i, c_i] = p_i$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(2N)$ auxiliary allocation for output.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of serialized coordinate pairs $[r_0, c_0, r_1, c_1, \dots]$.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the grid.
   *
   * @example
   * ```typescript
   * const coords = cipher.encrypt([1, 13]); // [0, 0, 0, 1]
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

    const output: number[] = new Array(len * 2);
    for (let i = 0; i < len; i++) {
      const p = plaintext[i]!;
      const [r, c] = this.projectCharacter(p);
      output[i * 2] = r;
      output[i * 2 + 1] = c;
    }

    return Object.freeze(output);
  }

  /**
   * Decrypts a linearized coordinate stream back into plaintext character scalars.
   *
   * Inversion Rule:
   * Consumes consecutive pairs $(r_i, c_i)$ and evaluates:
   * $$p_i = \mathcal{G}[r_i, c_i]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \text{ciphertext.length} / 2$.
   * - Space Complexity: $O(N)$ auxiliary allocation for plaintext array.
   *
   * @param ciphertext Immutable numerical array of serialized coordinate pairs. Length must be even.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext length is odd.
   * @throws {UnmappedNumberError} If any coordinate is out of bounds $[0, R - 1] \times [0, C - 1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([0, 0, 0, 1]); // [1, 13]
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
        message: `Ciphertext coordinate sequence length must be even (pairs of [row, col]), received length ${len}`,
      });
    }

    const plainLen = len / 2;
    const output: number[] = new Array(plainLen);

    for (let i = 0; i < plainLen; i++) {
      const r = ciphertext[i * 2]!;
      const c = ciphertext[i * 2 + 1]!;
      output[i] = this.invertCoordinate(r, c);
    }

    return Object.freeze(output);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform into coordinates.
   * @returns Fresh frozen transformed numerical coordinate stream.
   *
   * @example
   * ```typescript
   * const coords = cipher.transform([1, 13]);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext coordinate vector.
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

    // If not found directly, and char is a negative residue in [-modulus, -1], try safeMod
    if (!coord && char < 0 && char >= -this.modulus) {
      const normalized = TabularCoordinateProjection.safeMod(char, this.modulus);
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
    if (char < 0 && char >= -this.modulus) {
      const normalized = TabularCoordinateProjection.safeMod(char, this.modulus);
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
   * @returns Formatted summary string e.g. "TabularCoordinateProjection(rows=4, cols=4, modulus=22)".
   */
  toString(): string {
    return `TabularCoordinateProjection(rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, shift, and grid.
   */
  toJSON(): Record<string, unknown> {
    return {
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      shift: this.shift,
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
      `TabularCoordinateProjection (rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`,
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
