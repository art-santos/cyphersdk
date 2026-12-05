/**
 * @file Polygon Symmetry and Orthogonal Chevron Detector Implementation
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/polygon-symmetry-detector
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Geometric Polygon Symmetries
 *
 * Discovers and classifies polygonal structures and 90° orthogonal chevrons
 * formed by coordinate sequences across candidate deciphered matrix grids.
 *
 * ### 1. Mathematical Algorithms & Metric Formulations
 * - **Euclidean Distance Formula:**
 *   For consecutive vertices $p_1 = [r_1, c_1]$ and $p_2 = [r_2, c_2]$, the Euclidean edge length is:
 *   $$d(p_1, p_2) = \sqrt{(r_2 - r_1)^2 + (c_2 - c_1)^2}$$
 *
 * - **Orthogonal Chevron Vector Dot Product:**
 *   At each apex vertex $p_a = [r_a, c_a]$ with adjacent arm vertices $p_1 = [r_1, c_1]$
 *   and $p_2 = [r_2, c_2]$, arm vectors radiating outward from the apex are:
 *   $$\mathbf{v}_1 = [r_1 - r_a, c_1 - c_a], \quad \mathbf{v}_2 = [r_2 - r_a, c_2 - c_a]$$
 *   The scalar dot product evaluates to:
 *   $$\mathbf{v}_1 \cdot \mathbf{v}_2 = (r_1 - r_a)(r_2 - r_a) + (c_1 - c_a)(c_2 - c_a)$$
 *   Orthogonality (a 90° right-angled corner) is satisfied if and only if:
 *   $$\mathbf{v}_1 \cdot \mathbf{v}_2 = 0 \quad (\pm 10^{-9})$$
 *
 * - **Closed Polygon Perimeter:**
 *   $$P = \sum_{i=0}^{k-1} d(p_i, p_{(i+1) \bmod k})$$
 *
 * ### 2. Triangle Classification Rules ($k = 3$)
 * - **Equilateral:** All 3 side lengths congruent ($s_0 \approx s_1 \approx s_2$).
 * - **Right-Isosceles:** At least 2 side lengths congruent and exactly one 90° orthogonal apex.
 * - **Isosceles:** At least 2 side lengths congruent and no 90° orthogonal apex.
 * - **Right-Scalene:** All 3 side lengths distinct and exactly one 90° orthogonal apex.
 * - **Scalene:** All 3 side lengths distinct and no 90° orthogonal apex.
 *
 * ### 3. General Polygon Classification ($k > 3$)
 * - **Equilateral:** All $k$ side lengths congruent ($s_0 \approx s_1 \approx \dots \approx s_{k-1}$).
 * - **Polygon:** General $k$-sided polygon ($k > 3$) not satisfying uniform equilateral congruence.
 *
 * ### 4. Algorithmic Complexity
 * - Time Complexity: $O(k)$ where $k$ is the number of vertices ($k \ge 3$).
 * - Space Complexity: $O(k)$ for side lengths and detected chevrons arrays.
 */

import type { Coordinate } from "../../../core/grid/grid.types.ts";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  ChevronPair,
  PolygonClassification,
  PolygonType,
} from "./polygon-symmetry-detector.types.ts";

/**
 * Floating-point tolerance for Euclidean distance and scalar dot-product equality.
 */
const EPSILON = 1e-9;

/**
 * Detects geometric polygon symmetries, side lengths, perimeters, and 90° orthogonal chevrons
 * across an ordered sequence of Cartesian coordinates.
 *
 * // IMPLEMENTER INSTRUCTIONS:
 * // 1. Enforce strict validation: input must be an array of at least 3 valid Coordinate tuples.
 * // 2. Calculate consecutive Euclidean side lengths closing the loop from last to first vertex.
 * // 3. Compute vector dot products at each apex vertex to discover 90° orthogonal chevrons.
 * // 4. Classify shape into equilateral, isosceles, right-isosceles, right-scalene, scalene, or polygon.
 * // 5. Return deep-frozen PolygonClassification report adhering to immutability invariants.
 *
 * @param vertices - Ordered sequence of at least 3 Cartesian grid coordinates $[r, c]$
 * @returns Deep-frozen {@link PolygonClassification} report
 * @throws {MatrixDimensionError} If vertices array has fewer than 3 coordinates or contains invalid tuples
 *
 * @example
 * ```typescript
 * import { detectPolygonSymmetries } from "./polygon-symmetry-detector.ts";
 *
 * const triangleCoords = [[0, 0], [0, 3], [3, 0]];
 * const poly = detectPolygonSymmetries(triangleCoords);
 *
 * console.log(poly.type);          // "right-isosceles"
 * console.log(poly.hasRightAngle); // true
 * console.log(poly.isIsosceles);   // true
 * console.log(poly.chevrons[0].apex); // [0, 0]
 * ```
 */
export function detectPolygonSymmetries(
  vertices: readonly Coordinate[]
): PolygonClassification {
  if (!vertices || !Array.isArray(vertices) || vertices.length < 3) {
    throw new MatrixDimensionError({
      message: `Polygon symmetry detector requires at least 3 vertices to form a polygon; received ${vertices?.length ?? 0}.`,
      expectedRows: 3,
      actualRows: vertices?.length ?? 0,
    });
  }

  const vertexCount = vertices.length;

  // Validate coordinate integrity
  for (let i = 0; i < vertexCount; i++) {
    const v = vertices[i];
    if (
      !v ||
      !Array.isArray(v) ||
      v.length < 2 ||
      typeof v[0] !== "number" ||
      typeof v[1] !== "number" ||
      !Number.isFinite(v[0]) ||
      !Number.isFinite(v[1])
    ) {
      throw new MatrixDimensionError({
        message: `Invalid vertex coordinate at index ${i}: expected [row, col] numeric tuple.`,
        expectedCols: 2,
        actualCols: v?.length ?? 0,
      });
    }
  }

  // 1. Calculate consecutive Euclidean side lengths and polygon perimeter
  const sideLengthsMutable: number[] = [];
  let perimeter = 0;

  for (let i = 0; i < vertexCount; i++) {
    const current = vertices[i]!;
    const next = vertices[(i + 1) % vertexCount]!;
    const dr = next[0] - current[0];
    const dc = next[1] - current[1];
    const side = Math.hypot(dr, dc);
    sideLengthsMutable.push(side);
    perimeter += side;
  }

  // 2. Identify 90° orthogonal chevrons (vector dot product v1 . v2 == 0)
  const chevronsMutable: ChevronPair[] = [];

  for (let i = 0; i < vertexCount; i++) {
    const apex = vertices[i]!;
    const arm1 = vertices[(i - 1 + vertexCount) % vertexCount]!;
    const arm2 = vertices[(i + 1) % vertexCount]!;

    const v1r = arm1[0] - apex[0];
    const v1c = arm1[1] - apex[1];
    const v2r = arm2[0] - apex[0];
    const v2c = arm2[1] - apex[1];

    const len1 = Math.hypot(v1r, v1c);
    const len2 = Math.hypot(v2r, v2c);

    // Ensure non-degenerate arms meeting at apex
    if (len1 > EPSILON && len2 > EPSILON) {
      const dot = v1r * v2r + v1c * v2c;
      if (Math.abs(dot) <= EPSILON) {
        chevronsMutable.push(
          Object.freeze({
            apex: Object.freeze([apex[0], apex[1]]) as Coordinate,
            arm1: Object.freeze([arm1[0], arm1[1]]) as Coordinate,
            arm2: Object.freeze([arm2[0], arm2[1]]) as Coordinate,
            dotProduct: 0,
          })
        );
      }
    }
  }

  const hasRightAngle = chevronsMutable.length > 0;

  // 3. Evaluate equilateral congruence across all sides
  const firstSide = sideLengthsMutable[0] ?? 0;
  const isEquilateral = sideLengthsMutable.every(
    (side) => Math.abs(side - firstSide) <= EPSILON
  );

  // 4. Evaluate isosceles congruence for triangles
  let isIsosceles = false;
  if (vertexCount === 3) {
    const s0 = sideLengthsMutable[0]!;
    const s1 = sideLengthsMutable[1]!;
    const s2 = sideLengthsMutable[2]!;
    isIsosceles =
      isEquilateral ||
      Math.abs(s0 - s1) <= EPSILON ||
      Math.abs(s1 - s2) <= EPSILON ||
      Math.abs(s2 - s0) <= EPSILON;
  }

  // 5. Determine geometric shape classification type
  let type: PolygonType;
  if (vertexCount === 3) {
    if (isEquilateral) {
      type = "equilateral";
    } else if (isIsosceles) {
      type = hasRightAngle ? "right-isosceles" : "isosceles";
    } else {
      type = hasRightAngle ? "right-scalene" : "scalene";
    }
  } else {
    type = isEquilateral ? "equilateral" : "polygon";
  }

  // 6. Deeply freeze all output structures
  const frozenSideLengths = Object.freeze(sideLengthsMutable);
  const frozenChevrons = Object.freeze(chevronsMutable);

  return Object.freeze({
    vertexCount,
    type,
    sideLengths: frozenSideLengths,
    perimeter,
    chevrons: frozenChevrons,
    isEquilateral,
    isIsosceles,
    hasRightAngle,
  });
}
