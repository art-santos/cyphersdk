/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Space Diagonals Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic matrix is modeled as an immutable 3-tensor:
 *   C ∈ ℳ_{3 × 3 × 3}(Σ).
 * - The centroid is located at c = (1, 1, 1).
 * - Exactly 4 space axes traverse corner pairs through the centroid:
 *   Axis 1: (0,0,0) -> (1,1,1) -> (2,2,2)
 *   Axis 2: (0,0,2) -> (1,1,1) -> (2,2,0)
 *   Axis 3: (0,2,0) -> (1,1,1) -> (2,0,2)
 *   Axis 4: (0,2,2) -> (1,1,1) -> (2,0,0)
 * - Each axis yields 2 directed space diagonals (FORWARD and REVERSE),
 *   producing exactly 8 directed space diagonals.
 */

import type { Cube3DCoordinate } from "../get-3d-cube-centroid/get-3d-cube-centroid.types.ts";

/**
 * Encapsulates full geometric, orthographic, and isopsephic metadata
 * for a directed 3D space diagonal path traversing the cube centroid.
 */
export interface SpaceDiagonalInfo {
  readonly id: string;
  readonly name: string;
  readonly sum: number;
  readonly chars: readonly string[];
  readonly characters: readonly string[];
  readonly path: string;
  readonly word: string;
  readonly length: number;
  readonly coordinates: readonly Cube3DCoordinate[];
  readonly values: readonly number[];
  readonly numericalSequence: string;
  readonly direction: "FORWARD" | "REVERSE";
  readonly axis: number;
}

/**
 * Parameter object contract for computeSpaceDiagonals.
 */
export interface ComputeSpaceDiagonalsParams {
  readonly cube: readonly (readonly (readonly string[])[])[];
}

/**
 * Dual input contract: accepts either a direct 3D array or a parameter object.
 */
export type ComputeSpaceDiagonalsInput =
  | readonly (readonly (readonly string[])[])[]
  | ComputeSpaceDiagonalsParams;

/**
 * Result contract for computeSpaceDiagonals: array of 8 directed space diagonals.
 */
export type ComputeSpaceDiagonalsResult = SpaceDiagonalInfo[];
