/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Matrix Creation
 *
 * Arranges a 27-element sequence or 3D array into an immutable 3 × 3 × 3 spatial tensor
 * T ∈ Σ^{3 × 3 × 3} via the canonical 3D unvectorization isomorphism:
 * vec_{3 × 3 × 3}^{-1}: ℳ_{1 × 27}(Σ) -> ℳ_{3 × 3 × 3}(Σ)
 * where T_{z, y, x} = w_{z · 9 + y · 3 + x} for 0 ≤ z, y, x < 3.
 *
 * Pure mathematical mapping: identical inputs produce identical outputs with zero side-effects.
 */

import { normalizeLine1Uncial } from "../normalize-line-1-uncial/index.ts";
import type {
  Cube3D,
  Create3DCubeMatrixInput,
  Create3DCubeMatrixParams,
  Create3DCubeMatrixResult,
} from "./create-3d-cube-matrix.types.ts";

function isCreate3DCubeMatrixParams(
  input: Create3DCubeMatrixInput
): input is Create3DCubeMatrixParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "sequence" in input
  );
}

function countArrayElements(arr: readonly unknown[]): number {
  let count = 0;
  for (const item of arr) {
    if (Array.isArray(item)) {
      count += countArrayElements(item);
    } else if (typeof item === "string") {
      count += item.length;
    } else {
      count += 1;
    }
  }
  return count;
}

/**
 * Creates a 3x3x3 cubic grid [z][y][x] from a 27-letter uncial string or existing 3D array.
 * Maps characters using index = z * 9 + y * 3 + x.
 */
export function create3DCubeMatrix(
  sequence: string | Cube3D<string>
): Create3DCubeMatrixResult;
export function create3DCubeMatrix(
  params: Create3DCubeMatrixParams
): Create3DCubeMatrixResult;
export function create3DCubeMatrix(
  input: Create3DCubeMatrixInput
): Create3DCubeMatrixResult;
export function create3DCubeMatrix(
  input: Create3DCubeMatrixInput
): Create3DCubeMatrixResult {
  const sequence: string | Cube3D<string> = isCreate3DCubeMatrixParams(input)
    ? input.sequence
    : input;

  if (Array.isArray(sequence)) {
    const is3x3x3 =
      sequence.length === 3 &&
      sequence.every(
        (layer) =>
          Array.isArray(layer) &&
          layer.length === 3 &&
          layer.every((row) => Array.isArray(row) && row.length === 3)
      );

    if (is3x3x3) {
      return sequence.map((layer) => layer.map((row: readonly string[]) => [...row]));
    }
  }

  const str = typeof sequence === "string" ? sequence : "";
  const cleaned = normalizeLine1Uncial(str);
  const text =
    cleaned.length === 27 ? cleaned : str.length === 27 ? str : null;

  if (!text || text.length !== 27) {
    const receivedCount =
      typeof sequence === "string"
        ? cleaned.length || str.length
        : Array.isArray(sequence)
          ? countArrayElements(sequence)
          : 0;

    throw new Error(
      `Line 1 must contain exactly 27 letters for a 3x3x3 cube (ERR_INVALID_CUBE_LENGTH). Received ${receivedCount} characters.`
    );
  }

  const cube: string[][][] = [];
  for (let z = 0; z < 3; z++) {
    const layer: string[][] = [];
    for (let y = 0; y < 3; y++) {
      const row: string[] = [];
      for (let x = 0; x < 3; x++) {
        const idx = z * 9 + y * 3 + x;
        row.push(text[idx]!);
      }
      layer.push(row);
    }
    cube.push(layer);
  }

  return cube;
}
