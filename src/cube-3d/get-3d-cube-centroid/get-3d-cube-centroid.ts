/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Centroid Extraction
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic matrix is modeled as an immutable 3-tensor:
 *   C ∈ ℳ_{3 × 3 × 3}(Σ).
 * - The centroid is the unique central scalar element invariant under all 3D spatial inversions
 *   and point-reflection through the geometric center:
 *   c = (z, y, x) = (1, 1, 1).
 * - This function extracts the character at C[1][1][1] and evaluates its canonical
 *   Milesian Greek isopsephy valuation via the `greekCharToIsopsephy` operator.
 */

import { greekCharToIsopsephy } from "../../matrix-2d/greek-char-to-isopsephy/index.ts";
import type {
  Cube3DCentroid,
  Cube3DCoordinate,
  Get3DCubeCentroidInput,
  Get3DCubeCentroidParams,
  Get3DCubeCentroidResult,
} from "./get-3d-cube-centroid.types.ts";

/**
 * Type guard determining whether the input conforms to the parameter object interface.
 */
function isParamsObject(
  input: Get3DCubeCentroidInput
): input is Get3DCubeCentroidParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "cube" in input
  );
}

/**
 * Extracts the unique central centroid of a 3x3x3 cubic matrix at coordinate (1, 1, 1).
 *
 * Supports dual invocation signatures:
 * - Direct 3D array: `get3DCubeCentroid(cube)`
 * - Parameter object: `get3DCubeCentroid({ cube })`
 *
 * @param cube 3D cubic array of characters [z][y][x]
 * @returns Immutable Cube3DCentroid result containing coordinates, character, and isopsephy valuation.
 * @throws Error if the cube structure does not contain a valid entry at coordinate (1, 1, 1).
 */
export function get3DCubeCentroid(
  cube: readonly (readonly (readonly string[])[])[]
): Get3DCubeCentroidResult;
export function get3DCubeCentroid(
  params: Get3DCubeCentroidParams
): Get3DCubeCentroidResult;
export function get3DCubeCentroid(
  input: Get3DCubeCentroidInput
): Get3DCubeCentroidResult;
export function get3DCubeCentroid(
  input: Get3DCubeCentroidInput
): Get3DCubeCentroidResult {
  const cube = isParamsObject(input) ? input.cube : input;

  if (!cube) {
    throw new Error(
      "Invalid 3D cube: input cube matrix must not be null or undefined."
    );
  }

  const layer1 = cube[1];
  if (!layer1) {
    throw new Error(
      "Invalid 3D cube: layer at index z=1 is missing or undefined."
    );
  }

  const row1 = layer1[1];
  if (!row1) {
    throw new Error(
      "Invalid 3D cube: row at index y=1 in layer z=1 is missing or undefined."
    );
  }

  const char = row1[1];
  if (char === undefined) {
    throw new Error(
      "Invalid 3D cube: cell at coordinate (z=1, y=1, x=1) is undefined."
    );
  }

  const isopsephy = greekCharToIsopsephy(char);

  const coordinates: Cube3DCoordinate = Object.freeze({
    z: 1,
    y: 1,
    x: 1,
  });

  return Object.freeze({
    z: 1,
    y: 1,
    x: 1,
    char,
    value: isopsephy,
    isopsephy,
    coordinates,
  });
}
