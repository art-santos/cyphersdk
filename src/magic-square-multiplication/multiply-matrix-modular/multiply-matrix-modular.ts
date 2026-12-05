import type {
  MultiplyMatrixModularParams,
  MultiplyMatrixModularResult,
} from "./multiply-matrix-modular.types.ts";

/**
 * Pure, side-effect-free Modular Matrix Multiplication operator:
 * C = (A · B) mod m
 *
 * Multiplies two matrices A (m × k) and B (k × n) over the modular integer ring ℤ/mℤ.
 * All intermediate dot products are canonicalized into the non-negative residue range [0, m - 1].
 * Returns deeply frozen immutable structures.
 *
 * Mathematical Invariants:
 * - Closure: Every element c_{i, j} satisfies 0 <= c_{i, j} < m.
 * - Non-negative wrapping: Negative values wrap canonically via ((val % m) + m) % m.
 * - Identity key: (A · I) mod m ≡ (I · A) mod m ≡ A mod m.
 * - Associativity: ((A · B) · C) mod m ≡ (A · (B · C)) mod m.
 * - Asymmetry: In general, (A · B) mod m !== (B · A) mod m.
 *
 * @param params Object containing matrices `a`, `b`, and positive integer `modulus`.
 * @returns Deeply frozen MultiplyMatrixModularResult containing the product matrix, modulus, rows, and cols.
 * @throws Error if modulus <= 0, non-integer, or non-finite.
 * @throws Error if matrices are ragged / irregular.
 * @throws Error if matrix inner dimensions mismatch.
 */
export function multiplyMatrixModular(
  params: MultiplyMatrixModularParams
): MultiplyMatrixModularResult {
  const { a, b, modulus } = params;

  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus <= 0
  ) {
    throw new Error(
      `Invalid modulus: modulus must be a finite integer strictly greater than 0, received ${modulus}.`
    );
  }

  const rowsA = a.length;
  const rowsB = b.length;

  if (rowsA === 0 && rowsB === 0) {
    return Object.freeze({
      matrix: Object.freeze([]),
      modulus,
      rows: 0,
      cols: 0,
    });
  }

  if (rowsA === 0 || rowsB === 0) {
    throw new Error(
      `Matrix dimension mismatch: cannot multiply matrix with ${rowsA} rows by matrix with ${rowsB} rows.`
    );
  }

  const firstRowA = a[0];
  const firstRowB = b[0];

  if (!firstRowA || firstRowA.length === 0) {
    throw new Error(
      "Matrix A is ragged or irregular: row 0 is empty or undefined. Dimension mismatch."
    );
  }

  if (!firstRowB || firstRowB.length === 0) {
    throw new Error(
      "Matrix B is ragged or irregular: row 0 is empty or undefined. Dimension mismatch."
    );
  }

  const colsA = firstRowA.length;
  const colsB = firstRowB.length;

  for (let r = 0; r < rowsA; r++) {
    const row = a[r];
    if (!row || row.length === 0 || row.length !== colsA) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix A is ragged or irregular: row ${r} has length ${actualCols}, expected ${colsA}. Dimension mismatch.`
      );
    }
  }

  for (let r = 0; r < rowsB; r++) {
    const row = b[r];
    if (!row || row.length === 0 || row.length !== colsB) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix B is ragged or irregular: row ${r} has length ${actualCols}, expected ${colsB}. Dimension mismatch.`
      );
    }
  }

  if (colsA !== rowsB) {
    throw new Error(
      `Matrix dimension mismatch: columns of matrix A (${colsA}) do not match rows of matrix B (${rowsB}).`
    );
  }

  const matrix: (readonly number[])[] = [];
  for (let r = 0; r < rowsA; r++) {
    const rowA = a[r]!;
    const newRow: number[] = new Array(colsB);
    for (let c = 0; c < colsB; c++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += rowA[k]! * b[k]![c]!;
      }
      const rem = ((sum % modulus) + modulus) % modulus;
      newRow[c] = (rem === 0 ? 0 : rem) + 0;
    }
    matrix.push(Object.freeze(newRow));
  }

  return Object.freeze({
    matrix: Object.freeze(matrix),
    modulus,
    rows: rowsA,
    cols: colsB,
  });
}
