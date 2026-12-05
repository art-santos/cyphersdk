/**
 * @file large-grid-coordinate-traversal.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/large-grid-coordinate-traversal
 * @description
 * Pure functional, deterministic implementation of the Large Grid Coordinate Traversal Quad
 * (Enochian Tables), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Principles:
 * In historical cryptanalysis and hermetic steganography, sacred grids (such as Dee and Kelley's
 * 49x49 Enochian Tables) are traversed using non-linear trajectories like chess Knight moves
 * $(\pm 1, \pm 2)$ or Great Cross directional pathways. Characters or numerical keys extracted
 * along this coordinate path form an additive polyalphabetic keystream over Ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Traversal Recurrence Relation:
 * $$(r_{t+1}, c_{t+1}) = ((r_t + \Delta r_t) \pmod R, (c_t + \Delta c_t) \pmod C), \quad (\Delta r_t, \Delta c_t) \in \text{Moves}$$
 *
 * Additive Enciphering Transformation:
 * $$c_t \equiv (p_t + \text{Grid}[r_t, c_t]) \pmod m$$
 *
 * Deciphering Inversion (Plaintext Recovery):
 * $$p_t \equiv (c_t - \text{Grid}[r_t, c_t]) \pmod m$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Safe Arithmetic:
 * Residue normalization strictly evaluates Euclidean division:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 */

import {
  InvalidModulusError,
  MatrixDimensionError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import type {
  DecryptResult,
  EncryptResult,
  KnightMove,
  LargeGridCoordinateTraversalInterface,
  LargeGridTraversalConfig,
} from "./large-grid-coordinate-traversal.types.ts";

/**
 * Type guard inspecting whether an unknown input is a LargeGridTraversalConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value is a valid configuration record.
 */
function isConfigObject(value: unknown): value is LargeGridTraversalConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "grid" in value &&
    "startCoord" in value &&
    "moves" in value
  );
}

/**
 * Pure functional implementation of the Large Grid Coordinate Traversal Quad (Enochian Tables).
 *
 * Encapsulates immutable grid state, starting coordinates, move sequences, and modular arithmetic
 * to perform deterministic encryption, decryption, and trajectory tracing over sacred matrices.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * const cipher = new LargeGridCoordinateTraversal({
 *   grid: [
 *     [1, 2, 3],
 *     [4, 5, 6],
 *     [7, 8, 9]
 *   ],
 *   startCoord: [0, 0],
 *   moves: [[1, 2], [2, 1]],
 *   wrapToroidal: true,
 *   alphabetSize: 22
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20]
 * ```
 */
export class LargeGridCoordinateTraversal
  implements LargeGridCoordinateTraversalInterface
{
  /**
   * Standard 8 chess Knight moves $(\pm 1, \pm 2)$ and $(\pm 2, \pm 1)$.
   */
  public static readonly KNIGHT_MOVES: readonly KnightMove[] = [
    [-2, 1],
    [-1, 2],
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
  ] as const;

  /**
   * Standard 4 orthogonal cross displacement moves (North, East, South, West).
   */
  public static readonly CROSS_MOVES: readonly KnightMove[] = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ] as const;

  /**
   * Immutable resolved configuration snapshot.
   */
  public readonly config: LargeGridTraversalConfig;

  /**
   * Deeply frozen 2D sacred grid matrix containing numerical scalars in $\mathbb{Z}/m\mathbb{Z}$.
   */
  public readonly grid: readonly (readonly number[])[];

  /**
   * Total row count $R \ge 1$ of the grid.
   */
  public readonly rows: number;

  /**
   * Total column count $C \ge 1$ of the grid.
   */
  public readonly cols: number;

  /**
   * Deeply frozen starting coordinate pair `[row, col]`.
   */
  public readonly startCoord: readonly [number, number];

  /**
   * Deeply frozen array of displacement moves.
   */
  public readonly moves: readonly KnightMove[];

  /**
   * Resolved flag indicating whether moves wrap toroidally modulo grid boundaries.
   */
  public readonly wrapToroidal: boolean;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($m \ge 2$).
   */
  public readonly alphabetSize: number;

  /**
   * Internal flattened copy of grid cells for $O(1)$ indexing.
   */
  private readonly flatCells: readonly number[];

  /**
   * Constructs an instance of LargeGridCoordinateTraversal.
   *
   * @param configOrGrid Configuration record or two-dimensional grid matrix.
   * @param startCoord Optional starting coordinate pair `[row, col]` when using positional overload.
   * @param moves Optional sequence of displacement moves when using positional overload.
   * @param wrapToroidal Optional toroidal wrapping flag (defaults to true).
   * @param alphabetSize Optional alphabet ring modulus (defaults to 22).
   * @throws {MatrixDimensionError} If grid is empty, non-rectangular, moves are empty, or startCoord is out of bounds.
   * @throws {InvalidModulusError} If alphabetSize < 2 or non-integer.
   * @throws {UnmappedNumberError} If any grid scalar is non-integer or non-finite.
   */
  public constructor(
    configOrGrid: LargeGridTraversalConfig | readonly (readonly number[])[],
    startCoord?: readonly [number, number],
    moves?: readonly KnightMove[],
    wrapToroidal?: boolean,
    alphabetSize?: number
  ) {
    let resolvedGrid: readonly (readonly number[])[];
    let resolvedStart: readonly [number, number];
    let resolvedMoves: readonly KnightMove[];
    let resolvedWrap: boolean;
    let resolvedAlphabet: number;

    if (isConfigObject(configOrGrid)) {
      resolvedGrid = configOrGrid.grid;
      resolvedStart = configOrGrid.startCoord;
      resolvedMoves = configOrGrid.moves;
      resolvedWrap = configOrGrid.wrapToroidal ?? true;
      resolvedAlphabet = configOrGrid.alphabetSize ?? 22;
    } else {
      resolvedGrid = configOrGrid;
      resolvedStart = startCoord ?? [0, 0];
      resolvedMoves = moves ?? LargeGridCoordinateTraversal.KNIGHT_MOVES;
      resolvedWrap = wrapToroidal ?? true;
      resolvedAlphabet = alphabetSize ?? 22;
    }

    // 1. Modulus validation
    if (
      !Number.isFinite(resolvedAlphabet) ||
      !Number.isInteger(resolvedAlphabet) ||
      resolvedAlphabet < 2
    ) {
      throw new InvalidModulusError({
        message: `Alphabet modulus must be an integer >= 2, received ${resolvedAlphabet}`,
        modulus: resolvedAlphabet,
      });
    }
    this.alphabetSize = resolvedAlphabet;

    // 2. Grid dimension & rectangularity validation
    if (!Array.isArray(resolvedGrid) || resolvedGrid.length === 0) {
      throw new MatrixDimensionError({
        message: "Grid must be a non-empty 2D array",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const numRows = resolvedGrid.length;
    const firstRow = resolvedGrid[0];
    if (!Array.isArray(firstRow) || firstRow.length === 0) {
      throw new MatrixDimensionError({
        message: "Grid rows must be non-empty arrays",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const numCols = firstRow.length;
    const frozenGrid: (readonly number[])[] = [];
    const flat: number[] = [];

    for (let r = 0; r < numRows; r++) {
      const row = resolvedGrid[r];
      if (!Array.isArray(row) || row.length !== numCols) {
        throw new MatrixDimensionError({
          message: `Grid row ${r} length ${row ? (row as readonly number[]).length : 0} does not match column count ${numCols}`,
          expectedCols: numCols,
          actualCols: row ? (row as readonly number[]).length : 0,
        });
      }

      const frozenRow: number[] = [];
      for (let c = 0; c < numCols; c++) {
        const val = row[c];
        if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
          throw new UnmappedNumberError({
            message: `Grid cell at [${r}, ${c}] contains invalid numerical value: ${String(val)}`,
            value: typeof val === "number" ? val : NaN,
          });
        }
        frozenRow.push(val);
        flat.push(val);
      }
      frozenGrid.push(Object.freeze(frozenRow));
    }

    this.grid = Object.freeze(frozenGrid);
    this.rows = numRows;
    this.cols = numCols;
    this.flatCells = Object.freeze(flat);

    // 3. Start coordinate validation
    if (
      !Array.isArray(resolvedStart) ||
      resolvedStart.length !== 2 ||
      typeof resolvedStart[0] !== "number" ||
      typeof resolvedStart[1] !== "number" ||
      !Number.isFinite(resolvedStart[0]) ||
      !Number.isFinite(resolvedStart[1]) ||
      resolvedStart[0] < 0 ||
      resolvedStart[0] >= numRows ||
      resolvedStart[1] < 0 ||
      resolvedStart[1] >= numCols
    ) {
      throw new MatrixDimensionError({
        message: `Starting coordinate [${resolvedStart ? resolvedStart[0] : "undefined"}, ${resolvedStart ? resolvedStart[1] : "undefined"}] is out of bounds for ${numRows}x${numCols} grid`,
        expectedRows: numRows,
        expectedCols: numCols,
      });
    }
    this.startCoord = Object.freeze([resolvedStart[0], resolvedStart[1]]);

    // 4. Moves validation
    if (!Array.isArray(resolvedMoves) || resolvedMoves.length === 0) {
      throw new MatrixDimensionError({
        message: "Moves array must contain at least one displacement vector",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const frozenMoves: KnightMove[] = [];
    for (let i = 0; i < resolvedMoves.length; i++) {
      const move = resolvedMoves[i];
      if (
        !Array.isArray(move) ||
        move.length !== 2 ||
        typeof move[0] !== "number" ||
        typeof move[1] !== "number" ||
        !Number.isFinite(move[0]) ||
        !Number.isFinite(move[1]) ||
        !Number.isInteger(move[0]) ||
        !Number.isInteger(move[1])
      ) {
        throw new MatrixDimensionError({
          message: `Move at index ${i} must be a 2-tuple of finite integers, received ${String(move)}`,
        });
      }
      frozenMoves.push(Object.freeze([move[0], move[1]]));
    }

    this.moves = Object.freeze(frozenMoves);
    this.wrapToroidal = Boolean(resolvedWrap);

    this.config = Object.freeze({
      grid: this.grid,
      startCoord: this.startCoord,
      moves: this.moves,
      wrapToroidal: this.wrapToroidal,
      alphabetSize: this.alphabetSize,
    });
  }

  /**
   * Static factory method creating an instance of LargeGridCoordinateTraversal.
   *
   * @param configOrGrid Configuration record or 2D grid matrix.
   * @param startCoord Optional starting coordinate pair when using positional overload.
   * @param moves Optional sequence of displacement moves when using positional overload.
   * @param wrapToroidal Optional toroidal wrapping flag.
   * @param alphabetSize Optional alphabet modulus.
   * @returns Fresh deeply frozen LargeGridCoordinateTraversal instance.
   *
   * @example
   * ```typescript
   * const cipher = LargeGridCoordinateTraversal.create({
   *   grid: [[1, 2], [3, 4]],
   *   startCoord: [0, 0],
   *   moves: [[1, 1]]
   * });
   * ```
   */
  public static create(
    configOrGrid: LargeGridTraversalConfig | readonly (readonly number[])[],
    startCoord?: readonly [number, number],
    moves?: readonly KnightMove[],
    wrapToroidal?: boolean,
    alphabetSize?: number
  ): LargeGridCoordinateTraversal {
    return new LargeGridCoordinateTraversal(
      configOrGrid,
      startCoord,
      moves,
      wrapToroidal,
      alphabetSize
    );
  }

  /**
   * Computes the ordered sequence of coordinate pairs `[row, col]` traversed for a given step count.
   *
   * Mathematical Recurrence:
   * $$(r_{t+1}, c_{t+1}) = ((r_t + \Delta r_t) \pmod R, (c_t + \Delta c_t) \pmod C)$$
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L$ is requested length.
   * - Space Complexity: $O(L)$ auxiliary allocation for the coordinate trajectory.
   *
   * @param length Total number of coordinates to trace.
   * @returns Deeply frozen array of coordinate pairs `[row, col]`.
   */
  public getPath(length: number): readonly (readonly [number, number])[] {
    if (length <= 0) {
      return Object.freeze([]);
    }

    const path: (readonly [number, number])[] = [];
    let curR = this.startCoord[0];
    let curC = this.startCoord[1];
    path.push(Object.freeze([curR, curC]));

    const numMoves = this.moves.length;
    for (let t = 1; t < length; t++) {
      const move = this.moves[(t - 1) % numMoves]!;
      const dr = move[0];
      const dc = move[1];

      if (this.wrapToroidal) {
        curR = ((curR + dr) % this.rows + this.rows) % this.rows;
        curC = ((curC + dc) % this.cols + this.cols) % this.cols;
      } else {
        curR = Math.max(0, Math.min(this.rows - 1, curR + dr));
        curC = Math.max(0, Math.min(this.cols - 1, curC + dc));
      }

      path.push(Object.freeze([curR, curC]));
    }

    return Object.freeze(path);
  }

  /**
   * Extracts a sequence of grid cell values of the specified length following the traversal trajectory.
   *
   * Mathematical Extraction:
   * $$k_t = \text{Grid}[r_t, c_t], \quad (r_t, c_t) \in \text{Path}$$
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L$ is requested length.
   * - Space Complexity: $O(L)$ auxiliary allocation for keystream array.
   *
   * @param length Number of steps / values to extract.
   * @returns Deeply frozen array of keystream scalars.
   */
  public traverse(length: number): readonly number[] {
    if (length <= 0) {
      return Object.freeze([]);
    }

    const path = this.getPath(length);
    const keyStream: number[] = new Array(length);

    for (let i = 0; i < length; i++) {
      const coord = path[i]!;
      const r = coord[0];
      const c = coord[1];
      keyStream[i] = this.grid[r]![c]!;
    }

    return Object.freeze(keyStream);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector via grid traversal keystream addition.
   *
   * Mathematical Formula:
   * $$c_t \equiv (p_t + k_t) \pmod m, \quad k_t = \text{Grid}[r_t, c_t]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of ciphertext scalars in $[0, m - 1]$.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or non-finite.
   */
  public encrypt(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      return Object.freeze([]);
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    this.validateVector(plaintext);
    const keyStream = this.traverse(plaintext.length);
    const result: number[] = new Array(plaintext.length);

    for (let i = 0; i < plaintext.length; i++) {
      const p = plaintext[i]!;
      const k = keyStream[i]!;
      result[i] = this.safeMod(p + k, this.alphabetSize);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * Mathematical Inversion:
   * $$p_t \equiv (c_t - k_t) \pmod m, \quad k_t = \text{Grid}[r_t, c_t]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable array of recovered plaintext scalars in $[0, m - 1]$.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or non-finite.
   */
  public decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      return Object.freeze([]);
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    this.validateVector(ciphertext);
    const keyStream = this.traverse(ciphertext.length);
    const result: number[] = new Array(ciphertext.length);

    for (let i = 0; i < ciphertext.length; i++) {
      const c = ciphertext[i]!;
      const k = keyStream[i]!;
      result[i] = this.safeMod(c - k, this.alphabetSize);
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   */
  public transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  public encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Transposed ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  public decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   */
  public safeMod(n: number, m: number = this.alphabetSize): number {
    return ((n % m) + m) % m;
  }

  /**
   * Retrieves a grid cell scalar by flat linear index $(r \cdot C + c)$, supporting negative offsets.
   *
   * @param index Linear flat cell index.
   * @returns Cell numerical value or undefined if out of range.
   */
  public at(index: number): number | undefined {
    const total = this.rows * this.cols;
    const normalized = index < 0 ? total + index : index;
    if (normalized < 0 || normalized >= total) {
      return undefined;
    }
    return this.flatCells[normalized];
  }

  /**
   * Retrieves a grid cell scalar by 2D coordinate `(row, col)`.
   *
   * @param row Zero-indexed row index.
   * @param col Zero-indexed column index.
   * @returns Cell numerical value or undefined if out of range.
   */
  public coordinateAt(row: number, col: number): number | undefined {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      return undefined;
    }
    return this.grid[row]?.[col];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "LargeGridCoordinateTraversal(rows=5, cols=5, wrapToroidal=true, alphabetSize=22)".
   */
  public toString(): string {
    return `LargeGridCoordinateTraversal(rows=${this.rows}, cols=${this.cols}, wrapToroidal=${this.wrapToroidal}, alphabetSize=${this.alphabetSize})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing grid dimensions, startCoord, moves, wrapToroidal, and alphabetSize.
   */
  public toJSON(): Record<string, unknown> {
    return {
      rows: this.rows,
      cols: this.cols,
      startCoord: this.startCoord,
      moves: this.moves,
      wrapToroidal: this.wrapToroidal,
      alphabetSize: this.alphabetSize,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the sacred grid matrix.
   *
   * @returns Formatted multi-line ASCII representation.
   */
  public toDebugTable(): string {
    const lines: string[] = [];
    lines.push(
      `--- LargeGridCoordinateTraversal: Grid (${this.rows}x${this.cols}) ---`
    );
    lines.push(
      `Start: [${this.startCoord[0]}, ${this.startCoord[1]}], Wrap: ${this.wrapToroidal}, Modulus: ${this.alphabetSize}`
    );

    const maxDisplayRows = Math.min(this.rows, 10);
    const maxDisplayCols = Math.min(this.cols, 10);

    for (let r = 0; r < maxDisplayRows; r++) {
      const rowStr = this.grid[r]!
        .slice(0, maxDisplayCols)
        .map((val) => String(val).padStart(4, " "))
        .join(" ");
      const suffix = this.cols > maxDisplayCols ? " ..." : "";
      lines.push(`Row ${String(r).padStart(2, " ")}: [${rowStr}${suffix} ]`);
    }

    if (this.rows > maxDisplayRows) {
      lines.push(`... (${this.rows - maxDisplayRows} more rows)`);
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding flat cell values in row-major order.
   */
  public *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.flatCells.length; i++) {
      yield this.flatCells[i]!;
    }
  }

  /**
   * Validates that all elements in a numerical vector are finite integers.
   *
   * @param vector Candidate array of numbers.
   * @throws {UnmappedNumberError} If any value is non-finite or non-integer.
   */
  private validateVector(vector: readonly number[]): void {
    for (let i = 0; i < vector.length; i++) {
      const val = vector[i];
      if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
        throw new UnmappedNumberError({
          message: `Vector element at index ${i} is not a valid finite integer: ${String(val)}`,
          value: typeof val === "number" ? val : NaN,
        });
      }
    }
  }
}
