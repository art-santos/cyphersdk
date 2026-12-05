import { Effect } from "effect";
import { MatrixDimensionError } from "../../errors/index.ts";
import type { Matrix2D, MatrixAxiomOptions } from "./verify-matrix-axiom.types.ts";

/**
 * Verifies that an arbitrary input satisfies mathematical matrix axioms:
 * 1. Rectangular structure: $M \in \mathbb{R}^{m \times n}$ with uniform row lengths $n$.
 * 2. Non-emptiness: $m \ge \text{minRows} \ge 1$ and $n \ge \text{minCols} \ge 1$.
 * 3. Finite numerical cells: $\forall i, j: M_{i,j} \in \mathbb{R} \setminus \{\text{NaN}, \pm\infty\}$.
 * 4. Optional squareness constraint: $m = n$ when `{ square: true }`.
 *
 * Mathematical Ring Constraints:
 * If cells represent alphabet indices in @geometry/matrix-sdk, values map to Ring $\mathbb{Z}/22\mathbb{Z}$
 * via residue formula $((n \pmod{22}) + 22) \pmod{22}$.
 *
 * Complexity:
 * - Time Complexity: $O(m \cdot n)$ where $m$ is row count and $n$ is column count.
 * - Space Complexity: $O(m \cdot n)$ to allocate and freeze the immutable matrix copy.
 *
 * @param matrix The candidate matrix input to validate.
 * @param options Optional dimensions and squareness constraints.
 * @returns An Effect yielding a deeply frozen `Matrix2D`, or failing with `MatrixDimensionError`.
 *
 * @example
 * ```typescript
 * import { Effect } from "effect";
 * import { verifyMatrixAxiom } from "./verify-matrix-axiom.ts";
 *
 * const program = verifyMatrixAxiom([[1, 2], [3, 4]], { square: true });
 * const result = Effect.runSync(program);
 * // returns readonly [readonly [1, 2], readonly [3, 4]]
 * ```
 */
export const verifyMatrixAxiom = (
  matrix: unknown,
  options?: MatrixAxiomOptions
): Effect.Effect<Matrix2D, MatrixDimensionError> =>
  Effect.gen(function* () {
    const minRows = options?.minRows ?? 1;
    const minCols = options?.minCols ?? 1;
    const requireSquare = options?.square ?? false;

    if (!Array.isArray(matrix)) {
      return yield* Effect.fail(
        new MatrixDimensionError({
          message: "Input is not an array",
          expectedRows: minRows,
          actualRows: 0,
        })
      );
    }

    const actualRows = matrix.length;
    if (actualRows < minRows) {
      return yield* Effect.fail(
        new MatrixDimensionError({
          message: `Matrix row count underflow: expected >= ${minRows}, received ${actualRows}`,
          expectedRows: minRows,
          actualRows,
        })
      );
    }

    const firstRow = matrix[0];
    if (!Array.isArray(firstRow)) {
      return yield* Effect.fail(
        new MatrixDimensionError({
          message: "First row is not an array",
          expectedCols: minCols,
          actualCols: 0,
        })
      );
    }

    const expectedCols = firstRow.length;
    if (expectedCols < minCols) {
      return yield* Effect.fail(
        new MatrixDimensionError({
          message: `Matrix column count underflow: expected >= ${minCols}, received ${expectedCols}`,
          expectedCols: minCols,
          actualCols: expectedCols,
        })
      );
    }

    if (requireSquare && actualRows !== expectedCols) {
      return yield* Effect.fail(
        new MatrixDimensionError({
          message: `Matrix is not square: expected ${actualRows} columns to match ${actualRows} rows, received ${expectedCols}`,
          expectedRows: actualRows,
          actualRows,
          expectedCols: actualRows,
          actualCols: expectedCols,
        })
      );
    }

    const frozenRows: (readonly number[])[] = [];

    for (let r = 0; r < actualRows; r++) {
      const row = matrix[r];
      if (!Array.isArray(row)) {
        return yield* Effect.fail(
          new MatrixDimensionError({
            message: `Row ${r} is not an array`,
            expectedCols,
            actualCols: 0,
          })
        );
      }

      if (row.length !== expectedCols) {
        return yield* Effect.fail(
          new MatrixDimensionError({
            message: `Ragged matrix rejected: row ${r} has length ${row.length}, expected ${expectedCols}`,
            expectedCols,
            actualCols: row.length,
          })
        );
      }

      const rowCopy: number[] = [];
      for (let c = 0; c < expectedCols; c++) {
        const cell = row[c];
        if (typeof cell !== "number" || !Number.isFinite(cell)) {
          return yield* Effect.fail(
            new MatrixDimensionError({
              message: `Non-finite numerical cell at (${r}, ${c}): ${String(cell)}`,
              expectedRows: actualRows,
              actualRows,
              expectedCols,
              actualCols: expectedCols,
            })
          );
        }
        rowCopy.push(cell);
      }
      frozenRows.push(Object.freeze(rowCopy));
    }

    return Object.freeze(frozenRows) as Matrix2D;
  });
