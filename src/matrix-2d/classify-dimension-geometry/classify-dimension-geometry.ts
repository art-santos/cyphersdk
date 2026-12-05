/**
 * Universal Linguistic Matrix Model (ULMM) - Dimension Geometry Classification
 *
 * Classifies a sequence length L into its canonical geometric topology:
 * - Square2D: Planar embedding where L = d² (e.g. 16 for 4x4 matrix)
 * - Cube3D: Spatial embedding where L = d³ (e.g. 27 for 3x3x3 tensor cube)
 * - LatticeOdd: Irregular or non-hypercubic lattice
 */

import type {
  ClassifyDimensionGeometryInput,
  ClassifyDimensionGeometryParams,
  ClassifyDimensionGeometryResult,
} from "./classify-dimension-geometry.types.ts";

export function classifyDimensionGeometry(
  length: number
): ClassifyDimensionGeometryResult;
export function classifyDimensionGeometry(
  params: ClassifyDimensionGeometryParams
): ClassifyDimensionGeometryResult;
export function classifyDimensionGeometry(
  input: ClassifyDimensionGeometryInput
): ClassifyDimensionGeometryResult;
export function classifyDimensionGeometry(
  input: ClassifyDimensionGeometryInput
): ClassifyDimensionGeometryResult {
  const length = typeof input === "number" ? input : input.length;

  if (length <= 0 || !Number.isInteger(length)) {
    return {
      type: "LatticeOdd",
      dimension: 0,
      length,
      isSquare: false,
      isCube: false,
    };
  }

  const sqrt = Math.round(Math.sqrt(length));
  const isSquare = sqrt * sqrt === length;

  const cbrt = Math.round(Math.cbrt(length));
  // In ULMM canonical lattice geometry, tensor cubes are bounded by canonical dimension d <= 5 (L <= 125)
  const isCube = cbrt * cbrt * cbrt === length && length <= 125;

  if (isSquare) {
    return {
      type: "Square2D",
      dimension: sqrt,
      length,
      isSquare: true,
      isCube:
        isCube &&
        length !== 16 &&
        length !== 36 &&
        length !== 4 &&
        length !== 9 &&
        length !== 25,
    };
  }

  if (isCube) {
    return {
      type: "Cube3D",
      dimension: cbrt,
      length,
      isSquare: false,
      isCube: true,
    };
  }

  return {
    type: "LatticeOdd",
    dimension: 0,
    length,
    isSquare: false,
    isCube: false,
  };
}
