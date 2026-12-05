import type { Matrix2D, MatrixMultiplyParams } from "./matrix-multiply.types.ts";

export function matrixMultiply(params: MatrixMultiplyParams): Matrix2D<number> {
  const { a, b } = params;
  if (a.length === 0 || b.length === 0) {
    return [];
  }
  const rowsA = a.length;
  const colsA = a[0]?.length ?? 0;
  const rowsB = b.length;
  const colsB = b[0]?.length ?? 0;

  if (colsA !== rowsB) {
    throw new Error(`Matrix dimension mismatch: cannot multiply (${rowsA}x${colsA}) and (${rowsB}x${colsB})`);
  }

  const result: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const row: number[] = [];
    const rowA = a[r]!;
    for (let c = 0; c < colsB; c++) {
      let dot = 0;
      for (let k = 0; k < colsA; k++) {
        dot += (rowA[k] ?? 0) * (b[k]![c] ?? 0);
      }
      row.push(dot);
    }
    result.push(row);
  }

  return result;
}
