import type { WordTransformFn } from "./transform-isolated-word.types.ts";

/**
 * Pure functional lens that transforms an isolated word row at a specific index
 * while preserving all other rows without mutation or unnecessary reallocation.
 *
 * Mathematical Properties:
 * - Lens Setter: $\text{set}_k(M, f) = [M_0, \dots, f(M_k), \dots, M_{m-1}]$
 * - Invariant Preservation: $\forall i \ne k: M'_i = M_i$
 * - Negative Index Resolution: Index $-1$ maps to $m - 1$ (last row).
 *
 * Complexity:
 * - Time: $O(m + L_k)$ where $m$ is row count and $L_k$ is the transformed row length.
 * - Space: $O(m + L_k)$ for structural sharing of untouched rows and allocation of the transformed row.
 *
 * @param matrix The source 2D matrix.
 * @param rowIndex Target row index to transform (supports negative indices).
 * @param transformFn The transformation function applied exclusively to the targeted row.
 * @returns A deeply frozen 2D matrix with the targeted row updated.
 *
 * @example
 * ```typescript
 * import { transformIsolatedWord } from "./transform-isolated-word.ts";
 *
 * const matrix = [[1, 2], [3, 4], [5, 6]];
 * const updated = transformIsolatedWord(matrix, 1, row => row.map(x => x * 10));
 * console.log(updated); // [[1, 2], [30, 40], [5, 6]]
 * ```
 */
export function transformIsolatedWord<T>(
  matrix: readonly (readonly T[])[],
  rowIndex: number,
  transformFn: WordTransformFn<T>
): readonly (readonly T[])[] {
  if (!matrix || matrix.length === 0) {
    return Object.freeze([]);
  }

  const len = matrix.length;
  const target = rowIndex < 0 ? len + rowIndex : rowIndex;

  if (target < 0 || target >= len) {
    return Object.freeze(matrix.slice());
  }

  const result: (readonly T[])[] = [];

  for (let i = 0; i < len; i++) {
    const row = matrix[i]!;
    if (i === target) {
      const transformed = transformFn(row);
      result.push(Object.freeze(Array.isArray(transformed) ? transformed.slice() : []));
    } else {
      result.push(row);
    }
  }

  return Object.freeze(result);
}
