/**
 * Universal Linguistic Matrix Model (ULMM) - 2D Matrix Reflection Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Planar linguistic sequences and numerical grids are modeled as 2D matrices M ∈ ℳ_{r × c}(T).
 * - Matrix reflection along axes corresponds to permutation exchange transformations via
 *   the anti-diagonal exchange matrix J_n:
 *   - "horizontal": Column reversal (LTR -> RTL Semitic alignment) via post-multiplication M · J_c
 *   - "vertical": Row reversal via pre-multiplication J_r · M
 *   - "both": Centrosymmetric 180° rotation via J_r · M · J_c
 *   - "none": Identity operator returning an isometric copy of M
 */

/**
 * Valid axes of reflection for a 2D planar matrix:
 * - "horizontal": Reverses columns in each row (LTR to RTL Semitic alignment).
 * - "vertical": Reverses rows top-to-bottom.
 * - "both": Reverses both rows and columns (180° centrosymmetric planar rotation).
 * - "none": Preserves orientation, returning an identical copy.
 */
export type MirrorMatrixAxis = "horizontal" | "vertical" | "both" | "none";

/**
 * Parameter contract for mirroring a 2D matrix.
 *
 * Mathematical Invariants:
 * - Grand Total Conservation: \sum_{i,j} M_{i,j} is strictly invariant across all reflections.
 * - Corner Conservation: Corner cells {M_{0,0}, M_{0,c-1}, M_{r-1,0}, M_{r-1,c-1}} are permuted among themselves.
 * - Involutory Property: Dual reflection along any axis is self-inverse (identity).
 */
export interface MirrorMatrixParams<T = string> {
  readonly matrix: readonly (readonly T[])[];
  readonly axis?: MirrorMatrixAxis;
}

/**
 * Result contract for the mirror matrix transformation:
 * A fresh, mutable 2D matrix representing the reflected orientation.
 */
export type MirrorMatrixResult<T = string> = T[][];
