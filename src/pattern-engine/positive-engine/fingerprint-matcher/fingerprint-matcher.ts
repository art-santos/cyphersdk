/**
 * @file Cipher Fingerprint Matcher & Multi-Vector Congruence Engine
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/fingerprint-matcher
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Unified Cryptanalytic Fingerprint Synthesis
 *
 * Evaluates candidate deciphered matrices by synthesizing disparate algebraic conservation laws,
 * number-theoretic harmonies, polygonal chevrons, keystone intersection hubs, and Eulerian graph
 * continuity loops into a unified, serializable {@link CipherFingerprint}. Measures multi-vector
 * statistical congruence ($S \in [0.0, 1.0]$) against canonical invariant profiles and issues
 * cryptanalytic certificates of authenticity.
 *
 * ### 1. Composite Fingerprint Synthesis Architecture
 * The composite fingerprint unifies 3 independent cryptanalytic dimensions:
 * 1. **Algebraic Invariants:**
 *    - Grand Total: $S = \mathbf{1}^T M \mathbf{1} = 3916$ ($44 \times F_{11} = T_{88}$)
 *    - Four Corners Pole: $C = M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$
 *    - Anti-Diagonal Pole: $\text{AntiTr}(M) = \sum_{i=0}^{\min(R,C)-1} M_{i,C-1-i} = 92$
 *    - Main Diagonal Trace: $\text{Tr}(M) = \sum_{i=0}^{\min(R,C)-1} M_{i,i}$
 *    - Modulo $\mathbb{Z}/22\mathbb{Z}$ Determinant: $\det(M) \pmod{22}$
 *    - Concentric Outer Wall / Inner Sanctuary Partition
 * 2. **Geometric Symmetries:**
 *    - 180° Point Reflection across discrete matrix center:
 *      $$r' = R - 1 - r, \quad c' = C - 1 - c$$
 *    - Symmetry Balance Metric:
 *      $$B = \frac{2 \cdot |\text{paired paths}|}{|\text{total paths}|} \in [0.0, 1.0]$$
 * 3. **Topological Keystone & Graph Continuity:**
 *    - Keystone Nodal Degree $D(r, c) = |\{ p \in P \mid (r, c) \in p \}|$
 *    - Continuous Eulerian Loop Closure: $v_{\text{end}, k-1} = v_{\text{start}, 0}$
 *
 * ### 2. Weighted Statistical Congruence Metric
 * When comparing candidate fingerprint $f_{\text{cand}}$ to target profile $f_{\text{target}}$:
 * $$S = 0.40 \cdot S_{\text{algebraic}} + 0.30 \cdot S_{\text{geometric}} + 0.30 \cdot S_{\text{topological}}$$
 * Where:
 * - $S_{\text{algebraic}}$ is the mean numerical similarity across grand total, four corners, and anti-diagonal.
 * - $S_{\text{geometric}}$ is the numerical similarity of the symmetry balance score.
 * - $S_{\text{topological}}$ is the mean similarity across max keystone degree and Eulerian loop closure.
 *
 * Authentication status is certified against threshold $\tau$ (defaults to $0.90$):
 * $$\text{isAuthenticated} = (S \ge \tau)$$
 *
 * ### 3. Algorithmic Complexity
 * - Time Complexity: $O(N^2 + |P| \cdot L)$ where $N$ is grid dimension, $|P|$ is path count,
 *   and $L$ is average path length.
 * - Space Complexity: $O(N^2 + |P|)$ for deterministic serialization and frozen records.
 */

import { createHash } from "node:crypto";
import type { Coordinate, GridData } from "../../../core/grid/grid.types.ts";
import { verifyAlgebraicInvariants } from "../algebraic-invariants/index.ts";
import { analyzeKeystoneDistribution } from "../keystone-junction-analyzer/index.ts";
import type { KeystonePathInput } from "../keystone-junction-analyzer/keystone-junction-analyzer.types.ts";
import { validateEulerianCircuit } from "../eulerian-circuit-validator/index.ts";
import type { DirectedWordPath } from "../eulerian-circuit-validator/eulerian-circuit-validator.types.ts";
import type {
  CipherFingerprint,
  FingerprintComparison,
  FingerprintGenerationInput,
} from "./fingerprint-matcher.types.ts";

/**
 * Computes the numerical similarity score between two scalar quantities.
 * Returns 1.0 for exact equality, scaling down to 0.0 proportionally to relative divergence.
 *
 * Formula:
 * $$\text{sim}(a, b) = \max\left(0, 1 - \frac{|a - b|}{\max(|a|, |b|)}\right)$$
 *
 * @param val1 - Candidate scalar value
 * @param val2 - Target baseline scalar value
 * @returns Bounded similarity metric in $[0.0, 1.0]$
 */
function computeNumericalSimilarity(val1: number, val2: number): number {
  if (val1 === val2) {
    return 1.0;
  }
  const maxVal = Math.max(Math.abs(val1), Math.abs(val2));
  if (maxVal === 0) {
    return 1.0;
  }
  const diff = Math.abs(val1 - val2);
  return Math.max(0, 1 - diff / maxVal);
}

/**
 * Interpolates an ordered sequence of discrete grid coordinates between two endpoints
 * using standard 2D integer line stepping.
 *
 * @param start - 0-indexed start coordinate $[r_0, c_0]$
 * @param end - 0-indexed terminal coordinate $[r_1, c_1]$
 * @returns Deeply frozen array of coordinates traversed along the line segment
 */
function interpolateCoordinates(
  start: Coordinate,
  end: Coordinate
): readonly Coordinate[] {
  const [r0, c0] = start;
  const [r1, c1] = end;

  if (r0 === r1 && c0 === c1) {
    return Object.freeze([start]);
  }

  const coords: Coordinate[] = [];
  const dr = Math.abs(r1 - r0);
  const dc = Math.abs(c1 - c0);
  const sr = r0 < r1 ? 1 : -1;
  const sc = c0 < c1 ? 1 : -1;
  let err = (dr > dc ? dr : -dc) / 2;
  let currR = r0;
  let currC = c0;

  while (true) {
    coords.push([currR, currC]);
    if (currR === r1 && currC === c1) {
      break;
    }
    const e2 = err;
    if (e2 > -dr) {
      err -= dc;
      currR += sr;
    }
    if (e2 < dc) {
      err += dr;
      currC += sc;
    }
  }

  return Object.freeze(coords);
}

/**
 * Evaluates the global 180° central rotational symmetry balance across candidate paths or matrix cells.
 *
 * For paths:
 * Counts reciprocal pairs where path $A$ maps to path $B$ under point reflection across grid center:
 * $$r' = R - 1 - r, \quad c' = C - 1 - c$$
 *
 * For matrix cells (when no paths provided):
 * Measures the fraction of cells conserving point-reflection equality:
 * $$M[r][c] = M[R - 1 - r][C - 1 - c]$$
 *
 * @param matrix - Candidate numerical matrix grid
 * @param paths - Optional candidate directed paths
 * @param rows - Total grid rows
 * @param cols - Total grid columns
 * @returns Normalized balance score $B \in [0.0, 1.0]$
 */
function computeSymmetryBalance(
  matrix: GridData,
  paths: readonly DirectedWordPath[] | undefined,
  rows: number,
  cols: number
): number {
  if (rows === 0 || cols === 0) {
    return 1.0;
  }

  if (paths && paths.length > 0) {
    const n = paths.length;
    const paired = new Set<number>();
    let pairCount = 0;

    for (let i = 0; i < n; i++) {
      if (paired.has(i)) {
        continue;
      }
      const p1 = paths[i];
      if (!p1) {
        continue;
      }

      // 180° reflection of endpoints
      const invStart: Coordinate = [rows - 1 - p1.start[0], cols - 1 - p1.start[1]];
      const invEnd: Coordinate = [rows - 1 - p1.end[0], cols - 1 - p1.end[1]];

      for (let j = i + 1; j < n; j++) {
        if (paired.has(j)) {
          continue;
        }
        const p2 = paths[j];
        if (!p2) {
          continue;
        }

        const isForwardMatch =
          p2.start[0] === invStart[0] &&
          p2.start[1] === invStart[1] &&
          p2.end[0] === invEnd[0] &&
          p2.end[1] === invEnd[1];

        const isReverseMatch =
          p2.start[0] === invEnd[0] &&
          p2.start[1] === invEnd[1] &&
          p2.end[0] === invStart[0] &&
          p2.end[1] === invStart[1];

        if (isForwardMatch || isReverseMatch) {
          paired.add(i);
          paired.add(j);
          pairCount++;
          break;
        }
      }
    }

    return (pairCount * 2) / n;
  }

  // Fallback when no paths: cell-by-cell point reflection symmetry
  let matchingCells = 0;
  const totalCells = rows * cols;

  for (let r = 0; r < rows; r++) {
    const row = matrix[r];
    if (!row) continue;
    const oppRow = matrix[rows - 1 - r];
    if (!oppRow) continue;

    for (let c = 0; c < cols; c++) {
      const val = row[c];
      const oppVal = oppRow[cols - 1 - c];
      if (val !== undefined && oppVal !== undefined && val === oppVal) {
        matchingCells++;
      }
    }
  }

  return totalCells > 0 ? matchingCells / totalCells : 1.0;
}

/**
 * Generates a unified, deeply frozen {@link CipherFingerprint} synthesizing algebraic,
 * geometric, keystone, and Eulerian graph invariants from a candidate matrix solution.
 *
 * Mathematical Algorithm:
 * 1. Executes {@link verifyAlgebraicInvariants} extracting grand total $S$, corners $C$,
 *    and anti-diagonal trace $\text{AntiTr}(M)$.
 * 2. If directed paths are supplied, interpolates line coordinates and executes
 *    {@link analyzeKeystoneDistribution} to compute max keystone nodal degree $D(r, c)$.
 * 3. Validates continuous Eulerian loop closure via {@link validateEulerianCircuit}.
 * 4. Measures 180° central rotational symmetry balance across reciprocal path pairs.
 * 5. Generates deterministic SHA-256 signatures for algebraic and geometric dimensions.
 * 6. Emits deep-frozen {@link CipherFingerprint} object.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N^2 + |P| \cdot L)$
 * - Space Complexity: $O(N^2 + |P|)$
 *
 * @param input - Input matrix data and optional candidate paths
 * @returns Deeply frozen composite {@link CipherFingerprint}
 *
 * @example
 * ```typescript
 * const fingerprint = generateCipherFingerprint({
 *   matrix: [
 *     [800, 7, 400, 50],
 *     [800, 40, 1, 7],
 *     [40, 1, 80, 600],
 *     [40, 200, 50, 800],
 *   ],
 *   paths: candidatePaths,
 * });
 *
 * console.log("Grand Total:", fingerprint.grandTotal); // 3916
 * console.log("Four Corners:", fingerprint.fourCornersSum); // 1690
 * console.log("Eulerian Loop:", fingerprint.hasEulerianCircuit); // true
 * ```
 */
export function generateCipherFingerprint(
  input: FingerprintGenerationInput
): CipherFingerprint {
  const matrix = input.matrix;
  const rows = matrix.length;
  const cols = rows > 0 ? (matrix[0]?.length ?? 0) : 0;

  // 1. Verify core algebraic conservation laws
  const algebraicReport = verifyAlgebraicInvariants(matrix);
  const grandTotal = algebraicReport.grandTotal;
  const fourCornersSum = algebraicReport.fourCornersSum;
  const antiDiagonalTrace = algebraicReport.antiDiagonalTrace;

  // 2. Keystone nodal degree analysis
  let maxKeystoneDegree = 0;
  if (input.paths && input.paths.length > 0 && rows > 0 && cols > 0) {
    const keystonePaths: readonly KeystonePathInput[] = input.paths.map((p) => ({
      id: p.id,
      coordinates: interpolateCoordinates(p.start, p.end),
    }));
    const keystoneReport = analyzeKeystoneDistribution(keystonePaths, [rows, cols]);
    maxKeystoneDegree = keystoneReport.maxDegree;
  }

  // 3. Continuous Eulerian circuit validation
  let hasEulerianCircuit = false;
  if (input.paths && input.paths.length > 0) {
    const eulerianReport = validateEulerianCircuit(input.paths);
    hasEulerianCircuit = eulerianReport.isClosedCircuit;
  }

  // 4. Symmetry balance scoring
  const rawSymmetryScore = computeSymmetryBalance(matrix, input.paths, rows, cols);
  const symmetryBalanceScore = Math.round(rawSymmetryScore * 10000) / 10000;

  // 5. Deterministic hash signatures
  const algebraicPayload = [
    grandTotal,
    fourCornersSum,
    antiDiagonalTrace,
    algebraicReport.mainDiagonalTrace,
    algebraicReport.outerWallSum,
    algebraicReport.innerSanctuarySum,
    algebraicReport.modularDeterminantMod22,
    algebraicReport.isGrandTotalConserved,
    algebraicReport.isFourCornersConserved,
    algebraicReport.isAntiDiagonalConserved,
    algebraicReport.isPoleRotatedCongruent,
  ].join(":");
  const algebraicSignature = createHash("sha256").update(algebraicPayload).digest("hex");

  const sortedPathTokens = input.paths
    ? [...input.paths]
        .map((p) => `${p.id}:${p.start[0]},${p.start[1]}->${p.end[0]},${p.end[1]}`)
        .sort()
        .join(";")
    : "";

  const geometricPayload = [
    rows,
    cols,
    maxKeystoneDegree,
    hasEulerianCircuit,
    symmetryBalanceScore.toFixed(4),
    sortedPathTokens,
  ].join(":");
  const geometricSignature = createHash("sha256").update(geometricPayload).digest("hex");

  const compositeHash = createHash("sha256")
    .update(`${algebraicSignature}:${geometricSignature}`)
    .digest("hex");
  const id = `fp_${compositeHash.slice(0, 16)}`;
  const timestamp = Date.now();

  return Object.freeze({
    id,
    timestamp,
    algebraicSignature,
    geometricSignature,
    grandTotal,
    fourCornersSum,
    antiDiagonalTrace,
    maxKeystoneDegree,
    hasEulerianCircuit,
    symmetryBalanceScore,
  });
}

/**
 * Compares a candidate cipher fingerprint against a canonical baseline target profile.
 *
 * Mathematical Scoring Formulation:
 * - Algebraic Congruence ($S_{\text{alg}}$): Mean numerical similarity of grand total,
 *   four corners, and anti-diagonal trace. Evaluates to 1.0 if algebraic signatures match.
 * - Geometric Congruence ($S_{\text{geo}}$): Numerical similarity of symmetry balance score.
 *   Evaluates to 1.0 if geometric signatures match.
 * - Topological Congruence ($S_{\text{topo}}$): Mean similarity of max keystone degree
 *   and Eulerian loop closure status.
 *
 * Global Overall Score:
 * $$S = 0.40 \cdot S_{\text{alg}} + 0.30 \cdot S_{\text{geo}} + 0.30 \cdot S_{\text{topo}}$$
 *
 * Authentication:
 * $$\text{isAuthenticated} = (S \ge \tau) \quad \text{where } \tau = \text{threshold} \text{ (defaults to } 0.90\text{)}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ scalar comparisons and string formatting.
 * - Space Complexity: $O(K)$ where $K$ is discrepancy count.
 *
 * @param candidate - Candidate deciphered fingerprint to evaluate
 * @param target - Canonical baseline target fingerprint
 * @param threshold - Optional acceptance score threshold (defaults to 0.90)
 * @returns Deeply frozen {@link FingerprintComparison}
 *
 * @example
 * ```typescript
 * const comparison = compareFingerprints(candidateFp, canonicalFp, 0.90);
 * console.log("Overall Score:", comparison.overallScore); // 0.98
 * console.log("Authenticated:", comparison.isAuthenticated); // true
 * console.log("Discrepancies:", comparison.discrepancies); // []
 * ```
 */
export function compareFingerprints(
  candidate: CipherFingerprint,
  target: CipherFingerprint,
  threshold: number = 0.90
): FingerprintComparison {
  const discrepancies: string[] = [];

  // 1. Algebraic comparisons
  if (candidate.grandTotal !== target.grandTotal) {
    discrepancies.push(
      `Grand total mismatch: candidate=${candidate.grandTotal}, target=${target.grandTotal}`
    );
  }
  if (candidate.fourCornersSum !== target.fourCornersSum) {
    discrepancies.push(
      `Four corners sum mismatch: candidate=${candidate.fourCornersSum}, target=${target.fourCornersSum}`
    );
  }
  if (candidate.antiDiagonalTrace !== target.antiDiagonalTrace) {
    discrepancies.push(
      `Anti-diagonal trace mismatch: candidate=${candidate.antiDiagonalTrace}, target=${target.antiDiagonalTrace}`
    );
  }
  if (candidate.algebraicSignature !== target.algebraicSignature) {
    discrepancies.push(
      `Algebraic signature mismatch: candidate=${candidate.algebraicSignature.slice(0, 12)}..., target=${target.algebraicSignature.slice(0, 12)}...`
    );
  }

  const sTotal = computeNumericalSimilarity(candidate.grandTotal, target.grandTotal);
  const sCorners = computeNumericalSimilarity(candidate.fourCornersSum, target.fourCornersSum);
  const sAntiDiag = computeNumericalSimilarity(candidate.antiDiagonalTrace, target.antiDiagonalTrace);
  const baseAlgScore = (sTotal + sCorners + sAntiDiag) / 3;

  const algebraicScore =
    candidate.algebraicSignature === target.algebraicSignature
      ? 1.0
      : Math.round(Math.min(baseAlgScore, baseAlgScore === 1.0 ? 0.95 : baseAlgScore) * 10000) / 10000;

  // 2. Geometric comparisons
  if (candidate.symmetryBalanceScore !== target.symmetryBalanceScore) {
    discrepancies.push(
      `Symmetry balance score mismatch: candidate=${candidate.symmetryBalanceScore}, target=${target.symmetryBalanceScore}`
    );
  }
  if (candidate.geometricSignature !== target.geometricSignature) {
    discrepancies.push(
      `Geometric signature mismatch: candidate=${candidate.geometricSignature.slice(0, 12)}..., target=${target.geometricSignature.slice(0, 12)}...`
    );
  }

  const sSym = computeNumericalSimilarity(
    candidate.symmetryBalanceScore,
    target.symmetryBalanceScore
  );

  const geometricScore =
    candidate.geometricSignature === target.geometricSignature
      ? 1.0
      : Math.round(Math.min(sSym, sSym === 1.0 ? 0.95 : sSym) * 10000) / 10000;

  // 3. Topological comparisons
  if (candidate.maxKeystoneDegree !== target.maxKeystoneDegree) {
    discrepancies.push(
      `Max keystone degree mismatch: candidate=${candidate.maxKeystoneDegree}, target=${target.maxKeystoneDegree}`
    );
  }
  if (candidate.hasEulerianCircuit !== target.hasEulerianCircuit) {
    discrepancies.push(
      `Eulerian circuit status mismatch: candidate=${candidate.hasEulerianCircuit}, target=${target.hasEulerianCircuit}`
    );
  }

  const sDegree = computeNumericalSimilarity(
    candidate.maxKeystoneDegree,
    target.maxKeystoneDegree
  );
  const sCircuit = candidate.hasEulerianCircuit === target.hasEulerianCircuit ? 1.0 : 0.0;
  const topologicalScore = Math.round(((sDegree + sCircuit) / 2) * 10000) / 10000;

  // 4. Weighted composite overall score
  const rawOverall =
    0.40 * algebraicScore +
    0.30 * geometricScore +
    0.30 * topologicalScore;

  const overallScore = Math.min(1.0, Math.max(0.0, Math.round(rawOverall * 10000) / 10000));
  const isAuthenticated = overallScore >= threshold;

  return Object.freeze({
    overallScore,
    algebraicScore,
    geometricScore,
    topologicalScore,
    isAuthenticated,
    discrepancies: Object.freeze(discrepancies),
  });
}
