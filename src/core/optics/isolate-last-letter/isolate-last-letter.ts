import { WordGroup } from "../../word-group/index.ts";
import type { IsolateLetterOptions } from "./isolate-last-letter.types.ts";

/**
 * Extracts the last letter (telestic projection, formerly Sofei Tevot) across all word rows.
 * Projects the terminal column $(L_i - 1)$ from uniform or variable-length ragged matrix rows.
 *
 * Mathematical Properties:
 * - Projection Operator: $\mathbf{a}_{\text{last}} = (w_{0, L_0 - 1}, w_{1, L_1 - 1}, \dots, w_{m-1, L_{m-1} - 1})$ where $w_{i, L_i - 1}$ is the terminal element of row $i$.
 * - Empty Row Handling: If a row is empty, yields `undefined` unless `skipEmptyRows: true`.
 *
 * Complexity:
 * - Time: $O(m)$ where $m$ is the number of rows.
 * - Space: $O(m)$ to allocate the frozen projected vector.
 *
 * @param matrix The 2D matrix or WordGroup collection.
 * @param options Configuration options such as skipEmptyRows.
 * @returns A deeply frozen array containing the terminal element of each row.
 *
 * @example
 * ```typescript
 * import { isolateLastLetter } from "./isolate-last-letter.ts";
 *
 * const telestic = isolateLastLetter([[2, 20, 1], [1, 12, 5, 10, 13]]);
 * console.log(telestic); // [1, 13]
 * ```
 */
export function isolateLastLetter<T = number>(
  matrix: readonly (readonly T[])[] | WordGroup,
  options?: IsolateLetterOptions
): readonly (T | undefined)[] {
  if (!matrix) {
    return Object.freeze([]);
  }

  const rawRows: readonly (readonly T[])[] =
    matrix instanceof WordGroup
      ? (matrix.toMatrix() as unknown as readonly (readonly T[])[])
      : matrix;

  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    return Object.freeze([]);
  }

  const skipEmptyRows = options?.skipEmptyRows ?? false;
  const result: (T | undefined)[] = [];

  for (const row of rawRows) {
    if (!Array.isArray(row) || row.length === 0) {
      if (!skipEmptyRows) {
        result.push(undefined);
      }
    } else {
      result.push(row[row.length - 1]);
    }
  }

  return Object.freeze(result);
}
