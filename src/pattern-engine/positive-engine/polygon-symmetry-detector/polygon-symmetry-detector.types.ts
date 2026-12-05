/**
 * @file Polygon Symmetry and Orthogonal Chevron Detector Types
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/polygon-symmetry-detector
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Geometric Polygon Symmetries
 *
 * Formalizes geometric classification contracts, Euclidean metric measurements,
 * and 90° orthogonal chevron vector models across candidate cipher grid coordinates.
 *
 * Mathematical Foundations:
 * - Euclidean Metric:
 *   $$d(p_1, p_2) = \sqrt{(r_2 - r_1)^2 + (c_2 - c_1)^2}$$
 * - Orthogonal Vector Dot Product:
 *   $$\mathbf{v}_1 \cdot \mathbf{v}_2 = (r_1 - r_a)(r_2 - r_a) + (c_1 - c_a)(c_2 - c_a) = 0 \iff \theta = 90^\circ$$
 * - Polygon Perimeter:
 *   $$P = \sum_{i=0}^{k-1} d(p_i, p_{(i+1) \bmod k})$$
 */

import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * 90° orthogonal chevron formed by two rays meeting at a common apex coordinate.
 *
 * An orthogonal chevron occurs when the scalar dot product of two arms radiating
 * outward from a shared apex vertex evaluates to zero within floating-point tolerance $\epsilon = 10^{-9}$:
 * $$\mathbf{v}_1 \cdot \mathbf{v}_2 = (r_1 - r_a)(r_2 - r_a) + (c_1 - c_a)(c_2 - c_a) = 0$$
 *
 * @example
 * ```typescript
 * const chevron: ChevronPair = {
 *   apex: [0, 0],
 *   arm1: [0, 3],
 *   arm2: [3, 0],
 *   dotProduct: 0
 * };
 * ```
 */
export interface ChevronPair {
  /**
   * Central apex coordinate $[r_a, c_a]$ where the two chevron arms intersect.
   */
  readonly apex: Coordinate;

  /**
   * First arm vertex $[r_1, c_1]$ radiating outward from the apex.
   */
  readonly arm1: Coordinate;

  /**
   * Second arm vertex $[r_2, c_2]$ radiating outward from the apex.
   */
  readonly arm2: Coordinate;

  /**
   * Scalar dot product between arm vectors $(\mathbf{v}_1 \cdot \mathbf{v}_2)$.
   * Strictly evaluates to 0 for orthogonal (90°) right-angled corners.
   */
  readonly dotProduct: number;
}

/**
 * Geometric classification category of a closed polygonal path:
 * - `equilateral`: All side lengths are equal within $\epsilon = 10^{-9}$.
 * - `isosceles`: 3-vertex triangle with at least two equal sides and no right angles.
 * - `right-isosceles`: 3-vertex triangle with two equal legs meeting at a 90° right angle.
 * - `right-scalene`: 3-vertex triangle with all unequal sides and one 90° right angle.
 * - `scalene`: 3-vertex triangle with all unequal sides and no right angles.
 * - `polygon`: General $k$-vertex polygon ($k > 3$) that is not strictly equilateral.
 */
export type PolygonType =
  | "equilateral"
  | "isosceles"
  | "right-isosceles"
  | "right-scalene"
  | "scalene"
  | "polygon";

/**
 * Geometric classification and Euclidean metric report for a closed polygonal coordinate sequence.
 *
 * Encapsulates vertex count, geometric classification, consecutive side lengths,
 * total perimeter, detected 90° orthogonal chevrons, and symmetry boolean predicates.
 */
export interface PolygonClassification {
  /**
   * Total number of vertices $k \ge 3$ forming the polygon perimeter.
   */
  readonly vertexCount: number;

  /**
   * Geometric shape classification label.
   */
  readonly type: PolygonType;

  /**
   * Ordered sequence of Euclidean side lengths between consecutive vertices:
   * $$s_i = d(p_i, p_{(i+1) \bmod k})$$
   */
  readonly sideLengths: readonly number[];

  /**
   * Total Euclidean perimeter of the closed polygon:
   * $$P = \sum_{i=0}^{k-1} s_i$$
   */
  readonly perimeter: number;

  /**
   * Readonly array of all 90° orthogonal chevrons identified along polygon vertices.
   */
  readonly chevrons: readonly ChevronPair[];

  /**
   * True if all side lengths are congruent within floating-point tolerance $\epsilon = 10^{-9}$.
   */
  readonly isEquilateral: boolean;

  /**
   * True if the shape is a triangle ($k = 3$) with at least two congruent side lengths.
   */
  readonly isIsosceles: boolean;

  /**
   * True if at least one 90° orthogonal right angle exists among adjacent edges.
   */
  readonly hasRightAngle: boolean;
}

/**
 * Public function contract for detecting polygon symmetries and orthogonal chevrons.
 *
 * @param vertices - Ordered list of at least 3 Cartesian coordinates $[r, c]$
 * @returns Deep-frozen {@link PolygonClassification} report
 * @throws {MatrixDimensionError} If fewer than 3 vertices are provided or coordinates are invalid
 */
export type DetectPolygonSymmetriesFn = (
  vertices: readonly Coordinate[]
) => PolygonClassification;
