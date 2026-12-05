import type { MatrixVectorMultiplyParams } from "./matrix-vector-multiply.types.ts";

export function matrixVectorMultiply(params: MatrixVectorMultiplyParams): readonly number[] {
  const { matrix, vector, mode = "matrix-vector" } = params;
  if (matrix.length === 0) return [];
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;

  if (mode === "matrix-vector") {
    if (vector.length !== cols) {
      throw new Error(`Dimension mismatch: matrix has ${cols} columns but vector has length ${vector.length}`);
    }
    const result: number[] = [];
    for (let r = 0; r < rows; r++) {
      let dot = 0;
      const row = matrix[r]!;
      for (let c = 0; c < cols; c++) {
        dot += (row[c] ?? 0) * (vector[c] ?? 0);
      }
      result.push(dot);
    }
    return result;
  } else {
    // vector-matrix (v^T * M)
    if (vector.length !== rows) {
      throw new Error(`Dimension mismatch: vector has length ${vector.length} but matrix has ${rows} rows`);
    }
    const result: number[] = [];
    for (let c = 0; c < cols; c++) {
      let dot = 0;
      for (let r = 0; r < rows; r++) {
        dot += (vector[r] ?? 0) * (matrix[r]![c] ?? 0);
      }
      result.push(dot);
    }
    return result;
  }
}
