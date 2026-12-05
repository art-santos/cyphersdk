import type { TraceParams, TraceResult } from "./trace-operator.types.ts";

/**
 * Pure deterministic traceOperator component (Main Diagonal Trace Invariant Tr(M)).
 * Computes the main diagonal trace: Tr(M) = \sum_{i=0}^{n-1} M_{i,i}.
 *
 * Invariants:
 * - Empty matrix returns `{ trace: 0, diagonal: [] }`.
 * - Requires a strictly square, non-ragged matrix (rows === cols for all rows).
 * - Read-only input, returns fresh arrays.
 */
export function traceOperator(params: TraceParams): TraceResult {
  const { matrix } = params;

  if (matrix.length === 0) {
    return {
      trace: 0,
      diagonal: [],
    };
  }

  const n = matrix.length;

  for (let i = 0; i < n; i++) {
    const row = matrix[i];
    if (row === undefined || row.length !== n) {
      const actualCols = row === undefined ? 0 : row.length;
      throw new Error(
        `Matrix is not square or is ragged: expected ${n} columns for row ${i}, but got ${actualCols}`
      );
    }
  }

  const diagonal: number[] = [];
  let trace = 0;

  for (let i = 0; i < n; i++) {
    const row = matrix[i];
    if (row === undefined) {
      throw new Error(`Row ${i} is unexpectedly undefined`);
    }
    const val = row[i];
    if (val === undefined) {
      throw new Error(`Matrix entry at (${i}, ${i}) is undefined`);
    }
    diagonal.push(val);
    trace += val;
  }

  return {
    trace,
    diagonal,
  };
}
