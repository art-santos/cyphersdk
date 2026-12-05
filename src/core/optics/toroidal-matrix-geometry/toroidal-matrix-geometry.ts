import type { ToroidalCoordinate } from "./toroidal-matrix-geometry.types.ts";

/**
 * Wraps arbitrary (possibly negative or out-of-bounds) 2D coordinates onto a toroidal grid surface.
 *
 * Mathematical Formula:
 * $r_{\text{wrapped}} = ((r \pmod m) + m) \pmod m$
 * $c_{\text{wrapped}} = ((c \pmod n) + n) \pmod n$
 *
 * Complexity: $O(1)$ time and auxiliary space.
 */
export function wrapToroidalCoordinate(
  row: number,
  col: number,
  numRows: number,
  numCols: number
): ToroidalCoordinate {
  if (numRows <= 0 || numCols <= 0) {
    return Object.freeze({ row: 0, col: 0 });
  }

  const safeRow = ((row % numRows) + numRows) % numRows;
  const safeCol = ((col % numCols) + numCols) % numCols;

  return Object.freeze({ row: safeRow, col: safeCol });
}

/**
 * Rotates a 2D matrix 90 degrees clockwise.
 *
 * Mathematical Transformation:
 * $M'_{i,j} = M_{m-1-j, i}$
 *
 * Complexity: $O(m \cdot n)$ time and space.
 */
export function rotate90<T>(matrix: readonly (readonly T[])[]): readonly (readonly T[])[] {
  if (!matrix || matrix.length === 0 || !matrix[0]) {
    return Object.freeze([]);
  }

  const numRows = matrix.length;
  const numCols = matrix[0].length;
  const result: T[][] = [];

  for (let c = 0; c < numCols; c++) {
    const newRow: T[] = [];
    for (let r = numRows - 1; r >= 0; r--) {
      newRow.push(matrix[r]![c]!);
    }
    result.push(Object.freeze(newRow) as unknown as T[]);
  }

  return Object.freeze(result);
}

/**
 * Rotates a 2D matrix 180 degrees.
 *
 * Mathematical Transformation:
 * $M'_{i,j} = M_{m-1-i, n-1-j}$
 *
 * Complexity: $O(m \cdot n)$ time and space.
 */
export function rotate180<T>(matrix: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return rotate90(rotate90(matrix));
}

/**
 * Rotates a 2D matrix 270 degrees clockwise (90 degrees counter-clockwise).
 *
 * Mathematical Transformation:
 * $M'_{i,j} = M_{j, n-1-i}$
 *
 * Complexity: $O(m \cdot n)$ time and space.
 */
export function rotate270<T>(matrix: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return rotate90(rotate180(matrix));
}

/**
 * Reflects a 2D matrix horizontally across its horizontal centerline (top-to-bottom row flip).
 *
 * Mathematical Transformation:
 * $M'_{i,j} = M_{m-1-i, j}$
 *
 * Complexity: $O(m \cdot n)$ time and space.
 */
export function reflectHorizontal<T>(matrix: readonly (readonly T[])[]): readonly (readonly T[])[] {
  if (!matrix || matrix.length === 0) {
    return Object.freeze([]);
  }

  const result = matrix.slice().reverse().map(row => Object.freeze(row.slice()));
  return Object.freeze(result);
}

/**
 * Reflects a 2D matrix vertically across its vertical centerline (left-to-right column flip).
 *
 * Mathematical Transformation:
 * $M'_{i,j} = M_{i, n-1-j}$
 *
 * Complexity: $O(m \cdot n)$ time and space.
 */
export function reflectVertical<T>(matrix: readonly (readonly T[])[]): readonly (readonly T[])[] {
  if (!matrix || matrix.length === 0) {
    return Object.freeze([]);
  }

  const result = matrix.map(row => Object.freeze(row.slice().reverse()));
  return Object.freeze(result);
}

/**
 * Reflects a 2D matrix across its main diagonal (transposition).
 *
 * Mathematical Transformation:
 * $M'_{i,j} = M_{j, i}$
 *
 * Complexity: $O(m \cdot n)$ time and space.
 */
export function reflectDiagonal<T>(matrix: readonly (readonly T[])[]): readonly (readonly T[])[] {
  if (!matrix || matrix.length === 0 || !matrix[0]) {
    return Object.freeze([]);
  }

  const numRows = matrix.length;
  const numCols = matrix[0].length;
  const result: T[][] = [];

  for (let c = 0; c < numCols; c++) {
    const newRow: T[] = [];
    for (let r = 0; r < numRows; r++) {
      newRow.push(matrix[r]![c]!);
    }
    result.push(Object.freeze(newRow) as unknown as T[]);
  }

  return Object.freeze(result);
}

/**
 * Reflects a 2D matrix across its anti-diagonal.
 *
 * Mathematical Transformation:
 * $M'_{i,j} = M_{n-1-j, m-1-i}$
 *
 * Complexity: $O(m \cdot n)$ time and space.
 */
export function reflectAntiDiagonal<T>(matrix: readonly (readonly T[])[]): readonly (readonly T[])[] {
  if (!matrix || matrix.length === 0 || !matrix[0]) {
    return Object.freeze([]);
  }

  const numRows = matrix.length;
  const numCols = matrix[0].length;
  const result: T[][] = [];

  for (let c = 0; c < numCols; c++) {
    const newRow: T[] = [];
    for (let r = 0; r < numRows; r++) {
      newRow.push(matrix[numRows - 1 - r]![numCols - 1 - c]!);
    }
    result.push(Object.freeze(newRow) as unknown as T[]);
  }

  return Object.freeze(result);
}
