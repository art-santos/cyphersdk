import type { Effect } from "effect";
import type { Coordinate, GridData } from "../../core/grid/grid.types.ts";
import { MatrixDimensionError, ConstraintUnsatisfiableError } from "../../domain/errors/index.ts";

export { MatrixDimensionError, ConstraintUnsatisfiableError };

/**
 * Fixed cell binding specifying invariant spatial coordinates and pre-assigned numerical value.
 *
 * Encapsulates a Cartesian coordinate tuple `[row, col]` and its mandatory positive integer value ($x_{r, c} \ge 1$).
 * Used to lock Hebrew letter gematria or sacred word seals into invariant positions during decipherment.
 *
 * @example
 * ```typescript
 * const lockedCenter: FixedCell = {
 *   coord: [1, 1],
 *   value: 5,
 * };
 * ```
 */
export interface FixedCell {
  /**
   * 0-indexed Cartesian coordinate tuple `[row, col]` satisfying $0 \le \text{row} < n$ and $0 \le \text{col} < n$.
   */
  readonly coord: Coordinate;

  /**
   * Strictly positive integer assigned invariant value ($v \in \mathbb{Z}^+, v \ge 1$).
   */
  readonly value: number;
}

/**
 * Input configuration for a sealed magic square constraint satisfaction problem (CSP).
 *
 * Sits at Step 38 (Positive-Integer CSP Backtracking Solver with Locked Hebrew Seals)
 * of the 50-step deciphering lifecycle.
 *
 * Mathematical Constraint Specifications:
 * - Spatial dimension: $n \ge 3, n \in \mathbb{Z}^+$
 * - Row sum constraint: $\sum_{c=0}^{n-1} x_{r, c} = S \quad \forall r \in [0, n-1]$
 * - Column sum constraint: $\sum_{r=0}^{n-1} x_{r, c} = S \quad \forall c \in [0, n-1]$
 * - Main diagonal constraint: $\sum_{i=0}^{n-1} x_{i, i} = S$
 * - Anti-diagonal constraint: $\sum_{i=0}^{n-1} x_{i, n - 1 - i} = S$
 * - Positive integer domain: $x_{r, c} \in \mathbb{Z}^+, x_{r, c} \ge 1 \quad \forall r, c$
 * - Seal invariance: $x_{\text{coord}} = \text{value} \quad \forall \text{cell} \in \text{fixedCells}$
 * - Distinctness (when `allowDuplicates === false`): $x_{r, c} \ne x_{r', c'} \quad \forall (r, c) \ne (r', c')$
 *
 * Algorithmic Complexity:
 * - Worst-case search space: $O(D^{n^2})$ where $D \le S - n + 1$
 * - Pruned complexity: Near-instantaneous forward-checking with unit propagation and most-constrained-variable heuristics.
 *
 * @example
 * ```typescript
 * const problem: SealedSquareProblem = {
 *   size: 3,
 *   targetSum: 15,
 *   fixedCells: [
 *     { coord: [1, 1], value: 5 },
 *     { coord: [0, 0], value: 8 },
 *   ],
 *   allowDuplicates: false,
 * };
 * ```
 */
export interface SealedSquareProblem {
  /**
   * Spatial dimension / order $n$ of the $n \times n$ magic square ($n \ge 3$).
   */
  readonly size: number;

  /**
   * Target invariant magic sum $S$ that all rows, columns, and diagonals must sum to.
   */
  readonly targetSum: number;

  /**
   * Readonly array of fixed cell constraints locking specific coordinates to positive integers.
   */
  readonly fixedCells: readonly FixedCell[];

  /**
   * Optional flag determining whether duplicate cell values are permitted.
   * When `false` (default), all cells must contain pairwise distinct positive integers.
   * When `true`, repeated cell values are permitted provided all sum constraints hold.
   */
  readonly allowDuplicates?: boolean;
}

/**
 * Public function contract for the CSP backtracking magic square solver.
 *
 * Dispatches a backtracking search with forward checking to resolve sealed magic squares.
 * Yields an Effect returning deeply frozen `GridData` on success or typed domain errors on failure.
 *
 * @param problem - Sealed magic square problem configuration
 * @returns Effect yielding deeply frozen `GridData` or failing with `ConstraintUnsatisfiableError` | `MatrixDimensionError`
 */
export type SolveSealedSquareFn = (
  problem: SealedSquareProblem
) => Effect.Effect<GridData, ConstraintUnsatisfiableError | MatrixDimensionError>;
