/**
 * Transformation function signature applied to a single word row vector.
 */
export type WordTransformFn<T> = (word: readonly T[]) => readonly T[];

/**
 * Pure functional contract for transforming a targeted row in a 2D matrix.
 */
export type TransformIsolatedWordFn = <T>(
  matrix: readonly (readonly T[])[],
  rowIndex: number,
  transformFn: WordTransformFn<T>
) => readonly (readonly T[])[];
