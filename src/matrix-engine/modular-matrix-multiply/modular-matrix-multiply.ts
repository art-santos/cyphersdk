import type {
  ModularMatrixMultiplyParams,
  ModularMatrixMultiplyResult,
} from "./modular-matrix-multiply.types.ts";

/**
 * Pure deterministic Modular Matrix Multiplication operator:
 * C = (A · B) mod m
 *
 * Multiplies two matrices A (m × k) and B (k × n) over the modular ring ℤ/mℤ.
 * All intermediate dot products are reduced strictly into the canonical residue system [0, m - 1].
 *
 * Mathematical Invariants:
 * - Closure: Every element c_{i, j} satisfies 0 <= c_{i, j} < m.
 * - Identity: (A · I) mod m === (I · A) mod m === A mod m.
 * - Associativity: ((A · B) mod m · C) mod m === (A · ((B · C) mod m)) mod m.
 * - Non-negative wrapping: Negative values wrap canonically via ((val % m) + m) % m.
 *
 * @param params Object containing matrices `a`, `b`, and positive integer `modulus`.
 * @returns Fresh 2D matrix representing the modular matrix product.
 * @throws Error if modulus <= 1, non-integer, or non-finite.
 * @throws Error if matrix inner dimensions mismatch or either matrix is ragged.
 */
export function modularMatrixMultiply(
  params: ModularMatrixMultiplyParams
): ModularMatrixMultiplyResult {
  const { a, b, modulus } = params;

  if (!Number.isFinite(modulus) || !Number.isInteger(modulus) || modulus <= 1) {
    throw new Error(
      `Invalid modulus: modulus must be a finite integer strictly greater than 1, received ${modulus}.`
    );
  }

  const rowsA = a.length;
  const rowsB = b.length;

  if (rowsA === 0 && rowsB === 0) {
    return [];
  }

  if (rowsA === 0 || rowsB === 0) {
    throw new Error(
      `Matrix dimension mismatch: cannot multiply matrix with ${rowsA} rows by matrix with ${rowsB} rows.`
    );
  }

  const firstRowA = a[0];
  const firstRowB = b[0];

  if (!firstRowA || !firstRowB) {
    throw new Error(
      "Ragged or irregular matrix: undefined row detected. Dimension mismatch."
    );
  }

  const colsA = firstRowA.length;
  const colsB = firstRowB.length;

  for (let r = 0; r < rowsA; r++) {
    const row = a[r];
    if (!row || row.length !== colsA) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix A is ragged: row ${r} has ${actualCols} columns, expected ${colsA}. Dimension mismatch.`
      );
    }
  }

  for (let r = 0; r < rowsB; r++) {
    const row = b[r];
    if (!row || row.length !== colsB) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix B is ragged: row ${r} has ${actualCols} columns, expected ${colsB}. Dimension mismatch.`
      );
    }
  }

  if (colsA !== rowsB) {
    throw new Error(
      `Matrix dimension mismatch: columns of matrix A (${colsA}) do not match rows of matrix B (${rowsB}).`
    );
  }

  const result: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const rowA = a[r]!;
    const newRow: number[] = [];
    for (let c = 0; c < colsB; c++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += rowA[k]! * b[k]![c]!;
      }
      const val = ((sum % modulus) + modulus) % modulus;
      newRow.push(val === 0 ? 0 : val);
    }
    result.push(newRow);
  }

  return result;
}
