/**
 * @file power-point-sierpinski-sieve.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/power-point-sierpinski-sieve
 * @description
 * Pure functional, deterministic implementation of the Rule-of-Thirds Power Point
 * and Sierpinski 72-Sieve Quad, operating at Step 38l of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Sifts the central $3 \times 3$ macro-quadrant void ($r, c \in [3..5]$) out of a $9 \times 9$
 * fractal matrix ($N = 9$, 81 total cells), isolating exactly 72 outer perimeter cells according
 * to the classical Sierpinski Carpet construction:
 *
 * $$N_{\text{perimeter}} = 9^2 - 3^2 = 81 - 9 = 72$$
 *
 * The Rule-of-Thirds partitions place 4 primary focal power points at:
 * $$(p_1, p_2) \in \left\{ \left\lfloor \frac{N}{3} \right\rfloor, \left\lfloor \frac{2N}{3} \right\rfloor \right\}^2 = \{3, 6\}^2$$
 * specifically yielding coordinates:
 * - $(3, 3)$: "Top-Left Power Point"
 * - $(3, 6)$: "Top-Right Power Point"
 * - $(6, 3)$: "Bottom-Left Power Point"
 * - $(6, 6)$: "Bottom-Right Power Point"
 *
 * The 72 perimeter cells partition into 8 outer macro-quadrants of 9 cells each ($8 \times 9 = 72$),
 * indexed $0 \dots 7$ in row-major order:
 * - Quadrant 0: Top-Left ($r \in [0..2], c \in [0..2]$)
 * - Quadrant 1: Top-Center ($r \in [0..2], c \in [3..5]$)
 * - Quadrant 2: Top-Right ($r \in [0..2], c \in [6..8]$)
 * - Quadrant 3: Mid-Left ($r \in [3..5], c \in [0..2]$)
 * - Quadrant 4: Mid-Right ($r \in [3..5], c \in [6..8]$)
 * - Quadrant 5: Bottom-Left ($r \in [6..8], c \in [0..2]$)
 * - Quadrant 6: Bottom-Center ($r \in [6..8], c \in [3..5]$)
 * - Quadrant 7: Bottom-Right ($r \in [6..8], c \in [6..8]$)
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N^2)$ linear time in matrix cell count ($81$ cell evaluations for $N = 9$).
 * - Space Complexity: $O(N^2)$ deeply frozen immutable result allocation.
 *
 * Invariant Constraints:
 * - Zero-any mandate: Strictly typed without escape hatches.
 * - Cardinality Invariants: Strictly 72 perimeter cells, 9 sanctuary cells, 4 power points.
 * - Deep Freezing: All returned results, coordinate arrays, and records frozen with Object.freeze.
 * - Dimension Invariance: Non-$9 \times 9$ matrices throw MatrixDimensionError.
 */

import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  PowerPointCoord,
  SierpinskiCell,
  Sierpinski72Result,
  ApplySierpinski72SieveFn,
  PowerPointSierpinskiSieveFn,
} from "./power-point-sierpinski-sieve.types.ts";

/**
 * Expected matrix dimension for the Sierpinski 72-Sieve.
 */
export const REQUIRED_MATRIX_SIZE = 9;

/**
 * Canonical 4 Rule-of-Thirds focal power points for a $9 \times 9$ matrix:
 * $(3, 3)$, $(3, 6)$, $(6, 3)$, and $(6, 6)$.
 */
export const POWER_POINTS: readonly PowerPointCoord[] = Object.freeze([
  Object.freeze({ row: 3, col: 3, label: "Top-Left Power Point" }),
  Object.freeze({ row: 3, col: 6, label: "Top-Right Power Point" }),
  Object.freeze({ row: 6, col: 3, label: "Bottom-Left Power Point" }),
  Object.freeze({ row: 6, col: 6, label: "Bottom-Right Power Point" }),
]);

/**
 * Coordinate lookup set for $O(1)$ power point membership verification.
 */
const POWER_POINT_SET: ReadonlySet<string> = new Set([
  "3,3",
  "3,6",
  "6,3",
  "6,6",
]);

/**
 * Evaluates whether a coordinate $(row, col)$ is one of the 4 Rule-of-Thirds power points.
 *
 * @param row 0-indexed row position.
 * @param col 0-indexed column position.
 * @returns True if coordinate matches a power point; otherwise false.
 *
 * @example
 * ```typescript
 * isPowerPoint(3, 3); // true
 * isPowerPoint(0, 0); // false
 * ```
 */
export function isPowerPoint(row: number, col: number): boolean {
  return POWER_POINT_SET.has(`${row},${col}`);
}

/**
 * Evaluates whether a coordinate sequence intersects any of the 4 Rule-of-Thirds power points.
 *
 * @param coordinates Sequence of coordinates to test.
 * @returns True if at least one coordinate matches a power point; otherwise false.
 *
 * @example
 * ```typescript
 * intersectsPowerPoint([{ row: 3, col: 3 }, { row: 3, col: 4 }]); // true
 * intersectsPowerPoint([{ row: 0, col: 0 }, { row: 1, col: 1 }]); // false
 * ```
 */
export function intersectsPowerPoint(
  coordinates: readonly { readonly row: number; readonly col: number }[]
): boolean {
  return coordinates.some((c) => isPowerPoint(c.row, c.col));
}

/**
 * Evaluates whether a coordinate $(row, col)$ lies within the central $3 \times 3$ sanctuary void ($r, c \in [3..5]$).
 *
 * @param row 0-indexed row position.
 * @param col 0-indexed column position.
 * @returns True if $(row, col)$ is within the central sanctuary void.
 *
 * @example
 * ```typescript
 * isSanctuary(4, 4); // true
 * isSanctuary(0, 0); // false
 * ```
 */
export function isSanctuary(row: number, col: number): boolean {
  return row >= 3 && row <= 5 && col >= 3 && col <= 5;
}

/**
 * Computes the 0-indexed outer macro-quadrant ($0 \dots 7$) for a coordinate in a $9 \times 9$ matrix,
 * or returns $-1$ if the coordinate resides in the central sanctuary void.
 *
 * Quadrant Map:
 * - 0: Top-Left ($r \in [0..2], c \in [0..2]$)
 * - 1: Top-Center ($r \in [0..2], c \in [3..5]$)
 * - 2: Top-Right ($r \in [0..2], c \in [6..8]$)
 * - 3: Mid-Left ($r \in [3..5], c \in [0..2]$)
 * - 4: Mid-Right ($r \in [3..5], c \in [6..8]$)
 * - 5: Bottom-Left ($r \in [6..8], c \in [0..2]$)
 * - 6: Bottom-Center ($r \in [6..8], c \in [3..5]$)
 * - 7: Bottom-Right ($r \in [6..8], c \in [6..8]$)
 *
 * @param row 0-indexed row position ($0 \dots 8$).
 * @param col 0-indexed column position ($0 \dots 8$).
 * @returns Quadrant index $0 \dots 7$, or $-1$ for central sanctuary.
 */
export function getQuadrantIndex(row: number, col: number): number {
  const blockRow = Math.floor(row / 3);
  const blockCol = Math.floor(col / 3);

  if (blockRow === 1 && blockCol === 1) {
    return -1;
  }
  if (blockRow === 0) {
    return blockCol;
  }
  if (blockRow === 1) {
    return blockCol === 0 ? 3 : 4;
  }
  return 5 + blockCol;
}

/**
 * Validates that a candidate matrix is non-null, rectangular, and strictly of dimension $9 \times 9$.
 *
 * @param matrix Candidate 2D numerical matrix.
 * @throws {MatrixDimensionError} If the matrix violates $9 \times 9$ dimension constraints.
 */
function validateMatrix9x9(
  matrix: readonly (readonly number[])[]
): void {
  if (!matrix || !Array.isArray(matrix) || matrix.length !== REQUIRED_MATRIX_SIZE) {
    const actualRows = matrix && Array.isArray(matrix) ? matrix.length : 0;
    throw new MatrixDimensionError({
      message: `Matrix must have exactly ${REQUIRED_MATRIX_SIZE} rows, received ${actualRows}`,
      expectedRows: REQUIRED_MATRIX_SIZE,
      actualRows,
      expectedCols: REQUIRED_MATRIX_SIZE,
    });
  }

  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    if (!row || !Array.isArray(row) || row.length !== REQUIRED_MATRIX_SIZE) {
      const actualCols = row && Array.isArray(row) ? row.length : 0;
      throw new MatrixDimensionError({
        message: `Matrix row ${r} must have exactly ${REQUIRED_MATRIX_SIZE} columns, received ${actualCols}`,
        expectedRows: REQUIRED_MATRIX_SIZE,
        expectedCols: REQUIRED_MATRIX_SIZE,
        actualRows: matrix.length,
        actualCols,
      });
    }
  }
}

/**
 * Deeply immutable implementation of the Sierpinski72Result interface.
 */
class Sierpinski72ResultImpl implements Sierpinski72Result {
  readonly matrixSize: number = REQUIRED_MATRIX_SIZE;
  readonly powerPoints: readonly PowerPointCoord[];
  readonly perimeterCells: readonly SierpinskiCell[];
  readonly sanctuaryCells: readonly SierpinskiCell[];
  readonly outerQuadrants: readonly (readonly SierpinskiCell[])[];

  constructor(
    powerPoints: readonly PowerPointCoord[],
    perimeterCells: readonly SierpinskiCell[],
    sanctuaryCells: readonly SierpinskiCell[],
    outerQuadrants: readonly (readonly SierpinskiCell[])[]
  ) {
    this.powerPoints = powerPoints;
    this.perimeterCells = perimeterCells;
    this.sanctuaryCells = sanctuaryCells;
    this.outerQuadrants = outerQuadrants;
    Object.freeze(this);
  }

  intersectsPowerPoint(
    coordinates: readonly { readonly row: number; readonly col: number }[]
  ): boolean {
    return intersectsPowerPoint(coordinates);
  }

  toString(): string {
    return `Sierpinski72Result(perimeter=${this.perimeterCells.length}, sanctuary=${this.sanctuaryCells.length}, powerPoints=${this.powerPoints.length})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      matrixSize: this.matrixSize,
      powerPoints: [...this.powerPoints],
      perimeterCells: [...this.perimeterCells],
      sanctuaryCells: [...this.sanctuaryCells],
      outerQuadrants: this.outerQuadrants.map((q) => [...q]),
    };
  }
}

/**
 * Applies the Sierpinski 72-Sieve to an analyzed $9 \times 9$ fractal matrix.
 *
 * Mathematical Operation:
 * Isolates the central $3 \times 3$ void ($r, c \in [3..5]$) containing exactly 9 cells,
 * leaving exactly 72 outer perimeter cells grouped into 8 outer macro-quadrants of 9 cells each.
 * Computes the 4 Rule-of-Thirds focal power points at $(3, 3)$, $(3, 6)$, $(6, 3)$, and $(6, 6)$.
 *
 * Algorithmic Complexity:
 * - Time: $O(N^2)$ linear in matrix cell count ($81$ operations for $N = 9$).
 * - Space: $O(N^2)$ deeply frozen immutable result allocation.
 *
 * @param matrix 2D square matrix of dimension $9 \times 9$.
 * @returns Deeply frozen Sierpinski72Result.
 * @throws {MatrixDimensionError} If the matrix is not strictly $9 \times 9$ or has ragged rows.
 *
 * @example
 * ```typescript
 * import { applySierpinski72Sieve } from "@geometry/matrix-sdk";
 *
 * const matrix9x9 = Array.from({ length: 9 }, (_, r) =>
 *   Array.from({ length: 9 }, (_, c) => r * 9 + c)
 * );
 * const result = applySierpinski72Sieve(matrix9x9);
 * console.log(result.perimeterCells.length); // 72
 * console.log(result.sanctuaryCells.length); // 9
 * console.log(result.powerPoints.length);    // 4
 * console.log(result.toString());            // "Sierpinski72Result(perimeter=72, sanctuary=9, powerPoints=4)"
 * ```
 */
export const applySierpinski72Sieve: ApplySierpinski72SieveFn = (
  matrix: readonly (readonly number[])[]
): Sierpinski72Result => {
  validateMatrix9x9(matrix);

  const perimeterCells: SierpinskiCell[] = [];
  const sanctuaryCells: SierpinskiCell[] = [];
  const quadrantBuckets: SierpinskiCell[][] = Array.from({ length: 8 }, () => []);

  for (let r = 0; r < REQUIRED_MATRIX_SIZE; r++) {
    const row = matrix[r];
    /* v8 ignore next */
    if (!row) continue;

    for (let c = 0; c < REQUIRED_MATRIX_SIZE; c++) {
      const value = row[c] ?? 0;
      const quadrantIndex = getQuadrantIndex(r, c);

      const cell: SierpinskiCell = Object.freeze({
        row: r,
        col: c,
        value,
        quadrantIndex,
      });

      if (isSanctuary(r, c)) {
        sanctuaryCells.push(cell);
      } else {
        perimeterCells.push(cell);
        const bucket = quadrantBuckets[quadrantIndex];
        if (bucket) {
          bucket.push(cell);
        }
      }
    }
  }

  const frozenOuterQuadrants: readonly (readonly SierpinskiCell[])[] = Object.freeze(
    quadrantBuckets.map((bucket) => Object.freeze([...bucket]))
  );

  return new Sierpinski72ResultImpl(
    POWER_POINTS,
    Object.freeze(perimeterCells),
    Object.freeze(sanctuaryCells),
    frozenOuterQuadrants
  );
};

/**
 * Architectural component alias for `applySierpinski72Sieve`.
 */
export const powerPointSierpinskiSieve: PowerPointSierpinskiSieveFn = applySierpinski72Sieve;
