/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Space Diagonals
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A 3D cubic linguistic matrix is modeled as an immutable 3-tensor:
 *   C ∈ ℳ_{3 × 3 × 3}(Σ).
 * - Exactly 4 principal spatial axes traverse pairs of opposite vertices through
 *   the central centroid at coordinate (1, 1, 1).
 * - For each axis, forward and reverse directional traversals yield 8 directed
 *   space diagonals of length 3.
 * - All diagonal isopsephic summations are evaluated as linear forms via matrix-vector
 *   multiplication (The Matrix Multiplication Law):
 *   sum = 1^T · v = [1, 1, 1] · [v_0, v_1, v_2]^T
 *   delegated to `matrixVectorMultiply`.
 */

import { greekCharToIsopsephy } from "../../matrix-2d/greek-char-to-isopsephy/index.ts";
import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import type { Cube3DCoordinate } from "../get-3d-cube-centroid/get-3d-cube-centroid.types.ts";
import type {
  ComputeSpaceDiagonalsInput,
  ComputeSpaceDiagonalsParams,
  ComputeSpaceDiagonalsResult,
  SpaceDiagonalInfo,
} from "./compute-space-diagonals.types.ts";

/**
 * 1x3 summation vector for linear form reduction 1^T · v.
 */
const ONES_1x3: readonly (readonly number[])[] = Object.freeze([[1, 1, 1]]);

/**
 * Canonical 4 space axes passing through centroid (1, 1, 1).
 */
const SPACE_AXES: readonly (readonly Cube3DCoordinate[])[] = Object.freeze([
  // Axis 1: (0,0,0) -> (1,1,1) -> (2,2,2)
  Object.freeze([
    Object.freeze({ z: 0, y: 0, x: 0 }),
    Object.freeze({ z: 1, y: 1, x: 1 }),
    Object.freeze({ z: 2, y: 2, x: 2 }),
  ]),
  // Axis 2: (0,0,2) -> (1,1,1) -> (2,2,0)
  Object.freeze([
    Object.freeze({ z: 0, y: 0, x: 2 }),
    Object.freeze({ z: 1, y: 1, x: 1 }),
    Object.freeze({ z: 2, y: 2, x: 0 }),
  ]),
  // Axis 3: (0,2,0) -> (1,1,1) -> (2,0,2)
  Object.freeze([
    Object.freeze({ z: 0, y: 2, x: 0 }),
    Object.freeze({ z: 1, y: 1, x: 1 }),
    Object.freeze({ z: 2, y: 0, x: 2 }),
  ]),
  // Axis 4: (0,2,2) -> (1,1,1) -> (2,0,0)
  Object.freeze([
    Object.freeze({ z: 0, y: 2, x: 2 }),
    Object.freeze({ z: 1, y: 1, x: 1 }),
    Object.freeze({ z: 2, y: 0, x: 0 }),
  ]),
]);

/**
 * Type guard verifying if input conforms to the parameter object interface.
 */
function isParamsObject(
  input: ComputeSpaceDiagonalsInput
): input is ComputeSpaceDiagonalsParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "cube" in input
  );
}

/**
 * Computes the 4 space diagonals passing through the central centroid (1, 1, 1),
 * in both forward and reverse traversals (8 directed paths).
 *
 * Supports dual invocation signatures:
 * - Direct 3D array: `computeSpaceDiagonals(cube)`
 * - Parameter object: `computeSpaceDiagonals({ cube })`
 *
 * @param input 3D cubic array of characters [z][y][x] or parameter object containing cube.
 * @returns Array of exactly 8 directed space diagonals with coordinates, characters, and sums.
 * @throws Error if the cube structure is invalid or lacks required cells.
 */
export function computeSpaceDiagonals(
  cube: readonly (readonly (readonly string[])[])[]
): ComputeSpaceDiagonalsResult;
export function computeSpaceDiagonals(
  params: ComputeSpaceDiagonalsParams
): ComputeSpaceDiagonalsResult;
export function computeSpaceDiagonals(
  input: ComputeSpaceDiagonalsInput
): ComputeSpaceDiagonalsResult;
export function computeSpaceDiagonals(
  input: ComputeSpaceDiagonalsInput
): ComputeSpaceDiagonalsResult {
  const cube = isParamsObject(input) ? input.cube : input;

  if (!cube || !Array.isArray(cube)) {
    throw new Error(
      "Invalid 3D cube: input cube matrix must not be null or undefined."
    );
  }

  if (cube.length < 3) {
    throw new Error(
      "Invalid 3D cube: input cube matrix must have at least 3 layers."
    );
  }

  // Validate that all required space diagonal cells exist
  for (const axisCoords of SPACE_AXES) {
    for (const c of axisCoords) {
      const char = cube[c.z]?.[c.y]?.[c.x];
      if (char === undefined) {
        throw new Error(
          `Invalid 3D cube: cell at coordinate (z=${c.z}, y=${c.y}, x=${c.x}) is undefined.`
        );
      }
    }
  }

  const results: SpaceDiagonalInfo[] = [];

  for (let idx = 0; idx < SPACE_AXES.length; idx++) {
    const axisNum = idx + 1;
    const axisCoords = SPACE_AXES[idx]!;

    // 1. Forward Traversal
    const fwdCoords = axisCoords;
    const fwdChars = fwdCoords.map(c => cube[c.z]![c.y]![c.x]!);
    const fwdVals = fwdChars.map(ch => greekCharToIsopsephy(ch));
    const fwdSum = matrixVectorMultiply({
      matrix: ONES_1x3,
      vector: fwdVals,
    })[0] ?? 0;
    const fwdWord = fwdChars.join("");
    const fwdSeq = fwdCoords
      .map((c, i) => `${fwdChars[i]}: ${fwdVals[i]}`)
      .join(" + ") + ` = ${fwdSum}`;

    results.push(Object.freeze({
      id: `SPACE_DIAG_${axisNum}_FWD`,
      name: `Space Diagonal ${axisNum} Forward`,
      sum: fwdSum,
      chars: Object.freeze(fwdChars),
      characters: Object.freeze(fwdChars),
      path: fwdWord,
      word: fwdWord,
      length: 3,
      coordinates: fwdCoords,
      values: Object.freeze(fwdVals),
      numericalSequence: fwdSeq,
      direction: "FORWARD" as const,
      axis: axisNum,
    }));

    // 2. Reverse Traversal
    const revCoords = Object.freeze([
      axisCoords[2]!,
      axisCoords[1]!,
      axisCoords[0]!,
    ]);
    const revChars = revCoords.map(c => cube[c.z]![c.y]![c.x]!);
    const revVals = revChars.map(ch => greekCharToIsopsephy(ch));
    const revSum = matrixVectorMultiply({
      matrix: ONES_1x3,
      vector: revVals,
    })[0] ?? 0;
    const revWord = revChars.join("");
    const revSeq = revCoords
      .map((c, i) => `${revChars[i]}: ${revVals[i]}`)
      .join(" + ") + ` = ${revSum}`;

    results.push(Object.freeze({
      id: `SPACE_DIAG_${axisNum}_REV`,
      name: `Space Diagonal ${axisNum} Reverse`,
      sum: revSum,
      chars: Object.freeze(revChars),
      characters: Object.freeze(revChars),
      path: revWord,
      word: revWord,
      length: 3,
      coordinates: revCoords,
      values: Object.freeze(revVals),
      numericalSequence: revSeq,
      direction: "REVERSE" as const,
      axis: axisNum,
    }));
  }

  return results;
}
