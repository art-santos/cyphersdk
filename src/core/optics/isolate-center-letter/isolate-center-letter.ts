import { WordGroup } from "../../word-group/index.ts";
import type { CenterLetterOptions } from "./isolate-center-letter.types.ts";

/**
 * Extracts the center/medial letter (Toch Tevot) across all matrix rows.
 * Computes the central kernel index based on row parity and median configuration.
 *
 * Mathematical Properties:
 * - Upper Median (Default): $c_i = \lfloor L_i / 2 \rfloor$
 * - Lower Median: $c_i = \lfloor (L_i - 1) / 2 \rfloor$
 * - For odd $L$: Upper $\equiv$ Lower: $\lfloor (2k+1)/2 \rfloor = k = \lfloor 2k/2 \rfloor$
 *
 * Complexity:
 * - Time: $O(m)$ where $m$ is row count.
 * - Space: $O(m)$ to allocate the frozen projected vector.
 *
 * @param matrix The 2D matrix or WordGroup collection.
 * @param options Configuration options (lowerMedian, skipEmptyRows).
 * @returns A deeply frozen array containing the center element of each row.
 *
 * @example
 * ```typescript
 * import { isolateCenterLetter } from "./isolate-center-letter.ts";
 *
 * const center = isolateCenterLetter([[1, 13, 20], [10, 20, 30, 40]]);
 * console.log(center); // [13, 30]
 * ```
 */
export function isolateCenterLetter<T = number>(
  matrix: readonly (readonly T[])[] | WordGroup,
  options?: CenterLetterOptions
): readonly (T | undefined)[] {
  if (!matrix) {
    return Object.freeze([]);
  }

  const rawRows: readonly (readonly T[])[] =
    matrix instanceof WordGroup ? (matrix.toMatrix() as unknown as readonly (readonly T[])[]) : matrix;

  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    return Object.freeze([]);
  }

  const lowerMedian = options?.lowerMedian ?? false;
  const skipEmptyRows = options?.skipEmptyRows ?? false;
  const result: (T | undefined)[] = [];

  for (const row of rawRows) {
    if (!Array.isArray(row) || row.length === 0) {
      if (!skipEmptyRows) {
        result.push(undefined);
      }
    } else {
      const len = row.length;
      const centerIdx = lowerMedian ? Math.floor((len - 1) / 2) : Math.floor(len / 2);
      result.push(row[centerIdx]);
    }
  }

  return Object.freeze(result);
}
