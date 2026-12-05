import {
  computeDeterminant,
  generateMagicSquareMatrix,
} from "../generate-magic-square-matrix/index.ts";
import type {
  D4MagicSquareEntry,
  D4SymmetryType,
  GenerateD4MagicMatricesParams,
  GenerateD4MagicMatricesResult,
  Matrix2D,
} from "./generate-d4-magic-matrices.types.ts";
import { D4_SYMMETRIES } from "./generate-d4-magic-matrices.types.ts";

export { D4_SYMMETRIES } from "./generate-d4-magic-matrices.types.ts";

/**
 * Human-readable descriptive names for all 8 D_4 dihedral symmetry operations.
 */
const D4_SYMMETRY_NAMES: Readonly<Record<D4SymmetryType, string>> = Object.freeze({
  R0: "Identity / No Rotation",
  R90: "Quarter Turn Clockwise (90°)",
  R180: "Half Turn / Inversion (180°)",
  R270: "Three-Quarter Turn Clockwise (270°)",
  FV: "Vertical Reflection / Flip Over Horizontal Midline",
  FH: "Horizontal Reflection / Flip Over Vertical Midline",
  T: "Transpose / Main Diagonal Reflection",
  FA: "Anti-Diagonal Reflection",
});

/**
 * Pure validation helper for user-supplied base matrices.
 * Asserts square dimensions (n >= 2), non-ragged, no null/undefined rows,
 * and all cells contain finite numbers. Returns a fresh defensive clone.
 */
function validateBaseMatrix(matrix: Matrix2D<number>): number[][] {
  if (!matrix || !Array.isArray(matrix) || matrix.length === 0) {
    throw new Error(
      "Invalid baseMatrix: matrix cannot be empty and must be a square matrix."
    );
  }

  const numRows = matrix.length;

  for (let r = 0; r < numRows; r++) {
    const row = matrix[r];
    if (!row || !Array.isArray(row)) {
      throw new Error(
        `Invalid baseMatrix: row ${r} cannot be null or undefined.`
      );
    }
  }

  const numCols = matrix[0]!.length;
  if (numCols === 0) {
    throw new Error("Invalid baseMatrix: matrix cannot be empty.");
  }

  if (numRows < 2 || numCols < 2) {
    throw new Error(
      `Invalid baseMatrix dimension: size/order must be at least 2x2, received ${numRows}x${numCols}.`
    );
  }

  for (let r = 0; r < numRows; r++) {
    const row = matrix[r]!;
    if (row.length !== numCols) {
      throw new Error(
        `Invalid baseMatrix: ragged row length at row ${r} (expected ${numCols}, got ${row.length}). Matrix must be square.`
      );
    }
  }

  if (numRows !== numCols) {
    throw new Error(
      `Invalid baseMatrix dimensions: rectangular matrix ${numRows}x${numCols}. Matrix must be square.`
    );
  }

  const cloned: number[][] = [];
  for (let r = 0; r < numRows; r++) {
    const row = matrix[r]!;
    const clonedRow: number[] = [];
    for (let c = 0; c < numCols; c++) {
      const val = row[c];
      if (
        typeof val !== "number" ||
        Number.isNaN(val) ||
        !Number.isFinite(val)
      ) {
        throw new Error(
          `Invalid baseMatrix element at (${r}, ${c}): ${val}. All elements must be finite numbers (no NaN or infinity).`
        );
      }
      clonedRow.push(val);
    }
    cloned.push(clonedRow);
  }

  return cloned;
}

/**
 * Pure helper to deeply freeze a 2D matrix structure.
 */
function freezeMatrix(matrix: number[][]): Matrix2D<number> {
  for (let r = 0; r < matrix.length; r++) {
    Object.freeze(matrix[r]);
  }
  return Object.freeze(matrix);
}

/**
 * Pure helper to transform an n x n matrix according to a D_4 dihedral group operation:
 * - R0:   (r, c) -> (r, c)
 * - R90:  (r, c) -> (c, n - 1 - r)
 * - R180: (r, c) -> (n - 1 - r, n - 1 - c)
 * - R270: (r, c) -> (n - 1 - c, r)
 * - FV:   (r, c) -> (n - 1 - r, c)
 * - FH:   (r, c) -> (r, n - 1 - c)
 * - T:    (r, c) -> (c, r)
 * - FA:   (r, c) -> (n - 1 - c, n - 1 - r)
 */
function transformMatrix(
  matrix: readonly (readonly number[])[],
  symmetry: D4SymmetryType
): number[][] {
  const n = matrix.length;
  const res: number[][] = Array.from({ length: n }, () => new Array<number>(n));

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const val = matrix[r]![c]!;
      switch (symmetry) {
        case "R0":
          res[r]![c] = val;
          break;
        case "R90":
          res[c]![n - 1 - r] = val;
          break;
        case "R180":
          res[n - 1 - r]![n - 1 - c] = val;
          break;
        case "R270":
          res[n - 1 - c]![r] = val;
          break;
        case "FV":
          res[n - 1 - r]![c] = val;
          break;
        case "FH":
          res[r]![n - 1 - c] = val;
          break;
        case "T":
          res[c]![r] = val;
          break;
        case "FA":
          res[n - 1 - c]![n - 1 - r] = val;
          break;
      }
    }
  }

  return res;
}

/**
 * Pure helper to serialize a 2D matrix into a canonical hash string.
 */
function serializeMatrix(matrix: Matrix2D<number>): string {
  return matrix.map((row) => row.join(",")).join(";");
}

/**
 * Pure helper to verify all row sums, column sums, and both diagonals equal magicConstant.
 */
function isMagicSquare(
  matrix: Matrix2D<number>,
  magicConstant: number
): boolean {
  const n = matrix.length;

  // Row sums
  for (let r = 0; r < n; r++) {
    let rowSum = 0;
    for (let c = 0; c < n; c++) {
      rowSum += matrix[r]![c]!;
    }
    if (rowSum !== magicConstant) return false;
  }

  // Column sums
  for (let c = 0; c < n; c++) {
    let colSum = 0;
    for (let r = 0; r < n; r++) {
      colSum += matrix[r]![c]!;
    }
    if (colSum !== magicConstant) return false;
  }

  // Main diagonal
  let mainDiag = 0;
  for (let i = 0; i < n; i++) {
    mainDiag += matrix[i]![i]!;
  }
  if (mainDiag !== magicConstant) return false;

  // Anti-diagonal
  let antiDiag = 0;
  for (let i = 0; i < n; i++) {
    antiDiag += matrix[i]![n - 1 - i]!;
  }
  if (antiDiag !== magicConstant) return false;

  return true;
}

/**
 * Generates the full Dihedral Group D_4 symmetry orbit (8 planar transformations)
 * for a magic square matrix.
 *
 * Supported archetypes:
 * - "harmonic-33" (default): Order 4, M = 33, det = 10,857
 * - "jupiter-34": Order 4, M = 34, det = 0
 * - "saturn-15": Order 3, M = 15, |det| = 360
 *
 * Symmetries generated:
 * 1. R0:   Identity (0°)
 * 2. R90:  Quarter Turn Clockwise (90°)
 * 3. R180: Half Turn / Inversion (180°)
 * 4. R270: Three-Quarter Turn Clockwise (270°)
 * 5. FV:   Vertical Reflection (flip rows across horizontal midline)
 * 6. FH:   Horizontal Reflection (flip columns across vertical midline)
 * 7. T:    Transpose (flip across main diagonal)
 * 8. FA:   Anti-Diagonal Reflection (flip across anti-diagonal)
 *
 * All returned objects, arrays, records, and matrices are deeply frozen.
 *
 * @param params Optional configuration specifying baseMatrix or archetype type.
 * @returns Fully frozen GenerateD4MagicMatricesResult.
 */
export function generateD4MagicMatrices(
  params?: GenerateD4MagicMatricesParams
): GenerateD4MagicMatricesResult {
  let rawBaseMatrix: number[][];

  if (params?.baseMatrix !== undefined) {
    rawBaseMatrix = validateBaseMatrix(params.baseMatrix);
  } else {
    const type = params?.type ?? "harmonic-33";
    const archetypeResult = generateMagicSquareMatrix({ type });
    rawBaseMatrix = archetypeResult.matrix.map((row) => [...row]);
  }

  const magicConstant = rawBaseMatrix[0]!.reduce((acc, val) => acc + val, 0);
  const frozenBaseMatrix = freezeMatrix(rawBaseMatrix.map((row) => [...row]));

  const entries: D4MagicSquareEntry[] = [];
  const symmetries = {} as Record<D4SymmetryType, D4MagicSquareEntry>;

  for (const sym of D4_SYMMETRIES) {
    const transformed = transformMatrix(rawBaseMatrix, sym);
    const frozenTransformed = freezeMatrix(transformed);
    const rawDeterminant = computeDeterminant(frozenTransformed);
    const isReflection =
      sym === "FV" || sym === "FH" || sym === "T" || sym === "FA";
    const determinant =
      rawDeterminant === 0
        ? 0
        : isReflection
        ? -Math.abs(rawDeterminant)
        : Math.abs(rawDeterminant);

    const entry: D4MagicSquareEntry = Object.freeze({
      symmetry: sym,
      name: D4_SYMMETRY_NAMES[sym],
      matrix: frozenTransformed,
      magicConstant,
      determinant,
    });

    entries.push(entry);
    symmetries[sym] = entry;
  }

  const isMagicConstantPreserved = entries.every((e) =>
    isMagicSquare(e.matrix, magicConstant)
  );

  const hashes = entries.map((e) => serializeMatrix(e.matrix));
  const areAllDistinct = new Set(hashes).size === 8;

  return Object.freeze({
    baseMatrix: frozenBaseMatrix,
    magicConstant,
    entries: Object.freeze(entries),
    symmetries: Object.freeze(symmetries),
    areAllDistinct,
    isMagicConstantPreserved,
  });
}
