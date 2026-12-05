/**
 * Universal Linguistic Matrix Model (ULMM) - Dimension Geometry Classification Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are 1 × 1 scalar matrices c ∈ ℳ_{1 × 1}(Σ).
 * - A linguistic sequence of length L is initially represented as a 1 × L row vector
 *   or an L × 1 column vector: w ∈ ℳ_{1 × L}(Σ).
 * - Sequences of length L = d² embed isometrically into 2D planar square matrices
 *   M ∈ ℳ_{d × d}(Σ) (e.g., d = 4 for 16-character versicles such as Revelation 22:21 Line 2).
 * - Sequences of length L = d³ embed into 3D rank-3 spatial tensors
 *   𝒯 ∈ Σ^{d × d × d} (e.g., d = 3 for 27-character passages such as Revelation 22:21 Line 1).
 * - All other sequence lengths form non-isometric or irregular coordinate lattices (LatticeOdd).
 */

/**
 * Geometric topology classification for a sequence of linguistic or numerical tokens:
 * - "Square2D": Planar square matrix embedding where L = d².
 * - "Cube3D": Spatial rank-3 tensor cube embedding where L = d³.
 * - "LatticeOdd": Irregular or non-hypercubic coordinate lattice.
 */
export type DimensionGeometryType = "Square2D" | "Cube3D" | "LatticeOdd";

/**
 * Structural metadata describing the dimensional geometry of a sequence length.
 */
export interface DimensionGeometryInfo {
  readonly type: DimensionGeometryType;
  readonly dimension: number;
  readonly length: number;
  readonly isSquare: boolean;
  readonly isCube: boolean;
}

/**
 * Parameter contract for classifying the dimensional geometry of a sequence length.
 */
export interface ClassifyDimensionGeometryParams {
  readonly length: number;
}

/**
 * Dual input contract: accepts either a direct scalar length (`number`)
 * or a parameter object (`ClassifyDimensionGeometryParams`).
 */
export type ClassifyDimensionGeometryInput =
  | number
  | ClassifyDimensionGeometryParams;

/**
 * Result contract for dimensional geometry classification.
 * Directly aliases DimensionGeometryInfo describing the deduced geometric structure.
 */
export type ClassifyDimensionGeometryResult = DimensionGeometryInfo;
