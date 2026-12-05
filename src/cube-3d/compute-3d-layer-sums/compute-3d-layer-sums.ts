/**
 * Line 1 3D Cube of Grace Tensor (3x3x3) - Compute 3D Layer Sums
 *
 * Implements the planar bilinear form operator across 3-tensor slices:
 *   L_k = 1^T · T_{z=k} · 1   for k in {0, 1, 2}
 * Delegating all planar reductions to the foundational bilinearSum matrix primitive.
 */

import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import { greekCharToIsopsephy } from "../../matrix-2d/greek-char-to-isopsephy/index.ts";
import type {
  Compute3DLayerSumsInput,
  Compute3DLayerSumsParams,
  Compute3DLayerSumsResult,
  Cube3DLayerSums,
} from "./compute-3d-layer-sums.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isParamsObject(
  input: Compute3DLayerSumsInput
): input is Compute3DLayerSumsParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "cube" in input
  );
}

/**
 * Computes layer sums (Layer 0, Layer 1, Layer 2) and grand total for a 3x3x3 character grid.
 * Evaluates each layer as a planar bilinear form 1^T M_z 1 via bilinearSum.
 *
 * Supports dual signatures:
 * - Direct cube array: `compute3DLayerSums(cube)`
 * - Parameter object: `compute3DLayerSums({ cube })`
 */
export function compute3DLayerSums(
  cube: readonly (readonly (readonly string[])[])[]
): Cube3DLayerSums;
export function compute3DLayerSums(
  params: Compute3DLayerSumsParams
): Cube3DLayerSums;
export function compute3DLayerSums(
  input: Compute3DLayerSumsInput
): Cube3DLayerSums;
export function compute3DLayerSums(
  input: Compute3DLayerSumsInput
): Compute3DLayerSumsResult {
  const cube = isParamsObject(input) ? input.cube : input;

  const computeLayerSum = (z: number): number => {
    const layer = cube[z];
    if (!layer || layer.length === 0) {
      return 0;
    }
    const numericalMatrix: number[][] = layer.map(row =>
      row.map(char => greekCharToIsopsephy(char))
    );
    return bilinearSum({ matrix: numericalMatrix }).total;
  };

  const layer0 = computeLayerSum(0);
  const layer1 = computeLayerSum(1);
  const layer2 = computeLayerSum(2);
  const grandTotal = layer0 + layer1 + layer2;

  return {
    layer0,
    layer1,
    layer2,
    grandTotal,
    layers: [layer0, layer1, layer2],
    total: grandTotal,
  };
}
