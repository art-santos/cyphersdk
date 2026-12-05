import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  CoordinateTriplet,
  Fractionated3DConfig,
  FractionatedCoordinateSplit3DInterface,
  EncryptResult,
  DecryptResult,
} from "./fractionated-coordinate-split-3d.types.ts";

/**
 * Type guard validating if an input value is a Fractionated3DConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value conforms to the Fractionated3DConfig structural contract.
 */
function isConfigObject(value: unknown): value is Fractionated3DConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "cube" in value &&
    "period" in value
  );
}

/**
 * Pure deterministic implementation of Fractionated Coordinate Split 3D Quad (Trifid Cipher).
 *
 * Mathematical Principles:
 * The Trifid Cipher (invented by Félix Delastelle c. 1902) is a 3-dimensional fractionating cipher combining
 * 3D cubic tensor coordinate projection with block-based horizontal transposition. Plaintext characters
 * are converted into 3D Cartesian coordinates $(l_i, r_i, c_i)$ (layer, row, col), segmented into blocks
 * of size $P$ (period), serialized into a concatenated coordinate stream $[l_0, \dots, l_{K-1}, r_0, \dots, r_{K-1}, c_0, \dots, c_{K-1}]$,
 * and re-tripled into new coordinates $[(l'_0, r'_0, c'_0), \dots]$ to reconstruct ciphertext scalars.
 *
 * Forward Fractionation (Encryption):
 * For each block of length $K \le P$:
 * $$[p_0..p_{K-1}] \to \begin{pmatrix} l_0 & \dots & l_{K-1} \\ r_0 & \dots & r_{K-1} \\ c_0 & \dots & c_{K-1} \end{pmatrix} \to [l_0..l_{K-1}, r_0..r_{K-1}, c_0..c_{K-1}] \to [p'_0..p'_{K-1}]$$
 *
 * Inverse Fractionation (Decryption):
 * For each block of length $K \le P$:
 * $$[p'_0..p'_{K-1}] \to [l'_0, r'_0, c'_0, \dots, l'_{K-1}, r'_{K-1}, c'_{K-1}] \to \begin{pmatrix} l_0 & \dots & l_{K-1} \\ r_0 & \dots & r_{K-1} \\ c_0 & \dots & c_{K-1} \end{pmatrix} \to [p_0..p_{K-1}]$$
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
 * import { FractionatedCoordinateSplit3D } from "./fractionated-coordinate-split-3d.ts";
 *
 * const cube = [
 *   [[0, 1, 2], [3, 4, 5], [6, 7, 8]],
 *   [[9, 10, 11], [12, 13, 14], [15, 16, 17]],
 *   [[18, 19, 20], [21, 22, 23], [24, 25, 26]],
 * ];
 * const cipher = new FractionatedCoordinateSplit3D({ cube, period: 3 });
 * const ciphertext = cipher.encrypt([0, 13, 26]);
 * const decrypted = cipher.decrypt(ciphertext); // [0, 13, 26]
 * ```
 */
export class FractionatedCoordinateSplit3D
  implements FractionatedCoordinateSplit3DInterface, Iterable<readonly (readonly number[])[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: Fractionated3DConfig;

  /**
   * Period block size $P$ for coordinate fractionation grouping ($P \ge 1$).
   */
  readonly period: number;

  /**
   * Number of layers in the coordinate cube ($L \ge 1$).
   */
  readonly layers: number;

  /**
   * Number of rows in each layer of the coordinate cube ($R \ge 1$).
   */
  readonly rows: number;

  /**
   * Number of columns in each row of the coordinate cube ($C \ge 1$).
   */
  readonly cols: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly modulus: number;

  /**
   * Deeply frozen immutable 3D cube tensor.
   */
  readonly cube: readonly (readonly (readonly number[])[])[];

  /**
   * Internal fast reverse lookup index: scalar -> coordinate triplet [layer, row, col].
   */
  private readonly charToCoord: Map<number, CoordinateTriplet>;

  /**
   * Instantiates a new FractionatedCoordinateSplit3D cipher from a configuration object.
   *
   * @param config Configuration options record containing cube, period, and optional layers, rows, cols, modulus.
   */
  constructor(config: Fractionated3DConfig);

  /**
   * Instantiates a new FractionatedCoordinateSplit3D cipher directly from positional parameters.
   *
   * @param cube 3D cubic tensor of character scalars.
   * @param period Fractionation period block size.
   * @param layers Optional declared layer count.
   * @param rows Optional declared row count.
   * @param cols Optional declared column count.
   * @param modulus Optional modular quotient ring order (defaults to 22).
   */
  constructor(
    cube: readonly (readonly (readonly number[])[])[],
    period: number,
    layers?: number,
    rows?: number,
    cols?: number,
    modulus?: number
  );

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrCube Configuration record or 3D cube array.
   * @param maybePeriod Period block size when using positional arguments.
   * @param maybeLayers Optional layer count when using positional arguments.
   * @param maybeRows Optional row count when using positional arguments.
   * @param maybeCols Optional column count when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @throws {MatrixDimensionError} If cube is empty, ragged, non-cubic, or dimensions mismatch.
   * @throws {VectorDimensionMismatchError} If period is not a positive integer.
   * @throws {InvalidModulusError} If modulus < 2.
   * @throws {UnmappedNumberError} If any cube cell is non-integer or non-finite.
   */
  constructor(
    configOrCube:
      | Fractionated3DConfig
      | readonly (readonly (readonly number[])[])[],
    maybePeriod?: number,
    maybeLayers?: number,
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ) {
    let rawCube: readonly (readonly (readonly number[])[])[];
    let rawPeriod: number | undefined;
    let rawLayers: number | undefined;
    let rawRows: number | undefined;
    let rawCols: number | undefined;
    let rawModulus: number;

    if (isConfigObject(configOrCube)) {
      rawCube = configOrCube.cube;
      rawPeriod = configOrCube.period;
      rawLayers = configOrCube.layers;
      rawRows = configOrCube.rows;
      rawCols = configOrCube.cols;
      rawModulus = configOrCube.modulus ?? 22;
    } else if (Array.isArray(configOrCube)) {
      rawCube = configOrCube;
      rawPeriod = maybePeriod;
      rawLayers = maybeLayers;
      rawRows = maybeRows;
      rawCols = maybeCols;
      rawModulus = maybeModulus ?? 22;
    } else {
      throw new MatrixDimensionError({
        message: "Cube configuration must be an object or a 3D array",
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

    // Validate cube is non-empty array
    if (!Array.isArray(rawCube) || rawCube.length === 0) {
      throw new MatrixDimensionError({
        message: "Cube must be a non-empty 3D array",
        expectedRows: 1,
        actualRows: Array.isArray(rawCube) ? rawCube.length : 0,
      });
    }

    const actualLayers = rawCube.length;
    const firstLayer = rawCube[0];
    if (!Array.isArray(firstLayer) || firstLayer.length === 0) {
      throw new MatrixDimensionError({
        message: "Cube layers must be non-empty arrays",
        expectedRows: 1,
        actualRows: Array.isArray(firstLayer) ? firstLayer.length : 0,
      });
    }

    const actualRows = firstLayer.length;
    const firstRow = firstLayer[0];
    if (!Array.isArray(firstRow) || firstRow.length === 0) {
      throw new MatrixDimensionError({
        message: "Cube rows must be non-empty arrays",
        expectedCols: 1,
        actualCols: Array.isArray(firstRow) ? firstRow.length : 0,
      });
    }
    const actualCols = firstRow.length;

    // Validate cubic geometry (layers === rows === cols)
    if (actualLayers !== actualRows || actualRows !== actualCols) {
      throw new MatrixDimensionError({
        message: `Trifid cipher cube must be cubic (layers === rows === cols), received ${actualLayers}x${actualRows}x${actualCols}`,
        expectedRows: actualLayers,
        actualRows: actualRows,
        expectedCols: actualLayers,
        actualCols: actualCols,
      });
    }

    // Resolve or validate layer count
    const resolvedLayers = rawLayers ?? actualLayers;
    if (
      typeof resolvedLayers !== "number" ||
      !Number.isFinite(resolvedLayers) ||
      !Number.isInteger(resolvedLayers) ||
      resolvedLayers <= 0
    ) {
      throw new MatrixDimensionError({
        message: `Layer count must be a positive integer, received ${String(resolvedLayers)}`,
        expectedRows: 1,
        actualRows:
          typeof resolvedLayers === "number" && Number.isFinite(resolvedLayers)
            ? resolvedLayers
            : 0,
      });
    }
    if (resolvedLayers !== actualLayers) {
      throw new MatrixDimensionError({
        message: `Declared layers ${resolvedLayers} does not match actual cube layer count ${actualLayers}`,
        expectedRows: resolvedLayers,
        actualRows: actualLayers,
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
        message: `Declared rows ${resolvedRows} does not match actual cube row count ${actualRows}`,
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
        message: `Declared cols ${resolvedCols} does not match actual cube column count ${actualCols}`,
        expectedCols: resolvedCols,
        actualCols,
      });
    }

    // Defensive clone of cube and validation of each layer, row, and cell
    const clonedCube: (readonly (readonly number[])[])[] = [];
    const charToCoordMap = new Map<number, CoordinateTriplet>();

    for (let l = 0; l < actualLayers; l++) {
      const layer = rawCube[l];
      if (!Array.isArray(layer)) {
        throw new MatrixDimensionError({
          message: `Cube layer ${l} must be an array`,
          expectedRows: actualRows,
          actualRows: l,
        });
      }
      if (layer.length !== actualRows) {
        throw new MatrixDimensionError({
          message: `Cube layer ${l} row count ${layer.length} does not match expected row count ${actualRows}`,
          expectedRows: actualRows,
          actualRows: layer.length,
        });
      }

      const clonedLayer: (readonly number[])[] = [];
      for (let r = 0; r < actualRows; r++) {
        const row = layer[r];
        if (!Array.isArray(row)) {
          throw new MatrixDimensionError({
            message: `Cube layer ${l} row ${r} must be an array`,
            expectedCols: actualCols,
            actualCols: 0,
          });
        }
        if (row.length !== actualCols) {
          throw new MatrixDimensionError({
            message: `Cube layer ${l} row ${r} length ${row.length} does not match expected column count ${actualCols}`,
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
              message: `Cube cell at [${l}, ${r}, ${c}] must be a finite integer, received ${String(val)}`,
              alphabetName: "Hebrew",
            });
          }
          clonedRow[c] = val;

          const coord: CoordinateTriplet = Object.freeze([l, r, c]);
          if (!charToCoordMap.has(val)) {
            charToCoordMap.set(val, coord);
          }
        }
        clonedLayer.push(Object.freeze(clonedRow));
      }
      clonedCube.push(Object.freeze(clonedLayer));
    }

    this.period = rawPeriod;
    this.layers = resolvedLayers;
    this.rows = resolvedRows;
    this.cols = resolvedCols;
    this.modulus = rawModulus;
    this.cube = Object.freeze(clonedCube);
    this.charToCoord = charToCoordMap;

    this.config = Object.freeze({
      cube: this.cube,
      period: this.period,
      layers: this.layers,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
    });
  }

  /**
   * Static factory method for instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh FractionatedCoordinateSplit3D instance.
   *
   * @example
   * ```typescript
   * const cipher = FractionatedCoordinateSplit3D.create({ cube, period: 3 });
   * ```
   */
  static create(config: Fractionated3DConfig): FractionatedCoordinateSplit3D;

  /**
   * Static factory method for instantiation via positional arguments.
   *
   * @param cube 3D cubic tensor of character scalars.
   * @param period Fractionation period block size.
   * @param layers Optional layer dimension.
   * @param rows Optional row dimension.
   * @param cols Optional column dimension.
   * @param modulus Optional modular ring order.
   * @returns Fresh FractionatedCoordinateSplit3D instance.
   *
   * @example
   * ```typescript
   * const cipher = FractionatedCoordinateSplit3D.create(cube, 3, 3, 3, 3, 22);
   * ```
   */
  static create(
    cube: readonly (readonly (readonly number[])[])[],
    period: number,
    layers?: number,
    rows?: number,
    cols?: number,
    modulus?: number
  ): FractionatedCoordinateSplit3D;

  /**
   * Static factory implementation handling both config and positional overloads.
   *
   * @param configOrCube Configuration record or 3D cube array.
   * @param maybePeriod Fractionation period block size.
   * @param maybeLayers Optional layer count.
   * @param maybeRows Optional row count.
   * @param maybeCols Optional column count.
   * @param maybeModulus Optional modular ring order.
   * @returns Fresh FractionatedCoordinateSplit3D instance.
   */
  static create(
    configOrCube:
      | Fractionated3DConfig
      | readonly (readonly (readonly number[])[])[],
    maybePeriod?: number,
    maybeLayers?: number,
    maybeRows?: number,
    maybeCols?: number,
    maybeModulus?: number
  ): FractionatedCoordinateSplit3D {
    if (isConfigObject(configOrCube)) {
      return new FractionatedCoordinateSplit3D(configOrCube);
    }
    return new FractionatedCoordinateSplit3D(
      configOrCube,
      maybePeriod ?? 1,
      maybeLayers,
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
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param value Real or integer number.
   * @param modulus Positive modulus base $m$ (defaults to 22).
   * @returns Positive residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * FractionatedCoordinateSplit3D.safeMod(-1, 22); // 21
   * ```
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
    return FractionatedCoordinateSplit3D.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a 3D fractionated ciphertext vector.
   *
   * Transformation Rule:
   * Plaintext is partitioned into contiguous blocks of length $P$. Within each block of length $K$:
   * 1. Symbols are converted to layer, row, and column vectors:
   *    $\mathbf{l} = [l_0..l_{K-1}], \mathbf{r} = [r_0..r_{K-1}], \mathbf{c} = [c_0..c_{K-1}]$.
   * 2. Coordinates are serialized horizontally into stream $\mathbf{S} = [l_0..l_{K-1}, r_0..r_{K-1}, c_0..c_{K-1}]$.
   * 3. Stream triplets $(S[3j], S[3j+1], S[3j+2])$ are queried in tensor $\mathcal{G}$ to yield cipher symbols $p'_j$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for output.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of fractionated ciphertext scalars.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped in the cube.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([0, 13, 26]);
   * ```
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

      // Extract layer, row, and column coordinates for current block
      const layers: number[] = new Array(blockLen);
      const rows: number[] = new Array(blockLen);
      const cols: number[] = new Array(blockLen);

      for (let i = 0; i < blockLen; i++) {
        const p = plaintext[offset + i]!;
        const [l, r, c] = this.projectCharacter(p);
        layers[i] = l;
        rows[i] = r;
        cols[i] = c;
      }

      // Serialize [l_0..l_{K-1}, r_0..r_{K-1}, c_0..c_{K-1}]
      const stream: number[] = new Array(blockLen * 3);
      for (let i = 0; i < blockLen; i++) {
        stream[i] = layers[i]!;
        stream[blockLen + i] = rows[i]!;
        stream[blockLen * 2 + i] = cols[i]!;
      }

      // Regroup consecutive triplets and invert through cube
      for (let j = 0; j < blockLen; j++) {
        const lNew = stream[j * 3]!;
        const rNew = stream[j * 3 + 1]!;
        const cNew = stream[j * 3 + 2]!;
        output[offset + j] = this.invertCoordinate(lNew, rNew, cNew);
      }

      offset += blockLen;
    }

    return Object.freeze(output);
  }

  /**
   * Decrypts a 3D fractionated ciphertext vector back into plaintext character scalars.
   *
   * Inversion Rule:
   * Ciphertext is partitioned into blocks of length $P$. Within each block of length $K$:
   * 1. Cipher symbols are mapped to coordinate triplets forming stream $\mathbf{S} = [l'_0, r'_0, c'_0, \dots, l'_{K-1}, r'_{K-1}, c'_{K-1}]$.
   * 2. Stream is trifurcated into original layer $\mathbf{l} = S[0..K-1]$, row $\mathbf{r} = S[K..2K-1]$, and column $\mathbf{c} = S[2K..3K-1]$.
   * 3. Original coordinate triplets $(l_i, r_i, c_i)$ are queried in tensor $\mathcal{G}$ to recover plaintext symbols $p_i$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for plaintext array.
   *
   * @param ciphertext Immutable numerical array of fractionated ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If any ciphertext character is non-integer or unmapped in the cube.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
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

      // Serialize coordinate stream from ciphertext triplets
      const stream: number[] = new Array(blockLen * 3);
      for (let j = 0; j < blockLen; j++) {
        const cVal = ciphertext[offset + j]!;
        const [lTrip, rTrip, cTrip] = this.projectCharacter(cVal);
        stream[j * 3] = lTrip;
        stream[j * 3 + 1] = rTrip;
        stream[j * 3 + 2] = cTrip;
      }

      // Recover original layer, row, and column coordinates
      for (let i = 0; i < blockLen; i++) {
        const lOrig = stream[i]!;
        const rOrig = stream[blockLen + i]!;
        const cOrig = stream[blockLen * 2 + i]!;
        output[offset + i] = this.invertCoordinate(lOrig, rOrig, cOrig);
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
   * const transformed = cipher.transform([0, 13, 26]);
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
   *
   * @example
   * ```typescript
   * const res = cipher.encryptDetailed([0, 13, 26]);
   * console.log(res.ciphertext);
   * ```
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Fractionated ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const res = cipher.decryptDetailed(ciphertext);
   * console.log(res.plaintext);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Projects a single character scalar to its 3D coordinate triplet [layer, row, col].
   *
   * @param char Character scalar to look up in the cube.
   * @returns Frozen coordinate triplet tuple [layer, row, col].
   * @throws {UnmappedNumberError} If character is not a finite integer or not found in cube.
   *
   * @example
   * ```typescript
   * const [l, r, c] = cipher.projectCharacter(13);
   * ```
   */
  projectCharacter(char: number): CoordinateTriplet {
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
      const normalized = FractionatedCoordinateSplit3D.safeMod(
        char,
        this.modulus
      );
      coord = this.charToCoord.get(normalized);
    }

    if (!coord) {
      throw new UnmappedNumberError({
        value: char,
        message: `Character scalar ${char} is not mapped in the cube`,
        alphabetName: "Hebrew",
      });
    }

    return coord;
  }

  /**
   * Inverts a 3D coordinate triplet [layer, row, col] back to its character scalar.
   *
   * @param layer Zero-indexed layer coordinate $l \in [0, L - 1]$.
   * @param row Zero-indexed row coordinate $r \in [0, R - 1]$.
   * @param col Zero-indexed column coordinate $c \in [0, C - 1]$.
   * @returns Character scalar residing at $\mathcal{G}[l, r, c]$.
   * @throws {UnmappedNumberError} If coordinate is out of bounds $[0, L - 1] \times [0, R - 1] \times [0, C - 1]$.
   *
   * @example
   * ```typescript
   * const val = cipher.invertCoordinate(0, 1, 2);
   * ```
   */
  invertCoordinate(layer: number, row: number, col: number): number {
    if (
      typeof layer !== "number" ||
      !Number.isFinite(layer) ||
      !Number.isInteger(layer) ||
      layer < 0 ||
      layer >= this.layers ||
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
        value: typeof layer === "number" && Number.isFinite(layer) ? layer : NaN,
        message: `Coordinate [${String(layer)}, ${String(row)}, ${String(col)}] is out of bounds for cube dimensions ${this.layers}x${this.rows}x${this.cols}`,
        alphabetName: "Hebrew",
      });
    }

    return this.cube[layer]![row]![col]!;
  }

  /**
   * Checks whether a character scalar is mapped in the cube.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in cube, false otherwise.
   *
   * @example
   * ```typescript
   * const exists = cipher.hasCharacter(13); // true
   * ```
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
      const normalized = FractionatedCoordinateSplit3D.safeMod(
        char,
        this.modulus
      );
      return this.charToCoord.has(normalized);
    }
    return false;
  }

  /**
   * Checks whether a 3D coordinate triplet falls within valid cube dimensions.
   *
   * @param layer Layer index.
   * @param row Row index.
   * @param col Column index.
   * @returns True if $0 \le layer < L$, $0 \le row < R$, and $0 \le col < C$, false otherwise.
   *
   * @example
   * ```typescript
   * const valid = cipher.hasCoordinate(0, 1, 2); // true
   * ```
   */
  hasCoordinate(layer: number, row: number, col: number): boolean {
    return (
      typeof layer === "number" &&
      Number.isFinite(layer) &&
      Number.isInteger(layer) &&
      layer >= 0 &&
      layer < this.layers &&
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
   * Retrieves cube layer at given index with negative indexing support.
   *
   * @param layer Layer index (negative values count backwards from $L$).
   * @returns 2D layer matrix or undefined if index is out of bounds.
   */
  at(layer: number): readonly (readonly number[])[] | undefined;

  /**
   * Retrieves cube row at (layer, row) with negative indexing support.
   *
   * @param layer Layer index (negative values count backwards from $L$).
   * @param row Row index (negative values count backwards from $R$).
   * @returns Row vector or undefined if index is out of bounds.
   */
  at(layer: number, row: number): readonly number[] | undefined;

  /**
   * Retrieves cube cell at (layer, row, col) with negative indexing support.
   *
   * @param layer Layer index (negative values count backwards from $L$).
   * @param row Row index (negative values count backwards from $R$).
   * @param col Column index (negative values count backwards from $C$).
   * @returns Cell scalar value or undefined if out of bounds.
   */
  at(layer: number, row: number, col: number): number | undefined;

  /**
   * Overloaded layer, row, or cell access implementation.
   *
   * @param layer Layer index (negative values count backwards from $L$).
   * @param row Optional row index (negative values count backwards from $R$).
   * @param col Optional column index (negative values count backwards from $C$).
   * @returns Layer matrix, row vector, cell scalar, or undefined if out of bounds.
   */
  at(
    layer: number,
    row?: number,
    col?: number
  ): readonly (readonly number[])[] | readonly number[] | number | undefined {
    const resolvedLayer = layer < 0 ? this.layers + layer : layer;
    if (resolvedLayer < 0 || resolvedLayer >= this.layers) {
      return undefined;
    }
    const layerData = this.cube[resolvedLayer];
    if (!layerData) {
      return undefined;
    }
    if (row === undefined) {
      return layerData;
    }

    const resolvedRow = row < 0 ? this.rows + row : row;
    if (resolvedRow < 0 || resolvedRow >= this.rows) {
      return undefined;
    }
    const rowData = layerData[resolvedRow];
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
   * @returns Formatted summary string e.g. "FractionatedCoordinateSplit3D(period=3, layers=3, rows=3, cols=3, modulus=22)".
   */
  toString(): string {
    return `FractionatedCoordinateSplit3D(period=${this.period}, layers=${this.layers}, rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing period, layers, rows, cols, modulus, and cube.
   */
  toJSON(): Record<string, unknown> {
    return {
      period: this.period,
      layers: this.layers,
      rows: this.rows,
      cols: this.cols,
      modulus: this.modulus,
      cube: this.cube.map((layer) => layer.map((row) => [...row])),
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of all layers in the coordinate cube.
   *
   * Complexity:
   * - Time Complexity: $O(L \times R \times C)$.
   * - Space Complexity: $O(L \times R \times C)$ string output buffer.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const colHeaders = Array.from({ length: this.cols }, (_, c) =>
      c.toString().padStart(4, " ")
    ).join(" ");
    const separator = "-".repeat(10 + this.cols * 5);
    const lines: string[] = [
      `FractionatedCoordinateSplit3D (period=${this.period}, layers=${this.layers}, rows=${this.rows}, cols=${this.cols}, modulus=${this.modulus})`,
    ];

    for (let l = 0; l < this.layers; l++) {
      lines.push(`--- Layer ${l} ---`);
      lines.push(`Row \\ Col | ${colHeaders}`);
      lines.push(separator);

      const layerData = this.cube[l]!;
      for (let r = 0; r < this.rows; r++) {
        const rowHeader = r.toString().padStart(8, " ");
        const rowCells = layerData[r]!
          .map((val) => val.toString().padStart(4, " "))
          .join(" ");
        lines.push(`${rowHeader} | ${rowCells}`);
      }
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over cube layers.
   *
   * @returns Iterator yielding each 2D layer matrix in the cube.
   */
  [Symbol.iterator](): Iterator<readonly (readonly number[])[]> {
    return this.cube[Symbol.iterator]();
  }
}
