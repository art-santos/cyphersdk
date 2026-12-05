/**
 * Universal Linguistic Matrix Model (ULMM) - Numerical Grid to Hebrew Matrix Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Planar linguistic text is modeled as a 2D matrix of character scalars M ∈ ℳ_{r × c}(Σ).
 * - A numerical grid is a 2D matrix of numerical values N ∈ ℳ_{r × c}(ℕ) where each cell
 *   represents an isopsephy or gematria scalar.
 * - The transformation operator:
 *   Φ: ℳ_{r × c}(ℕ) -> ℳ_{r × c}(Σ)
 *   maps each numerical value N_{i,j} into its canonical Mispar Gadol Hebrew character c_{i,j}
 *   via the bijective scalar projection v^{-1}.
 * - Linear Algebra & Invariant Contracts:
 *   1. Dimension Conservation: dim(Φ(N)) = dim(N) = r × c.
 *   2. Coordinate Preservation: Lattice coordinates (i, j) remain strictly invariant.
 *   3. Immutability: Treats N as read-only and returns a fresh, decoupled matrix.
 */

/**
 * Parameter contract for converting a 2D numerical grid to a Hebrew character matrix.
 */
export interface NumericalGridToHebrewMatrixParams {
  readonly numGrid: readonly (readonly number[])[];
}

/**
 * Dual input contract: accepts either a direct 2D numerical grid
 * (`readonly (readonly number[])[]`) or a parameter object (`NumericalGridToHebrewMatrixParams`).
 */
export type NumericalGridToHebrewMatrixInput =
  | readonly (readonly number[])[]
  | NumericalGridToHebrewMatrixParams;

/**
 * Result contract for numerical grid to Hebrew matrix conversion.
 * Returns a fresh, mutable 2D matrix of Hebrew characters.
 */
export type NumericalGridToHebrewMatrixResult = string[][];
