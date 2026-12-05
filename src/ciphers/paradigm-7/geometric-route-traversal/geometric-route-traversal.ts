/**
 * @file geometric-route-traversal.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/geometric-route-traversal
 * @description
 * Pure functional, deterministic implementation of the Geometric Route Traversal Quad
 * (Route Cipher), operating at Step 37 of the 50-step deciphering lifecycle (Paradigm 7:
 * Transposition & Geometric Matrix Rearrangements).
 *
 * Mathematical Foundation:
 * - Route Cipher: Arranges plaintext numerical vectors into a 2D matrix of dimensions $R \times C$.
 * - Traversal Routes: Extracts values along predefined geometric paths:
 *   - SPIRAL_INWARD_CW: Clockwise inward spiral starting from $(0, 0)$.
 *   - SPIRAL_INWARD_CCW: Counter-clockwise inward spiral starting from $(0, 0)$.
 *   - SPIRAL_OUTWARD_CW: Clockwise outward spiral starting from the center and ending at $(0, 0)$.
 *   - SNAKE_BOUSTROPHEDON: Continuous serpentine row traversal (LTR on even rows, RTL on odd rows).
 *   - DIAGONAL_ZIGZAG: Alternating diagonal traversal across anti-diagonals $r + c = d$.
 * - Primary Transformation Formula:
 *   $$C = \text{ExtractAlongRoute}(M_{R \times C}, \text{RouteType})$$
 * - Decryption / Inversion:
 *   Reconstructs the active filled matrix cells from ciphertext length $N$, assigns ciphertext
 *   elements to the route sequence in the matrix, and reads out values in row-major order.
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  GeometricRouteConfig,
  RouteType,
  EncryptResult,
  DecryptResult,
  GeometricRouteTraversalInterface,
} from "./geometric-route-traversal.types.ts";

/**
 * Valid route types permitted by the cipher.
 */
const VALID_ROUTES: readonly RouteType[] = Object.freeze([
  "SPIRAL_INWARD_CW",
  "SPIRAL_INWARD_CCW",
  "SPIRAL_OUTWARD_CW",
  "SNAKE_BOUSTROPHEDON",
  "DIAGONAL_ZIGZAG",
]);

/**
 * Type guard validating if an unknown candidate matches the GeometricRouteConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to GeometricRouteConfig.
 */
function isConfigObject(value: unknown): value is GeometricRouteConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "rows" in value &&
    "cols" in value &&
    "route" in value
  );
}

/**
 * Validates a matrix dimension parameter ($R$ or $C$).
 *
 * Mathematical Invariants:
 * - Dimension must be a positive integer $\ge 1$.
 *
 * @param dimension Candidate dimension number.
 * @param dimensionName Descriptive name for diagnostics.
 * @returns Validated positive integer.
 * @throws {MatrixDimensionError} If dimension is not a positive integer >= 1.
 */
function validateDimension(dimension: unknown, dimensionName: string): number {
  if (
    typeof dimension !== "number" ||
    !Number.isFinite(dimension) ||
    !Number.isInteger(dimension) ||
    dimension <= 0
  ) {
    throw new MatrixDimensionError({
      message: `${dimensionName} must be a positive integer >= 1, received ${String(dimension)}`,
      expectedRows: 1,
      actualRows: 0,
    });
  }
  return dimension;
}

/**
 * Validates a route traversal trajectory identifier.
 *
 * @param route Candidate route type.
 * @returns Validated RouteType string.
 * @throws {MatrixDimensionError} If route is invalid or unsupported.
 */
function validateRoute(route: unknown): RouteType {
  if (
    typeof route !== "string" ||
    !VALID_ROUTES.includes(route as RouteType)
  ) {
    throw new MatrixDimensionError({
      message: `Invalid route type: received ${String(route)}, expected one of ${VALID_ROUTES.join(", ")}`,
      expectedCols: VALID_ROUTES.length,
      actualCols: 0,
    });
  }
  return route as RouteType;
}

/**
 * Validates and extracts the quotient ring modulus parameter.
 *
 * Mathematical Invariants:
 * - Modulus $m$ must be an integer $\ge 2$.
 * - Defaults to 22 (classical Hebrew alphabet cardinality).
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
        typeof modulus === "number" && Number.isFinite(modulus) ? modulus : 0,
    });
  }
  return modulus;
}

/**
 * Validates that an input numerical vector consists of valid finite integers.
 *
 * @param vector Candidate numerical array.
 * @param vectorName Descriptive name for error messages.
 * @returns Validated array reference.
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
 * Generates coordinate sequence for Clockwise Inward Spiral (`SPIRAL_INWARD_CW`).
 *
 * @param rows Number of grid rows.
 * @param cols Number of grid columns.
 * @returns Ordered array of `[row, col]` pairs.
 */
function generateSpiralInwardCw(
  rows: number,
  cols: number
): readonly (readonly [number, number])[] {
  const coords: [number, number][] = [];
  let top = 0;
  let bottom = rows - 1;
  let left = 0;
  let right = cols - 1;

  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      coords.push([top, c]);
    }
    top++;

    for (let r = top; r <= bottom; r++) {
      coords.push([r, right]);
    }
    right--;

    if (top <= bottom) {
      for (let c = right; c >= left; c--) {
        coords.push([bottom, c]);
      }
      bottom--;
    }

    if (left <= right) {
      for (let r = bottom; r >= top; r--) {
        coords.push([r, left]);
      }
      left++;
    }
  }

  return coords.map(([r, c]) => Object.freeze([r, c] as const));
}

/**
 * Generates coordinate sequence for Counter-Clockwise Inward Spiral (`SPIRAL_INWARD_CCW`).
 *
 * @param rows Number of grid rows.
 * @param cols Number of grid columns.
 * @returns Ordered array of `[row, col]` pairs.
 */
function generateSpiralInwardCcw(
  rows: number,
  cols: number
): readonly (readonly [number, number])[] {
  const coords: [number, number][] = [];
  let top = 0;
  let bottom = rows - 1;
  let left = 0;
  let right = cols - 1;

  while (top <= bottom && left <= right) {
    for (let r = top; r <= bottom; r++) {
      coords.push([r, left]);
    }
    left++;

    if (left <= right && top <= bottom) {
      for (let c = left; c <= right; c++) {
        coords.push([bottom, c]);
      }
      bottom--;
    }

    if (top <= bottom && left <= right) {
      for (let r = bottom; r >= top; r--) {
        coords.push([r, right]);
      }
      right--;
    }

    if (top <= bottom && left <= right) {
      for (let c = right; c >= left; c--) {
        coords.push([top, c]);
      }
      top++;
    }
  }

  return coords.map(([r, c]) => Object.freeze([r, c] as const));
}

/**
 * Generates coordinate sequence for Clockwise Outward Spiral (`SPIRAL_OUTWARD_CW`).
 *
 * Defined as the exact reverse trajectory of the concentric inward clockwise spiral,
 * progressing from center out to corner `(0, 0)`.
 *
 * @param rows Number of grid rows.
 * @param cols Number of grid columns.
 * @returns Ordered array of `[row, col]` pairs.
 */
function generateSpiralOutwardCw(
  rows: number,
  cols: number
): readonly (readonly [number, number])[] {
  const inward = generateSpiralInwardCw(rows, cols);
  return Object.freeze([...inward].reverse());
}

/**
 * Generates coordinate sequence for Snake Boustrophedon (`SNAKE_BOUSTROPHEDON`).
 *
 * Traverses row-by-row: left-to-right on even rows, right-to-left on odd rows.
 *
 * @param rows Number of grid rows.
 * @param cols Number of grid columns.
 * @returns Ordered array of `[row, col]` pairs.
 */
function generateSnakeBoustrophedon(
  rows: number,
  cols: number
): readonly (readonly [number, number])[] {
  const coords: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < cols; c++) {
        coords.push([r, c]);
      }
    } else {
      for (let c = cols - 1; c >= 0; c--) {
        coords.push([r, c]);
      }
    }
  }
  return coords.map(([r, c]) => Object.freeze([r, c] as const));
}

/**
 * Generates coordinate sequence for Diagonal Zigzag (`DIAGONAL_ZIGZAG`).
 *
 * Traverses anti-diagonals $r + c = d$ in alternating directions:
 * even diagonals up-right, odd diagonals down-left.
 *
 * @param rows Number of grid rows.
 * @param cols Number of grid columns.
 * @returns Ordered array of `[row, col]` pairs.
 */
function generateDiagonalZigzag(
  rows: number,
  cols: number
): readonly (readonly [number, number])[] {
  const coords: [number, number][] = [];
  const totalDiagonals = rows + cols - 1;

  for (let d = 0; d < totalDiagonals; d++) {
    if (d % 2 === 0) {
      let r = Math.min(d, rows - 1);
      let c = d - r;
      while (r >= 0 && c < cols) {
        coords.push([r, c]);
        r--;
        c++;
      }
    } else {
      let c = Math.min(d, cols - 1);
      let r = d - c;
      while (c >= 0 && r < rows) {
        coords.push([r, c]);
        r++;
        c--;
      }
    }
  }

  return coords.map(([r, c]) => Object.freeze([r, c] as const));
}

/**
 * Dispatches and generates the coordinate sequence for a given route type.
 *
 * @param rows Number of rows.
 * @param cols Number of columns.
 * @param route Trajectory route type.
 * @returns Frozen array of coordinate pairs.
 */
function generateRouteCoordinates(
  rows: number,
  cols: number,
  route: RouteType
): readonly (readonly [number, number])[] {
  switch (route) {
    case "SPIRAL_INWARD_CW":
      return generateSpiralInwardCw(rows, cols);
    case "SPIRAL_INWARD_CCW":
      return generateSpiralInwardCcw(rows, cols);
    case "SPIRAL_OUTWARD_CW":
      return generateSpiralOutwardCw(rows, cols);
    case "SNAKE_BOUSTROPHEDON":
      return generateSnakeBoustrophedon(rows, cols);
    case "DIAGONAL_ZIGZAG":
      return generateDiagonalZigzag(rows, cols);
  }
}

/**
 * Geometric Route Traversal Quad (Route Cipher).
 *
 * Encapsulates deterministic geometric route transposition where plaintext vectors
 * are packed row-by-row into an $R \times C$ matrix, and extracted along a predefined
 * geometric path:
 * $$C = \text{ExtractAlongRoute}(M_{R \times C}, \text{RouteType})$$
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { GeometricRouteTraversal } from "./geometric-route-traversal.ts";
 *
 * const cipher = new GeometricRouteTraversal({ rows: 3, cols: 3, route: "SPIRAL_INWARD_CW" });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4, 8, 15, 19]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4, 8, 15, 19]
 * ```
 */
export class GeometricRouteTraversal
  implements GeometricRouteTraversalInterface
{
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: GeometricRouteConfig;

  /**
   * Number of rows $R \ge 1$ in the transposition matrix.
   */
  readonly rows: number;

  /**
   * Number of columns $C \ge 1$ in the transposition matrix.
   */
  readonly cols: number;

  /**
   * Geometric route traversal trajectory identifier.
   */
  readonly route: RouteType;

  /**
   * Total cell capacity $K = R \times C$ of the transposition matrix.
   */
  readonly capacity: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Resolved flag indicating whether incomplete inputs are padded to capacity.
   */
  readonly padNulls: boolean;

  /**
   * Resolved filler value used for grid padding when `padNulls` is true.
   */
  readonly nullValue: number;

  /**
   * Resolved sequence of matrix coordinates $(r, c)$ in route traversal order.
   */
  readonly routeCoordinates: readonly (readonly [number, number])[];

  /**
   * Resolved sequence of flat linear indices $(r \cdot C + c)$ in route traversal order.
   */
  readonly routeIndices: readonly number[];

  /**
   * Constructs a new GeometricRouteTraversal cipher from a configuration options record.
   *
   * @param config Configuration options record.
   */
  constructor(config: GeometricRouteConfig);

  /**
   * Constructs a new GeometricRouteTraversal cipher via positional parameters.
   *
   * @param rows Number of rows ($R \ge 1$).
   * @param cols Number of columns ($C \ge 1$).
   * @param route Geometric trajectory route type.
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @param padNulls Whether to pad unfilled cells to capacity (defaults to false).
   * @param nullValue Filler value for padding (defaults to 0).
   */
  constructor(
    rows: number,
    cols: number,
    route: RouteType,
    modulus?: number,
    padNulls?: boolean,
    nullValue?: number
  );

  /**
   * Constructor implementation supporting both configuration record and positional overloads.
   *
   * @param configOrRows Configuration options record or rows number.
   * @param maybeCols Columns number if positional.
   * @param maybeRoute RouteType if positional.
   * @param maybeModulus Modulus if positional.
   * @param maybePadNulls PadNulls if positional.
   * @param maybeNullValue NullValue if positional.
   */
  constructor(
    configOrRows: GeometricRouteConfig | number,
    maybeCols?: number,
    maybeRoute?: RouteType,
    maybeModulus?: number,
    maybePadNulls?: boolean,
    maybeNullValue?: number
  ) {
    let resolvedRows: number;
    let resolvedCols: number;
    let resolvedRoute: RouteType;
    let rawModulus: unknown = maybeModulus;
    let rawPadNulls: unknown = maybePadNulls;
    let rawNullValue: unknown = maybeNullValue;

    if (isConfigObject(configOrRows)) {
      resolvedRows = validateDimension(configOrRows.rows, "rows");
      resolvedCols = validateDimension(configOrRows.cols, "cols");
      resolvedRoute = validateRoute(configOrRows.route);
      rawModulus = configOrRows.modulus;
      rawPadNulls = configOrRows.padNulls;
      rawNullValue = configOrRows.nullValue;
    } else if (typeof configOrRows === "number") {
      resolvedRows = validateDimension(configOrRows, "rows");
      resolvedCols = validateDimension(maybeCols, "cols");
      resolvedRoute = validateRoute(maybeRoute);
    } else {
      throw new MatrixDimensionError({
        message: `GeometricRouteTraversal requires a configuration object or rows/cols/route parameters, received ${String(configOrRows)}`,
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const resolvedModulus = validateModulus(rawModulus);
    const resolvedPadNulls = typeof rawPadNulls === "boolean" ? rawPadNulls : false;

    let resolvedNullValue = 0;
    if (rawNullValue !== undefined) {
      if (
        typeof rawNullValue !== "number" ||
        !Number.isFinite(rawNullValue) ||
        !Number.isInteger(rawNullValue)
      ) {
        throw new UnmappedNumberError({
          message: `nullValue must be an integer, received ${String(rawNullValue)}`,
          value: typeof rawNullValue === "number" && Number.isFinite(rawNullValue) ? rawNullValue : 0,
          alphabetName: "Hebrew-Z22",
        });
      }
      resolvedNullValue = ((rawNullValue % resolvedModulus) + resolvedModulus) % resolvedModulus;
    }

    const capacity = resolvedRows * resolvedCols;
    const coords = generateRouteCoordinates(resolvedRows, resolvedCols, resolvedRoute);
    const indices = coords.map(([r, c]) => r * resolvedCols + c);

    this.rows = resolvedRows;
    this.cols = resolvedCols;
    this.route = resolvedRoute;
    this.capacity = capacity;
    this.modulus = resolvedModulus;
    this.padNulls = resolvedPadNulls;
    this.nullValue = resolvedNullValue;
    this.routeCoordinates = Object.freeze(coords);
    this.routeIndices = Object.freeze(indices);

    this.config = Object.freeze({
      rows: resolvedRows,
      cols: resolvedCols,
      route: resolvedRoute,
      modulus: resolvedModulus,
      padNulls: resolvedPadNulls,
      nullValue: resolvedNullValue,
    });
  }

  /**
   * Static factory method to instantiate a new GeometricRouteTraversal cipher from a config record.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated GeometricRouteTraversal instance.
   *
   * @example
   * ```typescript
   * const cipher = GeometricRouteTraversal.create({ rows: 3, cols: 3, route: "SPIRAL_INWARD_CW" });
   * ```
   */
  static create(config: GeometricRouteConfig): GeometricRouteTraversal;

  /**
   * Static factory method to instantiate a new GeometricRouteTraversal cipher via positional parameters.
   *
   * @param rows Number of rows ($R \ge 1$).
   * @param cols Number of columns ($C \ge 1$).
   * @param route Trajectory route type.
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @param padNulls Whether to pad unfilled cells to capacity (defaults to false).
   * @param nullValue Filler value for padding (defaults to 0).
   * @returns Newly instantiated GeometricRouteTraversal instance.
   *
   * @example
   * ```typescript
   * const cipher = GeometricRouteTraversal.create(3, 3, "SPIRAL_INWARD_CW");
   * ```
   */
  static create(
    rows: number,
    cols: number,
    route: RouteType,
    modulus?: number,
    padNulls?: boolean,
    nullValue?: number
  ): GeometricRouteTraversal;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrRows Configuration record or rows number.
   * @param maybeCols Columns number if positional.
   * @param maybeRoute RouteType if positional.
   * @param maybeModulus Modulus if positional.
   * @param maybePadNulls PadNulls if positional.
   * @param maybeNullValue NullValue if positional.
   * @returns Newly instantiated GeometricRouteTraversal instance.
   */
  static create(
    configOrRows: GeometricRouteConfig | number,
    maybeCols?: number,
    maybeRoute?: RouteType,
    maybeModulus?: number,
    maybePadNulls?: boolean,
    maybeNullValue?: number
  ): GeometricRouteTraversal {
    if (typeof configOrRows === "number") {
      return new GeometricRouteTraversal(
        configOrRows,
        maybeCols!,
        maybeRoute!,
        maybeModulus,
        maybePadNulls,
        maybeNullValue
      );
    }
    return new GeometricRouteTraversal(configOrRows);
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
   * GeometricRouteTraversal.safeMod(-1, 22); // Returns 21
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
   * Encrypts a plaintext numerical vector into a route-transposed ciphertext vector.
   *
   * Algorithmic Steps:
   * 1. Validates input vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. Asserts vector length $N \le capacity$.
   * 3. Determines effective length $L = \text{padNulls} ? capacity : N$.
   * 4. Packs elements row-by-row into an $R \times C$ matrix, padding remaining cells if enabled.
   * 5. Extracts elements along the predefined geometric route.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid and output vector allocation.
   *
   * @param plaintext Numerical vector of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array or length exceeds capacity.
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

    if (N > this.capacity) {
      throw new MatrixDimensionError({
        message: `Plaintext length ${N} exceeds matrix capacity ${this.capacity} of ${this.rows}x${this.cols} matrix`,
        expectedRows: this.rows,
        actualRows: N,
      });
    }

    const effectiveLength = this.padNulls ? this.capacity : N;

    // Build grid filled with sentinel value -1
    const grid: number[][] = Array.from({ length: this.rows }, () =>
      new Array<number>(this.cols).fill(-1)
    );

    // Fill matrix row-major
    for (let i = 0; i < effectiveLength; i++) {
      const r = Math.floor(i / this.cols);
      const c = i % this.cols;
      const val = i < N ? this.safeMod(plaintext[i]!) : this.nullValue;
      grid[r]![c] = val;
    }

    // Readout along route
    const result: number[] = new Array<number>(effectiveLength);
    let outIdx = 0;

    for (let k = 0; k < this.capacity; k++) {
      const [r, c] = this.routeCoordinates[k]!;
      const val = grid[r]![c]!;
      if (val !== -1) {
        result[outIdx++] = val;
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a route-transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Algorithmic Steps:
   * 1. Validates ciphertext vector and checks length against matrix capacity.
   * 2. Asserts length equals capacity if `padNulls` is true.
   * 3. Identifies active route coordinates corresponding to filled row-major cells.
   * 4. Places ciphertext values along the active route coordinates into the matrix.
   * 5. Reads out values in row-major order to reconstruct original plaintext.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(R \times C + N)$ where $N$ is vector length.
   * - Space Complexity: $O(R \times C + N)$ for grid and output vector allocation.
   *
   * @param ciphertext Numerical vector of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array, exceeds capacity, or violates padding.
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

    if (N > this.capacity) {
      throw new MatrixDimensionError({
        message: `Ciphertext length ${N} exceeds matrix capacity ${this.capacity} of ${this.rows}x${this.cols} matrix`,
        expectedRows: this.rows,
        actualRows: N,
      });
    }

    if (this.padNulls && N !== this.capacity) {
      throw new MatrixDimensionError({
        message: `Ciphertext length ${N} must equal matrix capacity ${this.capacity} when padNulls is enabled`,
        expectedRows: this.capacity,
        actualRows: N,
      });
    }

    const effectiveLength = N;

    // Active route coordinates: route cells that correspond to row-major index < effectiveLength
    const activeRouteCoords: (readonly [number, number])[] = [];
    for (let k = 0; k < this.capacity; k++) {
      const [r, c] = this.routeCoordinates[k]!;
      if (r * this.cols + c < effectiveLength) {
        activeRouteCoords.push([r, c]);
      }
    }

    // Grid placement
    const grid: number[][] = Array.from({ length: this.rows }, () =>
      new Array<number>(this.cols).fill(-1)
    );

    for (let j = 0; j < effectiveLength; j++) {
      const [r, c] = activeRouteCoords[j]!;
      grid[r]![c] = this.safeMod(ciphertext[j]!);
    }

    // Readout row-major
    const result: number[] = new Array<number>(effectiveLength);
    for (let i = 0; i < effectiveLength; i++) {
      const r = Math.floor(i / this.cols);
      const c = i % this.cols;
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
   * const transformed = cipher.transform([1, 2, 3]);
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
   * const { plaintext } = cipher.decryptDetailed(ciphertext);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves a route linear index from the route sequence with support for negative index offsets.
   *
   * @param index Route readout sequence index (negative indices count backwards from capacity).
   * @returns Flat cell index in $[0, capacity - 1]$ or undefined if out of range.
   *
   * @example
   * ```typescript
   * const firstCell = cipher.at(0);
   * const lastCell = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    return this.routeIndices.at(index);
  }

  /**
   * Retrieves a route coordinate pair from the route sequence with support for negative index offsets.
   *
   * @param index Route readout sequence index (negative indices count backwards from capacity).
   * @returns Coordinate pair `[row, col]` or undefined if out of range.
   *
   * @example
   * ```typescript
   * const firstCoord = cipher.coordinateAt(0); // [0, 0]
   * ```
   */
  coordinateAt(index: number): readonly [number, number] | undefined {
    return this.routeCoordinates.at(index);
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary string.
   *
   * @example
   * ```typescript
   * console.log(cipher.toString());
   * // "GeometricRouteTraversal(rows=3, cols=3, route=SPIRAL_INWARD_CW, modulus=22, padNulls=false)"
   * ```
   */
  toString(): string {
    return `GeometricRouteTraversal(rows=${this.rows}, cols=${this.cols}, route=${this.route}, modulus=${this.modulus}, padNulls=${this.padNulls})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration and route properties.
   *
   * @example
   * ```typescript
   * const json = cipher.toJSON();
   * ```
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      rows: this.rows,
      cols: this.cols,
      route: this.route,
      capacity: this.capacity,
      modulus: this.modulus,
      padNulls: this.padNulls,
      nullValue: this.nullValue,
      routeCoordinates: this.routeCoordinates.map(([r, c]) => [r, c]),
      routeIndices: [...this.routeIndices],
    });
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the geometric route matrix.
   *
   * @param vector Optional vector to display packed into matrix rows and columns.
   * @returns Formatted multi-line ASCII string.
   *
   * @example
   * ```typescript
   * console.log(cipher.toDebugTable([1, 2, 3, 4]));
   * ```
   */
  toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `GeometricRouteTraversal (rows=${this.rows}, cols=${this.cols}, route=${this.route}, modulus=${this.modulus}, padNulls=${this.padNulls})`,
      `Capacity: ${this.capacity}`,
    ];

    const routeStepMap: Map<string, number> = new Map();
    for (let k = 0; k < this.capacity; k++) {
      const [r, c] = this.routeCoordinates[k]!;
      routeStepMap.set(`${r},${c}`, k);
    }

    const headerCols = ["Row \\ Col"];
    for (let c = 0; c < this.cols; c++) {
      headerCols.push(`Col ${c}`.padStart(12, " "));
    }
    lines.push(headerCols.join(" | "));
    lines.push("-".repeat(lines[lines.length - 1]!.length));

    for (let r = 0; r < this.rows; r++) {
      const rowCols = [`Row ${r}`.padEnd(9, " ")];
      for (let c = 0; c < this.cols; c++) {
        const step = routeStepMap.get(`${r},${c}`) ?? 0;
        const linearIdx = r * this.cols + c;
        if (vector && vector.length > 0) {
          if (linearIdx < vector.length) {
            rowCols.push(`v=${vector[linearIdx]} (#${step})`.padStart(12, " "));
          } else {
            rowCols.push(`- (#${step})`.padStart(12, " "));
          }
        } else {
          rowCols.push(`(#${step})`.padStart(12, " "));
        }
      }
      lines.push(rowCols.join(" | "));
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding flat cell indices in route traversal order $[k_0, k_1, \dots, k_{K-1}]$.
   *
   * @returns Iterator over route linear indices.
   *
   * @example
   * ```typescript
   * for (const idx of cipher) {
   *   console.log(idx);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<number> {
    return this.routeIndices[Symbol.iterator]();
  }
}
