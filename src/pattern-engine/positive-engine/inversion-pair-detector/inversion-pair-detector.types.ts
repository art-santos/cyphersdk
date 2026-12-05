/**
 * @file Inversion Pair Central Symmetry Detector Types
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/inversion-pair-detector
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Central Inversion Symmetry Pairs
 *
 * Formalizes geometric path definitions, reciprocal central rotational inversion pairs,
 * value divergence metrics, and global symmetry balance scoring across cipher grid matrices.
 *
 * ### Mathematical Foundations:
 * - **Central 180° Rotational Inversion Formula:**
 *   For a 2D discrete grid of dimensions $R \times C$, point reflection across the center transforms $(r, c)$ to:
 *   $$r' = R - 1 - r, \quad c' = C - 1 - c$$
 * - **Path Symmetry Balance Metric:**
 *   Normalized ratio of paths engaged in reciprocal inversion pairs:
 *   $$B = \begin{cases} 1.0 & \text{if } |\text{total paths}| = 0 \\ \frac{2 \times |\text{pairs}|}{|\text{total paths}|} & \text{otherwise} \end{cases}$$
 * - **Algorithmic Complexity:**
 *   Time Complexity: $O(N^2 \cdot L)$ where $N$ is candidate path count and $L$ is coordinate path length.
 *   Space Complexity: $O(N \cdot L)$ for frozen output structures.
 */

import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * Geometric path across a matrix grid.
 *
 * Represents an ordered sequence of discrete Cartesian coordinates $[r, c]$
 * coupled with an identifier and an aggregated numerical or gematria value.
 *
 * @example
 * ```typescript
 * const path: GeometricPath = {
 *   id: "ray-1",
 *   coordinates: [[0, 0], [0, 1], [0, 2]],
 *   value: 441,
 * };
 * ```
 */
export interface GeometricPath {
  /**
   * Unique identifier of the geometric path candidate.
   */
  readonly id: string;

  /**
   * Ordered sequence of 0-indexed Cartesian coordinates $[r, c]$.
   */
  readonly coordinates: readonly Coordinate[];

  /**
   * Aggregated numerical valuation, isopsephy, or gematria sum along the path.
   */
  readonly value: number;
}

/**
 * Detected central inversion pair.
 *
 * Encapsulates two reciprocal geometric paths whose spatial coordinates satisfy
 * 180° central rotational reflection across the grid, along with arithmetic conservation metrics.
 *
 * @example
 * ```typescript
 * const pair: InversionPairRecord = {
 *   pathA: path1,
 *   pathB: path2,
 *   valueDifference: 0,
 *   isValueConserved: true,
 * };
 * ```
 */
export interface InversionPairRecord {
  /**
   * Primary reference geometric path.
   */
  readonly pathA: GeometricPath;

  /**
   * Centrally inverted partner geometric path satisfying $(R - 1 - r, C - 1 - c)$.
   */
  readonly pathB: GeometricPath;

  /**
   * Absolute divergence between the values of the two paths:
   * $$\Delta v = |v_A - v_B|$$
   */
  readonly valueDifference: number;

  /**
   * True if both paths possess identical numerical values ($\Delta v === 0$).
   */
  readonly isValueConserved: boolean;
}

/**
 * Summary result of inversion pair detection.
 *
 * Encapsulates all detected reciprocal inversion pairs, orphan/unpaired paths,
 * and the aggregate symmetry balance score $B \in [0.0, 1.0]$.
 */
export interface InversionDetectionResult {
  /**
   * Readonly array of deeply frozen {@link InversionPairRecord} pairs.
   */
  readonly pairs: readonly InversionPairRecord[];

  /**
   * Readonly array of candidate paths that did not participate in any central inversion pair.
   */
  readonly unpairedPaths: readonly GeometricPath[];

  /**
   * Global symmetry balance score normalized to $[0.0, 1.0]$:
   * $$B = \frac{2 \times |\text{pairs}|}{|\text{total paths}|}$$
   */
  readonly balanceScore: number;
}

/**
 * Options configuring inversion pair detection.
 */
export interface InversionDetectorOptions {
  /**
   * Dimensions of the matrix grid as a 2-tuple $[R, C]$ where $R > 0$ rows and $C > 0$ cols.
   */
  readonly gridSize: readonly [rows: number, cols: number];

  /**
   * When true, permits coordinate sequences traversing the inverted geometry in reverse order:
   * $$B_i = (R - 1 - A_{L - 1 - i,\text{row}}, C - 1 - A_{L - 1 - i,\text{col}})$$
   * Defaults to false (strict forward traversal matching only).
   */
  readonly allowReversedOrder?: boolean;
}

/**
 * Public function contract for inversion pair detection.
 *
 * Operating at Step 45 of the 50-step deciphering lifecycle.
 * Identifies reciprocal geometric paths related by 180° central rotational inversion
 * across a matrix grid and evaluates whether their numerical values balance.
 *
 * @param paths - Readonly array of candidate geometric paths
 * @param options - Configuration options specifying grid size and traversal policies
 * @returns Deeply frozen {@link InversionDetectionResult} report
 */
export type DetectInversionPairsFn = (
  paths: readonly GeometricPath[],
  options: InversionDetectorOptions
) => InversionDetectionResult;
