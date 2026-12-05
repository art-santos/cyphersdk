/**
 * Universal Linguistic Matrix Model (ULMM) - Outer Wall Coordinate Predicate
 *
 * In the Temple Architecture Decomposition:
 * - A d × d matrix M ∈ ℳ_{d × d}(ℝ) is partitioned into an Outer Perimeter Wall (12 gates)
 *   and an Inner Sanctuary Core (4 throne cells / Holy of Holies).
 * - The outer perimeter wall is defined by the indicator projection matrix Π_{wall} ∈ {0, 1}^{d × d}:
 *     [Π_{wall}]_{r,c} = 1  if  r ∈ {0, d-1} ∨ c ∈ {0, d-1}
 *     [Π_{wall}]_{r,c} = 0  otherwise
 * - For canonical d = 4, exactly 12 perimeter cells satisfy this condition.
 */

import type {
  IsOuterWallCoordinateParams,
  MatrixCoordinate,
  MatrixCoordinateAlt,
  MatrixCoordinateInput,
} from "./is-outer-wall-coordinate.types.ts";

function isMatrixCoordinate(obj: object): obj is MatrixCoordinate {
  return (
    "row" in obj &&
    typeof (obj as { readonly row: unknown }).row === "number" &&
    "col" in obj &&
    typeof (obj as { readonly col: unknown }).col === "number"
  );
}

function isMatrixCoordinateAlt(obj: object): obj is MatrixCoordinateAlt {
  return (
    "r" in obj &&
    typeof (obj as { readonly r: unknown }).r === "number" &&
    "c" in obj &&
    typeof (obj as { readonly c: unknown }).c === "number"
  );
}

function isWrappedCoordParams(
  obj: object
): obj is { readonly coord: MatrixCoordinateInput; readonly dimension?: number } {
  return (
    "coord" in obj &&
    typeof (obj as { readonly coord: unknown }).coord === "object" &&
    (obj as { readonly coord: unknown }).coord !== null
  );
}

/**
 * Determines whether a coordinate lies on the outer perimeter wall of a square matrix.
 * Supports dual signatures:
 * - Positional: `isOuterWallCoordinate(row, col, dimension?)`
 * - Coordinate object: `isOuterWallCoordinate({ row, col }, dimension?)`
 * - Parameter object: `isOuterWallCoordinate({ row, col, dimension? })` or `isOuterWallCoordinate({ coord, dimension? })`
 * - Tuple: `isOuterWallCoordinate([row, col], dimension?)`
 * - Alternate: `isOuterWallCoordinate({ r, c }, dimension?)`
 *
 * Returns false for out-of-bounds or non-perimeter coordinates.
 */
export function isOuterWallCoordinate(
  row: number,
  col: number,
  dimension?: number
): boolean;
export function isOuterWallCoordinate(
  coordOrParams: MatrixCoordinateInput | IsOuterWallCoordinateParams,
  dimension?: number
): boolean;
export function isOuterWallCoordinate(
  arg1: number | MatrixCoordinateInput | IsOuterWallCoordinateParams,
  arg2?: number,
  arg3?: number
): boolean {
  if (arg1 === null || arg1 === undefined) {
    return false;
  }

  let row: number;
  let col: number;
  let dimension = 4;

  if (typeof arg1 === "number") {
    if (typeof arg2 !== "number") {
      return false;
    }
    row = arg1;
    col = arg2;
    if (typeof arg3 === "number") {
      dimension = arg3;
    }
  } else if (Array.isArray(arg1)) {
    if (arg1.length < 2) {
      return false;
    }
    const [r, c] = arg1;
    if (typeof r !== "number" || typeof c !== "number") {
      return false;
    }
    row = r;
    col = c;
    if (typeof arg2 === "number") {
      dimension = arg2;
    }
  } else if (typeof arg1 === "object") {
    if (isWrappedCoordParams(arg1)) {
      const innerCoord = arg1.coord;
      const dim = arg1.dimension ?? arg2;
      return isOuterWallCoordinate(innerCoord, dim);
    }
    if (isMatrixCoordinate(arg1)) {
      row = arg1.row;
      col = arg1.col;
      const maybeDim = (arg1 as { readonly dimension?: unknown }).dimension;
      if (typeof maybeDim === "number") {
        dimension = maybeDim;
      } else if (typeof arg2 === "number") {
        dimension = arg2;
      }
    } else if (isMatrixCoordinateAlt(arg1)) {
      row = arg1.r;
      col = arg1.c;
      const maybeDim = (arg1 as { readonly dimension?: unknown }).dimension;
      if (typeof maybeDim === "number") {
        dimension = maybeDim;
      } else if (typeof arg2 === "number") {
        dimension = arg2;
      }
    } else {
      return false;
    }
  } else {
    return false;
  }

  if (
    Number.isNaN(row) ||
    Number.isNaN(col) ||
    Number.isNaN(dimension) ||
    row < 0 ||
    row >= dimension ||
    col < 0 ||
    col >= dimension
  ) {
    return false;
  }

  return (
    row === 0 ||
    row === dimension - 1 ||
    col === 0 ||
    col === dimension - 1
  );
}
