/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Matrix Creation Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are 1 × 1 scalar matrices over the Greek alphabet: c ∈ ℳ_{1 × 1}(Σ).
 * - A linguistic sequence is modeled as a 1 × 27 row vector: w ∈ ℳ_{1 × 27}(Σ).
 * - A 3D cubic matrix embedding arranges a 27-element sequence into an isometric
 *   3 × 3 × 3 spatial tensor T ∈ Σ^{3 × 3 × 3} via the canonical 3D unvectorization isomorphism:
 *   vec_{3 × 3 × 3}^{-1}: ℳ_{1 × 27}(Σ) -> ℳ_{3 × 3 × 3}(Σ)
 *   where T_{z, y, x} = w_{z · 9 + y · 3 + x} for 0 ≤ z, y, x < 3.
 */

/**
 * Generic 3D cubic lattice tensor in the ULMM paradigm.
 * Represents an immutable 3-tensor T ∈ ℳ_{Z × Y × X}(T).
 */
export type Cube3D<T = string> = readonly (readonly (readonly T[])[])[];

/**
 * Parameter contract for creating an immutable 3D cubic matrix
 * from a 27-letter uncial string or existing 3D array.
 */
export interface Create3DCubeMatrixParams {
  readonly sequence: string | Cube3D<string>;
}

/**
 * Dual input contract: accepts either a direct sequence (`string | Cube3D<string>`)
 * or a parameter object (`Create3DCubeMatrixParams`).
 */
export type Create3DCubeMatrixInput =
  | string
  | Cube3D<string>
  | Create3DCubeMatrixParams;

/**
 * Result contract for 3D cube matrix creation.
 * Returns an mutable or fresh 3 × 3 × 3 grid [z][y][x] of characters.
 */
export type Create3DCubeMatrixResult = string[][][];
