import type {
  Coordinate2D,
  ProjectionSliceParams,
  ProjectionSliceResult,
} from "./projection-slice.types.ts";

/**
 * Pure deterministic projectionSlice operator (Linear Ray Selection Matrix Operator S · vec(M)).
 *
 * Mathematically extracts an ordered sequence of matrix values along an arbitrary coordinate trajectory:
 *   v = S · vec(M)
 * and computes the linear scalar projection sum via bilinear accumulation (or dot product with ones):
 *   sum = 1^T · v
 *
 * Invariants & Guarantees:
 * - Empty coordinates returns `{ vector: [], sum: 0, coordinates: [] }`.
 * - Empty matrix with non-empty coordinates throws a descriptive Error.
 * - Non-integer coordinates throw a descriptive Error.
 * - Out-of-bounds coordinates (row or col < 0 or >= dimensions) throw a descriptive Error.
 * - Strict determinism, zero side effects, and immutability (returns fresh array references).
 *
 * @param params Object containing input matrix and coordinate trajectory array.
 * @returns ProjectionSliceResult containing extracted values vector, total scalar sum, and coordinates.
 * @throws Error if coordinates are invalid, out-of-bounds, or matrix structure is invalid.
 */
export function projectionSlice(params: ProjectionSliceParams): ProjectionSliceResult {
  const { matrix, coordinates } = params;

  if (coordinates.length === 0) {
    return {
      vector: [],
      sum: 0,
      coordinates: [],
    };
  }

  if (matrix.length === 0) {
    throw new Error(
      "Cannot perform projection slice on an empty matrix with non-empty coordinates."
    );
  }

  const numRows = matrix.length;
  const vector: number[] = [];
  let sum = 0;

  for (let i = 0; i < coordinates.length; i++) {
    const coord = coordinates[i];
    if (!coord || coord.length !== 2) {
      throw new Error(
        `Invalid coordinate at index ${i}: expected a 2D tuple [row, col].`
      );
    }

    const [row, col] = coord;

    if (!Number.isInteger(row) || !Number.isInteger(col)) {
      throw new Error(
        `Coordinate [${row}, ${col}] at index ${i} contains non-integer values.`
      );
    }

    if (row < 0 || row >= numRows) {
      throw new Error(
        `Coordinate [${row}, ${col}] at index ${i} row index ${row} is out of bounds (matrix has ${numRows} rows).`
      );
    }

    const targetRow = matrix[row];
    if (targetRow === undefined || targetRow.length === 0) {
      const actualCols = targetRow === undefined ? 0 : targetRow.length;
      throw new Error(
        `Matrix row ${row} is empty or undefined (row length: ${actualCols}).`
      );
    }

    if (col < 0 || col >= targetRow.length) {
      throw new Error(
        `Coordinate [${row}, ${col}] at index ${i} column index ${col} is out of bounds (row ${row} has ${targetRow.length} columns).`
      );
    }

    const val = targetRow[col];
    if (val === undefined) {
      throw new Error(
        `Matrix cell at [${row}, ${col}] is undefined.`
      );
    }

    vector.push(val);
    sum += val;
  }

  return {
    vector,
    sum,
    coordinates: [...coordinates],
  };
}
