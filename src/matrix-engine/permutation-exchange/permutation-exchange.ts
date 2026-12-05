import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";
import { matrixMultiply } from "../matrix-multiply/matrix-multiply.ts";
import type {
  PermutationExchangeAxis,
  PermutationExchangeParams,
  PermutationExchangeResult,
} from "./permutation-exchange.types.ts";

/**
 * Pure helper to construct an n x n exchange (anti-diagonal permutation) matrix J_n:
 * (J_n)_{i, j} = 1 if i + j = n - 1, else 0.
 *
 * Properties:
 * - Symmetric: J_n^T = J_n
 * - Involutory: J_n^2 = I_n
 * - Orthogonal: J_n^{-1} = J_n^T = J_n
 */
export function createExchangeMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r + c === n - 1 ? 1 : 0))
  );
}

/**
 * Type guard for PermutationExchangeAxis.
 */
function isValidAxis(axis: unknown): axis is PermutationExchangeAxis {
  return axis === "horizontal" || axis === "vertical" || axis === "both";
}

/**
 * Pure permutation exchange operator (J_n operator).
 * Performs horizontal reflection (M · J_n), vertical flip (J_m · M),
 * or both / 180° rotation (J_m · M · J_n) strictly via the Matrix Multiplication Paradigm.
 *
 * Mathematical Invariants:
 * - Grand Total Conservation: \sum M_{i,j} is invariant under all permutations (3916 on Keystone).
 * - Corner Sum Conservation: Corner elements sum to 1690 across permutations.
 * - Involutory Property: Permutation exchange is self-inverse (J_n^2 = I_n).
 * - Anti-Diagonal Invariant: Tr(M · J_4) = AntiTr(M) = 92.
 *
 * @param params Object containing matrix and exchange axis.
 * @returns Fresh 2D matrix representing transformed result.
 * @throws Error if axis is invalid or if matrix is ragged.
 */
export function permutationExchange(
  params: PermutationExchangeParams
): PermutationExchangeResult {
  const { matrix, axis } = params;

  if (!isValidAxis(axis)) {
    throw new Error(
      `Invalid axis: "${String(axis)}". Expected "horizontal", "vertical", or "both".`
    );
  }

  const numRows = matrix.length;
  if (numRows === 0) {
    return [];
  }

  const firstRow = matrix[0];
  if (firstRow === undefined) {
    return [];
  }

  const numCols = firstRow.length;

  for (let r = 0; r < numRows; r++) {
    const row = matrix[r];
    if (row === undefined || row.length !== numCols) {
      const actualCols = row === undefined ? 0 : row.length;
      throw new Error(
        `Matrix is ragged: row ${r} has ${actualCols} columns, expected ${numCols}. Dimension mismatch.`
      );
    }
  }

  if (numCols === 0) {
    return matrix.map(row => [...row]);
  }

  switch (axis) {
    case "horizontal": {
      const jCols = createExchangeMatrix(numCols);
      return matrixMultiply({ a: matrix, b: jCols });
    }
    case "vertical": {
      const jRows = createExchangeMatrix(numRows);
      return matrixMultiply({ a: jRows, b: matrix });
    }
    case "both": {
      const jRows = createExchangeMatrix(numRows);
      const jCols = createExchangeMatrix(numCols);
      const intermediate = matrixMultiply({ a: jRows, b: matrix });
      return matrixMultiply({ a: intermediate, b: jCols });
    }
  }
}

