import { Effect } from "effect";
import type { GridData } from "../../core/grid/grid.types.ts";
import { MatrixDimensionError, ConstraintUnsatisfiableError } from "../../domain/errors/index.ts";
import type {
  FixedCell,
  SealedSquareProblem,
  SolveSealedSquareFn,
} from "./solve-sealed-square.types.ts";

/**
 * Line descriptor holding 0-indexed flat cell indices for a row, column, or diagonal.
 */
interface LineDescriptor {
  readonly indices: readonly number[];
}

/**
 * Solves a positive-integer sealed magic square constraint satisfaction problem (CSP).
 *
 * Sits at Step 38 (Positive-Integer CSP Backtracking Solver with Locked Hebrew Seals)
 * of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundation & Constraint System:
 * - Spatial dimension: $n \times n$ where $n \ge 3, n \in \mathbb{Z}^+$
 * - Row sum constraint: $\sum_{c=0}^{n-1} x_{r, c} = S \quad \forall r \in [0, n-1]$
 * - Column sum constraint: $\sum_{r=0}^{n-1} x_{r, c} = S \quad \forall c \in [0, n-1]$
 * - Main diagonal constraint: $\sum_{i=0}^{n-1} x_{i, i} = S$
 * - Anti-diagonal constraint: $\sum_{i=0}^{n-1} x_{i, n - 1 - i} = S$
 * - Strictly positive integer domain: $x_{r, c} \ge 1, x_{r, c} \in \mathbb{Z}^+ \quad \forall r, c$
 * - Locked seal invariant: $x_{\text{row}, \text{col}} = v \quad \forall \text{fixed cells}$
 * - Pairwise distinctness (when `allowDuplicates === false`): $x_{r, c} \ne x_{r', c'} \quad \forall (r, c) \ne (r', c')$
 *
 * Algorithmic Strategy (CSP with Forward Checking & Unit Propagation):
 * 1. **Validation & Guard Gates:**
 *    - Rejects invalid dimensions ($n < 3$ or non-integer) via `MatrixDimensionError`.
 *    - Rejects out-of-bound fixed cell coordinates via `MatrixDimensionError`.
 *    - Rejects non-positive fixed values ($\le 0$) via `ConstraintUnsatisfiableError`.
 *    - Rejects conflicting fixed cell assignments via `ConstraintUnsatisfiableError`.
 *    - Validates theoretical lower bounds on $S$ ($S \ge n$ generally; $S \ge \frac{n(n^2+1)}{2}$ when distinct).
 * 2. **Constraint Graph Construction:**
 *    - Defines $2n + 2$ constraint lines (rows, columns, main diagonal, anti-diagonal).
 *    - Maps each cell index to its intersecting constraint lines.
 * 3. **Forward Checking & Unit Propagation:**
 *    - Tracks partial line sums and unassigned cell counts.
 *    - When a constraint line has exactly 1 unassigned cell remaining, forces its value:
 *      $$\text{forcedVal} = S - \sum_{\text{assigned}} x_i$$
 *    - Prunes immediately if $\text{forcedVal} < 1$, violates duplicate restrictions, or exceeds other line budgets.
 * 4. **Heuristic Search (Most Constrained Variable):**
 *    - Selects the unassigned cell with the maximum number of assigned line neighbors.
 *    - Explores candidate values bounded by positive integer constraints and line capacities.
 * 5. **Deep Immutability Guarantee:**
 *    - Freezes the resulting matrix container and all row arrays using `Object.freeze`.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(D^{n^2})$ worst-case, reduced to polynomial / millisecond time via forward checking.
 * - Space Complexity: $O(n^2)$ auxiliary memory for state tracking and backtrack trail.
 *
 * @param problem - The sealed square problem definition specifying dimensions, target sum, and fixed seals
 * @returns Effect resolving to deeply frozen `GridData` or failing with `ConstraintUnsatisfiableError` | `MatrixDimensionError`
 *
 * @example
 * ```typescript
 * import { solveSealedSquare } from "./solve-sealed-square.ts";
 * import { Effect } from "effect";
 *
 * const program = solveSealedSquare({
 *   size: 3,
 *   targetSum: 15,
 *   fixedCells: [
 *     { coord: [1, 1], value: 5 },
 *     { coord: [0, 0], value: 8 },
 *   ],
 *   allowDuplicates: false,
 * });
 *
 * const square = Effect.runSync(program);
 * // square is deeply frozen 3x3 matrix:
 * // [[8, 1, 6], [3, 5, 7], [4, 9, 2]]
 * ```
 */
export const solveSealedSquare: SolveSealedSquareFn = (
  problem: SealedSquareProblem
): Effect.Effect<GridData, ConstraintUnsatisfiableError | MatrixDimensionError> => {
  const { size: n, targetSum, fixedCells, allowDuplicates = false } = problem;

  // 1. Dimension Validation Gate: order must be integer >= 3
  if (typeof n !== "number" || !Number.isInteger(n) || n < 3) {
    return Effect.fail(
      new MatrixDimensionError({
        message: `Magic square dimension must be an integer >= 3, received ${n}`,
        expectedRows: 3,
        actualRows: typeof n === "number" && !Number.isNaN(n) ? n : 0,
        expectedCols: 3,
        actualCols: typeof n === "number" && !Number.isNaN(n) ? n : 0,
      })
    );
  }

  // 2. Coordinate Boundary Validation Gate
  for (let i = 0; i < fixedCells.length; i++) {
    const fixed = fixedCells[i]!;
    const [r, c] = fixed.coord;
    if (
      typeof r !== "number" ||
      typeof c !== "number" ||
      !Number.isInteger(r) ||
      !Number.isInteger(c) ||
      r < 0 ||
      r >= n ||
      c < 0 ||
      c >= n
    ) {
      return Effect.fail(
        new MatrixDimensionError({
          message: `Fixed cell coordinate [${r}, ${c}] out of bounds for magic square of size ${n}`,
          expectedRows: n,
          actualRows: r,
          expectedCols: n,
          actualCols: c,
        })
      );
    }
  }

  // 3. Positive Integer Invariant Gate on Fixed Cells: values must be integers >= 1
  for (let i = 0; i < fixedCells.length; i++) {
    const fixed = fixedCells[i]!;
    const val = fixed.value;
    if (typeof val !== "number" || !Number.isInteger(val) || val < 1) {
      return Effect.fail(
        new ConstraintUnsatisfiableError({
          message: `Fixed cell at [${fixed.coord[0]}, ${fixed.coord[1]}] has non-positive or non-integer value: ${val}`,
          constraintName: "PositiveIntegerInvariant",
          details: { coord: fixed.coord, value: val },
        })
      );
    }
  }

  // 4. Target Sum Validation Gate: target sum must be integer >= 1
  if (typeof targetSum !== "number" || !Number.isInteger(targetSum) || targetSum < 1) {
    return Effect.fail(
      new ConstraintUnsatisfiableError({
        message: `Target sum must be a positive integer >= 1, received ${targetSum}`,
        constraintName: "InvalidTargetSum",
        details: { targetSum },
      })
    );
  }

  // 5. Theoretical Minimum Sum Invariant Gates
  if (targetSum < n) {
    return Effect.fail(
      new ConstraintUnsatisfiableError({
        message: `Target sum ${targetSum} is less than minimum line sum ${n} for order ${n}`,
        constraintName: "MinimumLineSum",
        details: { targetSum, minimumSum: n },
      })
    );
  }

  if (!allowDuplicates) {
    const minTheoreticalSum = (n * (n * n + 1)) / 2;
    if (targetSum < minTheoreticalSum) {
      return Effect.fail(
        new ConstraintUnsatisfiableError({
          message: `Target sum ${targetSum} is less than minimum theoretical magic constant ${minTheoreticalSum} for distinct integers in ${n}x${n} square`,
          constraintName: "TheoreticalMagicSum",
          details: { targetSum, minTheoreticalSum },
        })
      );
    }
  }

  // 6. Conflict & Duplicate Pre-Assignment Detection Gate
  const totalCells = n * n;
  const initialAssigned: (number | null)[] = new Array<number | null>(totalCells).fill(null);

  for (let i = 0; i < fixedCells.length; i++) {
    const fixed = fixedCells[i]!;
    const [r, c] = fixed.coord;
    const idx = r * n + c;
    const existing = initialAssigned[idx];

    if (existing !== null && existing !== fixed.value) {
      return Effect.fail(
        new ConstraintUnsatisfiableError({
          message: `Conflicting fixed values assigned to coordinate [${r}, ${c}]: existing=${existing}, new=${fixed.value}`,
          constraintName: "FixedCellConflict",
          details: { coord: [r, c], existing, newValue: fixed.value },
        })
      );
    }
    initialAssigned[idx] = fixed.value;
  }

  // When duplicates disallowed, verify that distinct cells do not have duplicate values
  if (!allowDuplicates) {
    const seenValues = new Set<number>();
    for (let idx = 0; idx < totalCells; idx++) {
      const val = initialAssigned[idx];
      if (val !== null && val !== undefined) {
        if (seenValues.has(val)) {
          return Effect.fail(
            new ConstraintUnsatisfiableError({
              message: `Duplicate fixed cell value ${val} detected when allowDuplicates is false`,
              constraintName: "DistinctCellValues",
              details: { value: val },
            })
          );
        }
        seenValues.add(val);
      }
    }
  }

  // 7. Construct Constraint Lines Graph
  // Total lines: n rows + n cols + 1 main diagonal + 1 anti-diagonal = 2n + 2 lines
  const lines: LineDescriptor[] = [];

  // Rows: lines [0, n - 1]
  for (let r = 0; r < n; r++) {
    const indices: number[] = [];
    for (let c = 0; c < n; c++) {
      indices.push(r * n + c);
    }
    lines.push({ indices });
  }

  // Columns: lines [n, 2n - 1]
  for (let c = 0; c < n; c++) {
    const indices: number[] = [];
    for (let r = 0; r < n; r++) {
      indices.push(r * n + c);
    }
    lines.push({ indices });
  }

  // Main diagonal: line 2n
  const mainDiagIndices: number[] = [];
  for (let i = 0; i < n; i++) {
    mainDiagIndices.push(i * n + i);
  }
  lines.push({ indices: mainDiagIndices });

  // Anti-diagonal: line 2n + 1
  const antiDiagIndices: number[] = [];
  for (let i = 0; i < n; i++) {
    antiDiagIndices.push(i * n + (n - 1 - i));
  }
  lines.push({ indices: antiDiagIndices });

  const numLines = lines.length;

  // Map each cell index to list of lines containing that cell
  const cellLines: number[][] = Array.from({ length: totalCells }, () => []);
  for (let l = 0; l < numLines; l++) {
    const indices = lines[l]!.indices;
    for (let j = 0; j < indices.length; j++) {
      const idx = indices[j]!;
      cellLines[idx]!.push(l);
    }
  }

  // 8. CSP State Allocation
  const cells: number[] = new Array<number>(totalCells).fill(0);
  const lineSums: number[] = new Array<number>(numLines).fill(0);
  const lineCounts: number[] = new Array<number>(numLines).fill(0);
  const used = new Set<number>();
  const trail: number[] = [];

  const setCell = (idx: number, val: number): void => {
    cells[idx] = val;
    if (!allowDuplicates) {
      used.add(val);
    }
    const cls = cellLines[idx]!;
    for (let i = 0; i < cls.length; i++) {
      const l = cls[i]!;
      lineSums[l] = (lineSums[l] ?? 0) + val;
      lineCounts[l] = (lineCounts[l] ?? 0) + 1;
    }
    trail.push(idx);
  };

  const undoTo = (mark: number): void => {
    while (trail.length > mark) {
      const idx = trail.pop()!;
      const val = cells[idx]!;
      cells[idx] = 0;
      if (!allowDuplicates) {
        used.delete(val);
      }
      const cls = cellLines[idx]!;
      for (let i = 0; i < cls.length; i++) {
        const l = cls[i]!;
        lineSums[l] = (lineSums[l] ?? 0) - val;
        lineCounts[l] = (lineCounts[l] ?? 0) - 1;
      }
    }
  };

  const propagate = (): boolean => {
    let changed = true;
    while (changed) {
      changed = false;
      for (let l = 0; l < numLines; l++) {
        const count = lineCounts[l]!;
        const sum = lineSums[l]!;
        const unassigned = n - count;
        const rem = targetSum - sum;

        // Every unassigned cell must be >= 1; thus remaining sum must be >= unassigned count
        if (rem < unassigned) {
          return false;
        }

        if (unassigned === 0) {
          if (rem !== 0) {
            return false;
          }
        } else if (unassigned === 1) {
          // Exactly 1 unassigned cell in line l -> forced assignment
          const lineIndices = lines[l]!.indices;
          let emptyIdx = -1;
          for (let j = 0; j < n; j++) {
            const idx = lineIndices[j]!;
            if (cells[idx] === 0) {
              emptyIdx = idx;
              break;
            }
          }

          if (emptyIdx === -1) {
            return false;
          }

          const forcedVal = rem;
          if (forcedVal < 1 || !Number.isInteger(forcedVal)) {
            return false;
          }

          if (!allowDuplicates && used.has(forcedVal)) {
            return false;
          }

          // Verify forced assignment against all intersecting lines
          const otherLines = cellLines[emptyIdx]!;
          let conflict = false;
          for (let k = 0; k < otherLines.length; k++) {
            const ol = otherLines[k]!;
            if (ol === l) continue;
            const oCount = lineCounts[ol]! + 1;
            const oSum = lineSums[ol]! + forcedVal;
            const oUnassigned = n - oCount;
            const oRem = targetSum - oSum;

            if (oRem < oUnassigned) {
              conflict = true;
              break;
            }
            if (oUnassigned === 0 && oRem !== 0) {
              conflict = true;
              break;
            }
          }

          if (conflict) {
            return false;
          }

          setCell(emptyIdx, forcedVal);
          changed = true;
        }
      }
    }
    return true;
  };

  // 9. Ingest Initial Fixed Cells into Search State
  for (let idx = 0; idx < totalCells; idx++) {
    const val = initialAssigned[idx];
    if (val !== null && val !== undefined) {
      setCell(idx, val);
    }
  }

  // Initial constraint propagation
  if (!propagate()) {
    return Effect.fail(
      new ConstraintUnsatisfiableError({
        message: `Initial fixed cell assignments violate magic square sum constraints for target sum ${targetSum}`,
        constraintName: "InitialConstraintPropagation",
        details: { size: n, targetSum },
      })
    );
  }

  // 10. Recursive CSP Backtracking Solver
  const search = (): boolean => {
    // Select unassigned cell with Most Constrained Variable (MCV) heuristic
    let bestIdx = -1;
    let maxAssignedNeighbors = -1;

    for (let i = 0; i < totalCells; i++) {
      if (cells[i] === 0) {
        let score = 0;
        const cls = cellLines[i]!;
        for (let k = 0; k < cls.length; k++) {
          score += lineCounts[cls[k]!]!;
        }
        if (score > maxAssignedNeighbors) {
          maxAssignedNeighbors = score;
          bestIdx = i;
        }
      }
    }

    // All cells assigned: verify all line sums equal targetSum
    if (bestIdx === -1) {
      for (let l = 0; l < numLines; l++) {
        if (lineSums[l] !== targetSum || lineCounts[l] !== n) {
          return false;
        }
      }
      return true;
    }

    // Determine upper bound for candidate values for bestIdx
    let maxVal = targetSum - (n - 1);
    const cls = cellLines[bestIdx]!;
    for (let k = 0; k < cls.length; k++) {
      const l = cls[k]!;
      const unassigned = n - lineCounts[l]!;
      const rem = targetSum - lineSums[l]!;
      const lineLimit = rem - (unassigned - 1);
      if (lineLimit < maxVal) {
        maxVal = lineLimit;
      }
    }

    // Iterate domain values x in [1, maxVal]
    for (let v = 1; v <= maxVal; v++) {
      if (!allowDuplicates && used.has(v)) {
        continue;
      }

      // Check intersecting lines consistency before committing
      let ok = true;
      for (let k = 0; k < cls.length; k++) {
        const l = cls[k]!;
        const newSum = lineSums[l]! + v;
        const newCount = lineCounts[l]! + 1;
        const rem = targetSum - newSum;
        const unassigned = n - newCount;

        if (rem < unassigned) {
          ok = false;
          break;
        }
        if (unassigned === 0 && rem !== 0) {
          ok = false;
          break;
        }
      }

      if (!ok) {
        continue;
      }

      const mark = trail.length;
      setCell(bestIdx, v);

      if (propagate()) {
        if (search()) {
          return true;
        }
      }

      undoTo(mark);
    }

    return false;
  };

  const solved = search();

  if (!solved) {
    return Effect.fail(
      new ConstraintUnsatisfiableError({
        message: `No valid magic square configuration exists satisfying all constraints for order ${n} and target sum ${targetSum}`,
        constraintName: "BacktrackingExhausted",
        details: { size: n, targetSum, fixedCellCount: fixedCells.length },
      })
    );
  }

  // 11. Format and Deep-Freeze Solved GridData
  const resultRows: number[][] = [];
  for (let r = 0; r < n; r++) {
    const row: number[] = [];
    for (let c = 0; c < n; c++) {
      row.push(cells[r * n + c]!);
    }
    resultRows.push(row);
  }

  const frozenGrid: GridData = Object.freeze(
    resultRows.map((row) => Object.freeze([...row]))
  );

  return Effect.succeed(frozenGrid);
};
