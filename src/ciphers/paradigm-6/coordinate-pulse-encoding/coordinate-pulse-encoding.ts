import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  CoordinatePair,
  PulsePair,
  CoordinatePulseConfig,
  CoordinatePulseEncodingInterface,
  EncryptResult,
  DecryptResult,
} from "./coordinate-pulse-encoding.types.ts";

/**
 * Default canonical 5x5 Polybius grid representation for Ring Z/22Z with padding.
 */
const DEFAULT_5X5_GRID: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([0, 1, 2, 3, 4]),
  Object.freeze([5, 6, 7, 8, 9]),
  Object.freeze([10, 11, 12, 13, 14]),
  Object.freeze([15, 16, 17, 18, 19]),
  Object.freeze([20, 21, 22, 23, 24]),
]);

/**
 * Type guard validating if an input value is a CoordinatePulseConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a valid configuration record.
 */
function isConfigObject(value: unknown): value is CoordinatePulseConfig {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Pure deterministic implementation of Coordinate Pulse Encoding Quad (Tap Code / Prison Polybius).
 *
 * Mathematical Principles:
 * The Tap Code operates by projecting alphabet characters into a discrete Cartesian grid
 * $\mathcal{G} \in \mathcal{M}_{R \times C}(\mathbb{Z})$ and transmitting coordinates via discrete
 * acoustic or visual pulse trains.
 *
 * Forward Projection (Encryption):
 * For each plaintext scalar $p_i$, the cipher identifies the unique cell $(r_i, c_i)$ such that
 * $\mathcal{G}[r_i, c_i] = p_i$. The zero-indexed coordinate pair is converted into 1-based tap counts:
 * $$T_{\text{row}}(p_i) = r_i + 1, \quad T_{\text{col}}(p_i) = c_i + 1$$
 *
 * The resulting serialized ciphertext coordinate stream linearizes consecutive row/column tap counts:
 * $$\mathbf{c} = [T_{\text{row}, 0}, T_{\text{col}, 0}, T_{\text{row}, 1}, T_{\text{col}, 1}, \dots, T_{\text{row}, N-1}, T_{\text{col}, N-1}]$$
 *
 * In temporal pulse-stream form, each letter emits discrete unit pulses separated by pauses:
 * $$p_i \mapsto (r_i + 1) \text{ pulses} \mathbin{\Vert} \text{PAUSE} \mathbin{\Vert} (c_i + 1) \text{ pulses}$$
 *
 * Inverse Projection (Decryption):
 * Given an even-length sequence of tap counts $[T_{\text{row}, 0}, T_{\text{col}, 0}, \dots]$, decryption
 * inverts the grid mapping to recover the original scalar sequence:
 * $$r_i = T_{\text{row}, i} - 1, \quad c_i = T_{\text{col}, i} - 1$$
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
 * import { CoordinatePulseEncoding } from "./coordinate-pulse-encoding.ts";
 *
 * const cipher = new CoordinatePulseEncoding({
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
 * const taps = cipher.encrypt([1, 13, 20]); // [1, 1, 1, 2, 1, 3]
 * const decrypted = cipher.decrypt(taps);    // [1, 13, 20]
 * ```
 */
export class CoordinatePulseEncoding
  implements CoordinatePulseEncodingInterface, Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: CoordinatePulseConfig;

  /**
   * Deeply frozen immutable 2D grid matrix.
   */
  readonly grid: readonly (readonly number[])[];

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
   * Token representing pause between row and column taps in temporal streams (default 0).
   */
  readonly pauseToken: number;

  /**
   * Token representing pause between letters in temporal streams (default -1).
   */
  readonly letterPauseToken: number;

  /**
   * Internal fast reverse lookup index: scalar -> coordinate pair [row, col].
   */
  private readonly charToCoord: Map<number, CoordinatePair>;

  /**
   * Instantiates a new CoordinatePulseEncoding cipher from an optional configuration object.
   *
   * @param config Optional configuration options record containing grid, rows, cols, modulus, pauseToken.
   */
  constructor(config?: CoordinatePulseConfig);

  /**
   * Instantiates a new CoordinatePulseEncoding cipher directly from positional parameters.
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
   * @param configOrGrid Optional configuration record or 2D grid array.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @throws {MatrixDimensionError} If grid is empty, ragged, or dimensions mismatch.
   * @throws {InvalidModulusError} If modulus < 2.
   * @throws {UnmappedNumberError} If any grid cell is non-integer or non-finite.
   */
  constructor(
    configOrGrid?:
      | CoordinatePulseConfig
      | readonly (readonly number[])[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ) {
    let rawGrid: readonly (readonly number[])[];
    let rawRows: number | undefined;
    let rawCols: number | undefined;
    let rawModulus: number;
    let rawPauseToken: number;
    let rawLetterPauseToken: number;

    if (configOrGrid === undefined) {
      rawGrid = DEFAULT_5X5_GRID;
      rawRows = 5;
      rawCols = 5;
      rawModulus = 22;
      rawPauseToken = 0;
      rawLetterPauseToken = -1;
    } else if (isConfigObject(configOrGrid)) {
      rawGrid = configOrGrid.grid ?? DEFAULT_5X5_GRID;
      rawRows = configOrGrid.rows;
      rawCols = configOrGrid.cols;
      rawModulus = configOrGrid.modulus ?? 22;
      rawPauseToken = configOrGrid.pauseToken ?? 0;
      rawLetterPauseToken = configOrGrid.letterPauseToken ?? -1;
    } else if (Array.isArray(configOrGrid)) {
      rawGrid = configOrGrid;
      rawRows = maybeRows;
      rawCols = maybeCols;
      rawModulus = maybeModulus ?? 22;
      rawPauseToken = 0;
      rawLetterPauseToken = -1;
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

    // Validate pauseToken
    if (
      typeof rawPauseToken !== "number" ||
      !Number.isFinite(rawPauseToken) ||
      !Number.isInteger(rawPauseToken)
    ) {
      throw new UnmappedNumberError({
        value: typeof rawPauseToken === "number" && Number.isFinite(rawPauseToken) ? rawPauseToken : NaN,
        message: `Pause token must be a finite integer, received ${String(rawPauseToken)}`,
        alphabetName: "Hebrew",
      });
    }

    // Validate letterPauseToken
    if (
      typeof rawLetterPauseToken !== "number" ||
      !Number.isFinite(rawLetterPauseToken) ||
      !Number.isInteger(rawLetterPauseToken)
    ) {
      throw new UnmappedNumberError({
        value: typeof rawLetterPauseToken === "number" && Number.isFinite(rawLetterPauseToken) ? rawLetterPauseToken : NaN,
        message: `Letter pause token must be a finite integer, received ${String(rawLetterPauseToken)}`,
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
    this.pauseToken = rawPauseToken;
    this.letterPauseToken = rawLetterPauseToken;
    this.grid = Object.freeze(clonedGrid);
    this.charToCoord = charToCoordMap;

    this.config = Object.freeze({
      grid: this.grid,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      pauseToken: this.pauseToken,
      letterPauseToken: this.letterPauseToken,
    });
  }

  /**
   * Static factory method for instantiation via configuration record.
   *
   * @param config Optional cipher configuration record.
   * @returns Fresh CoordinatePulseEncoding instance.
   */
  static create(config?: CoordinatePulseConfig): CoordinatePulseEncoding;

  /**
   * Static factory method for instantiation via positional arguments.
   *
   * @param grid 2D array of character scalars.
   * @param rows Optional row dimension.
   * @param cols Optional column dimension.
   * @param modulus Optional modular ring order.
   * @returns Fresh CoordinatePulseEncoding instance.
   */
  static create(
    grid: readonly (readonly number[])[],
    rows?: number,
    cols?: number,
    modulus?: number
  ): CoordinatePulseEncoding;

  /**
   * Static factory implementation handling both config and positional overloads.
   *
   * @param configOrGrid Optional configuration record or grid array.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order.
   * @returns Fresh CoordinatePulseEncoding instance.
   */
  static create(
    configOrGrid?:
      | CoordinatePulseConfig
      | readonly (readonly number[])[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ): CoordinatePulseEncoding {
    if (configOrGrid === undefined || isConfigObject(configOrGrid)) {
      return new CoordinatePulseEncoding(configOrGrid);
    }
    return new CoordinatePulseEncoding(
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
    return CoordinatePulseEncoding.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a linearized 1-based tap count stream.
   *
   * Transformation Rule:
   * Each scalar $p_i$ is mapped to coordinate $(r_i, c_i)$ and converted to 1-based tap counts:
   * $$p_i \mapsto (r_i + 1, c_i + 1)$$
   * Linearized vector:
   * $$\mathbf{c} = [r_0 + 1, c_0 + 1, r_1 + 1, c_1 + 1, \dots, r_{N-1} + 1, c_{N-1} + 1]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length, via $O(1)$ coordinate hash lookup.
   * - Space Complexity: $O(2N)$ auxiliary allocation for the serialized tap count vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of serialized 1-based tap count pairs.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the grid.
   *
   * @example
   * ```typescript
   * const taps = cipher.encrypt([1, 13]); // [1, 1, 1, 2]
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
      const pulse = this.projectCharacter(p);
      output[i * 2] = pulse.rowTaps;
      output[i * 2 + 1] = pulse.colTaps;
    }

    return Object.freeze(output);
  }

  /**
   * Decrypts a linearized 1-based tap count stream back into plaintext character scalars.
   *
   * Inversion Rule:
   * Consumes consecutive tap count pairs $(T_{\text{row}, i}, T_{\text{col}, i})$:
   * $$r_i = T_{\text{row}, i} - 1, \quad c_i = T_{\text{col}, i} - 1$$
   * $$p_i = \mathcal{G}[r_i, c_i]$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \text{ciphertext.length} / 2$, via $O(1)$ grid matrix indexing.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of serialized 1-based tap count pairs. Length must be even.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext length is odd.
   * @throws {UnmappedNumberError} If any tap count is out of bounds $[1, R] \times [1, C]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([1, 1, 1, 2]); // [1, 13]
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
        message: `Ciphertext tap count sequence length must be even (pairs of [rowTaps, colTaps]), received length ${len}`,
      });
    }

    const plainLen = len / 2;
    const output: number[] = new Array(plainLen);

    for (let i = 0; i < plainLen; i++) {
      const rowTaps = ciphertext[i * 2]!;
      const colTaps = ciphertext[i * 2 + 1]!;
      output[i] = this.invertPulses(rowTaps, colTaps);
    }

    return Object.freeze(output);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform into coordinate pulses.
   * @returns Fresh frozen transformed numerical tap count stream.
   *
   * @example
   * ```typescript
   * const taps = cipher.transform([1, 13]);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext tap count vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Linearized tap count vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Projects a single character scalar to its 1-based pulse pair { rowTaps, colTaps }.
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen PulsePair containing rowTaps and colTaps.
   * @throws {UnmappedNumberError} If character is not a finite integer or not found in grid.
   *
   * @example
   * ```typescript
   * const { rowTaps, colTaps } = cipher.projectCharacter(13);
   * ```
   */
  projectCharacter(char: number): PulsePair {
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

    // If not found directly and char is negative within [-modulus, -1], try safeMod
    if (!coord && char < 0 && char >= -this.modulus) {
      const normalized = CoordinatePulseEncoding.safeMod(char, this.modulus);
      coord = this.charToCoord.get(normalized);
    }

    if (!coord) {
      throw new UnmappedNumberError({
        value: char,
        message: `Character scalar ${char} is not mapped in the grid`,
        alphabetName: "Hebrew",
      });
    }

    return Object.freeze({
      rowTaps: coord[0] + 1,
      colTaps: coord[1] + 1,
    });
  }

  /**
   * Inverts a 1-based pulse pair back to its character scalar.
   *
   * @param rowTaps 1-based row tap count $T_{\text{row}} \in [1, R]$.
   * @param colTaps 1-based column tap count $T_{\text{col}} \in [1, C]$.
   * @returns Character scalar residing at $\mathcal{G}[rowTaps - 1, colTaps - 1]$.
   * @throws {UnmappedNumberError} If tap counts are out of valid range $[1, R] \times [1, C]$.
   *
   * @example
   * ```typescript
   * const val = cipher.invertPulses(1, 2);
   * ```
   */
  invertPulses(rowTaps: number, colTaps: number): number {
    if (
      typeof rowTaps !== "number" ||
      !Number.isFinite(rowTaps) ||
      !Number.isInteger(rowTaps) ||
      rowTaps < 1 ||
      rowTaps > this.rows ||
      typeof colTaps !== "number" ||
      !Number.isFinite(colTaps) ||
      !Number.isInteger(colTaps) ||
      colTaps < 1 ||
      colTaps > this.cols
    ) {
      throw new UnmappedNumberError({
        value: typeof rowTaps === "number" && Number.isFinite(rowTaps) ? rowTaps : NaN,
        message: `Pulse tap counts (${String(rowTaps)}, ${String(colTaps)}) are out of bounds for grid dimensions ${this.rows}x${this.cols} (valid range 1..${this.rows}, 1..${this.cols})`,
        alphabetName: "Hebrew",
      });
    }

    return this.grid[rowTaps - 1]![colTaps - 1]!;
  }

  /**
   * Converts a plaintext vector into a sequence of structured `PulsePair` records.
   *
   * @param plaintext Immutable numerical array of plaintext character scalars.
   * @returns Deeply frozen array of PulsePair objects.
   *
   * @example
   * ```typescript
   * const pairs = cipher.toPulsePairs([1, 13]);
   * ```
   */
  toPulsePairs(plaintext: readonly number[]): readonly PulsePair[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const output: PulsePair[] = new Array(len);
    for (let i = 0; i < len; i++) {
      output[i] = this.projectCharacter(plaintext[i]!);
    }

    return Object.freeze(output);
  }

  /**
   * Decodes an array of structured `PulsePair` records back into plaintext character scalars.
   *
   * @param pulsePairs Array of PulsePair records.
   * @returns Deeply frozen array of recovered plaintext character scalars.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.fromPulsePairs([{ rowTaps: 1, colTaps: 1 }]);
   * ```
   */
  fromPulsePairs(pulsePairs: readonly PulsePair[]): readonly number[] {
    const len = pulsePairs.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const output: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const pair = pulsePairs[i]!;
      output[i] = this.invertPulses(pair.rowTaps, pair.colTaps);
    }

    return Object.freeze(output);
  }

  /**
   * Generates a temporal discrete pulse train stream with explicit tap markers and pause tokens.
   *
   * Mathematical Model:
   * For each character $p_i$, emits $T_{\text{row}}(p_i)$ unit pulses (value 1), followed by
   * an intra-character pause token, followed by $T_{\text{col}}(p_i)$ unit pulses (value 1).
   * Successive characters are demarcated by an inter-character pause token.
   *
   * @param plaintext Plaintext numerical vector.
   * @param pauseToken Optional overriding intra-character pause token (defaults to this.pauseToken).
   * @param letterPauseToken Optional overriding inter-character pause token (defaults to this.letterPauseToken).
   * @returns Deeply frozen numerical stream representing the discrete temporal pulse train.
   *
   * @example
   * ```typescript
   * const stream = cipher.toPulseStream([1, 13]); // [1, 0, 1, -1, 1, 0, 1, 1]
   * ```
   */
  toPulseStream(
    plaintext: readonly number[],
    pauseToken = this.pauseToken,
    letterPauseToken = this.letterPauseToken
  ): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const stream: number[] = [];
    for (let i = 0; i < len; i++) {
      const pulse = this.projectCharacter(plaintext[i]!);
      for (let r = 0; r < pulse.rowTaps; r++) {
        stream.push(1);
      }
      stream.push(pauseToken);
      for (let c = 0; c < pulse.colTaps; c++) {
        stream.push(1);
      }
      if (i < len - 1) {
        stream.push(letterPauseToken);
      }
    }

    return Object.freeze(stream);
  }

  /**
   * Recovers plaintext character scalars from a temporal discrete pulse train stream.
   *
   * @param stream Discrete temporal pulse stream containing tap markers and pause tokens.
   * @param pauseToken Optional overriding intra-character pause token.
   * @param letterPauseToken Optional overriding inter-character pause token.
   * @returns Deeply frozen array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If pulse counts cannot be parsed or are invalid.
   */
  fromPulseStream(
    stream: readonly number[],
    pauseToken = this.pauseToken,
    letterPauseToken = this.letterPauseToken
  ): readonly number[] {
    if (stream.length === 0) {
      return Object.freeze([]);
    }

    // Split stream into letter chunks using letterPauseToken
    const letterChunks: number[][] = [];
    let currentChunk: number[] = [];

    for (const val of stream) {
      if (val === letterPauseToken) {
        if (currentChunk.length > 0) {
          letterChunks.push(currentChunk);
          currentChunk = [];
        }
      } else {
        currentChunk.push(val);
      }
    }
    if (currentChunk.length > 0) {
      letterChunks.push(currentChunk);
    }

    const output: number[] = [];

    for (const chunk of letterChunks) {
      const pauseIndex = chunk.indexOf(pauseToken);
      if (pauseIndex === -1) {
        throw new UnmappedNumberError({
          value: NaN,
          message: `Pulse stream letter chunk lacks intra-letter pause token ${pauseToken}`,
          alphabetName: "Hebrew",
        });
      }

      const rowPart = chunk.slice(0, pauseIndex);
      const colPart = chunk.slice(pauseIndex + 1);

      // Verify rowPart and colPart only contain pulse taps (value 1)
      for (const tap of rowPart) {
        if (tap !== 1) {
          throw new UnmappedNumberError({
            value: tap,
            message: `Invalid pulse marker ${tap} in row tap train (expected 1)`,
            alphabetName: "Hebrew",
          });
        }
      }
      for (const tap of colPart) {
        if (tap !== 1) {
          throw new UnmappedNumberError({
            value: tap,
            message: `Invalid pulse marker ${tap} in column tap train (expected 1)`,
            alphabetName: "Hebrew",
          });
        }
      }

      const rowTaps = rowPart.length;
      const colTaps = colPart.length;
      output.push(this.invertPulses(rowTaps, colTaps));
    }

    return Object.freeze(output);
  }

  /**
   * Checks whether a character scalar exists within the grid mapping.
   *
   * @param char Character scalar to check.
   * @returns True if character is mapped in grid, false otherwise.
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
      const normalized = CoordinatePulseEncoding.safeMod(char, this.modulus);
      return this.charToCoord.has(normalized);
    }
    return false;
  }

  /**
   * Checks whether a 1-based pulse tap count pair falls within valid grid dimensions.
   *
   * @param rowTaps 1-based row tap count.
   * @param colTaps 1-based column tap count.
   * @returns True if $1 \le rowTaps \le R$ and $1 \le colTaps \le C$, false otherwise.
   */
  hasPulses(rowTaps: number, colTaps: number): boolean {
    return (
      typeof rowTaps === "number" &&
      Number.isFinite(rowTaps) &&
      Number.isInteger(rowTaps) &&
      rowTaps >= 1 &&
      rowTaps <= this.rows &&
      typeof colTaps === "number" &&
      Number.isFinite(colTaps) &&
      Number.isInteger(colTaps) &&
      colTaps >= 1 &&
      colTaps <= this.cols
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
   * @returns Formatted summary string e.g. "CoordinatePulseEncoding(rows=5, cols=5, modulus=22)".
   */
  toString(): string {
    return `CoordinatePulseEncoding(rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, pauseToken, letterPauseToken, and grid.
   */
  toJSON(): Record<string, unknown> {
    return {
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      pauseToken: this.pauseToken,
      letterPauseToken: this.letterPauseToken,
      grid: this.grid.map((r) => [...r]),
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid with 1-based tap annotations.
   *
   * Complexity:
   * - Time Complexity: $O(R \times C)$.
   * - Space Complexity: $O(R \times C)$ string output buffer.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const colHeaders = Array.from({ length: this.cols }, (_, c) =>
      `Tap ${c + 1}`.padStart(6, " ")
    ).join(" ");
    const separator = "-".repeat(12 + this.cols * 7);
    const lines: string[] = [
      `CoordinatePulseEncoding (rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`,
      `Row \\ Col  | ${colHeaders}`,
      separator,
    ];

    for (let r = 0; r < this.rows; r++) {
      const rowHeader = `Tap ${r + 1}`.padStart(10, " ");
      const rowCells = this.grid[r]!
        .map((val) => val.toString().padStart(6, " "))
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
