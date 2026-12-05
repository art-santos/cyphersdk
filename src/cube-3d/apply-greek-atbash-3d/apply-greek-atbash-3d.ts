/**
 * Line 1 3D Cube of Grace Tensor (3x3x3) - Apply Greek Atbash 3D
 *
 * Applies the 24-letter Greek Atbash involution across all 27 cells of a 3D cubic tensor.
 * Delegates scalar character substitution to greekAtbashChar.
 */

import { greekAtbashChar } from "../../matrix-2d/greek-atbash-char/index.ts";
import type {
  ApplyGreekAtbash3DInput,
  ApplyGreekAtbash3DParams,
  ApplyGreekAtbash3DResult,
} from "./apply-greek-atbash-3d.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isParamsObject(
  input: ApplyGreekAtbash3DInput
): input is ApplyGreekAtbash3DParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "cube" in input
  );
}

/**
 * Transposes all cells of a 3x3x3 cubic grid using 24-letter Greek Atbash substitution.
 * Returns a fresh 3D array preserving grid topology.
 *
 * Supports dual signatures:
 * - Direct cube array: `applyGreekAtbash3D(cube)`
 * - Parameter object: `applyGreekAtbash3D({ cube })`
 */
export function applyGreekAtbash3D(
  cube: readonly (readonly (readonly string[])[])[]
): ApplyGreekAtbash3DResult;
export function applyGreekAtbash3D(
  params: ApplyGreekAtbash3DParams
): ApplyGreekAtbash3DResult;
export function applyGreekAtbash3D(
  input: ApplyGreekAtbash3DInput
): ApplyGreekAtbash3DResult;
export function applyGreekAtbash3D(
  input: ApplyGreekAtbash3DInput
): ApplyGreekAtbash3DResult {
  const cube = isParamsObject(input) ? input.cube : input;

  return cube.map(layer =>
    layer.map(row =>
      row.map(char => greekAtbashChar(char))
    )
  );
}
