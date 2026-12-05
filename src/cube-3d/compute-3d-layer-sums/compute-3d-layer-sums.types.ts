/**
 * Line 1 3D Cube of Grace Tensor (3x3x3) - Layer Sums Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic tensor is represented as T in M_{3 x 3 x 3}(Sigma).
 * - Each 2D planar slice T_{z=k} for k in {0, 1, 2} is a 3x3 matrix in M_{3 x 3}(R).
 * - The layer sum for each z is computed via the planar bilinear form:
 *     L_k = 1^T T_{z=k} 1
 * - The grand total invariant is the full 3-tensor contraction:
 *     GrandTotal = sum_{k=0}^{2} L_k
 */

/**
 * Result structure containing individual layer sums and grand total invariants
 * for a 3x3x3 cubic grid.
 */
export interface Cube3DLayerSums {
  readonly layer0: number;
  readonly layer1: number;
  readonly layer2: number;
  readonly grandTotal: number;
  readonly layers: readonly [number, number, number];
  readonly total: number;
}

/**
 * Parameter object contract for compute3DLayerSums.
 */
export interface Compute3DLayerSumsParams {
  readonly cube: readonly (readonly (readonly string[])[])[];
}

/**
 * Dual input contract: accepts either a direct 3D cube array or a parameter object.
 */
export type Compute3DLayerSumsInput =
  | readonly (readonly (readonly string[])[])[]
  | Compute3DLayerSumsParams;

/**
 * Result alias for compute3DLayerSums.
 */
export type Compute3DLayerSumsResult = Cube3DLayerSums;
