/**
 * @file Continuous Eulerian Circuit Graph Validator Implementation
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/eulerian-circuit-validator
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Continuous Eulerian Circuit Graph Validation
 *
 * Models candidate geometric word paths as directed graph edges and determines whether
 * they form an unbroken head-to-tail Eulerian trail ($v_{\text{end}, i} = v_{\text{start}, i+1}$)
 * or closed Eulerian circuit ($v_{\text{end}, k-1} = v_{\text{start}, 0}$) across cipher matrix cells.
 *
 * ### 1. Mathematical Algorithms & Graph Continuity Formulations
 * - **Graph-Theoretic Eulerian Trail Condition:**
 *   For an ordered sequence of directed path segments $P = (p_0, p_1, \dots, p_{k-1})$,
 *   every consecutive pair of segments must exhibit strict spatial continuity:
 *   $$v_{\text{end}, i} = v_{\text{start}, i+1} \quad \forall i \in [0 \dots k-2]$$
 *
 * - **Circuit Closure Condition:**
 *   A continuous walk constitutes a closed Eulerian circuit if and only if the terminal coordinate
 *   of the final segment coincides with the origin coordinate of the initial segment:
 *   $$v_{\text{end}, k-1} = v_{\text{start}, 0}$$
 *
 * - **Eulerian Degree Parity Theorem:**
 *   For a directed multigraph $G = (V, E)$, an Eulerian circuit exists iff:
 *   $$\forall v \in V, \quad d_{\text{in}}(v) = d_{\text{out}}(v)$$
 *   and all edges with positive degree reside within a single connected component.
 *
 *   An open Eulerian trail exists iff:
 *   $$\exists ! u \in V : d_{\text{out}}(u) - d_{\text{in}}(u) = 1, \quad \exists ! w \in V : d_{\text{in}}(w) - d_{\text{out}}(w) = 1$$
 *   and for all other vertices $v \notin \{u, w\}$, $d_{\text{in}}(v) = d_{\text{out}}(v)$.
 *
 * - **Topological Sequence Reassembly:**
 *   Given an unordered set of path segments admitting an Eulerian trail or circuit,
 *   the algorithm reconstructs the canonical head-to-tail traversal sequence via graph traversal.
 *
 * ### 2. Algorithmic Complexity
 * - Time Complexity: $O(V + E)$ where $V$ is the number of distinct coordinate vertices
 *   and $E = |P|$ is the number of directed word paths.
 * - Space Complexity: $O(V + E)$ for adjacency index tables and deep-frozen report structures.
 */

import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type {
  DirectedWordPath,
  EulerianCircuitReport,
} from "./eulerian-circuit-validator.types.ts";

/**
 * Converts a 0-indexed coordinate tuple into a stable map key string.
 *
 * @param coord - 0-indexed Cartesian coordinate $[row, col]$
 * @returns Serialized string representation `"row,col"`
 */
function toCoordKey(coord: Coordinate): string {
  return `${coord[0]},${coord[1]}`;
}

/**
 * Compares two Cartesian coordinates for exact spatial equality.
 *
 * @param a - First coordinate
 * @param b - Second coordinate
 * @returns True if both row and column indices match exactly
 */
function areCoordinatesEqual(a: Coordinate, b: Coordinate): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

/**
 * Validates whether candidate directed word paths form an unbroken head-to-tail Eulerian trail or closed circuit.
 *
 * Evaluates candidate directed paths as edges in a spatial multigraph, verifies degree parity
 * conditions for Eulerian walk and closed circuit existence, reassembles unsorted segments into
 * topological sequences, identifies disconnected orphan segments, and returns a deeply immutable report.
 *
 * // IMPLEMENTER INSTRUCTIONS:
 * // 1. Handle empty input gracefully: return isContinuousWalk=false, isClosedCircuit=false, totalSegments=0, circuitLength=0.
 * // 2. Build directed multigraph adjacency representation mapping coordinate keys to edge indices.
 * // 3. Compute in-degree and out-degree per vertex to test Eulerian parity conditions.
 * // 4. Attempt to assemble all segments into a continuous closed circuit or open trail.
 * // 5. For unordered inputs, perform graph search to reconstruct valid topological order.
 * // 6. If segments are disconnected, isolate the longest continuous chain and record orphan segments.
 * // 7. Deeply freeze all returned array properties and the enclosing report structure.
 *
 * @param paths - Readonly array of candidate directed word path segments
 * @returns Deeply frozen {@link EulerianCircuitReport}
 *
 * @example
 * ```typescript
 * import { validateEulerianCircuit } from "./eulerian-circuit-validator.ts";
 *
 * const paths = [
 *   { id: "w1", word: "אור", start: [0, 0], end: [0, 2] },
 *   { id: "w2", word: "רפא", start: [0, 2], end: [2, 2] },
 *   { id: "w3", word: "אמת", start: [2, 2], end: [0, 0] },
 * ];
 *
 * const report = validateEulerianCircuit(paths);
 * console.log(report.isContinuousWalk); // true
 * console.log(report.isClosedCircuit);  // true
 * console.log(report.circuitLength);    // 3
 * ```
 */
export function validateEulerianCircuit(
  paths: readonly DirectedWordPath[]
): EulerianCircuitReport {
  // 1. Handle empty paths collection gracefully
  if (!paths || paths.length === 0) {
    return Object.freeze({
      isContinuousWalk: false,
      isClosedCircuit: false,
      totalSegments: 0,
      orderedPathIds: Object.freeze([]),
      disconnectedSegments: Object.freeze([]),
      circuitLength: 0,
    });
  }

  const totalSegments = paths.length;

  // 2. Handle single segment edge case directly
  if (totalSegments === 1) {
    const single = paths[0]!;
    const isClosed = areCoordinatesEqual(single.start, single.end);

    return Object.freeze({
      isContinuousWalk: true,
      isClosedCircuit: isClosed,
      totalSegments: 1,
      orderedPathIds: Object.freeze([single.id]),
      disconnectedSegments: Object.freeze([]),
      circuitLength: isClosed ? 1 : 0,
    });
  }

  // 3. Construct directed multigraph adjacency index and vertex degree tallies
  const adj = new Map<string, number[]>();
  const inDegree = new Map<string, number>();
  const outDegree = new Map<string, number>();
  const allVertices = new Set<string>();

  for (let i = 0; i < totalSegments; i++) {
    const p = paths[i]!;
    const startKey = toCoordKey(p.start);
    const endKey = toCoordKey(p.end);

    const outgoing = adj.get(startKey);
    if (outgoing) {
      outgoing.push(i);
    } else {
      adj.set(startKey, [i]);
    }

    outDegree.set(startKey, (outDegree.get(startKey) ?? 0) + 1);
    inDegree.set(endKey, (inDegree.get(endKey) ?? 0) + 1);
    allVertices.add(startKey);
    allVertices.add(endKey);
  }

  // 4. Analyze Eulerian degree parity conditions
  const startNodes: string[] = [];
  const endNodes: string[] = [];
  let degreeBalanced = true;

  for (const vertex of allVertices) {
    const outD = outDegree.get(vertex) ?? 0;
    const inD = inDegree.get(vertex) ?? 0;
    const diff = outD - inD;

    if (diff === 1) {
      startNodes.push(vertex);
    } else if (diff === -1) {
      endNodes.push(vertex);
    } else if (diff !== 0) {
      degreeBalanced = false;
    }
  }

  // 5. Attempt Eulerian Circuit traversal if degree parity is satisfied
  if (degreeBalanced && startNodes.length === 0 && endNodes.length === 0) {
    const circuitIndices = searchEulerianCircuit(paths, adj);
    if (circuitIndices) {
      const orderedPathIds = Object.freeze(
        circuitIndices.map((idx) => paths[idx]!.id)
      );

      return Object.freeze({
        isContinuousWalk: true,
        isClosedCircuit: true,
        totalSegments,
        orderedPathIds,
        disconnectedSegments: Object.freeze([]),
        circuitLength: totalSegments,
      });
    }
  }

  // 6. Attempt Eulerian Open Trail traversal if start and end nodes qualify
  if (degreeBalanced && startNodes.length === 1 && endNodes.length === 1) {
    const openTrailIndices = searchEulerianTrail(paths, adj, startNodes[0]!);
    if (openTrailIndices) {
      const orderedPathIds = Object.freeze(
        openTrailIndices.map((idx) => paths[idx]!.id)
      );

      return Object.freeze({
        isContinuousWalk: true,
        isClosedCircuit: false,
        totalSegments,
        orderedPathIds,
        disconnectedSegments: Object.freeze([]),
        circuitLength: 0,
      });
    }
  }

  // 7. Fallback for disconnected or non-Eulerian graphs: extract longest continuous trail
  const longestChain = findLongestContinuousTrail(paths, adj);
  const usedIndices = new Set<number>(longestChain);

  const orderedPathIds = Object.freeze(
    longestChain.map((idx) => paths[idx]!.id)
  );
  const disconnectedSegments = Object.freeze(
    paths
      .filter((_, idx) => !usedIndices.has(idx))
      .map((p) => p.id)
  );

  return Object.freeze({
    isContinuousWalk: false,
    isClosedCircuit: false,
    totalSegments,
    orderedPathIds,
    disconnectedSegments,
    circuitLength: 0,
  });
}

/**
 * Searches for a closed Eulerian circuit traversing all path segments exactly once.
 *
 * @param paths - Full collection of candidate path segments
 * @param adj - Graph adjacency index
 * @returns Array of segment indices in circuit order, or null if no circuit exists
 */
function searchEulerianCircuit(
  paths: readonly DirectedWordPath[],
  adj: Map<string, number[]>
): number[] | null {
  const total = paths.length;
  const starts = Array.from({ length: total }, (_, i) => i);

  const visited = new Array<boolean>(total).fill(false);
  const trail: number[] = [];

  function backtrack(edgeIdx: number): boolean {
    trail.push(edgeIdx);
    visited[edgeIdx] = true;

    if (trail.length === total) {
      const firstStart = paths[trail[0]!]!.start;
      const lastEnd = paths[edgeIdx]!.end;
      if (areCoordinatesEqual(firstStart, lastEnd)) {
        return true;
      }
      visited[edgeIdx] = false;
      trail.pop();
      return false;
    }

    const nextKey = toCoordKey(paths[edgeIdx]!.end);
    const candidates = adj.get(nextKey);
    if (candidates) {
      const available = candidates.filter((idx) => !visited[idx]);

      for (const nextIdx of available) {
        if (backtrack(nextIdx)) {
          return true;
        }
      }
    }

    visited[edgeIdx] = false;
    trail.pop();
    return false;
  }

  for (const startEdge of starts) {
    if (backtrack(startEdge)) {
      return trail;
    }
  }

  return null;
}

/**
 * Searches for an open Eulerian trail traversing all path segments starting at the unique origin node.
 *
 * @param paths - Full collection of candidate path segments
 * @param adj - Graph adjacency index
 * @param startVertex - Coordinate key of the unique start node ($d_{\text{out}} - d_{\text{in}} = 1$)
 * @returns Array of segment indices in trail order, or null if no open trail exists
 */
function searchEulerianTrail(
  paths: readonly DirectedWordPath[],
  adj: Map<string, number[]>,
  startVertex: string
): number[] | null {
  const total = paths.length;
  const candidateStarts = (adj.get(startVertex) ?? []).slice();

  const visited = new Array<boolean>(total).fill(false);
  const trail: number[] = [];

  function backtrack(edgeIdx: number): boolean {
    trail.push(edgeIdx);
    visited[edgeIdx] = true;

    if (trail.length === total) {
      return true;
    }

    const nextKey = toCoordKey(paths[edgeIdx]!.end);
    const candidates = adj.get(nextKey);
    if (candidates) {
      const available = candidates.filter((idx) => !visited[idx]);

      for (const nextIdx of available) {
        if (backtrack(nextIdx)) {
          return true;
        }
      }
    }

    visited[edgeIdx] = false;
    trail.pop();
    return false;
  }

  for (const startEdge of candidateStarts) {
    if (backtrack(startEdge)) {
      return trail;
    }
  }

  return null;
}

/**
 * Identifies the maximal continuous directed trail across arbitrary or disconnected graphs.
 *
 * @param paths - Full collection of candidate path segments
 * @param adj - Graph adjacency index
 * @returns Array of segment indices comprising the longest discovered continuous sequence
 */
function findLongestContinuousTrail(
  paths: readonly DirectedWordPath[],
  adj: Map<string, number[]>
): number[] {
  const total = paths.length;
  let bestTrail: number[] = [];

  const visited = new Array<boolean>(total).fill(false);
  const currentTrail: number[] = [];

  function dfs(edgeIdx: number): void {
    currentTrail.push(edgeIdx);
    visited[edgeIdx] = true;

    if (currentTrail.length > bestTrail.length) {
      bestTrail = [...currentTrail];
    }

    const nextKey = toCoordKey(paths[edgeIdx]!.end);
    const candidates = adj.get(nextKey);
    if (candidates) {
      const available = candidates.filter((idx) => !visited[idx]);

      for (const nextIdx of available) {
        dfs(nextIdx);
      }
    }

    visited[edgeIdx] = false;
    currentTrail.pop();
  }

  const starts = Array.from({ length: total }, (_, i) => i);

  for (const startEdge of starts) {
    dfs(startEdge);
  }

  return bestTrail;
}
