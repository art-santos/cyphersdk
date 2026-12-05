/**
 * @file geodesic-ray-extractor.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-ray-extractor
 * @description
 * Type definitions and interface contracts for the Multi-Scale Geodesic Ray Extractor Quad,
 * operating at Step 38i of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Extracts 20 continuous linear geodesic rays across a $9 \times 9$ fractal grid:
 * - 9 horizontal rays along row trajectories: $R_{\text{horiz}, r} = (M_{r, 0}, \dots, M_{r, 8})$ for $r \in [0..8]$
 * - 9 vertical rays along column trajectories: $R_{\text{vert}, c} = (M_{0, c}, \dots, M_{8, c})$ for $c \in [0..8]$
 * - 1 main diagonal ray ($\searrow$): $R_{\text{main}} = (M_{0, 0}, M_{1, 1}, \dots, M_{8, 8})$
 * - 1 anti-diagonal ray ($\swarrow$): $R_{\text{anti}} = (M_{0, 8}, M_{1, 7}, \dots, M_{8, 0})$
 *
 * Triad Slot Partitioning:
 * Each 9-character ray is partitioned into three contiguous 3-letter slots:
 * - $S_0 = R[0..2]$
 * - $S_1 = R[3..5]$
 * - $S_2 = R[6..8]$
 *
 * Complexity:
 * - Time Complexity: $O(N^2)$ where $N = 9$ (linear in the total matrix cell count).
 * - Space Complexity: $O(N^2)$ for the deeply frozen ray and slot collections.
 */

/**
 * Coordinate position of a cell within the 2D matrix.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * 3-letter segmented slot within a geodesic ray, corresponding to one macro-quadrant traversal.
 *
 * Slot Partition Mapping:
 * - $S_0 = R[0..2]$ (slotIndex 0)
 * - $S_1 = R[3..5]$ (slotIndex 1)
 * - $S_2 = R[6..8]$ (slotIndex 2)
 */
export interface GeodesicRaySlot {
  /** 0-indexed position of this slot within the ray ($0, 1, 2$). */
  readonly slotIndex: number;
  /** Triliteral numerical vector containing exactly 3 values. */
  readonly vector: readonly [number, number, number];
  /** Cartesian coordinates $(r_i, c_i)$ corresponding to each slot element. */
  readonly coordinates: readonly MatrixCoordinate[];
}

/**
 * Classification of ray trajectory geometry.
 */
export type GeodesicRayType =
  | "horizontal"
  | "vertical"
  | "main-diagonal"
  | "anti-diagonal";

/**
 * Continuous linear geodesic ray traversing a $9 \times 9$ fractal grid.
 *
 * Slicing Formulas:
 * - Horizontal: $M_{r, c}$ for $c \in [0..8]$ at row index $r$.
 * - Vertical: $M_{r, c}$ for $r \in [0..8]$ at column index $c$.
 * - Main diagonal ($\searrow$): $M_{i, i}$ for $i \in [0..8]$.
 * - Anti-diagonal ($\swarrow$): $M_{i, 8 - i}$ for $i \in [0..8]$.
 */
export interface GeodesicRay {
  /** Unique deterministic identifier (e.g. `"horizontal-0"`, `"vertical-3"`, `"main-diagonal"`, `"anti-diagonal"`). */
  readonly id: string;
  /** Trajectory classification. */
  readonly type: GeodesicRayType;
  /** 0-indexed sequence index within its type group. */
  readonly index: number;
  /** Full 9-element numerical vector harvested along the ray. */
  readonly vector: readonly number[];
  /** Exactly three 3-letter slots partitioned from the 9-element vector. */
  readonly slots: readonly [GeodesicRaySlot, GeodesicRaySlot, GeodesicRaySlot];
  /** Cartesian coordinate sequence $(r_i, c_i)$ traversed by this ray. */
  readonly coordinates: readonly MatrixCoordinate[];
  /** Whether this ray pierces any Rule-of-Thirds power points: $(3, 3), (3, 6), (6, 3), (6, 6)$. */
  readonly intersectsPowerPoint: boolean;
}

/**
 * Immutable result container returned by geodesic ray extraction.
 *
 * @example
 * ```typescript
 * import { extractGeodesicRays, type ExtractGeodesicRaysResult } from "@geometry/matrix-sdk";
 *
 * const result: ExtractGeodesicRaysResult = extractGeodesicRays(matrix9x9);
 * console.log(result.totalRays); // 20
 * console.log(result.powerPointRays.length); // 5
 * console.log(result.toString()); // "ExtractGeodesicRaysResult(totalRays=20, powerPointHits=5)"
 * ```
 */
export interface ExtractGeodesicRaysResult {
  /** Total number of extracted geodesic rays (strictly 20 for a valid $9 \times 9$ matrix). */
  readonly totalRays: number;
  /** Readonly collection of all 20 extracted geodesic rays. */
  readonly rays: readonly GeodesicRay[];
  /** Sub-collection of rays that intersect at least one Rule-of-Thirds power point. */
  readonly powerPointRays: readonly GeodesicRay[];
  /** Human-readable DevEx inspection string representation. */
  toString(): string;
  /** JSON-serializable plain object dictionary. */
  toJSON(): Record<string, unknown>;
}

/**
 * Functional contract for extracting all 20 geodesic rays from a $9 \times 9$ matrix.
 */
export type ExtractGeodesicRaysFn = (
  matrix: readonly (readonly number[])[]
) => ExtractGeodesicRaysResult;
