import { WordGroup } from "../../word-group/index.ts";
import type { IsolateLetterOptions } from "./isolate-first-letter.types.ts";

/**
 * Extracts the first letter (acrostic projection, formerly Rashei Tevot) across all word rows.
 * Projects column 0 from uniform or variable-length ragged matrix rows.
 *
 * Mathematical Properties:
 * - Projection Operator: $\pi_0(W) = [w_{0,0}, w_{1,0}, \dots, w_{m-1,0}]$ where $w_{i,0}$ is initial element.
 * - Empty Row Handling: If row is empty, yields `undefined` unless `skipEmptyRows: true`.
 *
 * Complexity:
 * - Time: $O(m)$ where $m$ is the number of rows.
 * - Space: $O(m)$ to allocate the frozen projected vector.
 *
 * @param matrix The 2D matrix or WordGroup collection.
 * @param options Configuration options such as skipEmptyRows.
 * @returns A deeply frozen array containing the initial element of each row.
 *
 * @example
 * ```typescript
 * import { isolateFirstLetter } from "./isolate-first-letter.ts";
 *
 * const acrostic = isolateFirstLetter([[2, 20, 1], [1, 12, 5]]);
 * console.log(acrostic); // [2, 1]
 * ```
 */
export function isolateFirstLetter<T = number>(
  matrix: readonly (readonly T[])[] | WordGroup,
  options?: IsolateLetterOptions
): readonly (T | undefined)[] {
  if (!matrix) {
    return Object.freeze([]);
  }

  const rawRows: readonly (readonly T[])[] =
    matrix instanceof WordGroup ? (matrix.toMatrix() as unknown as readonly (readonly T[])[]) : matrix;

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
      result.push(row[0]);
    }
  }

  return Object.freeze(result);
}
