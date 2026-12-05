/**
 * @file power-point-sierpinski-sieve.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/power-point-sierpinski-sieve
 * @description
 * Strict TypeScript type definitions and contracts for the Rule-of-Thirds Power Point
 * and Sierpinski 72-Sieve Quad, operating at Step 38l of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * In a $9 \times 9$ fractal matrix ($N = 9$, 81 total cells), the central $3 \times 3$
 * macro-quadrant ($r, c \in [3..5]$, 9 cells) represents the inner sanctuary void (Holy of Holies).
 * Sifting this void isolates the 72 outer perimeter cells in exact accordance with the classical
 * order-1 Sierpinski Carpet partition:
 *
 * $$N_{\text{perimeter}} = 9^2 - 3^2 = 81 - 9 = 72$$
 *
 * The Rule-of-Thirds partitions place 4 primary focal power points at:
 * $$(p_1, p_2) \in \left\{ \left\lfloor \frac{N}{3} \right\rfloor, \left\lfloor \frac{2N}{3} \right\rfloor \right\}^2 = \{3, 6\}^2$$
 * specifically yielding coordinates $(3, 3)$, $(3, 6)$, $(6, 3)$, and $(6, 6)$.
 *
 * Outer Quadrant Partitioning:
 * The 72 perimeter cells partition into 8 outer macro-quadrants of 9 cells each ($8 \times 9 = 72$),
 * indexed $0 \dots 7$ in row-major order excluding the central sanctuary void:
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
 * - Time Complexity: $O(N^2)$ linear in matrix cell count ($81$ cell evaluations for $N = 9$).
 * - Space Complexity: $O(N^2)$ deeply frozen immutable result allocation.
 *
 * Invariant Constraints:
 * - Zero-any mandate: Strictly typed without escape hatches or suppressions.
 * - Cardinality Invariants: Strictly 72 perimeter cells, 9 sanctuary cells, 4 power points.
 * - Deep Freezing: All returned results, coordinate arrays, and records frozen with Object.freeze.
 * - Dimension Invariance: Non-$9 \times 9$ matrices throw MatrixDimensionError.
 */

/**
 * Coordinate and descriptive label of a Rule-of-Thirds focal power point.
 */
export interface PowerPointCoord {
  /** 0-indexed row position in Cartesian matrix space. */
  readonly row: number;
  /** 0-indexed column position in Cartesian matrix space. */
  readonly col: number;
  /** Canonical descriptive label (e.g. "Top-Left Power Point"). */
  readonly label: string;
}

/**
 * Individual cell entry within the Sierpinski Carpet matrix.
 */
export interface SierpinskiCell {
  /** 0-indexed row position in the $9 \times 9$ matrix ($0 \dots 8$). */
  readonly row: number;
  /** 0-indexed column position in the $9 \times 9$ matrix ($0 \dots 8$). */
  readonly col: number;
  /** Numerical value / residue located at $(row, col)$. */
  readonly value: number;
  /**
   * Assigned macro-quadrant index:
   * - $0 \dots 7$ for perimeter cells mapped into the 8 outer macro-quadrants.
   * - $-1$ for central sanctuary cells located within the inner void.
   */
  readonly quadrantIndex: number;
}

/**
 * Deeply immutable result package produced by the Sierpinski 72-Sieve and Rule-of-Thirds extraction.
 *
 * @example
 * ```typescript
 * import { applySierpinski72Sieve, type Sierpinski72Result } from "@geometry/matrix-sdk";
 *
 * const result: Sierpinski72Result = applySierpinski72Sieve(matrix9x9);
 * console.log(result.powerPoints.length); // 4 [(3,3), (3,6), (6,3), (6,6)]
 * console.log(result.perimeterCells.length); // 72
 * console.log(result.sanctuaryCells.length); // 9
 * console.log(result.toString()); // "Sierpinski72Result(perimeter=72, sanctuary=9, powerPoints=4)"
 * ```
 */
export interface Sierpinski72Result {
  /** Dimension $N$ of the analyzed square matrix (strictly 9). */
  readonly matrixSize: number;

  /**
   * The 4 Rule-of-Thirds focal power points at $(3, 3)$, $(3, 6)$, $(6, 3)$, $(6, 6)$.
   */
  readonly powerPoints: readonly PowerPointCoord[];

  /**
   * The 72 outer perimeter cells forming the Sierpinski carpet boundary.
   */
  readonly perimeterCells: readonly SierpinskiCell[];

  /**
   * The 9 central sanctuary cells occupying the inner void ($r, c \in [3..5]$).
   */
  readonly sanctuaryCells: readonly SierpinskiCell[];

  /**
   * The 8 outer macro-quadrants of 9 cells each ($8 \times 9 = 72$).
   */
  readonly outerQuadrants: readonly (readonly SierpinskiCell[])[];

  /**
   * Evaluates whether a coordinate sequence intersects any of the 4 Rule-of-Thirds power points.
   *
   * @param coordinates Sequence of coordinate positions to test.
   * @returns True if at least one coordinate matches a power point; otherwise false.
   */
  intersectsPowerPoint?(
    coordinates: readonly { readonly row: number; readonly col: number }[]
  ): boolean;

  /**
   * Formats the result into canonical DevEx inspection string.
   * Format: `Sierpinski72Result(perimeter=72, sanctuary=9, powerPoints=4)`
   */
  toString(): string;

  /**
   * Serializes the result into a plain JSON-compatible dictionary.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Pure function signature for applying the Sierpinski 72-Sieve to a $9 \times 9$ matrix.
 *
 * @param matrix 2D square matrix of dimension $9 \times 9$.
 * @returns Deeply frozen Sierpinski72Result.
 * @throws {MatrixDimensionError} If matrix is null, empty, ragged, or dimension is not $9 \times 9$.
 */
export type ApplySierpinski72SieveFn = (
  matrix: readonly (readonly number[])[]
) => Sierpinski72Result;

/**
 * Architectural component alias for `ApplySierpinski72SieveFn`.
 */
export type PowerPointSierpinskiSieveFn = ApplySierpinski72SieveFn;
