/**
 * Universal Linguistic Matrix Model (ULMM) - Inner Sanctuary Coordinate Predicate
 *
 * In the Temple Architecture Decomposition:
 * - A d × d matrix M ∈ ℳ_{d × d}(ℝ) is partitioned into an Outer Perimeter Wall (12 gates)
 *   and an Inner Sanctuary Core (4 throne cells / Holy of Holies).
 * - The inner sanctuary core is defined by the indicator projection matrix Π_{sanctuary} ∈ {0, 1}^{d × d}:
 *     [Π_{sanctuary}]_{r,c} = 1  if  0 < r < d-1 ∧ 0 < c < d-1
 *     [Π_{sanctuary}]_{r,c} = 0  otherwise
 * - Invariant partition orthogonality:
 *     Π_{wall} + Π_{sanctuary} = J_{d,d} (the all-ones matrix)
 *     Π_{wall} ⊙ Π_{sanctuary} = 0_{d,d}
 * - For canonical d = 4, exactly 4 central cells satisfy this condition:
 *     (1,1), (1,2), (2,1), (2,2).
 */

import type {
  IsInnerSanctuaryCoordinateParams,
  MatrixCoordinate,
  MatrixCoordinateAlt,
  MatrixCoordinateInput,
} from "./is-inner-sanctuary-coordinate.types.ts";
import { isOuterWallCoordinate } from "../is-outer-wall-coordinate/index.ts";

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
 * Determines whether a coordinate lies in the inner core sanctuary of a square matrix.
 * Supports dual signatures:
 * - Positional: `isInnerSanctuaryCoordinate(row, col, dimension?)`
 * - Coordinate object: `isInnerSanctuaryCoordinate({ row, col }, dimension?)`
 * - Parameter object: `isInnerSanctuaryCoordinate({ row, col, dimension? })` or `isInnerSanctuaryCoordinate({ coord, dimension? })`
 * - Tuple: `isInnerSanctuaryCoordinate([row, col], dimension?)`
 * - Alternate: `isInnerSanctuaryCoordinate({ r, c }, dimension?)`
 *
 * Returns false for out-of-bounds or perimeter coordinates.
 */
export function isInnerSanctuaryCoordinate(
  row: number,
  col: number,
  dimension?: number
): boolean;
export function isInnerSanctuaryCoordinate(
  coordOrParams: MatrixCoordinateInput | IsInnerSanctuaryCoordinateParams,
  dimension?: number
): boolean;
export function isInnerSanctuaryCoordinate(
  arg1: number | MatrixCoordinateInput | IsInnerSanctuaryCoordinateParams,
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
      return isInnerSanctuaryCoordinate(innerCoord, dim);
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

  // Strict bounds check: coordinate must be within [0, dimension)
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

  // Orthogonal complement of outer wall within valid matrix bounds:
  // Π_{sanctuary} = J - Π_{wall}
  return !isOuterWallCoordinate(row, col, dimension);
}
