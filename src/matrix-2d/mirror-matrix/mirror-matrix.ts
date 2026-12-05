/**
 * Universal Linguistic Matrix Model (ULMM) - 2D Matrix Mirror Reflection
 *
 * Implements planar 2D matrix reflection strictly adhering to the
 * Matrix Multiplication Paradigm:
 * - "horizontal": Column reversal (LTR -> RTL Semitic alignment) via post-multiplication M · J_c
 * - "vertical": Row reversal via pre-multiplication J_r · M
 * - "both": Centrosymmetric 180° rotation via J_r · M · J_c
 * - "none": Identity operator returning an isometric fresh copy of M
 *
 * For numeric matrices with axis !== "none", delegates to the pure exchange operator
 * `permutationExchange` from `geometry/src/matrix-engine/permutation-exchange/`.
 * For generic types T, performs exact row/column reversals preserving immutability.
 */

import { permutationExchange } from "../../matrix-engine/permutation-exchange/index.ts";
import type {
  MirrorMatrixAxis,
  MirrorMatrixParams,
  MirrorMatrixResult,
} from "./mirror-matrix.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isParamsObject<T>(
  input: readonly (readonly T[])[] | MirrorMatrixParams<T>
): input is MirrorMatrixParams<T> {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "matrix" in input
  );
}

/**
 * Type guard for MirrorMatrixAxis.
 */
function isValidAxis(axis: unknown): axis is MirrorMatrixAxis {
  return (
    axis === "horizontal" ||
    axis === "vertical" ||
    axis === "both" ||
    axis === "none"
  );
}

/**
 * Type guard determining whether every element of a 2D matrix is a number.
 */
function isNumericMatrix(
  matrix: readonly (readonly unknown[])[]
): matrix is readonly (readonly number[])[] {
  if (matrix.length === 0) {
    return false;
  }
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    if (row === undefined || row.length === 0) {
      return false;
    }
    for (let c = 0; c < row.length; c++) {
      if (typeof row[c] !== "number") {
        return false;
      }
    }
  }
  return true;
}

/**
 * Helper checking whether a 2D matrix is non-empty and rectangular (all rows equal length).
 */
function isRectangularMatrix<T>(
  matrix: readonly (readonly T[])[]
): boolean {
  if (matrix.length === 0) {
    return true;
  }
  const firstRow = matrix[0];
  if (firstRow === undefined) {
    return false;
  }
  const cols = firstRow.length;
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r];
    if (row === undefined || row.length !== cols) {
      return false;
    }
  }
  return true;
}

/**
 * Pure row and column reversal for generic 2D matrices.
 */
function mirrorGenericMatrix<T>(
  matrix: readonly (readonly T[])[],
  axis: MirrorMatrixAxis
): T[][] {
  const numRows = matrix.length;
  if (numRows === 0) {
    return [];
  }

  if (axis === "none") {
    return matrix.map(row => [...row]);
  }

  const rowsToIterate =
    axis === "vertical" || axis === "both"
      ? [...matrix].reverse()
      : matrix;

  const shouldReverseCols = axis === "horizontal" || axis === "both";

  return rowsToIterate.map(row =>
    shouldReverseCols ? [...row].reverse() : [...row]
  );
}

/**
 * Mirrors a 2D matrix along the chosen reflection axis.
 *
 * Mathematical Invariants:
 * - Grand Total Conservation: \sum M_{i,j} is invariant across all reflection axes.
 * - Corner Sum Conservation: Corner cells sum to 1690 across permutations on 4x4 Keystone.
 * - Involution Property: Dual reflection along any single axis is self-inverse: M · J · J = M.
 * - Anti-Diagonal Invariant: Tr(M · J_4) = AntiTr(M).
 *
 * @param matrix 2D planar matrix to mirror.
 * @param axis Reflection axis: "horizontal" (default), "vertical", "both", or "none".
 * @returns Fresh 2D matrix with rows/columns reflected.
 */
export function mirrorMatrix<T>(
  matrix: readonly (readonly T[])[],
  axis?: MirrorMatrixAxis
): T[][];

/**
 * Mirrors a 2D matrix along the chosen reflection axis via parameter contract.
 *
 * @param params Object containing matrix and optional axis.
 * @returns Fresh 2D matrix with rows/columns reflected.
 */
export function mirrorMatrix<T>(
  params: MirrorMatrixParams<T>
): T[][];

/**
 * Implementation of mirrorMatrix supporting dual calling conventions.
 */
export function mirrorMatrix<T>(
  matrixOrParams: readonly (readonly T[])[] | MirrorMatrixParams<T>,
  axisParam?: MirrorMatrixAxis
): T[][] {
  let matrix: readonly (readonly T[])[];
  let axis: MirrorMatrixAxis;

  if (isParamsObject(matrixOrParams)) {
    matrix = matrixOrParams.matrix;
    axis = matrixOrParams.axis ?? "horizontal";
  } else {
    matrix = matrixOrParams;
    axis = axisParam ?? "horizontal";
  }

  if (!Array.isArray(matrix)) {
    throw new Error("Invalid matrix: expected 2D array.");
  }

  if (!isValidAxis(axis)) {
    throw new Error(
      `Invalid axis: "${String(axis)}". Expected "horizontal", "vertical", "both", or "none".`
    );
  }

  if (matrix.length === 0) {
    return [];
  }

  if (axis === "none") {
    return matrix.map(row => [...row]);
  }

  // Delegate rectangular numeric matrices to the permutation-exchange engine operator
  if (isNumericMatrix(matrix) && isRectangularMatrix(matrix)) {
    const exchangeResult = permutationExchange({
      matrix,
      axis,
    });
    return exchangeResult.map(row => [...row]) as unknown as MirrorMatrixResult<T>;
  }

  return mirrorGenericMatrix(matrix, axis);
}
