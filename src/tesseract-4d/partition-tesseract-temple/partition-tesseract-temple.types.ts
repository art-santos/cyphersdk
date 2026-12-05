/**
 * Universal Linguistic Matrix Model (ULMM) - Temple Facet Partition Types
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * In the 4D hypercube Q_4 (2^4 = 16 vertices):
 * - The 16 vertices partition into:
 *   * Inner Sanctuary (Throne Room): 4 vertices [5, 6, 9, 10]
 *     Raw sum: 40 + 1 + 1 + 80 = 122
 *     Throne Room centroid: C = 1/4 sum_{i in {5,6,9,10}} v_i = (0, 0, 0, 0)
 *   * Outer Wall: 12 vertices [0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15]
 *     Raw sum: 3794
 *     Centroid: (0, 0, 0, 0)
 * - Keter Transfer: 620
 *   Consecrated Inner Sanctuary: 122 + 620 = 742
 *   Consecrated Outer Wall: 3794 - 620 = 3174
 *   Grand Total: 742 + 3174 = 3916 (Invariance conserved)
 * - 8 Cubic Hyper-Facets (Boundary 3-cells x_i = +/- 1):
 *   W-, W+, Z-, Z+, Y-, Y+, X-, X+, each containing 8 vertices.
 */

import type { Vector4D, TesseractVertex4D } from "../get-tesseract-vertices/index.ts";

export const KETER_TRANSFER = 620;
export const GRAND_TOTAL_INVARIANT = 3916;
export const INNER_SANCTUARY_RAW_SUM = 122;
export const OUTER_WALL_RAW_SUM = 3794;
export const CONSECRATED_INNER_SUM = 742;
export const CONSECRATED_OUTER_SUM = 3174;

export const INNER_SANCTUARY_INDICES: readonly number[] = Object.freeze([5, 6, 9, 10]);
export const OUTER_WALL_INDICES: readonly number[] = Object.freeze([
  0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15,
]);

/**
 * 3-Cell Cubic Hyper-Facet of the 4D Tesseract (x_i = +/- 1).
 */
export interface TempleHyperFacet {
  readonly axis: "X" | "Y" | "Z" | "W" | string;
  readonly sign: number;
  readonly vertexIndices: readonly number[];
  readonly label?: string;
}

/**
 * Inner Sanctuary (Throne Room) partition properties.
 */
export interface TempleSanctuaryPartition {
  readonly indices: readonly number[];
  readonly chars: readonly string[];
  readonly rawSum: number;
  readonly keterTransfer: number;
  readonly consecratedSum: number;
  readonly centroid: Vector4D;
}

/**
 * Outer Wall partition properties.
 */
export interface TempleOuterWallPartition {
  readonly indices: readonly number[];
  readonly chars: readonly string[];
  readonly rawSum: number;
  readonly consecratedSum: number;
  readonly centroid: Vector4D;
}

/**
 * Full Temple Facet Partition Result.
 */
export interface TempleFacetPartition {
  readonly innerSanctuary: TempleSanctuaryPartition;
  readonly outerWall: TempleOuterWallPartition;
  readonly grandTotalSum: number;
  readonly isConserved: boolean;
  readonly hyperFacets?: readonly TempleHyperFacet[];
}

/**
 * Parameter object for partitionTesseractTemple.
 */
export interface PartitionTesseractTempleParams {
  readonly vertices?: readonly TesseractVertex4D[];
}

/**
 * Input type supporting either positional arguments or parameter object.
 */
export type PartitionTesseractTempleInput =
  | readonly TesseractVertex4D[]
  | PartitionTesseractTempleParams
  | undefined;

export type PartitionTesseractTempleResult = TempleFacetPartition;
