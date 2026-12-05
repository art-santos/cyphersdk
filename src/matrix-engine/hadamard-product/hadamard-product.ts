import type {
  HadamardProductParams,
  HadamardProductResult,
} from "./hadamard-product.types.ts";

/**
 * Pure deterministic Hadamard Product operator (A ⊙ B).
 * Computes element-wise matrix multiplication:
 * (A ⊙ B)_{i, j} = A_{i, j} · B_{i, j}
 *
 * Mathematical Invariants:
 * - Commutativity: A ⊙ B = B ⊙ A
 * - Identity: A ⊙ J = A (where J is the all-ones matrix)
 * - Zero Element: A ⊙ 0 = 0
 * - Associativity: (A ⊙ B) ⊙ C = A ⊙ (B ⊙ C)
 * - Distributivity over addition: A ⊙ (B + C) = (A ⊙ B) + (A ⊙ C)
 * - Temple Projectors: \Pi_wall ⊙ \Pi_wall = \Pi_wall, \Pi_throne ⊙ \Pi_throne = \Pi_throne, \Pi_wall ⊙ \Pi_throne = 0
 *
 * @param params Object containing matrices `a` and `b`.
 * @returns Fresh 2D matrix representing element-wise product.
 * @throws Error if dimensions mismatch or if either matrix is ragged.
 */
export function hadamardProduct(
  params: HadamardProductParams
): HadamardProductResult {
  const { a, b } = params;

  const rowsA = a.length;
  const rowsB = b.length;

  if (rowsA !== rowsB) {
    throw new Error(
      `Matrix dimension mismatch: row count mismatch (${rowsA} rows vs ${rowsB} rows)`
    );
  }

  if (rowsA === 0) {
    return [];
  }

  const firstRowA = a[0];
  const firstRowB = b[0];

  if (firstRowA === undefined || firstRowB === undefined) {
    throw new Error("Matrix row is undefined. Irregular matrix dimension mismatch.");
  }

  const colsA = firstRowA.length;
  const colsB = firstRowB.length;

  for (let r = 0; r < rowsA; r++) {
    const rowA = a[r];
    if (rowA === undefined || rowA.length !== colsA) {
      const actualCols = rowA === undefined ? 0 : rowA.length;
      throw new Error(
        `Matrix A is ragged: row ${r} has ${actualCols} columns, expected ${colsA}. Irregular matrix dimension mismatch.`
      );
    }
  }

  for (let r = 0; r < rowsB; r++) {
    const rowB = b[r];
    if (rowB === undefined || rowB.length !== colsB) {
      const actualCols = rowB === undefined ? 0 : rowB.length;
      throw new Error(
        `Matrix B is ragged: row ${r} has ${actualCols} columns, expected ${colsB}. Irregular matrix dimension mismatch.`
      );
    }
  }

  if (colsA !== colsB) {
    throw new Error(
      `Matrix dimension mismatch: column count mismatch (${colsA} columns vs ${colsB} columns)`
    );
  }

  if (colsA === 0) {
    return Array.from({ length: rowsA }, () => []);
  }

  const result: number[][] = new Array(rowsA);
  for (let r = 0; r < rowsA; r++) {
    const rowA = a[r]!;
    const rowB = b[r]!;
    const row: number[] = new Array(colsA);
    for (let c = 0; c < colsA; c++) {
      const prod = rowA[c]! * rowB[c]!;
      row[c] = prod === 0 ? 0 : prod;
    }
    result[r] = row;
  }

  return result;
}
