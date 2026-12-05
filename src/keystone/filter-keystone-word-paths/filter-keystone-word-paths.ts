/**
 * Keystone "Tav" Subsystem - Pure Word Path Filtering Operator
 * Part of Geometric Matrix Cipher Pipeline (Phase 6 / Saga 6).
 *
 * Cell (0, 2) in the 4x4 matrix holds the letter Tav (ת) with Mispar Gadol value 400.
 * In accordance with the Matrix Multiplication Paradigm:
 * - A coordinate trajectory is modeled as a sequence of matrix lattice coordinates.
 * - The elementary selection matrix operator S_{(r_0, c_0)} = e_{r_0} e_{c_0}^T isolates
 *   the keystone apex.
 * - Path incidence at the keystone coordinate is formally evaluated by the contraction
 *   of the Hadamard product of the path occupancy matrix and the selection projector:
 *     Incidence = 1^T · (O_P ⊙ S_{(r_0, c_0)}) · 1
 * - Word paths intersecting the keystone are filtered deterministically and immutably.
 */

import { hadamardProduct } from "../../matrix-engine/hadamard-product/index.ts";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import {
  KEYSTONE_COORDINATE,
  type MatrixCoordinate,
  type FlexibleCoordinate,
  type FilterKeystoneWordPathsParams,
  type FilterKeystoneWordPathsInput,
  type FilterKeystoneWordPathsResult,
} from "./filter-keystone-word-paths.types.ts";

/**
 * Normalizes any flexible coordinate representation into a canonical MatrixCoordinate { row, col }.
 * Defaults to the canonical Keystone coordinate (0, 2) if input is undefined or null.
 *
 * @param coord Flexible coordinate representation (MatrixCoordinate, tuple [row, col], or {r, c}).
 * @returns Canonical MatrixCoordinate { row, col }.
 */
export function normalizeKeystoneCoordinate(
  coord?: FlexibleCoordinate | null
): MatrixCoordinate {
  if (!coord) {
    return KEYSTONE_COORDINATE;
  }
  if (Array.isArray(coord)) {
    return Object.freeze({ row: coord[0], col: coord[1] });
  }
  if ("row" in coord && "col" in coord) {
    return Object.freeze({ row: coord.row, col: coord.col });
  }
  if ("r" in coord && "c" in coord) {
    return Object.freeze({ row: coord.r, col: coord.c });
  }
  return KEYSTONE_COORDINATE;
}

/**
 * Pure predicate checking whether a coordinate matches the target lattice coordinate.
 *
 * @param coord Flexible coordinate candidate from path trajectory.
 * @param target Normalized target coordinate to match against.
 * @returns True if coordinate coordinates match target; false otherwise.
 */
export function matchesCoordinate(
  coord: FlexibleCoordinate | undefined | null,
  target: MatrixCoordinate
): boolean {
  if (!coord) return false;
  if (Array.isArray(coord)) {
    return coord[0] === target.row && coord[1] === target.col;
  }
  if ("row" in coord && "col" in coord) {
    return coord.row === target.row && coord.col === target.col;
  }
  if ("r" in coord && "c" in coord) {
    return coord.r === target.row && coord.c === target.col;
  }
  return false;
}

/**
 * Constructs an elementary coordinate selection projector matrix S_{(r_0, c_0)} = e_{r_0} e_{c_0}^T.
 *
 * In the Matrix Multiplication Paradigm, this matrix operator satisfies:
 *   S_{i, j} = 1 if (i, j) == (r_0, c_0), else 0.
 *   1^T · S · 1 = 1.
 *
 * @param targetCoord Target lattice coordinate (defaults to Keystone (0, 2)).
 * @param rows Total grid rows (default 4).
 * @param cols Total grid columns (default 4).
 * @returns Immutable 2D elementary selection matrix.
 */
export function createCoordinateSelectionMatrix(
  targetCoord: MatrixCoordinate = KEYSTONE_COORDINATE,
  rows = 4,
  cols = 4
): readonly (readonly number[])[] {
  const matrix: number[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: number[] = [];
    for (let c = 0; c < cols; c++) {
      row.push(r === targetCoord.row && c === targetCoord.col ? 1 : 0);
    }
    matrix.push(row);
  }
  return Object.freeze(matrix.map((row) => Object.freeze(row)));
}

/**
 * Evaluates the incidence count of a word path at the keystone coordinate strictly
 * via Matrix Engine operations:
 *   Incidence = 1^T · (O_P ⊙ S_{(r_0, c_0)}) · 1
 *
 * @param path Word path object containing coordinate trajectory.
 * @param targetCoord Target keystone coordinate.
 * @returns Non-negative integer incidence count of path intersecting target.
 */
export function computePathKeystoneIncidence<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] }
>(path: T, targetCoord: MatrixCoordinate = KEYSTONE_COORDINATE): number {
  if (!path || !path.coordinates || !Array.isArray(path.coordinates)) {
    return 0;
  }

  // Construct 4x4 coordinate occupancy matrix O_P
  const occupancy: number[][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  for (const coord of path.coordinates) {
    const norm = normalizeKeystoneCoordinate(coord);
    if (norm.row >= 0 && norm.row < 4 && norm.col >= 0 && norm.col < 4) {
      occupancy[norm.row]![norm.col] = (occupancy[norm.row]![norm.col] ?? 0) + 1;
    }
  }

  // Elementary selection matrix S
  const selectionMatrix = createCoordinateSelectionMatrix(targetCoord, 4, 4);

  // Contraction via hadamardProduct and bilinearSum
  const intersected = hadamardProduct({
    a: occupancy,
    b: selectionMatrix,
  });

  const sumResult = bilinearSum({ matrix: intersected });
  return sumResult.total;
}

/**
 * Type guard determining whether the input conforms to the parameter object contract.
 */
function isParamsObject<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] }
>(
  input: FilterKeystoneWordPathsInput<T> | unknown
): input is FilterKeystoneWordPathsParams<T> {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "wordPaths" in input
  );
}

/**
 * Filters any list of word paths strictly to those intersecting the specified keystone coordinate.
 * Defaults to canonical Keystone coordinate (row 0, col 2) holding Tav (ת, 400).
 *
 * Supports dual invocation signatures:
 * - Positional arguments: `filterKeystoneWordPaths(wordPaths, keystoneCoord)`
 * - Parameter object: `filterKeystoneWordPaths({ wordPaths, keystoneCoord })`
 *
 * Strict invariants:
 * - Deterministic, pure function with zero side effects.
 * - Immutability: input arrays and objects are never mutated.
 * - Returns a fresh, deeply immutable array.
 *
 * @param input Word paths array or parameter object.
 * @param keystoneCoord Optional custom keystone coordinate (when using positional signature).
 * @returns Filtered immutable array of word paths intersecting the target coordinate.
 */
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] }
>(
  wordPaths: readonly T[],
  keystoneCoord?: FlexibleCoordinate
): FilterKeystoneWordPathsResult<T>;
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] }
>(
  params: FilterKeystoneWordPathsParams<T>
): FilterKeystoneWordPathsResult<T>;
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] }
>(
  input: FilterKeystoneWordPathsInput<T>,
  keystoneCoord?: FlexibleCoordinate
): FilterKeystoneWordPathsResult<T>;
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] }
>(
  input: FilterKeystoneWordPathsInput<T>,
  keystoneCoord?: FlexibleCoordinate
): FilterKeystoneWordPathsResult<T> {
  if (!input) {
    return Object.freeze([]);
  }

  let paths: readonly T[];
  let rawTarget: FlexibleCoordinate | undefined;

  if (isParamsObject(input)) {
    paths = input.wordPaths;
    rawTarget = input.keystoneCoord;
  } else if (Array.isArray(input)) {
    paths = input;
    rawTarget = keystoneCoord;
  } else {
    return Object.freeze([]);
  }

  if (!paths || !Array.isArray(paths) || paths.length === 0) {
    return Object.freeze([]);
  }

  const target = normalizeKeystoneCoordinate(rawTarget);

  const filtered: T[] = [];

  for (let i = 0; i < paths.length; i++) {
    const item = paths[i];
    if (!item || typeof item !== "object") {
      continue;
    }

    const coords = item.coordinates;
    if (!coords || !Array.isArray(coords) || coords.length === 0) {
      continue;
    }

    let intersects = false;
    for (let c = 0; c < coords.length; c++) {
      if (matchesCoordinate(coords[c], target)) {
        intersects = true;
        break;
      }
    }

    if (intersects) {
      filtered.push(item);
    }
  }

  return Object.freeze(filtered);
}
