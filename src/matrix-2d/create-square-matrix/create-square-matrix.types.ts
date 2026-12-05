/**
 * Universal Linguistic Matrix Model (ULMM) - Square Matrix Creation Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are 1 × 1 scalar matrices: c ∈ ℳ_{1 × 1}(Σ).
 * - A linguistic sequence is modeled as a 1 × L row vector:
 *   w = [c_0, c_1, ..., c_{L-1}] ∈ ℳ_{1 × L}(T).
 * - A 2D planar square matrix embedding arranges an L ≥ d² sequence into an isometric
 *   d × d matrix M ∈ ℳ_{d × d}(T) via the canonical unvectorization isomorphism:
 *   vec_{d × d}^{-1}: ℳ_{1 × d²}(T) -> ℳ_{d × d}(T)
 *   where M_{i,j} = w_{i · d + j} for 0 ≤ i, j < d.
 * - Versicles: Canonical d = 4 for 16-character versicles (M ∈ ℳ_{4 × 4}(T)).
 */

/**
 * Generic 2D planar matrix representation in the ULMM paradigm.
 * Represents an immutable grid of elements M ∈ ℳ_{r × c}(T).
 */
export type Matrix2D<T = string> = readonly (readonly T[])[];

/**
 * Parameter contract for creating an immutable 2D planar square matrix
 * from a linear sequence or string.
 *
 * Dimension & Length Invariants:
 * - sequence: Linear vector w ∈ ℳ_{1 × L}(T) or string where L ≥ d².
 * - dimension: Matrix order d ∈ ℕ_{≥ 1} (defaults to canonical d = 4 for 4 × 4 versicles).
 */
export interface CreateSquareMatrixParams<T = string> {
  readonly sequence: readonly T[] | string;
  readonly dimension?: number;
}

/**
 * Result contract for square matrix creation.
 * Returns an immutable 2D planar square matrix M ∈ ℳ_{d × d}(T).
 */
export type CreateSquareMatrixResult<T = string> = Matrix2D<T>;
