/**
 * @file Keystone Junction Nodal Degree Analyzer Implementation
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/keystone-junction-analyzer
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Keystone Topological Degree Analysis
 *
 * Computes the discrete topological nodal degree distribution across cipher matrix grids,
 * identifying high-density intersection hubs, primary keystone fulcrums, and global network density.
 *
 * ### 1. Mathematical Algorithms & Metric Formulations
 * - **Topological Nodal Degree Formulation:**
 *   For an $R \times C$ discrete coordinate matrix and a collection of candidate paths $P$,
 *   the nodal degree $D(r, c)$ at coordinate cell $(r, c)$ represents the number of distinct
 *   geometric paths that traverse that cell:
 *   $$D(r, c) = |\{ p \in P \mid (r, c) \in p \}|$$
 *
 * - **Average Nodal Degree Metric:**
 *   The average intersection density across all $R \times C$ cells in the discrete grid:
 *   $$\bar{D} = \frac{\sum_{r=0}^{R-1} \sum_{c=0}^{C-1} D(r, c)}{R \times C}$$
 *
 * - **Topological Network Density Metric:**
 *   Normalized ratio of observed cell traversals relative to the theoretical maximum
 *   if all candidate paths traversed all cells in the grid:
 *   $$\rho = \begin{cases} 0.0 & \text{if } |P| = 0 \text{ or } R \times C = 0 \\ \frac{\sum_{r=0}^{R-1} \sum_{c=0}^{C-1} D(r, c)}{R \times C \times |P|} & \text{otherwise} \end{cases}$$
 *   By construction, $\rho \in [0.0, 1.0]$.
 *
 * - **Hub Identification & Deterministic Ranking:**
 *   A coordinate $(r, c)$ qualifies as a keystone hub if $D(r, c) \ge \text{minHubDegree}$ (default 3).
 *   Hubs are sorted in descending order of nodal degree ($D \downarrow$); ties are resolved
 *   deterministically by row index ascending ($r \uparrow$), then column index ascending ($c \uparrow$).
 *
 * ### 2. Algorithmic Complexity
 * - Time Complexity: $O(\sum_{i=1}^{|P|} |p_i| + R \times C)$ where $|p_i|$ is the number of coordinates in path $i$.
 * - Space Complexity: $O(R \times C + |P|)$ for degree accumulation sets and deep-frozen output report structures.
 */

import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  KeystoneAnalysisReport,
  KeystoneHub,
  KeystonePathInput,
} from "./keystone-junction-analyzer.types.ts";

/**
 * Analyzes the topological nodal degree distribution of intersecting geometric paths across a matrix grid.
 *
 * Evaluates path occupancy at each discrete Cartesian coordinate $(r, c)$, accumulates
 * intersection frequencies into a 2D degree heatmap matrix, isolates high-density keystone hubs ($D \ge 3$),
 * calculates mean degree and network density, and emits a deeply immutable report.
 *
 * // IMPLEMENTER INSTRUCTIONS:
 * // 1. Validate grid dimensions strictly: rows > 0, cols > 0, and finite integers; throw MatrixDimensionError if invalid.
 * // 2. Handle empty or missing paths gracefully by returning a zero-degree matrix and empty hub collection.
 * // 3. Accumulate distinct passing path IDs per grid cell to enforce D(r, c) = |{ p in Paths | (r, c) in p }|.
 * // 4. Compute maxDegree, averageDegree (sum / totalCells), and networkDensity (sum / (totalCells * paths.length)).
 * // 5. Filter qualifying keystone hubs satisfying degree >= minHubDegree (default 3).
 * // 6. Sort hubs descending by degree, breaking ties deterministically by row then column ascending.
 * // 7. Assign primaryHub as highest-ranking hub if available, or undefined when no hubs qualify.
 * // 8. Deeply freeze all output arrays, matrices, tuples, and the enclosing report structure.
 *
 * @param paths - Readonly array of candidate geometric paths traversing the matrix grid
 * @param gridSize - Spatial dimensions $[rows, cols]$ where $rows \ge 1$ and $cols \ge 1$
 * @param minHubDegree - Minimum nodal degree required to qualify as a keystone hub (defaults to 3)
 * @returns Deep-frozen {@link KeystoneAnalysisReport} encapsulating degree matrix, hubs, and density metrics
 * @throws {MatrixDimensionError} If grid dimensions are invalid, non-positive, or non-finite
 *
 * @example
 * ```typescript
 * import { analyzeKeystoneDistribution } from "./keystone-junction-analyzer.ts";
 *
 * const paths = [
 *   { id: "ray-1", coordinates: [[0, 0], [1, 1], [2, 2]] },
 *   { id: "ray-2", coordinates: [[0, 2], [1, 1], [2, 0]] },
 *   { id: "ray-3", coordinates: [[1, 0], [1, 1], [1, 2]] },
 * ];
 *
 * const report = analyzeKeystoneDistribution(paths, [3, 3]);
 * console.log(report.maxDegree);      // 3
 * console.log(report.primaryHub);     // { coordinate: [1, 1], degree: 3, ... }
 * console.log(report.networkDensity); // 0.3333333333333333
 * ```
 */
export function analyzeKeystoneDistribution(
  paths: readonly KeystonePathInput[],
  gridSize: readonly [rows: number, cols: number],
  minHubDegree: number = 3
): KeystoneAnalysisReport {
  // 1. Validate grid dimensions strictly
  if (
    !gridSize ||
    gridSize.length < 2 ||
    gridSize[0] <= 0 ||
    gridSize[1] <= 0 ||
    !Number.isFinite(gridSize[0]) ||
    !Number.isFinite(gridSize[1]) ||
    !Number.isInteger(gridSize[0]) ||
    !Number.isInteger(gridSize[1])
  ) {
    throw new MatrixDimensionError({
      message: `Invalid grid dimensions: [${gridSize?.[0]}, ${gridSize?.[1]}]. Grid rows and cols must be positive integers.`,
      expectedRows: 1,
      actualRows: gridSize?.[0],
      expectedCols: 1,
      actualCols: gridSize?.[1],
    });
  }

  const [rows, cols] = gridSize;
  const totalCells = rows * cols;

  // 2. Handle empty paths collection gracefully
  if (!paths || paths.length === 0) {
    const emptyMatrix: readonly (readonly number[])[] = Object.freeze(
      Array.from({ length: rows }, () =>
        Object.freeze(new Array<number>(cols).fill(0))
      )
    );

    return Object.freeze({
      gridSize: Object.freeze([rows, cols] as const),
      totalCells,
      maxDegree: 0,
      averageDegree: 0,
      networkDensity: 0,
      hubCount: 0,
      primaryHub: undefined,
      hubs: Object.freeze([]),
      degreeMatrix: emptyMatrix,
    });
  }

  // 3. Accumulate passing path IDs per cell: D(r, c) = |{ p in Paths | (r, c) in p }|
  const cellPassingPaths: Set<string>[][] = Array.from(
    { length: rows },
    () => Array.from({ length: cols }, () => new Set<string>())
  );

  for (const path of paths) {
    if (!path || !path.coordinates) {
      continue;
    }
    const visitedInPath = new Set<string>();
    for (const coord of path.coordinates) {
      if (
        !coord ||
        typeof coord[0] !== "number" ||
        typeof coord[1] !== "number"
      ) {
        continue;
      }
      const [r, c] = coord;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        const key = `${r},${c}`;
        if (!visitedInPath.has(key)) {
          visitedInPath.add(key);
          const cellSet = cellPassingPaths[r]?.[c];
          if (cellSet) {
            cellSet.add(path.id);
          }
        }
      }
    }
  }

  // 4. Formulate 2D degree matrix and extract candidate hubs
  let maxDegree = 0;
  let totalDegreeSum = 0;
  const rawHubs: KeystoneHub[] = [];
  const matrixRows: number[][] = [];

  for (let r = 0; r < rows; r++) {
    const rowNumbers: number[] = [];
    for (let c = 0; c < cols; c++) {
      const cellSet = cellPassingPaths[r]?.[c];
      const degree = cellSet ? cellSet.size : 0;
      rowNumbers.push(degree);
      totalDegreeSum += degree;

      if (degree > maxDegree) {
        maxDegree = degree;
      }

      if (degree >= minHubDegree && cellSet) {
        const passingIds = Array.from(cellSet);
        rawHubs.push(
          Object.freeze({
            coordinate: Object.freeze([r, c] as const),
            degree,
            passingPathIds: Object.freeze(passingIds),
          })
        );
      }
    }
    matrixRows.push(rowNumbers);
  }

  // 5. Sort hubs descending by degree, with row-col ascending tie-breaking
  rawHubs.sort((a, b) => {
    if (b.degree !== a.degree) {
      return b.degree - a.degree;
    }
    if (a.coordinate[0] !== b.coordinate[0]) {
      return a.coordinate[0] - b.coordinate[0];
    }
    return a.coordinate[1] - b.coordinate[1];
  });

  const hubs: readonly KeystoneHub[] = Object.freeze(rawHubs);
  const primaryHub: KeystoneHub | undefined =
    hubs.length > 0 ? hubs[0] : undefined;

  // 6. Compute aggregate metrics
  const averageDegree = totalCells > 0 ? totalDegreeSum / totalCells : 0;
  const pathCount = paths.length;
  const networkDensity =
    totalCells > 0 && pathCount > 0
      ? totalDegreeSum / (totalCells * pathCount)
      : 0;

  // 7. Freeze degree matrix rows and outer container
  const degreeMatrix: readonly (readonly number[])[] = Object.freeze(
    matrixRows.map((row) => Object.freeze(row))
  );

  return Object.freeze({
    gridSize: Object.freeze([rows, cols] as const),
    totalCells,
    maxDegree,
    averageDegree,
    networkDensity,
    hubCount: hubs.length,
    primaryHub,
    hubs,
    degreeMatrix,
  });
}

/**
 * Functional alias for {@link analyzeKeystoneDistribution}.
 */
export const analyzeKeystoneJunctions = analyzeKeystoneDistribution;
