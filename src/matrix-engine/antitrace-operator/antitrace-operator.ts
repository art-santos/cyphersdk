import type { AntiTraceParams, AntiTraceResult } from "./antitrace-operator.types.ts";

/**
 * Pure deterministic antitraceOperator component (Anti-Diagonal Trace Invariant Tr(M · J)).
 * Computes the anti-diagonal trace: AntiTr(M) = Tr(M · J_n) = \sum_{i=0}^{n-1} M_{i, n-1-i}.
 *
 * Invariants:
 * - Empty matrix returns `{ antitrace: 0, antidiagonal: [] }`.
 * - Requires a strictly square, non-ragged matrix (rows === cols for all rows).
 * - Anti-diagonal is M_{i, n-1-i}.
 * - Read-only input, returns fresh arrays.
 */
export function antitraceOperator(params: AntiTraceParams): AntiTraceResult {
  const { matrix } = params;

  if (matrix.length === 0) {
    return {
      antitrace: 0,
      antidiagonal: [],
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

  const antidiagonal: number[] = [];
  let antitrace = 0;

  for (let i = 0; i < n; i++) {
    const row = matrix[i];
    if (row === undefined) {
      throw new Error(`Row ${i} is unexpectedly undefined`);
    }
    const colIndex = n - 1 - i;
    const val = row[colIndex];
    if (val === undefined) {
      throw new Error(`Matrix entry at (${i}, ${colIndex}) is undefined`);
    }
    antidiagonal.push(val);
    antitrace += val;
  }

  return {
    antitrace,
    antidiagonal,
  };
}
