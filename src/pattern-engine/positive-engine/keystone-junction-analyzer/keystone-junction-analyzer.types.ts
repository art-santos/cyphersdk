/**
 * @file Keystone Junction Nodal Degree Analyzer Types
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/keystone-junction-analyzer
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Keystone Topological Degree Analysis
 *
 * Formalizes topological nodal degree distributions, intersecting geometric paths,
 * keystone hub fulcrums, and global network density metrics across cipher grid matrices.
 *
 * ### Mathematical Foundations:
 * - **Graph-Theoretic Nodal Degree Formula:**
 *   For an $R \times C$ discrete grid and a set of geometric paths $P$, the nodal intersection
 *   degree $D(r, c)$ at coordinate $(r, c)$ is defined as the number of distinct paths containing that cell:
 *   $$D(r, c) = |\{ p \in P \mid (r, c) \in p \}|$$
 *
 * - **Average Nodal Degree Formula:**
 *   The mean intersection degree across all $R \times C$ cells in the discrete grid:
 *   $$\bar{D} = \frac{\sum_{r=0}^{R-1} \sum_{c=0}^{C-1} D(r, c)}{R \times C}$$
 *
 * - **Topological Network Density Metric:**
 *   The normalized occupancy density $\rho \in [0.0, 1.0]$ relative to the theoretical maximum:
 *   $$\rho = \begin{cases} 0.0 & \text{if } |P| = 0 \text{ or } R \times C = 0 \\ \frac{\sum_{r=0}^{R-1} \sum_{c=0}^{C-1} D(r, c)}{R \times C \times |P|} & \text{otherwise} \end{cases}$$
 *
 * - **Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:**
 *   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * - **Algorithmic Complexity:**
 *   Time Complexity: $O(\sum_{i=1}^{|P|} |p_i|)$ where $|p_i|$ is the coordinate length of path $i$.
 *   Space Complexity: $O(R \times C + |P|)$ for degree accumulation and deeply frozen output structures.
 */

import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * Input candidate geometric path for topological nodal degree analysis.
 *
 * Encapsulates a unique identifier and an ordered sequence of 0-indexed Cartesian coordinates.
 *
 * @example
 * ```typescript
 * const path: KeystonePathInput = {
 *   id: "ray-1",
 *   coordinates: [[0, 0], [1, 1], [2, 2]],
 * };
 * ```
 */
export interface KeystonePathInput {
  /**
   * Unique identifier of the candidate geometric path.
   */
  readonly id: string;

  /**
   * Ordered sequence of 0-indexed Cartesian coordinates $[r, c]$ traversed by this path.
   */
  readonly coordinates: readonly Coordinate[];
}

/**
 * Individual keystone hub record encapsulating coordinates, degree, and passing path IDs.
 *
 * A keystone hub represents a high-density intersection fulcrum where multiple geometric
 * word rays, ribbons, or polygon vertices converge on the matrix grid ($D(r, c) \ge 3$).
 *
 * @example
 * ```typescript
 * const hub: KeystoneHub = {
 *   coordinate: [1, 1],
 *   degree: 3,
 *   passingPathIds: ["ray-1", "ray-2", "ray-3"],
 * };
 * ```
 */
export interface KeystoneHub {
  /**
   * 0-indexed Cartesian coordinate $[r, c]$ of the keystone junction hub.
   */
  readonly coordinate: Coordinate;

  /**
   * Topological nodal intersection degree $D(r, c)$ at this cell.
   */
  readonly degree: number;

  /**
   * Deterministic list of unique identifiers for paths passing through this coordinate.
   */
  readonly passingPathIds: readonly string[];
}

/**
 * Global topological analysis report of keystone nodal degrees across a matrix.
 *
 * Encapsulates the complete 2D degree heatmap matrix, max and average degree statistics,
 * network density metric $\rho \in [0.0, 1.0]$, count of high-degree hubs ($D \ge 3$),
 * the primary structural keystone hub, and the descending list of all identified hubs.
 *
 * @example
 * ```typescript
 * const report: KeystoneAnalysisReport = {
 *   gridSize: [3, 3],
 *   totalCells: 9,
 *   maxDegree: 3,
 *   averageDegree: 1.0,
 *   networkDensity: 0.3333333333333333,
 *   hubCount: 1,
 *   primaryHub: { coordinate: [1, 1], degree: 3, passingPathIds: ["ray-1", "ray-2", "ray-3"] },
 *   hubs: [{ coordinate: [1, 1], degree: 3, passingPathIds: ["ray-1", "ray-2", "ray-3"] }],
 *   degreeMatrix: [
 *     [1, 0, 1],
 *     [1, 3, 1],
 *     [1, 0, 1],
 *   ],
 * };
 * ```
 */
export interface KeystoneAnalysisReport {
  /**
   * Spatial matrix grid dimensions as a 2-tuple $[rows, cols]$.
   */
  readonly gridSize: readonly [rows: number, cols: number];

  /**
   * Total number of discrete cells in the grid ($rows \times cols$).
   */
  readonly totalCells: number;

  /**
   * Maximum nodal degree observed across all cells in the matrix grid.
   */
  readonly maxDegree: number;

  /**
   * Mean nodal degree across all cells in the matrix grid ($\frac{\sum D(r, c)}{\text{totalCells}}$).
   */
  readonly averageDegree: number;

  /**
   * Normalized topological network density metric $\rho \in [0.0, 1.0]$.
   */
  readonly networkDensity: number;

  /**
   * Count of high-degree keystone hubs qualifying under the nodal threshold ($D \ge 3$).
   */
  readonly hubCount: number;

  /**
   * Primary structural keystone hub (the highest-degree hub in the matrix), if any qualify.
   */
  readonly primaryHub?: KeystoneHub;

  /**
   * Deeply frozen array of all qualifying keystone hubs, sorted by degree descending.
   */
  readonly hubs: readonly KeystoneHub[];

  /**
   * Deeply frozen 2D numerical matrix where entry $[r][c]$ holds the nodal intersection degree $D(r, c)$.
   */
  readonly degreeMatrix: readonly (readonly number[])[];
}

/**
 * Public function contract for keystone junction analysis.
 *
 * Evaluates the topological nodal degree distribution across matrix coordinates,
 * identifies structural keystone hubs ($D \ge 3$), and measures network density.
 *
 * @param paths - Readonly array of candidate geometric paths traversing the matrix
 * @param gridSize - Spatial dimensions $[rows, cols]$ of the matrix grid
 * @param minHubDegree - Optional minimum degree threshold for keystone hubs (defaults to 3)
 * @returns Deeply frozen {@link KeystoneAnalysisReport}
 */
export type AnalyzeKeystoneDistributionFn = (
  paths: readonly KeystonePathInput[],
  gridSize: readonly [rows: number, cols: number],
  minHubDegree?: number
) => KeystoneAnalysisReport;
