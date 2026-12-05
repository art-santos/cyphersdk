/**
 * @file Algebraic Invariants & Tri-Matrix Pole Verifier
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/algebraic-invariants
 *
 * ## The 50-Step Deciphering Lifecycle: Step 44
 * Positive Pattern Discovery & Core Algebraic Invariant Verification
 *
 * Evaluates and verifies fundamental algebraic conservation laws and geometric pole
 * symmetries on candidate deciphered numeric matrices:
 *
 * ### 1. Canonical Numerical Invariants:
 * - **Grand Total Sum:** $S = \mathbf{1}^T M \mathbf{1} = 3916$ ($44 \times F_{11} = T_{88}$)
 * - **Four Corners Sum:** $C = M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$
 * - **Anti-Diagonal Trace:** $\text{AntiTr}(M) = \sum_{i=0}^{\min(R,C)-1} M_{i, C-1-i} = 92$
 * - **Main Diagonal Trace:** $\text{Tr}(M) = \sum_{i=0}^{\min(R,C)-1} M_{i,i}$
 *
 * ### 2. The Tri-Matrix Pole Rotation Theorem:
 * Across the three canonical cipher states (Greek Plaintext $G$, Direct Semitic $D$, and
 * Alpha-Omega Atbash $H$), the two invariant poles $1690$ and $92$ cycle predictably
 * between the Main Diagonal, Anti-Diagonal, and Four Corners under the Dihedral group $D_4$:
 * - Greek Plaintext ($G$): $\text{Tr}(G) = 1690$, $\text{Corners}(G) = 92$
 * - Direct Semitic ($D$): $\text{AntiTr}(D) = 1690$, $\text{Corners}(D) = 92$
 * - Alpha-Omega Atbash ($H$): $\text{Corners}(H) = 1690$, $\text{AntiTr}(H) = 92$
 *
 * A matrix satisfies `isPoleRotatedCongruent` if and only if both poles $1690$ and $92$
 * are preserved across its primary geometric axes.
 *
 * ### 3. Concentric Temple Shell Partition:
 * Decomposes matrix $M$ into concentric layers:
 * $$S = S_{\text{outer}} + S_{\text{inner}}$$
 * Where $S_{\text{outer}}$ encapsulates the boundary perimeter cells (12 cells for $4 \times 4$),
 * and $S_{\text{inner}}$ encapsulates the central sanctuary chamber (4 cells for $4 \times 4$).
 *
 * ### 4. Modular Determinant Reduction:
 * Calculates the exact integer determinant $\det(M)$ using arbitrary-precision arithmetic
 * and normalizes to the canonical residue class $[0, 21]$ in ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(\det(M)) = ((\det(M) \pmod{22}) + 22) \pmod{22}$$
 */

import type { GridData } from "../../../core/grid/grid.types.ts";
import type { AlgebraicInvariantsReport } from "./algebraic-invariants.types.ts";

/**
 * Extracts a submatrix by removing a specified row and column.
 * Used for Laplace cofactor expansion in exact integer determinant calculations.
 *
 * @param matrix - Square input matrix in BigInt precision
 * @param skipRow - 0-indexed row to eliminate
 * @param skipCol - 0-indexed column to eliminate
 * @returns Submatrix of dimension $(N-1) \times (N-1)$
 */
function getSubmatrixBigInt(
  matrix: readonly (readonly bigint[])[],
  skipRow: number,
  skipCol: number
): readonly (readonly bigint[])[] {
  const sub: bigint[][] = [];
  for (let r = 0; r < matrix.length; r++) {
    if (r === skipRow) continue;
    const row = matrix[r];
    if (!row) continue;
    const subRow: bigint[] = [];
    for (let c = 0; c < row.length; c++) {
      if (c === skipCol) continue;
      const cell = row[c];
      if (cell !== undefined) {
        subRow.push(cell);
      }
    }
    sub.push(subRow);
  }
  return sub;
}

/**
 * Computes the exact integer determinant of an $N \times N$ square matrix using BigInt arithmetic.
 * Employs direct closed-form evaluation for $N \le 3$ and Laplace cofactor expansion for $N \ge 4$.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N!)$ via Laplace expansion (fast for $N \le 4$, $4! = 24$ operations)
 * - Space Complexity: $O(N^2)$ call-stack frames
 *
 * @param matrix - Square numerical matrix represented as BigInt
 * @returns Exact determinant as BigInt
 */
function computeDeterminantBigInt(
  matrix: readonly (readonly bigint[])[]
): bigint {
  const n = matrix.length;
  if (n === 0) {
    return 0n;
  }
  if (n === 1) {
    return matrix[0]?.[0] ?? 0n;
  }
  if (n === 2) {
    const row0 = matrix[0];
    const row1 = matrix[1];
    if (!row0 || !row1) return 0n;
    const a = row0[0] ?? 0n;
    const b = row0[1] ?? 0n;
    const c = row1[0] ?? 0n;
    const d = row1[1] ?? 0n;
    return a * d - b * c;
  }
  if (n === 3) {
    const row0 = matrix[0];
    const row1 = matrix[1];
    const row2 = matrix[2];
    if (!row0 || !row1 || !row2) return 0n;
    const a = row0[0] ?? 0n;
    const b = row0[1] ?? 0n;
    const c = row0[2] ?? 0n;
    const d = row1[0] ?? 0n;
    const e = row1[1] ?? 0n;
    const f = row1[2] ?? 0n;
    const g = row2[0] ?? 0n;
    const h = row2[1] ?? 0n;
    const k = row2[2] ?? 0n;
    return (
      a * (e * k - f * h) -
      b * (d * k - f * g) +
      c * (d * h - e * g)
    );
  }

  let det = 0n;
  const row0 = matrix[0];
  if (!row0) return 0n;

  for (let j = 0; j < n; j++) {
    const element = row0[j] ?? 0n;
    if (element === 0n) continue;
    const minor = getSubmatrixBigInt(matrix, 0, j);
    const term = element * computeDeterminantBigInt(minor);
    det = j % 2 === 0 ? det + term : det - term;
  }
  return det;
}

/**
 * Computes canonical non-negative residue in the modulo ring $\mathbb{Z}/22\mathbb{Z}$ from BigInt.
 *
 * Mathematical Property:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param value - Integer determinant value in BigInt
 * @returns Non-negative residue in range $[0, 21]$
 */
function safeMod22BigInt(value: bigint): number {
  const mod = 22n;
  const rem = ((value % mod) + mod) % mod;
  return Number(rem);
}

/**
 * Verifies canonical algebraic invariants, concentric shell partitions, and
 * Tri-Matrix pole rotation symmetries on a numerical grid.
 *
 * Mathematical Properties & Guarantees:
 * - Bilinear grand total contraction: $S = \mathbf{1}^T M \mathbf{1}$.
 * - Main diagonal trace: $\text{Tr}(M) = \sum_{i} M_{i,i}$.
 * - Anti-diagonal trace: $\text{AntiTr}(M) = \sum_{i} M_{i, n-1-i}$.
 * - Four corners sum: $M_{0,0} + M_{0,n-1} + M_{n-1,0} + M_{n-1,n-1}$.
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ determinant reduction.
 * - Deep immutability via `Object.freeze()`.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N^2 + N!)$ where $N$ is matrix dimension ($O(N^2)$ for summations, $O(N!)$ for determinant).
 * - Space Complexity: $O(N^2)$ auxiliary memory.
 *
 * @param matrix - Candidate numerical matrix grid
 * @returns Deep-frozen {@link AlgebraicInvariantsReport}
 *
 * @example
 * ```typescript
 * import { verifyAlgebraicInvariants } from "./algebraic-invariants.ts";
 *
 * const candidate = [
 *   [800, 7, 400, 50],
 *   [800, 40, 1, 7],
 *   [40, 1, 80, 600],
 *   [40, 200, 50, 800]
 * ];
 *
 * const report = verifyAlgebraicInvariants(candidate);
 * console.log(report.grandTotal);            // 3916
 * console.log(report.isGrandTotalConserved); // true
 * console.log(report.fourCornersSum);        // 1690
 * console.log(report.antiDiagonalTrace);     // 92
 * ```
 */
export function verifyAlgebraicInvariants(
  matrix: GridData
): AlgebraicInvariantsReport {
  const rows = matrix.length;
  if (rows === 0) {
    return Object.freeze({
      grandTotal: 0,
      mainDiagonalTrace: 0,
      antiDiagonalTrace: 0,
      fourCornersSum: 0,
      isGrandTotalConserved: false,
      isFourCornersConserved: false,
      isAntiDiagonalConserved: false,
      modularDeterminantMod22: 0,
      outerWallSum: 0,
      innerSanctuarySum: 0,
      isPoleRotatedCongruent: false,
    });
  }

  const cols = matrix[0]?.length ?? 0;
  if (cols === 0) {
    return Object.freeze({
      grandTotal: 0,
      mainDiagonalTrace: 0,
      antiDiagonalTrace: 0,
      fourCornersSum: 0,
      isGrandTotalConserved: false,
      isFourCornersConserved: false,
      isAntiDiagonalConserved: false,
      modularDeterminantMod22: 0,
      outerWallSum: 0,
      innerSanctuarySum: 0,
      isPoleRotatedCongruent: false,
    });
  }

  let grandTotal = 0;
  let outerWallSum = 0;
  let innerSanctuarySum = 0;

  for (let r = 0; r < rows; r++) {
    const row = matrix[r];
    if (!row) continue;
    const rowLen = row.length;
    for (let c = 0; c < rowLen; c++) {
      const val = row[c] ?? 0;
      grandTotal += val;

      const isPerimeter =
        r === 0 || r === rows - 1 || c === 0 || c === rowLen - 1;

      if (isPerimeter) {
        outerWallSum += val;
      } else {
        innerSanctuarySum += val;
      }
    }
  }

  // Calculate Main Diagonal and Anti-Diagonal Traces
  const minDim = Math.min(rows, cols);
  let mainDiagonalTrace = 0;
  let antiDiagonalTrace = 0;

  for (let i = 0; i < minDim; i++) {
    const row = matrix[i];
    if (!row) continue;
    mainDiagonalTrace += row[i] ?? 0;
    antiDiagonalTrace += row[cols - 1 - i] ?? 0;
  }

  // Calculate Four Corners Sum
  let fourCornersSum = 0;
  if (rows === 1 && cols === 1) {
    fourCornersSum = matrix[0]?.[0] ?? 0;
  } else if (rows >= 2 && cols >= 2) {
    const firstRow = matrix[0];
    const lastRow = matrix[rows - 1];
    const topLeft = firstRow?.[0] ?? 0;
    const topRight = firstRow?.[cols - 1] ?? 0;
    const bottomLeft = lastRow?.[0] ?? 0;
    const bottomRight = lastRow?.[cols - 1] ?? 0;
    fourCornersSum = topLeft + topRight + bottomLeft + bottomRight;
  } else {
    // Single row or single column with >= 2 elements
    for (let r = 0; r < rows; r++) {
      const row = matrix[r];
      if (!row) continue;
      for (let c = 0; c < cols; c++) {
        if (
          (r === 0 || r === rows - 1) &&
          (c === 0 || c === cols - 1)
        ) {
          fourCornersSum += row[c] ?? 0;
        }
      }
    }
  }

  // Conservation Invariants
  const isGrandTotalConserved = grandTotal === 3916;
  const isFourCornersConserved = fourCornersSum === 1690;
  const isAntiDiagonalConserved = antiDiagonalTrace === 92;

  // Tri-Matrix Pole Rotation Congruence:
  // Both poles 1690 and 92 must appear simultaneously across primary geometric axes
  const primaryAxes = [fourCornersSum, mainDiagonalTrace, antiDiagonalTrace];
  const hasPole1690 = primaryAxes.includes(1690);
  const hasPole92 = primaryAxes.includes(92);
  const isPoleRotatedCongruent = hasPole1690 && hasPole92;

  // Modular Determinant Modulo 22
  let modularDeterminantMod22 = 0;
  const isSquare = rows === cols;
  if (isSquare) {
    const bigIntMatrix: bigint[][] = [];
    let isAllRowsSquare = true;
    for (let r = 0; r < rows; r++) {
      const row = matrix[r];
      if (!row || row.length !== cols) {
        isAllRowsSquare = false;
        break;
      }
      const biRow: bigint[] = [];
      for (let c = 0; c < cols; c++) {
        biRow.push(BigInt(row[c] ?? 0));
      }
      bigIntMatrix.push(biRow);
    }

    if (isAllRowsSquare) {
      const rawDet = computeDeterminantBigInt(bigIntMatrix);
      modularDeterminantMod22 = safeMod22BigInt(rawDet);
    }
  }

  return Object.freeze({
    grandTotal,
    mainDiagonalTrace,
    antiDiagonalTrace,
    fourCornersSum,
    isGrandTotalConserved,
    isFourCornersConserved,
    isAntiDiagonalConserved,
    modularDeterminantMod22,
    outerWallSum,
    innerSanctuarySum,
    isPoleRotatedCongruent,
  });
}
