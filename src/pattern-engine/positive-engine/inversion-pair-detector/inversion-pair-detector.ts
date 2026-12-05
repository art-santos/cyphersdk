/**
 * @file Inversion Pair Central Symmetry Detector Implementation
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/inversion-pair-detector
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Central Inversion Symmetry Pairs
 *
 * Identifies reciprocal geometric paths related by 180° central rotational inversion
 * across a matrix grid and evaluates whether their numerical values or gematria sums balance,
 * computing a global symmetry balance score.
 *
 * ### 1. Mathematical Algorithms & Metric Formulations
 * - **180° Rotational Central Inversion Formula:**
 *   In a 2D discrete grid of dimensions $R \times C$, the central inversion point is:
 *   $$(r_0, c_0) = \left( \frac{R - 1}{2}, \frac{C - 1}{2} \right)$$
 *   Point reflection of $(r, c)$ through $(r_0, c_0)$ strictly maps to:
 *   $$r' = 2 r_0 - r = R - 1 - r$$
 *   $$c' = 2 c_0 - c = C - 1 - c$$
 *
 * - **Path Traversal Directionality & Orientation:**
 *   Let path $A = [A_0, A_1, \dots, A_{L-1}]$ and path $B = [B_0, B_1, \dots, B_{L-1}]$.
 *   Forward alignment:
 *   $$\forall i \in [0, L - 1]: B_i = (R - 1 - A_{i,0}, C - 1 - A_{i,1})$$
 *   Reversed alignment (when `allowReversedOrder === true`):
 *   $$\forall i \in [0, L - 1]: B_{L - 1 - i} = (R - 1 - A_{i,0}, C - 1 - A_{i,1})$$
 *
 * - **Path Symmetry Balance Metric:**
 *   Normalized ratio of candidate paths participating in reciprocal pairs:
 *   $$B = \begin{cases} 1.0 & \text{if } |\text{total paths}| = 0 \\ \frac{2 \times |\text{pairs}|}{|\text{total paths}|} & \text{otherwise} \end{cases}$$
 *
 * - **Value Conservation & Delta:**
 *   $$\Delta v = |v_A - v_B|, \quad \text{isValueConserved} \iff \Delta v = 0$$
 *
 * ### 2. Algorithmic Complexity
 * - Time Complexity: $O(N^2 \cdot L)$ where $N$ is candidate path count and $L$ is coordinate path length.
 * - Space Complexity: $O(N \cdot L)$ for frozen output structures.
 */

import type { Coordinate } from "../../../core/grid/grid.types.ts";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  GeometricPath,
  InversionDetectionResult,
  InversionDetectorOptions,
  InversionPairRecord,
} from "./inversion-pair-detector.types.ts";

/**
 * Creates an immutable, deeply frozen copy of a geometric path and its coordinate list.
 *
 * @param path - Input candidate geometric path
 * @returns Deeply frozen GeometricPath instance
 */
function deepFreezePath(path: GeometricPath): GeometricPath {
  const frozenCoordinates: readonly Coordinate[] = Object.freeze(
    path.coordinates.map((coord): Coordinate => Object.freeze([coord[0], coord[1]]))
  );

  return Object.freeze({
    id: path.id,
    coordinates: frozenCoordinates,
    value: path.value,
  });
}

/**
 * Evaluates whether two coordinate sequences form a 180° central rotational reflection
 * across an $R \times C$ rectangular discrete grid.
 *
 * @param coordsA - Coordinate sequence of path A
 * @param coordsB - Coordinate sequence of path B
 * @param rows - Grid row count $R > 0$
 * @param cols - Grid column count $C > 0$
 * @param allowReversed - Whether to permit reverse traversal matching
 * @returns True if coordsB is the central 180° reflection of coordsA
 */
function areInversionCoordinates(
  coordsA: readonly Coordinate[],
  coordsB: readonly Coordinate[],
  rows: number,
  cols: number,
  allowReversed: boolean
): boolean {
  if (coordsA.length === 0 || coordsA.length !== coordsB.length) {
    return false;
  }

  const len = coordsA.length;

  // 1. Forward traversal matching: B[i] === (rows - 1 - A[i][0], cols - 1 - A[i][1])
  let forwardMatch = true;
  for (let i = 0; i < len; i++) {
    const a = coordsA[i];
    const b = coordsB[i];
    if (!a || !b) {
      forwardMatch = false;
      break;
    }
    const invRow = rows - 1 - a[0];
    const invCol = cols - 1 - a[1];
    if (b[0] !== invRow || b[1] !== invCol) {
      forwardMatch = false;
      break;
    }
  }

  if (forwardMatch) {
    return true;
  }

  // 2. Reversed traversal matching (if permitted): B[len - 1 - i] === (rows - 1 - A[i][0], cols - 1 - A[i][1])
  if (!allowReversed) {
    return false;
  }

  let reverseMatch = true;
  for (let i = 0; i < len; i++) {
    const a = coordsA[i];
    const b = coordsB[len - 1 - i];
    if (!a || !b) {
      reverseMatch = false;
      break;
    }
    const invRow = rows - 1 - a[0];
    const invCol = cols - 1 - a[1];
    if (b[0] !== invRow || b[1] !== invCol) {
      reverseMatch = false;
      break;
    }
  }

  return reverseMatch;
}

/**
 * Detects pairs of geometric paths related by 180° central rotational inversion across a matrix grid.
 *
 * // IMPLEMENTER INSTRUCTIONS:
 * // 1. Validate grid dimensions strictly: rows > 0 and cols > 0, throwing MatrixDimensionError if invalid.
 * // 2. Iterate pairwise across candidate paths, checking length congruence and 180° rotational reflection.
 * // 3. Honor allowReversedOrder: match forward traversal, or reverse traversal if explicitly permitted.
 * // 4. Compute arithmetic metrics: absolute valueDifference and isValueConserved boolean flag.
 * // 5. Isolate unpaired orphan paths and calculate normalized balanceScore (2 * pairs / totalPaths).
 * // 6. Deeply freeze all output structures ensuring absolute immutability invariants.
 *
 * @param paths - Readonly array of candidate geometric paths
 * @param options - Configuration options specifying grid size and optional reverse matching
 * @returns Deep-frozen {@link InversionDetectionResult} report
 * @throws {MatrixDimensionError} If grid dimensions are missing or non-positive
 *
 * @example
 * ```typescript
 * import { detectInversionPairs } from "./inversion-pair-detector.ts";
 *
 * const paths = [
 *   { id: "p1", coordinates: [[0, 0], [0, 1]], value: 50 },
 *   { id: "p2", coordinates: [[3, 3], [3, 2]], value: 50 },
 * ];
 *
 * const result = detectInversionPairs(paths, {
 *   gridSize: [4, 4],
 *   allowReversedOrder: true,
 * });
 *
 * console.log(result.pairs.length);    // 1
 * console.log(result.balanceScore);    // 1.0
 * console.log(result.pairs[0].isValueConserved); // true
 * ```
 */
export function detectInversionPairs(
  paths: readonly GeometricPath[],
  options: InversionDetectorOptions
): InversionDetectionResult {
  if (
    !options ||
    !options.gridSize ||
    options.gridSize.length < 2 ||
    options.gridSize[0] <= 0 ||
    options.gridSize[1] <= 0 ||
    !Number.isFinite(options.gridSize[0]) ||
    !Number.isFinite(options.gridSize[1])
  ) {
    throw new MatrixDimensionError({
      message: `Invalid grid dimensions: [${options?.gridSize?.[0]}, ${options?.gridSize?.[1]}]. Dimensions must be positive numbers.`,
      expectedRows: 1,
      actualRows: options?.gridSize?.[0],
      expectedCols: 1,
      actualCols: options?.gridSize?.[1],
    });
  }

  const [rows, cols] = options.gridSize;

  if (!paths || paths.length === 0) {
    return Object.freeze({
      pairs: Object.freeze([]),
      unpairedPaths: Object.freeze([]),
      balanceScore: 1.0,
    });
  }

  const allowReversed = options.allowReversedOrder ?? false;
  const pairedIndices = new Set<number>();
  const pairs: InversionPairRecord[] = [];
  const n = paths.length;

  for (let i = 0; i < n; i++) {
    if (pairedIndices.has(i)) {
      continue;
    }
    const pathA = paths[i];
    if (!pathA) {
      continue;
    }

    for (let j = i + 1; j < n; j++) {
      if (pairedIndices.has(j)) {
        continue;
      }
      const pathB = paths[j];
      if (!pathB) {
        continue;
      }

      if (
        areInversionCoordinates(
          pathA.coordinates,
          pathB.coordinates,
          rows,
          cols,
          allowReversed
        )
      ) {
        pairedIndices.add(i);
        pairedIndices.add(j);

        const valueDifference = Math.abs(pathA.value - pathB.value);
        const isValueConserved = valueDifference === 0;

        const frozenRecord: InversionPairRecord = Object.freeze({
          pathA: deepFreezePath(pathA),
          pathB: deepFreezePath(pathB),
          valueDifference,
          isValueConserved,
        });

        pairs.push(frozenRecord);
        break;
      }
    }
  }

  const unpairedPaths: GeometricPath[] = [];
  for (let k = 0; k < n; k++) {
    if (!pairedIndices.has(k)) {
      const orphan = paths[k];
      if (orphan) {
        unpairedPaths.push(deepFreezePath(orphan));
      }
    }
  }

  const balanceScore = (pairs.length * 2) / n;

  return Object.freeze({
    pairs: Object.freeze(pairs),
    unpairedPaths: Object.freeze(unpairedPaths),
    balanceScore,
  });
}
