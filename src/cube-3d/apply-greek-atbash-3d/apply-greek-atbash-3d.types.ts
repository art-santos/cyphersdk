/**
 * Line 1 3D Cube of Grace Tensor (3x3x3) - Greek Atbash 3D Transformation Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic tensor T in M_{3 x 3 x 3}(Sigma) represents 27 cells.
 * - The Atbash 3D operator A: M_{3 x 3 x 3}(Sigma) -> M_{3 x 3 x 3}(Sigma) applies the scalar
 *   Greek Atbash involution element-wise across all coordinates (z, y, x):
 *     [A(T)]_{z,y,x} = A(T_{z,y,x})  for 0 <= z, y, x < 3.
 * - Under modular affine representation:
 *     A(T) = -T + 23 * J_{3 x 3 x 3} (mod 24)
 * - Invariant Properties:
 *   1. Dimension Conservation: dim(A(T)) = dim(T) = 3 x 3 x 3.
 *   2. Involution Invariant: A(A(T)) = T.
 *   3. Reciprocal Energy Conservation: Bilinear contractions preserve complementary sums.
 */

/**
 * Parameter contract for applying Greek Atbash transformation across a 3D cubic tensor.
 */
export interface ApplyGreekAtbash3DParams {
  readonly cube: readonly (readonly (readonly string[])[])[];
}

/**
 * Dual input contract: accepts either a direct 3D cube array or a parameter object.
 */
export type ApplyGreekAtbash3DInput =
  | readonly (readonly (readonly string[])[])[]
  | ApplyGreekAtbash3DParams;

/**
 * Result contract for Greek Atbash 3D transformation.
 * Returns a fresh 3D cubic grid of characters.
 */
export type ApplyGreekAtbash3DResult = string[][][];
