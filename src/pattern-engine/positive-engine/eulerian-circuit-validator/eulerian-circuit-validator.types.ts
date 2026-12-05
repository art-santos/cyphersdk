/**
 * @file Continuous Eulerian Circuit Graph Validator Types
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/eulerian-circuit-validator
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Continuous Eulerian Circuit Graph Validation
 *
 * Formalizes directed word paths, graph-theoretic Eulerian trail continuity,
 * closed circuit closure, topological reassembly sequences, and disconnected segment reports
 * across cipher matrix grids.
 *
 * ### Mathematical Foundations:
 * - **Graph-Theoretic Eulerian Trail Condition:**
 *   For an ordered sequence of directed path segments $P = (p_0, p_1, \dots, p_{k-1})$:
 *   $$v_{\text{end}, i} = v_{\text{start}, i+1} \quad \forall i \in [0 \dots k-2]$$
 *
 * - **Circuit Closure Condition:**
 *   A continuous walk forms a closed Eulerian circuit if and only if the terminal coordinate
 *   of the final segment coincides with the initial coordinate of the origin segment:
 *   $$v_{\text{end}, k-1} = v_{\text{start}, 0}$$
 *
 * - **Degree Parity Theorem (Euler & Hierholzer):**
 *   In a directed multigraph $G = (V, E)$, an Eulerian circuit exists if and only if:
 *   1. For every vertex $v \in V$, the in-degree equals the out-degree:
 *      $$d_{\text{in}}(v) = d_{\text{out}}(v)$$
 *   2. All edges belong to a single connected component.
 *
 *   Similarly, an open directed Eulerian trail exists if and only if:
 *   1. Exactly one start vertex $u$ has $d_{\text{out}}(u) - d_{\text{in}}(u) = 1$.
 *   2. Exactly one end vertex $w$ has $d_{\text{in}}(w) - d_{\text{out}}(w) = 1$.
 *   3. All other vertices $v$ satisfy $d_{\text{in}}(v) = d_{\text{out}}(v)$.
 *   4. All edges belong to a single connected component.
 *
 * - **Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:**
 *   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * - **Algorithmic Complexity:**
 *   Time Complexity: $O(V + E)$ where $V$ is the number of distinct coordinate vertices
 *   and $E = |P|$ is the number of directed word path segments.
 *   Space Complexity: $O(V + E)$ for adjacency index tables and deep-frozen report structures.
 */

import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * Directed candidate word path defined by its initial and final coordinate cells on the cipher matrix.
 *
 * Represents an individual directed edge $(u, v)$ in the decipherment's spatial adjacency graph,
 * where $u = \text{start}$ and $v = \text{end}$.
 *
 * @example
 * ```typescript
 * const path: DirectedWordPath = {
 *   id: "ray-1",
 *   word: "אור",
 *   start: [0, 0],
 *   end: [0, 2],
 * };
 * ```
 */
export interface DirectedWordPath {
  /**
   * Unique identifier of the candidate word path.
   */
  readonly id: string;

  /**
   * Optional deciphered Hebrew or phonetic word token associated with this trajectory.
   */
  readonly word?: string;

  /**
   * 0-indexed Cartesian coordinate $[row, col]$ of the path origin vertex.
   */
  readonly start: Coordinate;

  /**
   * 0-indexed Cartesian coordinate $[row, col]$ of the path terminal vertex.
   */
  readonly end: Coordinate;
}

/**
 * Comprehensive validation report assessing Eulerian trail continuity, loop closure,
 * topological reassembly sequences, and disconnected orphan segments.
 *
 * @example
 * ```typescript
 * const report: EulerianCircuitReport = {
 *   isContinuousWalk: true,
 *   isClosedCircuit: true,
 *   totalSegments: 3,
 *   orderedPathIds: ["w1", "w2", "w3"],
 *   disconnectedSegments: [],
 *   circuitLength: 3,
 * };
 * ```
 */
export interface EulerianCircuitReport {
  /**
   * True if all input path segments can be chained head-to-tail into an unbroken continuous walk.
   */
  readonly isContinuousWalk: boolean;

  /**
   * True if the continuous walk forms an unbroken closed circuit returning to its origin vertex.
   */
  readonly isClosedCircuit: boolean;

  /**
   * Total number of directed path segments submitted for validation.
   */
  readonly totalSegments: number;

  /**
   * Deep-frozen array of path segment IDs arranged in valid head-to-tail topological traversal order.
   * When continuity is incomplete, encapsulates the longest continuous connected chain discovered.
   */
  readonly orderedPathIds: readonly string[];

  /**
   * Deep-frozen array of path segment IDs that could not be integrated into the continuous chain.
   */
  readonly disconnectedSegments: readonly string[];

  /**
   * Number of path segments comprising the closed Eulerian circuit.
   * Evaluates to 0 if the paths do not form an unbroken closed circuit.
   */
  readonly circuitLength: number;
}

/**
 * Public function contract for continuous Eulerian circuit validation across cipher matrices.
 *
 * Evaluates directed word path collections for head-to-tail continuity, reconstructs valid
 * topological traversal order from unordered inputs, verifies closed loop circuits, and isolates
 * disconnected orphan segments.
 *
 * @param paths - Readonly array of directed word paths with coordinate endpoints
 * @returns Deeply frozen {@link EulerianCircuitReport}
 */
export type ValidateEulerianCircuitFn = (
  paths: readonly DirectedWordPath[]
) => EulerianCircuitReport;
