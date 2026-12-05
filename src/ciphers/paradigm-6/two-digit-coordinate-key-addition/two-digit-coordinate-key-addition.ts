import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  CoordinatePair,
  TwoDigitCoordinateConfig,
  TwoDigitCoordinateKeyAdditionInterface,
  EncryptResult,
  DecryptResult,
} from "./two-digit-coordinate-key-addition.types.ts";

/**
 * Type guard validating if an input value conforms to TwoDigitCoordinateConfig.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a valid configuration record.
 */
function isConfigObject(value: unknown): value is TwoDigitCoordinateConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "grid" in value &&
    "key" in value
  );
}

/**
 * Pure deterministic implementation of Two Digit Coordinate Key Addition Quad (Nihilist Cipher).
 *
 * Mathematical Principles:
 * The Nihilist cipher is a classical fractionating substitution cipher developed in the late 19th
 * century by Russian nihilist revolutionaries. It combines a Polybius square coordinate projection
 * with keyed element-wise arithmetic addition over $\mathbb{Z}$.
 *
 * Forward Transformation (Encryption):
 * 1. Plaintext character $p_i$ is mapped to its Polybius coordinate:
 *    $$p_i \mapsto N(p_i) = 10 \cdot r_{p_i} + c_{p_i}$$
 *    where $(r_{p_i}, c_{p_i})$ denotes 1-based row and column indices in the grid.
 * 2. Key symbol $k_{i \pmod L}$ is mapped to its Polybius coordinate:
 *    $$K_i = 10 \cdot r_{k_{i \pmod L}} + c_{k_{i \pmod L}}$$
 * 3. Ciphertext element is computed by direct integer addition:
 *    $$C_i = N(p_i) + K_i = (10 \cdot r_{p_i} + c_{p_i}) + (10 \cdot r_{k_{i \pmod L}} + c_{k_{i \pmod L}})$$
 *
 * Inverse Transformation (Decryption):
 * 1. Subtract key coordinate from ciphertext:
 *    $$N(p_i) = C_i - K_i$$
 * 2. Extract row and column coordinates:
 *    $$r_{p_i} = \lfloor N(p_i) / 10 \rfloor, \quad c_{p_i} = N(p_i) \pmod{10}$$
 * 3. Look up recovered coordinates in the Polybius grid $\mathcal{G}[r_{p_i} - 1, c_{p_i} - 1]$.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Encryption Time: $O(N)$ where $N$ is vector length, via $O(1)$ hash map coordinate lookups.
 * - Decryption Time: $O(N)$ where $N$ is ciphertext length.
 * - Auxiliary Space: $O(N)$ for allocating deeply frozen output vectors.
 *
 * @example
 * ```typescript
 * import { TwoDigitCoordinateKeyAddition } from "./two-digit-coordinate-key-addition.ts";
 *
 * const cipher = new TwoDigitCoordinateKeyAddition({
 *   grid: [
 *     [1, 13, 20, 12],
 *     [11, 4, 14, 9],
 *     [0, 21, 5, 8],
 *     [2, 3, 6, 7],
 *   ],
 *   key: [1, 13, 20],
 * });
 *
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class TwoDigitCoordinateKeyAddition
  implements TwoDigitCoordinateKeyAdditionInterface, Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: TwoDigitCoordinateConfig;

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
   * Whether coordinates are 1-based (canonical Nihilist 11..55) or 0-based (00..44).
   */
  readonly oneBased: boolean;

  /**
   * Deeply frozen immutable 2D grid matrix.
   */
  readonly grid: readonly (readonly number[])[];

  /**
   * Deeply frozen key vector.
   */
  readonly key: readonly number[];

  /**
   * Internal fast reverse lookup index: scalar -> coordinate pair [row, col].
   */
  private readonly charToCoord: Map<number, CoordinatePair>;

  /**
   * Internal pre-resolved key coordinate numbers for the repeating key schedule.
   */
  private readonly resolvedKeyCoords: readonly number[];

  /**
   * Instantiates a new TwoDigitCoordinateKeyAddition cipher from a configuration object.
   *
   * @param config Configuration options record containing grid, key, and optional rows, cols, modulus, oneBased.
   */
  constructor(config: TwoDigitCoordinateConfig);

  /**
   * Instantiates a new TwoDigitCoordinateKeyAddition cipher directly from positional parameters.
   *
   * @param grid 2D array of character scalars.
   * @param key Keyword vector of character scalars or coordinate numbers.
   * @param rows Optional declared row count.
   * @param cols Optional declared column count.
   * @param modulus Optional modular quotient ring order (defaults to 22).
   * @param oneBased Optional flag indicating 1-based coordinates (defaults to true).
   */
  constructor(
    grid: readonly (readonly number[])[],
    key: readonly number[],
    rows?: number,
    cols?: number,
    modulus?: number,
    oneBased?: boolean
  );

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrGrid Configuration record or 2D grid array.
   * @param maybeKey Keyword vector when using positional parameters.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @param maybeOneBased Optional 1-based coordinate flag when using positional arguments.
   * @throws {MatrixDimensionError} If grid is empty, ragged, or dimensions mismatch.
   * @throws {VectorDimensionMismatchError} If key is empty or not an array.
   * @throws {InvalidModulusError} If modulus < 2.
   * @throws {UnmappedNumberError} If any grid cell is non-integer or key cannot be mapped.
   */
  constructor(
    configOrGrid:
      | TwoDigitCoordinateConfig
      | readonly (readonly number[])[],
    maybeKey?: readonly number[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number,
    maybeOneBased?: boolean
  ) {
    let rawGrid: readonly (readonly number[])[];
    let rawKey: readonly number[] | undefined;
    let rawRows: number | undefined;
    let rawCols: number | undefined;
    let rawModulus: number;
    let rawOneBased: boolean;

    if (isConfigObject(configOrGrid)) {
      rawGrid = configOrGrid.grid;
      rawKey = configOrGrid.key;
      rawRows = configOrGrid.rows;
      rawCols = configOrGrid.cols;
      rawModulus = configOrGrid.modulus ?? 22;
      rawOneBased = configOrGrid.oneBased ?? true;
    } else if (Array.isArray(configOrGrid)) {
      rawGrid = configOrGrid;
      rawKey = maybeKey;
      rawRows = maybeRows;
      rawCols = maybeCols;
      rawModulus = maybeModulus ?? 22;
      rawOneBased = maybeOneBased ?? true;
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

    // Validate key
    if (!Array.isArray(rawKey) || rawKey.length === 0) {
      throw new VectorDimensionMismatchError({
        message: "Key vector must be a non-empty array of numbers",
        expectedLength: 1,
        actualLength: Array.isArray(rawKey) ? rawKey.length : 0,
      });
    }

    // Validate grid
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
        message: `Grid rows must be a positive integer, received ${String(resolvedRows)}`,
        expectedRows: actualRows,
        actualRows: typeof resolvedRows === "number" ? resolvedRows : 0,
      });
    }
    if (resolvedRows !== actualRows) {
      throw new MatrixDimensionError({
        message: `Declared rows (${resolvedRows}) does not match actual grid rows (${actualRows})`,
        expectedRows: resolvedRows,
        actualRows: actualRows,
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
        message: `Grid cols must be a positive integer, received ${String(resolvedCols)}`,
        expectedCols: actualCols,
        actualCols: typeof resolvedCols === "number" ? resolvedCols : 0,
      });
    }
    if (resolvedCols !== actualCols) {
      throw new MatrixDimensionError({
        message: `Declared cols (${resolvedCols}) does not match actual grid cols (${actualCols})`,
        expectedCols: resolvedCols,
        actualCols: actualCols,
      });
    }

    // Validate raggedness and cell values, construct charToCoord map and frozen clone
    const clonedGrid: (readonly number[])[] = [];
    const charMap = new Map<number, CoordinatePair>();

    for (let r = 0; r < actualRows; r++) {
      const row = rawGrid[r];
      if (!Array.isArray(row) || row.length !== actualCols) {
        throw new MatrixDimensionError({
          message: `Grid row ${r} has length ${Array.isArray(row) ? row.length : 0}, expected ${actualCols}`,
          expectedCols: actualCols,
          actualCols: Array.isArray(row) ? row.length : 0,
        });
      }

      const rowCopy: number[] = [];
      for (let c = 0; c < actualCols; c++) {
        const val = row[c];
        if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
          throw new UnmappedNumberError({
            message: `Grid cell at (${r}, ${c}) contains invalid non-integer value: ${String(val)}`,
            value: typeof val === "number" ? val : 0,
          });
        }
        rowCopy.push(val);
        if (!charMap.has(val)) {
          charMap.set(val, Object.freeze([r, c] as const));
        }
      }
      clonedGrid.push(Object.freeze(rowCopy));
    }

    // Resolve key coordinates
    const resolvedKeyCoordsList: number[] = [];
    for (let i = 0; i < rawKey.length; i++) {
      const k = rawKey[i];
      if (typeof k !== "number" || !Number.isFinite(k) || !Number.isInteger(k)) {
        throw new UnmappedNumberError({
          message: `Key element at index ${i} contains invalid non-integer value: ${String(k)}`,
          value: typeof k === "number" ? k : 0,
        });
      }

      // Check if k exists in grid
      let coordPair = charMap.get(k);
      if (!coordPair) {
        const normalized = ((k % rawModulus) + rawModulus) % rawModulus;
        coordPair = charMap.get(normalized);
      }

      if (coordPair) {
        const [r, c] = coordPair;
        const rCoord = rawOneBased ? r + 1 : r;
        const cCoord = rawOneBased ? c + 1 : c;
        resolvedKeyCoordsList.push(10 * rCoord + cCoord);
      } else {
        // Check if k is already a valid coordinate number
        if (rawOneBased) {
          const rCoord = Math.floor(k / 10);
          const cCoord = k % 10;
          const rIndex = rCoord - 1;
          const cIndex = cCoord - 1;
          if (
            rCoord >= 1 &&
            cCoord >= 1 &&
            rIndex >= 0 &&
            rIndex < actualRows &&
            cIndex >= 0 &&
            cIndex < actualCols
          ) {
            resolvedKeyCoordsList.push(k);
          } else {
            throw new UnmappedNumberError({
              message: `Key element ${k} at index ${i} cannot be mapped to grid coordinates`,
              value: k,
            });
          }
        } else {
          const rIndex = Math.floor(k / 10);
          const cIndex = k % 10;
          if (
            k >= 0 &&
            rIndex >= 0 &&
            rIndex < actualRows &&
            cIndex >= 0 &&
            cIndex < actualCols
          ) {
            resolvedKeyCoordsList.push(k);
          } else {
            throw new UnmappedNumberError({
              message: `Key element ${k} at index ${i} cannot be mapped to grid coordinates`,
              value: k,
            });
          }
        }
      }
    }

    this.rows = actualRows;
    this.cols = actualCols;
    this.modulus = rawModulus;
    this.oneBased = rawOneBased;
    this.grid = Object.freeze(clonedGrid);
    this.key = Object.freeze([...rawKey]);
    this.charToCoord = charMap;
    this.resolvedKeyCoords = Object.freeze(resolvedKeyCoordsList);

    this.config = Object.freeze({
      grid: this.grid,
      key: this.key,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      oneBased: this.oneBased,
    });
  }

  /**
   * Static factory creating a TwoDigitCoordinateKeyAddition instance from config object.
   *
   * @param config Configuration options.
   * @returns Configured TwoDigitCoordinateKeyAddition instance.
   */
  static create(config: TwoDigitCoordinateConfig): TwoDigitCoordinateKeyAddition;

  /**
   * Static factory creating a TwoDigitCoordinateKeyAddition instance from positional parameters.
   *
   * @param grid 2D array of character scalars.
   * @param key Keyword vector.
   * @param rows Optional declared row count.
   * @param cols Optional declared column count.
   * @param modulus Optional modular ring order (default 22).
   * @param oneBased Optional 1-based coordinate flag (default true).
   * @returns Configured TwoDigitCoordinateKeyAddition instance.
   */
  static create(
    grid: readonly (readonly number[])[],
    key: readonly number[],
    rows?: number,
    cols?: number,
    modulus?: number,
    oneBased?: boolean
  ): TwoDigitCoordinateKeyAddition;

  /**
   * Static factory overloaded implementation.
   *
   * @param configOrGrid Configuration record or 2D grid array.
   * @param maybeKey Keyword vector when using positional parameters.
   * @param maybeRows Optional row count.
   * @param maybeCols Optional column count.
   * @param maybeModulus Optional modular ring base.
   * @param maybeOneBased Optional 1-based flag.
   * @returns Configured TwoDigitCoordinateKeyAddition instance.
   */
  static create(
    configOrGrid:
      | TwoDigitCoordinateConfig
      | readonly (readonly number[])[],
    maybeKey?: readonly number[],
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number,
    maybeOneBased?: boolean
  ): TwoDigitCoordinateKeyAddition {
    if (isConfigObject(configOrGrid)) {
      return new TwoDigitCoordinateKeyAddition(configOrGrid);
    }
    return new TwoDigitCoordinateKeyAddition(
      configOrGrid,
      maybeKey ?? [],
      maybeRows,
      maybeCols,
      maybeModulus,
      maybeOneBased
    );
  }

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param value Integer to normalize.
   * @param modulus Modular ring base (default 22).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   */
  static safeMod(value: number, modulus = 22): number {
    return ((value % modulus) + modulus) % modulus;
  }

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * @param value Integer to normalize.
   * @param modulus Modular ring base (defaults to configured modulus).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   */
  safeMod(value: number, modulus = this.modulus): number {
    return TwoDigitCoordinateKeyAddition.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext coordinate-addition vector.
   *
   * Transformation Rule:
   * Each scalar $p_i$ is mapped to coordinate $N(p_i) = 10 \cdot r_{p_i} + c_{p_i}$.
   * Key element $k_{i \pmod L}$ is mapped to coordinate $K_i = 10 \cdot r_{k_i} + c_{k_i}$.
   * Ciphertext is the integer sum:
   * $$C_i = N(p_i) + K_i$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the frozen ciphertext array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of coordinate sum scalars.
   * @throws {UnmappedNumberError} If any character cannot be mapped in the grid.
   *
   * @example
   * ```typescript
   * const cipher = new TwoDigitCoordinateKeyAddition({ grid: [[1, 2], [3, 4]], key: [1] });
   * const ciphertext = cipher.encrypt([1, 4]); // [22, 33]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const keyLen = this.resolvedKeyCoords.length;
    const result: number[] = [];

    for (let i = 0; i < plaintext.length; i++) {
      const p = plaintext[i];
      if (typeof p !== "number" || !Number.isFinite(p) || !Number.isInteger(p)) {
        throw new UnmappedNumberError({
          message: `Plaintext element at index ${i} contains invalid non-integer value: ${String(p)}`,
          value: typeof p === "number" ? p : 0,
        });
      }

      const pCoordNumber = this.getCoordinateNumber(p);
      const keyCoordNumber = this.resolvedKeyCoords[i % keyLen]!;
      result.push(pCoordNumber + keyCoordNumber);
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext vector of coordinate sums back into plaintext character scalars.
   *
   * Inversion Rule:
   * Given ciphertext scalar $C_i$ and key coordinate $K_i$:
   * $$N(p_i) = C_i - K_i$$
   * Extracts $r = \lfloor N(p_i) / 10 \rfloor$ and $c = N(p_i) \pmod{10}$, returning $\mathcal{G}[r, c]$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N = \text{ciphertext.length}$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of coordinate sums.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If recovered coordinates are out of bounds or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([22, 33]); // [1, 4]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const keyLen = this.resolvedKeyCoords.length;
    const result: number[] = [];

    for (let i = 0; i < ciphertext.length; i++) {
      const cVal = ciphertext[i];
      if (typeof cVal !== "number" || !Number.isFinite(cVal) || !Number.isInteger(cVal)) {
        throw new UnmappedNumberError({
          message: `Ciphertext element at index ${i} contains invalid non-integer value: ${String(cVal)}`,
          value: typeof cVal === "number" ? cVal : 0,
        });
      }

      const keyCoordNumber = this.resolvedKeyCoords[i % keyLen]!;
      const pCoordNumber = cVal - keyCoordNumber;

      let rIndex: number;
      let cIndex: number;

      if (this.oneBased) {
        const rCoord = Math.floor(pCoordNumber / 10);
        const cCoord = pCoordNumber % 10;
        rIndex = rCoord - 1;
        cIndex = cCoord - 1;

        if (
          rCoord < 1 ||
          cCoord < 1 ||
          rIndex < 0 ||
          rIndex >= this.rows ||
          cIndex < 0 ||
          cIndex >= this.cols
        ) {
          throw new UnmappedNumberError({
            message: `Decrypted coordinate number ${pCoordNumber} at index ${i} is out of bounds for ${this.rows}x${this.cols} grid`,
            value: cVal,
          });
        }
      } else {
        rIndex = Math.floor(pCoordNumber / 10);
        cIndex = pCoordNumber % 10;

        if (
          pCoordNumber < 0 ||
          rIndex < 0 ||
          rIndex >= this.rows ||
          cIndex < 0 ||
          cIndex >= this.cols
        ) {
          throw new UnmappedNumberError({
            message: `Decrypted coordinate number ${pCoordNumber} at index ${i} is out of bounds for ${this.rows}x${this.cols} grid`,
            value: cVal,
          });
        }
      }

      const rowArr = this.grid[rIndex];
      const scalar = rowArr ? rowArr[cIndex] : undefined;
      if (scalar === undefined) {
        throw new UnmappedNumberError({
          message: `Grid lookup failed at cell (${rIndex}, ${cIndex})`,
          value: cVal,
        });
      }

      result.push(scalar);
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to encipher.
   * @returns Fresh frozen transformed numerical coordinate-sum stream.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2]).map(v => ((v % 22) + 22) % 22);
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
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Projects a single character scalar to its zero-indexed coordinate pair [row, col].
   *
   * @param char Character scalar to look up in the grid.
   * @returns Frozen coordinate pair tuple [row, col].
   * @throws {UnmappedNumberError} If character is not found in grid.
   */
  projectCharacter(char: number): CoordinatePair {
    let coord = this.charToCoord.get(char);
    if (!coord) {
      const normalized = this.safeMod(char, this.modulus);
      coord = this.charToCoord.get(normalized);
    }

    if (!coord) {
      throw new UnmappedNumberError({
        message: `Character scalar ${char} cannot be mapped in the grid`,
        value: char,
      });
    }

    return coord;
  }

  /**
   * Returns the two-digit coordinate number for a character scalar.
   *
   * @param char Character scalar.
   * @returns Two-digit coordinate integer (e.g. 11..55 or 00..44).
   * @throws {UnmappedNumberError} If character is not found in grid.
   */
  getCoordinateNumber(char: number): number {
    const [r, c] = this.projectCharacter(char);
    const rCoord = this.oneBased ? r + 1 : r;
    const cCoord = this.oneBased ? c + 1 : c;
    return 10 * rCoord + cCoord;
  }

  /**
   * Inverts a coordinate pair [row, col] back to its character scalar.
   *
   * @param row Zero-indexed row coordinate $r \in [0, R - 1]$.
   * @param col Zero-indexed column coordinate $c \in [0, C - 1]$.
   * @returns Character scalar residing at $\mathcal{G}[r, c]$.
   * @throws {UnmappedNumberError} If coordinate is out of bounds.
   */
  invertCoordinate(row: number, col: number): number {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      throw new UnmappedNumberError({
        message: `Coordinate (${row}, ${col}) is out of bounds for ${this.rows}x${this.cols} grid`,
        value: row,
      });
    }

    const rowArr = this.grid[row];
    const val = rowArr ? rowArr[col] : undefined;
    if (val === undefined) {
      throw new UnmappedNumberError({
        message: `Grid lookup failed at cell (${row}, ${col})`,
        value: row,
      });
    }

    return val;
  }

  /**
   * Checks whether a character scalar is mapped in the grid.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in grid, false otherwise.
   */
  hasCharacter(char: number): boolean {
    if (this.charToCoord.has(char)) {
      return true;
    }
    const normalized = this.safeMod(char, this.modulus);
    return this.charToCoord.has(normalized);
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
   * Overloaded row or cell access.
   */
  at(row: number, col?: number): readonly number[] | number | undefined {
    const r = row < 0 ? this.rows + row : row;
    if (r < 0 || r >= this.rows) {
      return undefined;
    }

    const rowArr = this.grid[r];
    if (!rowArr) {
      return undefined;
    }

    if (col === undefined) {
      return rowArr;
    }

    const c = col < 0 ? this.cols + col : col;
    if (c < 0 || c >= this.cols) {
      return undefined;
    }

    return rowArr[c];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "TwoDigitCoordinateKeyAddition(grid=4x4, rows=4, cols=4, modulus=22)".
   */
  toString(): string {
    return `TwoDigitCoordinateKeyAddition(grid=${this.rows}x${this.cols}, rows=${this.rows}, cols=${this.cols}, keyLength=${this.key.length}, modulus=${this.modulus}, oneBased=${this.oneBased})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing rows, cols, modulus, oneBased, grid, and key.
   */
  toJSON(): Record<string, unknown> {
    return {
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      oneBased: this.oneBased,
      grid: this.grid.map((row) => [...row]),
      key: [...this.key],
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the coordinate grid with coordinate labels.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const colLabels = Array.from({ length: this.cols }, (_, c) =>
      String(this.oneBased ? c + 1 : c).padStart(4, " ")
    ).join(" ");
    const header = `      ${colLabels}`;
    const separator = `    +${"-".repeat(this.cols * 5 + 1)}`;

    const rowsStr = this.grid
      .map((row, r) => {
        const rowLabel = String(this.oneBased ? r + 1 : r).padStart(3, " ");
        const cells = row.map((cell) => String(cell).padStart(4, " ")).join(" ");
        return `${rowLabel} | ${cells}`;
      })
      .join("\n");

    return `${header}\n${separator}\n${rowsStr}`;
  }

  /**
   * Native iterator over the rows of the coordinate grid.
   *
   * @returns Iterator yielding each row of the grid.
   */
  *[Symbol.iterator](): Iterator<readonly number[]> {
    for (const row of this.grid) {
      yield row;
    }
  }
}
