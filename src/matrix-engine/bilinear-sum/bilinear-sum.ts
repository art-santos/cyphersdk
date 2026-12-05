import { matrixVectorMultiply } from "../matrix-vector-multiply/index.ts";
import type { BilinearSumParams, BilinearSumResult } from "./bilinear-sum.types.ts";

/**
 * Pure deterministic bilinearSum operator (Grand Total Invariant Operator).
 * Strictly adheres to the Matrix Multiplication Paradigm:
 * - Row sums via M · 1
 * - Column sums via 1^T · M
 * - Bilinear form via w_r^T · M · w_c (defaulting to 1^T · M · 1)
 */
export function bilinearSum(params: BilinearSumParams): BilinearSumResult {
  const { matrix, rowWeights, colWeights } = params;

  if (matrix.length === 0 || matrix[0] === undefined || matrix[0].length === 0) {
    return {
      total: 0,
      rowSums: [],
      colSums: [],
    };
  }

  const rows = matrix.length;
  const cols = matrix[0].length;

  for (let r = 0; r < rows; r++) {
    if (matrix[r]?.length !== cols) {
      throw new Error(`Matrix is irregular: row ${r} has length ${matrix[r]?.length} but expected ${cols}`);
    }
  }

  if (rowWeights !== undefined && rowWeights.length !== rows) {
    throw new Error(`Dimension mismatch: rowWeights length (${rowWeights.length}) does not match matrix rows (${rows})`);
  }

  if (colWeights !== undefined && colWeights.length !== cols) {
    throw new Error(`Dimension mismatch: colWeights length (${colWeights.length}) does not match matrix columns (${cols})`);
  }

  const onesCols: readonly number[] = Array.from({ length: cols }, () => 1);
  const onesRows: readonly number[] = Array.from({ length: rows }, () => 1);

  // Row sums: M · 1
  const rowSums = matrixVectorMultiply({
    matrix,
    vector: onesCols,
    mode: "matrix-vector",
  });

  // Column sums: 1^T · M
  const colSums = matrixVectorMultiply({
    matrix,
    vector: onesRows,
    mode: "vector-matrix",
  });

  // Bilinear form: w_r^T · M · w_c
  const effectiveColWeights = colWeights ?? onesCols;
  const effectiveRowWeights = rowWeights ?? onesRows;

  // Intermediate contraction: M · w_c
  const weightedRows = colWeights !== undefined
    ? matrixVectorMultiply({
        matrix,
        vector: effectiveColWeights,
        mode: "matrix-vector",
      })
    : rowSums;

  // Final scalar contraction: w_r^T · (M · w_c)
  const totalResult = matrixVectorMultiply({
    matrix: [effectiveRowWeights],
    vector: weightedRows,
    mode: "matrix-vector",
  });

  const total = totalResult[0] ?? 0;

  return {
    total,
    rowSums,
    colSums,
  };
}
