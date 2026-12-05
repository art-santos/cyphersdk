/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Ray-Tracing Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic matrix is modeled as an immutable 3-tensor:
 *   C ∈ ℳ_{3 × 3 × 3}(Σ).
 * - Ray tracing across the 3x3x3 cubic lattice extracts exactly 178 directed geometric paths:
 *   1. 54 1D Orthogonal Rays: 9 X-lines × 2 directions + 9 Y-lines × 2 directions + 9 Z-lines × 2 directions (all length 3).
 *   2. 108 2D Planar Face Diagonals: 9 orthogonal coordinate planes (3 XY, 3 XZ, 3 YZ),
 *      each plane contributing 4 length-3 diagonals (2 main + 2 anti) and 8 length-2 offset diagonals (4 main + 4 anti).
 *   3. 16 3D Space Diagonals: 4 corner-to-corner space axes × 2 directions (length 3) +
 *      8 radial corner-to-centroid paths (length 2).
 * - Total Ray Invariant: 54 + 108 + 16 = 178 rays.
 */

import type { Cube3DCoordinate } from "../get-3d-cube-centroid/get-3d-cube-centroid.types.ts";
import type { LexiconMatchSummary } from "../../ray-tracing-2d/index.ts";

/**
 * Geometric taxonomy classification for 3D cubic rays.
 */
export type CubeRayType =
  | "ORTHOGONAL_1D"
  | "PLANAR_DIAGONAL_2D"
  | "SPACE_DIAGONAL_3D";

/**
 * Comprehensive ray metadata contract for a directed trajectory through 3D cubic space.
 */
export interface Cube3DRay {
  readonly id: string;
  readonly name: string;
  readonly type: CubeRayType;
  readonly algorithmType: CubeRayType;
  readonly rayType: CubeRayType;
  readonly coordinates: readonly Cube3DCoordinate[];
  readonly characters: readonly string[];
  readonly chars: readonly string[];
  readonly text: string;
  readonly word: string;
  readonly length: number;
  readonly values: readonly number[];
  readonly gematriaSum: number;
  readonly numericalSequence: string;
  readonly direction: string;
  readonly plane?: string;
  readonly hebrewMatches?: readonly LexiconMatchSummary[];
  readonly greekMatches?: readonly LexiconMatchSummary[];
  readonly aramaicMatches?: readonly LexiconMatchSummary[];
  readonly hasDictionaryMatch?: boolean;
}

/**
 * Parameter object contract for trace3DCubicRays.
 */
export interface Trace3DCubicRaysParams {
  readonly cube: readonly (readonly (readonly string[])[])[];
  readonly language?: string;
}

/**
 * Dual input contract: accepts either a direct 3D array or a parameter object.
 */
export type Trace3DCubicRaysInput =
  | readonly (readonly (readonly string[])[])[]
  | Trace3DCubicRaysParams;

/**
 * Result contract for trace3DCubicRays: array of exactly 178 directed rays.
 */
export type Trace3DCubicRaysResult = Cube3DRay[];
