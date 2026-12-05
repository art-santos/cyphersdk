import type { GridData } from "../../core/grid/grid.types.ts";
import { MatrixDimensionError, InvalidModulusError } from "../../domain/errors/index.ts";
import type { MatrixMultiplyOptions, MatrixMultiplierFn } from "./matrix-multiplier.types.ts";

/**
 * Computes standard linear or modular ring matrix multiplication:
 *
 * $$C = (A \cdot B) \pmod m$$
 *
 * Multiplies left matrix $A$ of dimension $m \times p$ with right matrix $B$ of dimension $p \times n$,
 * yielding a deep-frozen product matrix $C$ of dimension $m \times n$.
 *
 * ### Mathematical Definition
 * For each coordinate $(i, j) \in [0, m - 1] \times [0, n - 1]$, the cell value is defined as the inner dot product:
 *
 * $$C_{i,j} = \sum_{k=0}^{p-1} A_{i,k} \cdot B_{k,j}$$
 *
 * When an optional modulus $m \ge 1$ is supplied (such as $m = 22$ for the canonical Hebrew alphabet ring
 * $\mathbb{Z}/22\mathbb{Z}$), intermediate sums are mapped into the standard residue range $[0, m - 1]$
 * using safe Euclidean modular reduction:
 *
 * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
 *
 * This safe reduction guarantees correct non-negative results for negative operands and negative linear combinations.
 *
 * ### Algorithmic Complexity
 * - **Time Complexity:** $O(m \cdot p \cdot n)$ arithmetic operations.
 * - **Space Complexity:** $O(m \cdot n)$ memory allocation for the resulting deep-frozen matrix.
 *
 * ### Developer Experience (DevEx) Guarantees
 * - **Inner Dimension Verification:** Throws {@link MatrixDimensionError} if $\text{cols}(A) \ne \text{rows}(B)$ or if matrices are irregular/ragged.
 * - **Modulus Verification:** Throws {@link InvalidModulusError} if `options.modulus` is non-positive or non-integer.
 * - **Deep Immutability:** Both the outer array and every inner row vector are frozen with `Object.freeze()`.
 *
 * @param a - Left multiplicand matrix of dimension $m \times p$
 * @param b - Right multiplicand matrix of dimension $p \times n$
 * @param options - Optional configuration specifying modular ring arithmetic
 * @returns Deep-frozen $m \times n$ product matrix
 * @throws {MatrixDimensionError} When dimensions mismatch ($\text{cols}(A) \ne \text{rows}(B)$) or matrices are ragged/empty
 * @throws {InvalidModulusError} When modulus is not a positive finite integer
 *
 * @example
 * ```typescript
 * import { multiplyMatrices } from "./matrix-multiplier.ts";
 *
 * // 1. Standard linear matrix multiplication (Lo Shu magic square * identity)
 * const magicSquare = [
 *   [8, 1, 6],
 *   [3, 5, 7],
 *   [4, 9, 2]
 * ];
 * const identity = [
 *   [1, 0, 0],
 *   [0, 1, 0],
 *   [0, 0, 1]
 * ];
 * const product = multiplyMatrices(magicSquare, identity);
 * // Returns deeply frozen [[8, 1, 6], [3, 5, 7], [4, 9, 2]]
 *
 * // 2. Modular multiplication over Ring Z/22Z
 * const modularProduct = multiplyMatrices(magicSquare, magicSquare, { modulus: 22 });
 * // All elements in [0, 21]
 * ```
 */
export const multiplyMatrices: MatrixMultiplierFn = (
  a: GridData,
  b: GridData,
  options?: MatrixMultiplyOptions
): GridData => {
  if (!Array.isArray(a) || a.length === 0) {
    throw new MatrixDimensionError({
      message: "Left matrix A must not be empty",
      expectedRows: 1,
      actualRows: 0,
    });
  }

  if (!Array.isArray(b) || b.length === 0) {
    throw new MatrixDimensionError({
      message: "Right matrix B must not be empty",
      expectedRows: 1,
      actualRows: 0,
    });
  }

  const rowsA = a.length;
  const firstRowA = a[0];
  if (!Array.isArray(firstRowA) || firstRowA.length === 0) {
    throw new MatrixDimensionError({
      message: "Left matrix A has empty row at index 0",
      expectedCols: 1,
      actualCols: 0,
    });
  }

  const colsA = firstRowA.length;
  for (let r = 0; r < rowsA; r++) {
    const row = a[r];
    if (!Array.isArray(row) || row.length !== colsA) {
      throw new MatrixDimensionError({
        message: `Left matrix A is ragged at row ${r}: expected ${colsA} columns, received ${row?.length ?? 0}`,
        expectedCols: colsA,
        actualCols: row?.length ?? 0,
      });
    }
    for (let c = 0; c < colsA; c++) {
      const val = row[c];
      if (typeof val !== "number" || !Number.isFinite(val)) {
        throw new MatrixDimensionError({
          message: `Left matrix A contains non-finite number at (${r}, ${c}): ${String(val)}`,
          expectedRows: rowsA,
          actualRows: rowsA,
        });
      }
    }
  }

  const rowsB = b.length;
  const firstRowB = b[0];
  if (!Array.isArray(firstRowB) || firstRowB.length === 0) {
    throw new MatrixDimensionError({
      message: "Right matrix B has empty row at index 0",
      expectedCols: 1,
      actualCols: 0,
    });
  }

  const colsB = firstRowB.length;
  for (let r = 0; r < rowsB; r++) {
    const row = b[r];
    if (!Array.isArray(row) || row.length !== colsB) {
      throw new MatrixDimensionError({
        message: `Right matrix B is ragged at row ${r}: expected ${colsB} columns, received ${row?.length ?? 0}`,
        expectedCols: colsB,
        actualCols: row?.length ?? 0,
      });
    }
    for (let c = 0; c < colsB; c++) {
      const val = row[c];
      if (typeof val !== "number" || !Number.isFinite(val)) {
        throw new MatrixDimensionError({
          message: `Right matrix B contains non-finite number at (${r}, ${c}): ${String(val)}`,
          expectedRows: rowsB,
          actualRows: rowsB,
        });
      }
    }
  }

  if (colsA !== rowsB) {
    throw new MatrixDimensionError({
      message: `Matrix multiplication dimension mismatch: cols(A)=${colsA} does not match rows(B)=${rowsB}`,
      expectedRows: colsA,
      actualRows: rowsB,
      expectedCols: colsA,
      actualCols: colsB,
    });
  }

  const modulus = options?.modulus;
  if (modulus !== undefined) {
    if (typeof modulus !== "number" || !Number.isFinite(modulus) || !Number.isInteger(modulus) || modulus <= 0) {
      throw new InvalidModulusError({
        message: `Invalid modulus: modulus must be a positive integer, received ${modulus}`,
        modulus: typeof modulus === "number" ? modulus : 0,
      });
    }
  }

  const productMatrix: (readonly number[])[] = [];

  for (let i = 0; i < rowsA; i++) {
    const rowA = a[i]!;
    const productRow: number[] = new Array(colsB);

    for (let j = 0; j < colsB; j++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += rowA[k]! * b[k]![j]!;
      }

      if (modulus !== undefined) {
        const rem = ((sum % modulus) + modulus) % modulus;
        productRow[j] = rem === 0 ? 0 : rem;
      } else {
        productRow[j] = sum;
      }
    }

    productMatrix.push(Object.freeze(productRow));
  }

  return Object.freeze(productMatrix);
};
