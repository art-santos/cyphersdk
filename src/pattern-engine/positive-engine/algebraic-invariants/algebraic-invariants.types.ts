/**
 * @file Algebraic Invariants Types and Verification Report Contracts
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/algebraic-invariants
 *
 * ## The 50-Step Deciphering Lifecycle: Step 44
 * Positive Pattern Discovery & Core Algebraic Invariant Verification
 *
 * Formalizes algebraic verification types asserting exact numerical conservation
 * laws on candidate deciphered matrices:
 * - Grand Total Invariant: $S = \mathbf{1}^T M \mathbf{1} = 3916$ ($44 \times F_{11}$)
 * - Four Corners Invariant: $C = M_{0,0} + M_{0,n-1} + M_{n-1,0} + M_{n-1,n-1} = 1690$
 * - Anti-Diagonal Invariant: $\text{AntiTr}(M) = \sum_{i=0}^{n-1} M_{i,n-1-i} = 92$
 * - Tri-Matrix Pole Rotation Theorem under Dihedral $D_4$ group actions
 * - Concentric Temple Shell Partition: $S = S_{\text{outer}} + S_{\text{inner}}$
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Modular Determinant Reduction
 */

import type { GridData } from "../../../core/grid/grid.types.ts";

/**
 * Detailed, deep-frozen verification report capturing comprehensive algebraic metrics
 * and conservation flags for a candidate deciphered matrix.
 */
export interface AlgebraicInvariantsReport {
  /**
   * Bilinear scalar contraction sum of all matrix cells:
   * $$S = \mathbf{1}^T M \mathbf{1} = \sum_{i=0}^{R-1} \sum_{j=0}^{C-1} M_{i,j}$$
   */
  readonly grandTotal: number;

  /**
   * Main diagonal trace sum (top-left to bottom-right):
   * $$\text{Tr}(M) = \sum_{i=0}^{\min(R, C)-1} M_{i,i}$$
   */
  readonly mainDiagonalTrace: number;

  /**
   * Anti-diagonal trace sum (top-right to bottom-left):
   * $$\text{AntiTr}(M) = \sum_{i=0}^{\min(R, C)-1} M_{i, C-1-i}$$
   */
  readonly antiDiagonalTrace: number;

  /**
   * Sum of the four extreme spatial corner vertices:
   * $$C = M_{0,0} + M_{0, C-1} + M_{R-1, 0} + M_{R-1, C-1}$$
   */
  readonly fourCornersSum: number;

  /**
   * Boolean flag indicating whether the grand total strictly conserves
   * the canonical Revelation 22:21 Atbash invariant $3916 = 44 \times F_{11} = T_{88}$.
   */
  readonly isGrandTotalConserved: boolean;

  /**
   * Boolean flag indicating whether the four spatial corners sum strictly conserves
   * the 1690 pole (identically matching Greek plaintext diagonal isopsephy $\text{Tr}(G) = 1690$).
   */
  readonly isFourCornersConserved: boolean;

  /**
   * Boolean flag indicating whether the anti-diagonal trace strictly conserves
   * the 92 pole (identically matching divine oracle gematria $\text{נאם} = 92$ and $\text{מאן} = 92$).
   */
  readonly isAntiDiagonalConserved: boolean;

  /**
   * Exact integer determinant reduced to the canonical non-negative residue in ring $\mathbb{Z}/22\mathbb{Z}$:
   * $$\text{mod}_{22}(\det(M)) = ((\det(M) \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   */
  readonly modularDeterminantMod22: number;

  /**
   * Sum of all perimeter cells comprising the outer sanctuary wall:
   * For $4 \times 4$, encompasses 12 boundary cells.
   */
  readonly outerWallSum: number;

  /**
   * Sum of all central non-boundary cells comprising the inner sanctuary chamber:
   * For $4 \times 4$, encompasses the central $2 \times 2$ subgrid (4 cells).
   */
  readonly innerSanctuarySum: number;

  /**
   * Boolean flag asserting whether the matrix satisfies the Tri-Matrix Pole Rotation Theorem:
   * Both canonical poles $1690$ and $92$ are simultaneously conserved across the primary
   * geometric symmetry axes ($\{\text{fourCornersSum}, \text{mainDiagonalTrace}, \text{antiDiagonalTrace}\}$).
   */
  readonly isPoleRotatedCongruent: boolean;
}

/**
 * Public functional contract for verifying algebraic invariants and geometric poles on a numerical grid.
 *
 * @param matrix - Candidate numerical matrix grid
 * @returns Deep-frozen {@link AlgebraicInvariantsReport}
 */
export type VerifyAlgebraicInvariantsFn = (
  matrix: GridData
) => AlgebraicInvariantsReport;
