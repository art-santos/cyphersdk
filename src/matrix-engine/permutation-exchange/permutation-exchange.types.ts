import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";

/**
 * Valid axes of reflection / permutation exchange via the exchange matrix J_n:
 * - "horizontal": Column reversal via matrix post-multiplication (M · J_n), mapping (row, col) to (row, n - 1 - col).
 * - "vertical": Row reversal via matrix pre-multiplication (J_m · M), mapping (row, col) to (m - 1 - row, col).
 * - "both": 180° centrosymmetric rotation via pre- and post-multiplication (J_m · M · J_n), mapping (row, col) to (m - 1 - row, n - 1 - col).
 */
export type PermutationExchangeAxis = "horizontal" | "vertical" | "both";

/**
 * Parameter contract for the pure permutation exchange operator.
 *
 * Mathematical Invariants:
 * - Grand Total Conservation: \sum_{i,j} M_{i,j} is strictly invariant under all axes (e.g. 3916).
 * - Corner Sum Conservation: For 4x4 versicles, corner cells sum to 1690 across permutations.
 * - Involutory Property: Permutation exchange is self-inverse (J_n^2 = I_n).
 */
export interface PermutationExchangeParams {
  readonly matrix: Matrix2D<number>;
  readonly axis: PermutationExchangeAxis;
}

/**
 * Result type for the permutation exchange operator:
 * Immutable 2D matrix produced by applying the exchange matrix transformation.
 */
export type PermutationExchangeResult = Matrix2D<number>;
