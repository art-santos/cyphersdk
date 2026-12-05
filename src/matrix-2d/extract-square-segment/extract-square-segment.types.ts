/**
 * Universal Linguistic Matrix Model (ULMM) - Square Segment Extraction Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A linguistic sequence of characters is represented as a 1 × L row vector:
 *   w = [c_0, c_1, ..., c_{L-1}] ∈ ℳ_{1 × L}(Σ).
 * - A 2D planar square matrix embedding requires an exact quadratic length invariant:
 *   L = d² (where d is the matrix dimension, e.g., d = 4 for 16-character versicles).
 * - The square segment extraction operator maps a sequence vector w of length |w| ≥ d²
 *   to an isometric sub-vector w_{0..d²-1} ∈ ℳ_{1 × d²}(Σ), validating that
 *   dim(w) = d × d for isometric transformation into M ∈ ℳ_{d × d}(Σ).
 */

/**
 * Geometric metadata and extracted sequence for a 2D planar square matrix embedding.
 */
export interface SquareSegment {
  readonly text: string;
  readonly length: number;
  readonly dimension: number;
  readonly isExactSquare: boolean;
}

/**
 * Parameter contract for extracting or verifying a square segment of characters.
 */
export interface ExtractSquareSegmentParams {
  readonly text: string;
  readonly dimension?: number;
}

/**
 * Result contract for square segment extraction.
 * Directly aliases SquareSegment detailing the bounded text and its geometric invariants.
 */
export type ExtractSquareSegmentResult = SquareSegment;
