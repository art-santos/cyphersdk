/**
 * @file turning-grille-mask-rotation.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/turning-grille-mask-rotation
 * @description
 * Pure functional, deterministic implementation of the Turning Grille Mask Rotation Quad
 * (Cardan Grille / Fleissner Grille), operating at Step 37 of the 50-step deciphering lifecycle
 * (Paradigm 7: Transposition & Geometric Matrix Rearrangements).
 *
 * Mathematical Foundation:
 * - Cardan Grille Transposition: Employs a square mask of even dimension $S = 2N \times 2N$
 *   containing $N^2 = (S/2)^2$ aperture cutouts.
 * - 4-Orbit Partition Invariant:
 *   Under successive $90^\circ$ clockwise rotations $R_{90}^k$ ($k \in \{0, 1, 2, 3\}$),
 *   the aperture coordinates form an exact partition of the full $S \times S$ grid:
 *   $$\bigcup_{k=0}^3 R_{90}^k(\text{Apertures}) = [0..2N-1] \times [0..2N-1], \quad \text{mutually disjoint}$$
 * - $90^\circ$ Clockwise Rotation Mapping:
 *   $$R_{90}(r, c) = (c, S - 1 - r)$$
 * - Writing Order: In each rotation orientation $k$, characters are written into apertures
 *   ordered in standard row-major sequence (ascending row, then ascending column).
 * - Readout Order: Ciphertext is produced by reading the resulting grid row-by-row.
 * - Inversion & Decryption: Reconstructs the grid from row-major ciphertext and reads out
 *   characters along the original 4-rotation aperture sequence.
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  TurningGrilleMaskConfig,
  EncryptResult,
  DecryptResult,
  TurningGrilleMaskRotationInterface,
} from "./turning-grille-mask-rotation.types.ts";

/**
 * Type guard validating if an unknown input matches the TurningGrilleMaskConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to TurningGrilleMaskConfig.
 */
function isConfigObject(value: unknown): value is TurningGrilleMaskConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "size" in value &&
    "apertures" in value
  );
}

/**
 * Validates and extracts the square grille dimension parameter.
 *
 * Mathematical Invariants:
 * - Dimension $S$ must be a finite positive even integer ($S \in \{2, 4, 6, \dots\}$).
 * - Odd dimensions, negative numbers, non-integers, and zero violate 4-orbit rotation symmetry.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param size Candidate size parameter.
 * @returns Validated positive even integer dimension.
 * @throws {MatrixDimensionError} If size is not an even integer >= 2.
 */
function validateSize(size: unknown): number {
  if (
    typeof size !== "number" ||
    !Number.isFinite(size) ||
    !Number.isInteger(size) ||
    size < 2 ||
    size % 2 !== 0
  ) {
    throw new MatrixDimensionError({
      message: `Grille size must be an even integer >= 2, received ${String(size)}`,
      expectedRows: 2,
      actualRows: typeof size === "number" && Number.isFinite(size) ? size : 0,
      expectedCols: 2,
      actualCols: typeof size === "number" && Number.isFinite(size) ? size : 0,
    });
  }
  return size;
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
 * Validates that an input numerical vector consists of valid finite integers.
 *
 * Mathematical Invariants:
 * - Input must be a valid array.
 * - Every element must be a finite integer.
 *
 * @param vector Candidate numerical array.
 * @param vectorName Descriptive name for error messages.
 * @returns Validated numerical array.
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
 * Rotates a 2D coordinate 90 degrees clockwise within a square grid of dimension $S$.
 *
 * Mathematical Formula:
 * $$R_{90}(r, c) = (c, S - 1 - r)$$
 *
 * @param coord Coordinate tuple $[row, col]$.
 * @param size Dimension of the square grid $S$.
 * @returns Rotated coordinate tuple $[c, S - 1 - r]$.
 */
function rotateCoordinate90(
  coord: readonly [number, number],
  size: number
): readonly [number, number] {
  return [coord[1], size - 1 - coord[0]];
}

/**
 * Validates aperture coordinates, verifies the 4-orbit mutual disjointness condition,
 * and constructs the complete sequence of cells in write order.
 *
 * Mathematical Invariants:
 * - Aperture count must equal exactly $N^2 = (S/2)^2$.
 * - Each aperture $[r, c]$ must satisfy $0 \le r < S$ and $0 \le c < S$.
 * - All $4N^2 = S^2$ rotated positions across rotations $k \in \{0, 1, 2, 3\}$
 *   must cover every cell of $[0..S-1] \times [0..S-1]$ exactly once without collision.
 *
 * @param size Dimension of the square grid $S = 2N$.
 * @param rawApertures Candidate apertures array.
 * @returns Object containing validated, frozen apertures and writeOrder arrays.
 * @throws {MatrixDimensionError} If apertures length or coordinates are invalid or violate disjointness.
 * @throws {UnmappedNumberError} If any aperture coordinate is not a finite integer.
 */
function validateAndBuildGrille(
  size: number,
  rawApertures: unknown
): {
  apertures: readonly (readonly [number, number])[];
  writeOrder: readonly (readonly [number, number])[];
} {
  if (!Array.isArray(rawApertures)) {
    throw new MatrixDimensionError({
      message: `Apertures must be an array, received ${String(rawApertures)}`,
      expectedRows: (size / 2) ** 2,
      actualRows: 0,
    });
  }

  const expectedCount = (size / 2) ** 2;
  if (rawApertures.length !== expectedCount) {
    throw new MatrixDimensionError({
      message: `Expected exactly ${expectedCount} apertures for size ${size}x${size}, received ${rawApertures.length}`,
      expectedRows: expectedCount,
      actualRows: rawApertures.length,
    });
  }

  // Defensively copy and validate each aperture coordinate
  const clonedApertures: [number, number][] = [];
  for (let i = 0; i < rawApertures.length; i++) {
    const item = rawApertures[i];
    if (!Array.isArray(item) || item.length !== 2) {
      throw new MatrixDimensionError({
        message: `Aperture at index ${i} must be a coordinate pair [row, col], received ${String(item)}`,
        expectedCols: 2,
        actualCols: Array.isArray(item) ? item.length : 0,
      });
    }

    const [r, c] = item;
    if (
      typeof r !== "number" ||
      !Number.isFinite(r) ||
      !Number.isInteger(r) ||
      typeof c !== "number" ||
      !Number.isFinite(c) ||
      !Number.isInteger(c)
    ) {
      throw new UnmappedNumberError({
        message: `Aperture at index ${i} contains non-integer coordinates: [${String(r)}, ${String(c)}]`,
        value: typeof r === "number" && Number.isFinite(r) ? r : 0,
        alphabetName: "GrilleCoordinates",
      });
    }

    if (r < 0 || r >= size || c < 0 || c >= size) {
      throw new MatrixDimensionError({
        message: `Aperture at index ${i} coordinate [${r}, ${c}] is out of bounds for ${size}x${size} grille`,
        expectedRows: size,
        actualRows: r,
        expectedCols: size,
        actualCols: c,
      });
    }

    clonedApertures.push([r, c]);
  }

  // Verify 4-orbit mutual disjointness and build writeOrder across all 4 rotations
  const visitedCells = new Set<string>();
  const writeOrderAccumulator: [number, number][] = [];

  for (let rot = 0; rot < 4; rot++) {
    const rotationApertures: [number, number][] = [];

    for (let i = 0; i < clonedApertures.length; i++) {
      let coord: readonly [number, number] = clonedApertures[i]!;
      for (let step = 0; step < rot; step++) {
        coord = rotateCoordinate90(coord, size);
      }

      const key = `${coord[0]},${coord[1]}`;
      if (visitedCells.has(key)) {
        throw new MatrixDimensionError({
          message: `Aperture rotation collision at coordinate [${coord[0]}, ${coord[1]}] during rotation ${rot * 90}°: apertures violate mutual disjointness`,
          expectedRows: size,
          actualRows: coord[0],
          expectedCols: size,
          actualCols: coord[1],
        });
      }
      visitedCells.add(key);
      rotationApertures.push([coord[0], coord[1]]);
    }

    // Sort visible apertures in row-major order: primary row ascending, secondary col ascending
    rotationApertures.sort((a, b) => {
      if (a[0] !== b[0]) {
        return a[0] - b[0];
      }
      return a[1] - b[1];
    });

    for (const ap of rotationApertures) {
      writeOrderAccumulator.push(ap);
    }
  }

  // Ensure all S^2 cells are covered
  if (visitedCells.size !== size * size) {
    throw new MatrixDimensionError({
      message: `Apertures failed to cover all ${size * size} cells under 4 rotations, covered ${visitedCells.size}`,
      expectedRows: size * size,
      actualRows: visitedCells.size,
    });
  }

  const frozenApertures = Object.freeze(
    clonedApertures.map(coord => Object.freeze([coord[0], coord[1]] as const))
  );
  const frozenWriteOrder = Object.freeze(
    writeOrderAccumulator.map(coord => Object.freeze([coord[0], coord[1]] as const))
  );

  return {
    apertures: frozenApertures,
    writeOrder: frozenWriteOrder,
  };
}

/**
 * Turning Grille Mask Rotation Quad (Cardan Grille / Fleissner Grille).
 *
 * Encapsulates deterministic geometric cardan turning grille transposition where plaintext
 * vectors are inscribed through aperture cutouts in a $2N \times 2N$ mask rotated through
 * four successive $90^\circ$ quadrant orientations ($0^\circ$, $90^\circ$, $180^\circ$, $270^\circ$)
 * and extracted by row-major reading.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^L$$
 *
 * @example
 * ```typescript
 * import { TurningGrilleMaskRotation } from "./turning-grille-mask-rotation.ts";
 *
 * const cipher = new TurningGrilleMaskRotation({
 *   size: 4,
 *   apertures: [[0, 0], [0, 1], [0, 2], [1, 1]],
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class TurningGrilleMaskRotation
  implements TurningGrilleMaskRotationInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: TurningGrilleMaskConfig;

  /**
   * The even dimension $S = 2N$ of the square transposition grid ($S \ge 2$).
   */
  readonly size: number;

  /**
   * Deeply frozen array of aperture coordinates $[row, col]$ at $0^\circ$ orientation.
   */
  readonly apertures: readonly (readonly [number, number])[];

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Whether padding with `nullValue` is active for partial blocks.
   */
  readonly padNulls: boolean;

  /**
   * Numerical value used for null padding when enabled.
   */
  readonly nullValue: number;

  /**
   * Maximum capacity of a single grille block ($S^2 = 4N^2$).
   */
  readonly capacity: number;

  /**
   * Complete sequence of grid coordinates visited across all 4 rotations in write order.
   */
  readonly writeOrder: readonly (readonly [number, number])[];

  /**
   * Instantiates a new TurningGrilleMaskRotation cipher instance via configuration record.
   *
   * @param config Configuration options containing size, apertures, modulus, and padding settings.
   *
   * @example
   * ```typescript
   * const cipher = new TurningGrilleMaskRotation({
   *   size: 4,
   *   apertures: [[0, 0], [0, 1], [0, 2], [1, 1]],
   *   modulus: 22,
   * });
   * ```
   */
  constructor(config: TurningGrilleMaskConfig);

  /**
   * Instantiates a new TurningGrilleMaskRotation cipher instance via positional parameters.
   *
   * @param size Even grille dimension $S = 2N \ge 2$.
   * @param apertures Array of $N^2$ aperture coordinate tuples $[row, col]$.
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new TurningGrilleMaskRotation(4, [[0, 0], [0, 1], [0, 2], [1, 1]], 22);
   * ```
   */
  constructor(
    size: number,
    apertures: readonly (readonly [number, number])[],
    modulus?: number
  );

  /**
   * Universal constructor implementation.
   *
   * @param configOrSize Configuration record or grille dimension.
   * @param maybeApertures Apertures if positional parameters are passed.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   */
  constructor(
    configOrSize: TurningGrilleMaskConfig | number,
    maybeApertures?: readonly (readonly [number, number])[],
    maybeModulus?: number
  ) {
    let rawSize: unknown;
    let rawApertures: unknown;
    let rawModulus: unknown;
    let rawPadNulls: boolean = false;
    let rawNullValue: number = 0;

    if (isConfigObject(configOrSize)) {
      rawSize = configOrSize.size;
      rawApertures = configOrSize.apertures;
      rawModulus = configOrSize.modulus;
      rawPadNulls = configOrSize.padNulls ?? false;
      rawNullValue = configOrSize.nullValue ?? 0;
    } else if (typeof configOrSize === "number") {
      rawSize = configOrSize;
      rawApertures = maybeApertures;
      rawModulus = maybeModulus;
    } else {
      throw new MatrixDimensionError({
        message: "Configuration must be an object with 'size' and 'apertures' or positional parameters",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const resolvedSize = validateSize(rawSize);
    const resolvedModulus = validateModulus(rawModulus);
    const { apertures, writeOrder } = validateAndBuildGrille(
      resolvedSize,
      rawApertures
    );

    this.size = resolvedSize;
    this.apertures = apertures;
    this.modulus = resolvedModulus;
    this.padNulls = rawPadNulls;
    this.nullValue = rawNullValue;
    this.capacity = resolvedSize * resolvedSize;
    this.writeOrder = writeOrder;

    this.config = Object.freeze({
      size: resolvedSize,
      apertures,
      padNulls: rawPadNulls,
      nullValue: rawNullValue,
      modulus: resolvedModulus,
    });
  }

  /**
   * Static factory method to instantiate a new TurningGrilleMaskRotation cipher from a config record.
   *
   * Complexity:
   * - Time Complexity: $O(S^2)$.
   * - Space Complexity: $O(S^2)$.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated TurningGrilleMaskRotation instance.
   *
   * @example
   * ```typescript
   * const cipher = TurningGrilleMaskRotation.create({
   *   size: 4,
   *   apertures: [[0, 0], [0, 1], [0, 2], [1, 1]],
   * });
   * ```
   */
  static create(config: TurningGrilleMaskConfig): TurningGrilleMaskRotation;

  /**
   * Static factory method to instantiate a new TurningGrilleMaskRotation cipher via positional parameters.
   *
   * @param size Even grille dimension $S = 2N \ge 2$.
   * @param apertures Array of $N^2$ aperture coordinate tuples $[row, col]$.
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated TurningGrilleMaskRotation instance.
   *
   * @example
   * ```typescript
   * const cipher = TurningGrilleMaskRotation.create(4, [[0, 0], [0, 1], [0, 2], [1, 1]]);
   * ```
   */
  static create(
    size: number,
    apertures: readonly (readonly [number, number])[],
    modulus?: number
  ): TurningGrilleMaskRotation;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrSize Configuration record or grille dimension.
   * @param maybeApertures Apertures if positional parameters are used.
   * @param maybeModulus Modulus if positional parameters are used.
   * @returns Newly instantiated TurningGrilleMaskRotation instance.
   */
  static create(
    configOrSize: TurningGrilleMaskConfig | number,
    maybeApertures?: readonly (readonly [number, number])[],
    maybeModulus?: number
  ): TurningGrilleMaskRotation {
    if (typeof configOrSize === "number") {
      return new TurningGrilleMaskRotation(
        configOrSize,
        maybeApertures!,
        maybeModulus
      );
    }
    return new TurningGrilleMaskRotation(configOrSize);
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
   * TurningGrilleMaskRotation.safeMod(-1, 22); // Returns 21
   * ```
   */
  static safeMod(n: number, m = 22): number {
    return ((n % m) + m) % m;
  }

  /**
   * Computes the 90-degree clockwise rotation of a coordinate within a grid of given dimension.
   *
   * Formula:
   * $$R_{90}(r, c) = (c, size - 1 - r)$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param coord Coordinate tuple $[row, col]$.
   * @param size Square grid dimension.
   * @returns Rotated coordinate tuple $[row', col']$.
   *
   * @example
   * ```typescript
   * TurningGrilleMaskRotation.rotate90([0, 0], 4); // Returns [0, 3]
   * ```
   */
  static rotate90(
    coord: readonly [number, number],
    size: number
  ): readonly [number, number] {
    return rotateCoordinate90(coord, size);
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
   * Encrypts a single block of plaintext of length $M \le S^2$.
   *
   * Algorithmic Steps:
   * 1. Writes $M$ plaintext values into the first $M$ positions of `this.writeOrder`.
   * 2. Identifies the active cells $W = \text{writeOrder}[0..M-1]$.
   * 3. Sorts $W$ in row-major order (primary row ascending, secondary col ascending).
   * 4. Reads out values from active cells in that row-major order.
   *
   * @param block Sub-array of plaintext scalars of length $\le S^2$.
   * @returns Transposed block ciphertext array.
   */
  private encryptBlock(block: readonly number[]): number[] {
    const M = block.length;
    if (M === 0) {
      return [];
    }

    // Grid initialized with sentinels
    const grid: number[][] = Array.from({ length: this.size }, () =>
      new Array<number>(this.size).fill(-1)
    );

    // Inscribe plaintext scalars into the grid following writeOrder
    for (let i = 0; i < M; i++) {
      const [r, c] = this.writeOrder[i]!;
      grid[r]![c] = this.safeMod(block[i]!);
    }

    // Active cells sorted in row-major order
    const activeCells = this.writeOrder.slice(0, M).map(c => [c[0], c[1]] as [number, number]);
    activeCells.sort((a, b) => {
      if (a[0] !== b[0]) {
        return a[0] - b[0];
      }
      return a[1] - b[1];
    });

    const result = new Array<number>(M);
    for (let i = 0; i < M; i++) {
      const [r, c] = activeCells[i]!;
      result[i] = grid[r]![c]!;
    }

    return result;
  }

  /**
   * Decrypts a single block of ciphertext of length $M \le S^2$.
   *
   * Algorithmic Steps:
   * 1. Identifies the active cells $W = \text{writeOrder}[0..M-1]$.
   * 2. Sorts $W$ in row-major order.
   * 3. Distributes the $M$ ciphertext scalars into active cells in row-major order.
   * 4. Reads out values from the grid following `writeOrder[0..M-1]`.
   *
   * @param block Sub-array of ciphertext scalars of length $\le S^2$.
   * @returns Recovered plaintext block array.
   */
  private decryptBlock(block: readonly number[]): number[] {
    const M = block.length;
    if (M === 0) {
      return [];
    }

    // Active cells sorted in row-major order
    const activeCells = this.writeOrder.slice(0, M).map(c => [c[0], c[1]] as [number, number]);
    activeCells.sort((a, b) => {
      if (a[0] !== b[0]) {
        return a[0] - b[0];
      }
      return a[1] - b[1];
    });

    const grid: number[][] = Array.from({ length: this.size }, () =>
      new Array<number>(this.size).fill(-1)
    );

    // Place ciphertext scalars into active cells in row-major order
    for (let i = 0; i < M; i++) {
      const [r, c] = activeCells[i]!;
      grid[r]![c] = this.safeMod(block[i]!);
    }

    // Readout following writeOrder to recover original plaintext
    const result = new Array<number>(M);
    for (let i = 0; i < M; i++) {
      const [r, c] = this.writeOrder[i]!;
      result[i] = grid[r]![c]!;
    }

    return result;
  }

  /**
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Algorithmic Steps:
   * 1. Validates input vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. Applies null padding if `padNulls` is active so length is a multiple of $S^2$.
   * 3. Partitions the vector into blocks of maximum capacity $S^2$.
   * 4. For each block, inscribes values through the 4 rotation aperture masks and reads row-major.
   * 5. Returns deeply frozen immutable array.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L + S^2)$ where $L$ is vector length and $S$ is grille dimension.
   * - Space Complexity: $O(L + S^2)$ for intermediate grids and ciphertext allocation.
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

    // Determine effective input with optional padding
    let effectiveInput: readonly number[];
    if (this.padNulls) {
      const cap = this.capacity;
      const rem = N % cap;
      if (rem !== 0) {
        const padCount = cap - rem;
        const padded = new Array<number>(N + padCount);
        for (let i = 0; i < N; i++) {
          padded[i] = plaintext[i]!;
        }
        for (let i = 0; i < padCount; i++) {
          padded[N + i] = this.nullValue;
        }
        effectiveInput = padded;
      } else {
        effectiveInput = plaintext;
      }
    } else {
      effectiveInput = plaintext;
    }

    const cap = this.capacity;
    const totalLen = effectiveInput.length;
    const result: number[] = new Array<number>(totalLen);
    let outIdx = 0;

    for (let offset = 0; offset < totalLen; offset += cap) {
      const block = effectiveInput.slice(offset, Math.min(offset + cap, totalLen));
      const encryptedBlock = this.encryptBlock(block);
      for (let i = 0; i < encryptedBlock.length; i++) {
        result[outIdx++] = encryptedBlock[i]!;
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Algorithmic Steps:
   * 1. Validates ciphertext vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$.
   * 2. Partitions ciphertext into blocks of maximum capacity $S^2$.
   * 3. For each block, maps row-major ciphertext values into the active grid cells.
   * 4. Reads out elements in the original 4-rotation aperture write sequence.
   * 5. Returns deeply frozen immutable array.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L + S^2)$ where $L$ is vector length and $S$ is grille dimension.
   * - Space Complexity: $O(L + S^2)$ for intermediate grids and plaintext allocation.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array.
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

    const cap = this.capacity;
    const result: number[] = new Array<number>(N);
    let outIdx = 0;

    for (let offset = 0; offset < N; offset += cap) {
      const block = ciphertext.slice(offset, Math.min(offset + cap, N));
      const decryptedBlock = this.decryptBlock(block);
      for (let i = 0; i < decryptedBlock.length; i++) {
        result[outIdx++] = decryptedBlock[i]!;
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
   * Retrieves an aperture coordinate from the $0^\circ$ mask with support for negative index offsets.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Aperture index (negative indices count backwards from aperture count).
   * @returns Aperture coordinate $[row, col]$ or undefined if index is out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // First aperture [0, 0]
   * cipher.at(-1); // Last aperture [1, 1]
   * ```
   */
  at(index: number): (readonly [number, number]) | undefined {
    const len = this.apertures.length;
    const resolved = index < 0 ? len + index : index;
    if (resolved < 0 || resolved >= len) {
      return undefined;
    }
    return this.apertures[resolved];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "TurningGrilleMaskRotation(size=4, apertures=4, modulus=22)".
   */
  toString(): string {
    return `TurningGrilleMaskRotation(size=${this.size}, apertures=${this.apertures.length}, modulus=${this.modulus})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing size, apertures, modulus, and padding configuration.
   */
  toJSON(): Record<string, unknown> {
    return {
      size: this.size,
      apertures: this.apertures.map(c => [c[0], c[1]]),
      modulus: this.modulus,
      padNulls: this.padNulls,
      nullValue: this.nullValue,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the turning grille and rotation coverage.
   *
   * @param vector Optional vector to display packed into the grid.
   * @returns Formatted multi-line ASCII representation.
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `TurningGrilleMaskRotation (size=${this.size}x${this.size}, apertures=${this.apertures.length}, modulus=${this.modulus})`,
    ];

    const S = this.size;
    const N = S / 2;
    const aperturesPerRot = N * N;

    // Determine rotation label for each cell
    const cellRotations: string[][] = Array.from({ length: S }, () =>
      new Array<string>(S).fill("  - ")
    );

    for (let i = 0; i < this.writeOrder.length; i++) {
      const [r, c] = this.writeOrder[i]!;
      const rot = Math.floor(i / aperturesPerRot);
      cellRotations[r]![c] = `R${rot}`;
    }

    if (!vector || vector.length === 0) {
      lines.push("Rotation Coverage Map:");
      const headerCols = ["Row \\ Col"];
      for (let c = 0; c < S; c++) {
        headerCols.push(`Col ${c}`.padStart(6, " "));
      }
      lines.push(headerCols.join(" | "));
      lines.push("-".repeat(lines[lines.length - 1]!.length));

      for (let r = 0; r < S; r++) {
        const rowCols = [`Row ${r}`.padEnd(9, " ")];
        for (let c = 0; c < S; c++) {
          rowCols.push(cellRotations[r]![c]!.padStart(6, " "));
        }
        lines.push(rowCols.join(" | "));
      }

      return lines.join("\n");
    }

    // When vector is provided, show values in grid
    const grid: number[][] = Array.from({ length: S }, () =>
      new Array<number>(S).fill(-1)
    );
    const M = Math.min(vector.length, this.capacity);
    for (let i = 0; i < M; i++) {
      const [r, c] = this.writeOrder[i]!;
      grid[r]![c] = this.safeMod(vector[i]!);
    }

    lines.push(`Vector Packed Grid (length=${vector.length}, capacity=${this.capacity}):`);
    const headerCols = ["Row \\ Col"];
    for (let c = 0; c < S; c++) {
      headerCols.push(`Col ${c}`.padStart(6, " "));
    }
    lines.push(headerCols.join(" | "));
    lines.push("-".repeat(lines[lines.length - 1]!.length));

    for (let r = 0; r < S; r++) {
      const rowCols = [`Row ${r}`.padEnd(9, " ")];
      for (let c = 0; c < S; c++) {
        const val = grid[r]![c]!;
        if (val !== -1) {
          rowCols.push(String(val).padStart(6, " "));
        } else {
          rowCols.push("  -   ");
        }
      }
      lines.push(rowCols.join(" | "));
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding aperture coordinates $[row, col]$ at $0^\circ$ orientation.
   *
   * @returns Generator yielding aperture coordinates.
   */
  *[Symbol.iterator](): Iterator<readonly [number, number]> {
    for (let i = 0; i < this.apertures.length; i++) {
      yield this.apertures[i]!;
    }
  }
}
