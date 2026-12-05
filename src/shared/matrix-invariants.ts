/**
 * @file matrix-invariants.ts
 * @description Master mathematical invariants, summation operators, and integrity
 * auditing primitives for the Geometric Matrix Cipher Monorepo.
 *
 * Preserves the four core cryptographic invariants:
 * 1. Grand Total Sum: $\Sigma = \sum_{i,j} M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$)
 * 2. Corner Diagonal Coupling: $M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$
 * 3. Anti-Diagonal Trace: $\text{AntiTr}(M) = \sum_{i=0}^{N-1} M_{i, N-1-i} = 92$
 * 4. Main Diagonal Trace: $\text{Tr}(M) = \sum_{i=0}^{N-1} M_{i,i} = 1720$
 */

import { safeMod22 } from "./ring-z22z.ts";
import { deepFreeze } from "./deep-freeze.ts";

/**
 * Expected grand total scalar sum of the canonical cipher matrix:
 * $$\Sigma = 3916$$
 */
export const CANONICAL_GRAND_TOTAL = 3916 as const;

/**
 * Expected four corner diagonal sum of the canonical cipher matrix:
 * $$C = 1690$$
 */
export const CANONICAL_CORNER_SUM = 1690 as const;

/**
 * Expected anti-diagonal trace of the canonical cipher matrix:
 * $$\text{AntiTr} = 92$$
 */
export const CANONICAL_ANTI_DIAGONAL_SUM = 92 as const;

/**
 * Expected main diagonal trace of the canonical cipher matrix:
 * $$\text{Tr} = 1720$$
 */
export const CANONICAL_MAIN_DIAGONAL_SUM = 1720 as const;

/**
 * Canonical 4x4 Atbash cipher matrix representing the foundational coordinate grid.
 */
export const CANONICAL_CIPHER_MATRIX: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([800, 7, 400, 50]),
  Object.freeze([800, 40, 1, 7]),
  Object.freeze([40, 1, 80, 600]),
  Object.freeze([40, 200, 50, 800]),
]);

/**
 * Audit report encapsulating the mathematical integrity of a candidate matrix.
 */
export interface GrandInvariantReport {
  /**
   * Grand total sum across all cells:
   * $$S = \sum_{i=0}^{R-1} \sum_{j=0}^{C-1} M_{i,j}$$
   */
  readonly grandTotal: number;

  /**
   * Sum of the four extreme corner cells:
   * $$C = M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1}$$
   */
  readonly cornerSum: number;

  /**
   * Anti-diagonal skew trace:
   * $$\text{AntiTr} = \sum_{i=0}^{\min(R,C)-1} M_{i, C-1-i}$$
   */
  readonly antiDiagonalSum: number;

  /**
   * Main diagonal trace:
   * $$\text{Tr} = \sum_{i=0}^{\min(R,C)-1} M_{i,i}$$
   */
  readonly mainDiagonalSum: number;

  /**
   * True if grandTotal equals canonical 3916.
   */
  readonly isGrandTotalValid: boolean;

  /**
   * True if cornerSum equals canonical 1690.
   */
  readonly isCornerSumValid: boolean;

  /**
   * True if antiDiagonalSum equals canonical 92.
   */
  readonly isAntiDiagonalValid: boolean;

  /**
   * True if all matrix elements reduce to non-negative residues in $\mathbb{Z}/22\mathbb{Z}$.
   */
  readonly isModuloPreserved: boolean;
}

/**
 * Computes the grand total sum of all numerical elements in a 2D matrix.
 *
 * $$\Sigma = \sum_{i=0}^{R-1} \sum_{j=0}^{C-1} M_{i,j}$$
 *
 * @param matrix 2D numerical matrix of arbitrary dimensions.
 * @returns Total scalar sum of all elements.
 *
 * @complexity $O(R \times C)$ where $R$ is rows and $C$ is columns.
 *
 * @example
 * ```typescript
 * import { calculateGrandTotal, CANONICAL_CIPHER_MATRIX } from "./matrix-invariants.ts";
 *
 * const sum = calculateGrandTotal(CANONICAL_CIPHER_MATRIX);
 * console.log(sum); // 3916
 * ```
 */
export function calculateGrandTotal(matrix: readonly (readonly number[])[]): number {
  let sum = 0;
  for (const row of matrix) {
    for (const val of row) {
      sum += val;
    }
  }
  return sum;
}

/**
 * Computes the sum of the four extreme corner cells of a 2D matrix:
 * $$C = M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1}$$
 *
 * If $R=1$ and $C=1$, the single cell is evaluated for all four corners.
 *
 * @param matrix 2D numerical matrix.
 * @returns Scalar sum of the four extreme corners, or 0 if matrix is empty.
 *
 * @complexity $O(1)$ constant time lookup.
 *
 * @example
 * ```typescript
 * import { calculateCornerSum, CANONICAL_CIPHER_MATRIX } from "./matrix-invariants.ts";
 *
 * const corner = calculateCornerSum(CANONICAL_CIPHER_MATRIX);
 * console.log(corner); // 1690
 * ```
 */
export function calculateCornerSum(matrix: readonly (readonly number[])[]): number {
  const rowCount = matrix.length;
  if (rowCount === 0) return 0;
  const firstRow = matrix[0];
  const lastRow = matrix[rowCount - 1];
  if (!firstRow || !lastRow) return 0;

  const colCountFirst = firstRow.length;
  const colCountLast = lastRow.length;
  if (colCountFirst === 0 || colCountLast === 0) return 0;

  const topLeft = firstRow[0] ?? 0;
  const topRight = firstRow[colCountFirst - 1] ?? 0;
  const bottomLeft = lastRow[0] ?? 0;
  const bottomRight = lastRow[colCountLast - 1] ?? 0;

  return topLeft + topRight + bottomLeft + bottomRight;
}

/**
 * Computes the anti-diagonal skew trace of a 2D matrix:
 * $$\text{AntiTr}(M) = \sum_{i=0}^{\min(R, C)-1} M_{i, C-1-i}$$
 *
 * @param matrix 2D numerical matrix.
 * @returns Anti-diagonal trace sum, or 0 if empty.
 *
 * @complexity $O(\min(R, C))$ linear with matrix order.
 *
 * @example
 * ```typescript
 * import { calculateAntiDiagonal, CANONICAL_CIPHER_MATRIX } from "./matrix-invariants.ts";
 *
 * const antiDiag = calculateAntiDiagonal(CANONICAL_CIPHER_MATRIX);
 * console.log(antiDiag); // 92
 * ```
 */
export function calculateAntiDiagonal(matrix: readonly (readonly number[])[]): number {
  const rowCount = matrix.length;
  if (rowCount === 0) return 0;
  let sum = 0;
  for (let i = 0; i < rowCount; i++) {
    const row = matrix[i];
    if (row && row.length > 0) {
      const colIdx = row.length - 1 - i;
      if (colIdx >= 0 && colIdx < row.length) {
        sum += row[colIdx] ?? 0;
      }
    }
  }
  return sum;
}

/**
 * Computes the main diagonal trace of a 2D matrix:
 * $$\text{Tr}(M) = \sum_{i=0}^{\min(R, C)-1} M_{i,i}$$
 *
 * @param matrix 2D numerical matrix.
 * @returns Main diagonal trace sum, or 0 if empty.
 *
 * @complexity $O(\min(R, C))$ linear with matrix order.
 *
 * @example
 * ```typescript
 * import { calculateMainDiagonal, CANONICAL_CIPHER_MATRIX } from "./matrix-invariants.ts";
 *
 * const mainDiag = calculateMainDiagonal(CANONICAL_CIPHER_MATRIX);
 * console.log(mainDiag); // 1720
 * ```
 */
export function calculateMainDiagonal(matrix: readonly (readonly number[])[]): number {
  const rowCount = matrix.length;
  if (rowCount === 0) return 0;
  let sum = 0;
  for (let i = 0; i < rowCount; i++) {
    const row = matrix[i];
    if (row && i < row.length) {
      sum += row[i] ?? 0;
    }
  }
  return sum;
}

/**
 * Audits a candidate matrix against the four fundamental cryptographic invariants.
 *
 * Validates:
 * - Grand Total: $\Sigma = 3916$
 * - Four Corners: $C = 1690$
 * - Anti-Diagonal: $\text{AntiTr} = 92$
 * - Modulo Conservation: all residues reduced via safe Euclidean modulo $\text{mod}_{22}(n) \in [0, 21]$.
 *
 * @param matrix Candidate numerical matrix (defaults to CANONICAL_CIPHER_MATRIX).
 * @returns Immutable invariant audit report.
 *
 * @complexity $O(R \times C)$ matrix scan.
 *
 * @example
 * ```typescript
 * import { auditGrandInvariants, CANONICAL_CIPHER_MATRIX } from "./matrix-invariants.ts";
 *
 * const report = auditGrandInvariants(CANONICAL_CIPHER_MATRIX);
 * console.log(report.isGrandTotalValid); // true
 * ```
 */
export function auditGrandInvariants(
  matrix: readonly (readonly number[])[] = CANONICAL_CIPHER_MATRIX
): GrandInvariantReport {
  const grandTotal = calculateGrandTotal(matrix);
  const cornerSum = calculateCornerSum(matrix);
  const antiDiagonalSum = calculateAntiDiagonal(matrix);
  const mainDiagonalSum = calculateMainDiagonal(matrix);

  let moduloPreserved = true;
  for (const row of matrix) {
    for (const val of row) {
      const residue = safeMod22(val);
      if (residue < 0 || residue >= 22 || !Number.isInteger(residue)) {
        moduloPreserved = false;
        break;
      }
    }
    if (!moduloPreserved) break;
  }

  const report: GrandInvariantReport = {
    grandTotal,
    cornerSum,
    antiDiagonalSum,
    mainDiagonalSum,
    isGrandTotalValid: grandTotal === CANONICAL_GRAND_TOTAL,
    isCornerSumValid: cornerSum === CANONICAL_CORNER_SUM,
    isAntiDiagonalValid: antiDiagonalSum === CANONICAL_ANTI_DIAGONAL_SUM,
    isModuloPreserved: moduloPreserved,
  };

  return deepFreeze(report);
}
