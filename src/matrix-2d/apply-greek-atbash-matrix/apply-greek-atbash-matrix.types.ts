/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Atbash Matrix Transformation Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 2D planar linguistic versicle or grid is modeled as an immutable matrix
 *   M ∈ ℳ_{r × c}(Σ) (e.g., r = 4, c = 4 for 16-character canonical versicles).
 * - The Atbash matrix operator 𝒜: ℳ_{r × c}(Σ) -> ℳ_{r × c}(Σ) applies the scalar
 *   Greek Atbash involution element-wise across all coordinates (i, j):
 *   [𝒜(M)]_{i,j} = 𝒜(M_{i,j})  ∀ 0 ≤ i < r, 0 ≤ j < c.
 * - Under modular affine representation:
 *   𝒜(M) ≡ -M + 23 · J_{r × c} (mod 24)
 *   where J_{r × c} is the all-ones matrix.
 * - Linear Algebra & Invariant Contracts:
 *   1. Dimension Conservation: dim(𝒜(M)) = dim(M) = r × c.
 *   2. Involution Invariant: 𝒜(𝒜(M)) = M.
 *   3. Coordinate Preservation: Isometric 1-to-1 mapping of lattice coordinates (i, j).
 */

/**
 * Generic 2D planar matrix representation in the ULMM paradigm.
 * Represents an immutable grid of elements M ∈ ℳ_{r × c}(T).
 */
export type Matrix2D<T = string> = readonly (readonly T[])[];

/**
 * Parameter contract for applying Greek Atbash transformation across a 2D planar matrix.
 */
export interface ApplyGreekAtbashMatrixParams {
  readonly matrix: readonly (readonly string[])[];
}

/**
 * Dual input contract: accepts either a direct 2D matrix (`readonly (readonly string[])[]`)
 * or a parameter object (`ApplyGreekAtbashMatrixParams`).
 */
export type ApplyGreekAtbashMatrixInput =
  | readonly (readonly string[])[]
  | ApplyGreekAtbashMatrixParams;

/**
 * Result contract for Greek Atbash matrix transformation.
 * Returns an immutable 2D planar matrix with identical dimensions (r × c)
 * where each character scalar has undergone Atbash reflection.
 */
export type ApplyGreekAtbashMatrixResult = readonly (readonly string[])[];
