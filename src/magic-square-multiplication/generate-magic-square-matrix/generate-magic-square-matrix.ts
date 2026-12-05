import type {
  GenerateMagicSquareMatrixParams,
  MagicSquareMatrixResult,
  MagicSquareType,
  Matrix2D,
} from "./generate-magic-square-matrix.types.ts";

/**
 * Pure mathematical helper to compute the exact determinant of an n x n matrix
 * using recursive cofactor (Laplace) expansion.
 *
 * @param matrix Immutable 2D square matrix
 * @returns Exact integer determinant
 */
export function computeDeterminant(matrix: Matrix2D<number>): number {
  const n = matrix.length;
  if (n === 0) return 1;
  if (n === 1) return matrix[0]![0]!;
  if (n === 2) {
    return matrix[0]![0]! * matrix[1]![1]! - matrix[0]![1]! * matrix[1]![0]!;
  }
  if (n === 3) {
    const [[a, b, c], [d, e, f], [g, h, i]] = matrix as [
      readonly [number, number, number],
      readonly [number, number, number],
      readonly [number, number, number],
    ];
    return (
      a! * (e! * i! - f! * h!) -
      b! * (d! * i! - f! * g!) +
      c! * (d! * h! - e! * g!)
    );
  }

  let det = 0;
  for (let c = 0; c < n; c++) {
    const submatrix: number[][] = matrix
      .slice(1)
      .map((row) => row.filter((_, colIdx) => colIdx !== c));
    const sign = c % 2 === 0 ? 1 : -1;
    det += sign * matrix[0]![c]! * computeDeterminant(submatrix);
  }
  return det;
}

/**
 * Pure helper to compute grand total sum of all elements in a matrix.
 */
function computeGrandTotal(matrix: Matrix2D<number>): number {
  return matrix.reduce(
    (acc, row) => acc + row.reduce((rAcc, val) => rAcc + val, 0),
    0
  );
}

/**
 * Pure helper to extract unique sorted numbers from a matrix.
 */
function computeNumberSet(matrix: Matrix2D<number>): readonly number[] {
  const set = new Set<number>();
  for (const row of matrix) {
    for (const val of row) {
      set.add(val);
    }
  }
  return Object.freeze(Array.from(set).sort((a, b) => a - b));
}

/**
 * Canonical Agrippa / Dürer Jupiter magic square (Order 4, M = 34).
 * Singular projection operator with det = 0.
 */
const CANONICAL_JUPITER_34: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 14, 15, 1]),
  Object.freeze([9, 7, 6, 12]),
  Object.freeze([5, 11, 10, 8]),
  Object.freeze([16, 2, 3, 13]),
]);

/**
 * Canonical Harmonic-33 magic square (Order 4, Solution A, M = 33).
 * Invertible operator with det = 10,857, det ≡ 1 (mod 23) in SL_4(𝔽_23).
 */
const CANONICAL_HARMONIC_33: Matrix2D<number> = Object.freeze([
  Object.freeze([0, 1, 13, 19]),
  Object.freeze([11, 15, 3, 4]),
  Object.freeze([16, 5, 10, 2]),
  Object.freeze([6, 12, 7, 8]),
]);

/**
 * Canonical Saturn magic square (Order 3, Lo Shu / Agrippa, M = 15).
 * Invertible operator with det = 360.
 */
const CANONICAL_SATURN_15: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 9, 2]),
  Object.freeze([3, 5, 7]),
  Object.freeze([8, 1, 6]),
]);

/**
 * Pure factory helper to construct a deeply frozen MagicSquareMatrixResult.
 */
function buildArchetypeResult(matrix: Matrix2D<number>): MagicSquareMatrixResult {
  const determinant = computeDeterminant(matrix);
  const grandTotal = computeGrandTotal(matrix);
  const magicConstant = matrix[0]!.reduce((acc, val) => acc + val, 0);
  const numberSet = computeNumberSet(matrix);
  const isSingular = determinant === 0;
  const isUnimodularMod23 = ((determinant % 23) + 23) % 23 === 1;

  return Object.freeze({
    matrix,
    magicConstant,
    grandTotal,
    determinant,
    isSingular,
    isUnimodularMod23,
    numberSet,
  });
}

/**
 * Pre-computed, immutable archetype registry guaranteeing referential stability.
 */
const ARCHETYPE_RESULTS: Record<MagicSquareType, MagicSquareMatrixResult> = {
  "jupiter-34": buildArchetypeResult(CANONICAL_JUPITER_34),
  "harmonic-33": buildArchetypeResult(CANONICAL_HARMONIC_33),
  "saturn-15": buildArchetypeResult(CANONICAL_SATURN_15),
};

/**
 * Pure, side-effect-free generator of immutable magic square matrices.
 *
 * Supported archetypes:
 * - `"jupiter-34"` (default): Order-4 Agrippa/Dürer (4 × 4), numbers 1..16, M = 34, det = 0 (singular).
 * - `"harmonic-33"`: Order-4 Harmonic (4 × 4), non-consecutive numbers {0..19}, M = 33, det = 10,857, det ≡ 1 (mod 23).
 * - `"saturn-15"`: Order-3 Classical Saturn / Lo Shu (3 × 3), numbers 1..9, M = 15, det = 360.
 *
 * All returned objects, matrices, rows, and number sets are deeply frozen (`Object.freeze`).
 *
 * @param params Optional configuration specifying the `type` of magic square.
 * @returns Deeply frozen MagicSquareMatrixResult.
 * @throws Error if an unsupported magic square type is requested.
 */
export function generateMagicSquareMatrix(
  params?: GenerateMagicSquareMatrixParams
): MagicSquareMatrixResult {
  const type = params?.type ?? "jupiter-34";

  const result = ARCHETYPE_RESULTS[type];
  if (!result) {
    throw new Error(
      `Unsupported magic square archetype: "${String(
        type
      )}". Supported archetypes are: "jupiter-34", "harmonic-33", "saturn-15".`
    );
  }

  return result;
}
