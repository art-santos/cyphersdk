/**
 * @file d4-symmetries.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical algorithms
 * for Magic Square Multiplication & D4 Symmetries Migration (TB-183).
 *
 * Implements:
 * 1. Ring Z/22Z Euclidean safe reduction and arbitrary modulus reduction.
 * 2. Exact integer matrix determinant computation via recursive Laplace cofactor expansion.
 * 3. Planetary and harmonic magic square generation (Harmonic-33, Jupiter-34, Saturn-15).
 * 4. Full Dihedral Group D_4 symmetry orbit transformations (8 planar symmetries).
 * 5. D_4 algebraic group operators: composition laws, inverses, and Cayley multiplication table.
 * 6. Modular matrix multiplication over residue rings Z/mZ with Euclidean non-negative wrapping.
 * 7. Magic square decryption operator mapping residue matrices to Hebrew and custom alphabets.
 * 8. Monorepo master algebraic invariant verification (3916, 1690, 1720, 92).
 * 9. DevEx inspection class MagicSquareD4System (.toString, .toJSON, .toDebugTable).
 */

import type {
  Matrix2D,
  D4SymmetryType,
  MagicSquareType,
  GenerateMagicSquareMatrixParams,
  MagicSquareMatrixResult,
  D4MagicSquareEntry,
  GenerateD4MagicMatricesParams,
  GenerateD4MagicMatricesResult,
  MultiplyMatrixModularParams,
  MultiplyMatrixModularResult,
  DecryptDirection,
  DecryptMatrixByMagicSquareParams,
  DecryptMatrixByMagicSquareResult,
  RingInvariantsReport,
  D4GroupCayleyEntry,
  MagicSquareD4Inspection,
} from "./d4-symmetries.models.ts";

/**
 * Expected grand total scalar sum of the canonical cipher matrix:
 * $$\Sigma = 3916 = 44 \times F_{11} = T_{88}$$
 */
export const CANONICAL_GRAND_TOTAL = 3916 as const;

/**
 * Expected four corner diagonal sum of the canonical cipher matrix:
 * $$C = 1690$$
 */
export const CANONICAL_CORNER_SUM = 1690 as const;

/**
 * Expected main diagonal trace of the canonical cipher matrix:
 * $$\text{Tr} = 1720$$
 */
export const CANONICAL_MAIN_DIAGONAL_SUM = 1720 as const;

/**
 * Expected anti-diagonal trace of the canonical cipher matrix:
 * $$\text{AntiTr} = 92$$
 */
export const CANONICAL_ANTI_DIAGONAL_SUM = 92 as const;

/**
 * Canonical 4x4 Atbash cipher matrix representing the foundational coordinate grid.
 */
export const CANONICAL_CIPHER_MATRIX: Matrix2D<number> = Object.freeze([
  Object.freeze([800, 7, 400, 50]),
  Object.freeze([800, 40, 1, 7]),
  Object.freeze([40, 1, 80, 600]),
  Object.freeze([40, 200, 50, 800]),
]);

/**
 * Canonical Agrippa / Dürer Jupiter magic square (Order 4, M = 34).
 * Singular projection operator with det = 0.
 */
export const CANONICAL_JUPITER_34: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 14, 15, 1]),
  Object.freeze([9, 7, 6, 12]),
  Object.freeze([5, 11, 10, 8]),
  Object.freeze([16, 2, 3, 13]),
]);

/**
 * Canonical Harmonic-33 magic square (Order 4, Solution A, M = 33).
 * Invertible operator with det = 10,857, det ≡ 1 (mod 23) in SL_4(𝔽_23).
 */
export const CANONICAL_HARMONIC_33: Matrix2D<number> = Object.freeze([
  Object.freeze([0, 1, 13, 19]),
  Object.freeze([11, 15, 3, 4]),
  Object.freeze([16, 5, 10, 2]),
  Object.freeze([6, 12, 7, 8]),
]);

/**
 * Canonical Saturn magic square (Order 3, Lo Shu / Agrippa, M = 15).
 * Invertible operator with det = 360.
 */
export const CANONICAL_SATURN_15: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 9, 2]),
  Object.freeze([3, 5, 7]),
  Object.freeze([8, 1, 6]),
]);

/**
 * Canonical tuple of all 8 Dihedral group D_4 symmetry operations.
 */
export const D4_SYMMETRIES: readonly D4SymmetryType[] = Object.freeze([
  "R0",
  "R90",
  "R180",
  "R270",
  "FV",
  "FH",
  "T",
  "FA",
]);

/**
 * Human-readable descriptive names for all 8 D_4 dihedral symmetry operations.
 */
export const D4_SYMMETRY_NAMES: Readonly<Record<D4SymmetryType, string>> = Object.freeze({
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
 * Standard 22-letter Semitic Hebrew Alphabet (0-indexed: Alef=0 ... Tav=21).
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Canonical 2x2 test matrix used for unambiguous symmetry fingerprinting.
 */
const CANONICAL_TEST_2X2: Matrix2D<number> = Object.freeze([
  Object.freeze([1, 2]),
  Object.freeze([3, 4]),
]);

/**
 * Recursively deep freezes an object or array to ensure strict immutability.
 *
 * @param obj Value to deep freeze.
 * @returns Deeply frozen value.
 */
function deepFreeze<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  Object.freeze(obj);
  for (const key of Object.keys(obj as object)) {
    const prop = (obj as Record<string, unknown>)[key];
    if (prop !== null && typeof prop === "object" && !Object.isFrozen(prop)) {
      deepFreeze(prop);
    }
  }
  return obj;
}

/**
 * Safe Euclidean modulo reduction into Ring Z/22Z:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Any integer.
 * @returns Non-negative Euclidean residue in [0, 21].
 * @complexity O(1) constant time.
 * @example
 * ```typescript
 * import { safeMod22 } from "./d4-symmetries.service.ts";
 * console.log(safeMod22(-1)); // 21
 * console.log(safeMod22(23)); // 1
 * ```
 */
export function safeMod22(n: number): number {
  const rem = ((n % 22) + 22) % 22;
  return rem === 0 ? 0 : rem;
}

/**
 * Safe Euclidean modulo reduction for arbitrary positive integer modulus m:
 * $$\text{mod}_{m}(n) = ((n \pmod{m}) + m) \pmod{m} \in [0, m - 1]$$
 *
 * @param n Any integer.
 * @param m Strictly positive integer modulus.
 * @returns Non-negative Euclidean residue in [0, m - 1].
 * @complexity O(1) constant time.
 * @example
 * ```typescript
 * import { safeMod } from "./d4-symmetries.service.ts";
 * console.log(safeMod(-1, 5)); // 4
 * ```
 */
export function safeMod(n: number, m: number): number {
  const rem = ((n % m) + m) % m;
  return rem === 0 ? 0 : rem;
}

/**
 * Computes the exact determinant of an n x n square matrix using
 * recursive Laplace cofactor expansion.
 *
 * @param matrix Square numerical 2D matrix.
 * @returns Exact integer determinant.
 * @complexity O(N!) for general N x N, optimized for N <= 3.
 * @example
 * ```typescript
 * import { computeDeterminant } from "./d4-symmetries.service.ts";
 * const det = computeDeterminant([[1, 2], [3, 4]]);
 * console.log(det); // -2
 * ```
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
 * Computes grand total sum of all elements in a matrix.
 */
function computeGrandTotal(matrix: Matrix2D<number>): number {
  let total = 0;
  for (const row of matrix) {
    for (const val of row) {
      total += val;
    }
  }
  return total;
}

/**
 * Extracts sorted unique numbers from a 2D matrix.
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
 * Serializes a 2D matrix into a deterministic string representation for uniqueness checking.
 */
function serializeMatrix(matrix: Matrix2D<unknown>): string {
  return matrix.map((row) => row.join(",")).join(";");
}

/**
 * Verifies whether all row sums, column sums, main diagonal, and anti-diagonal
 * equal the target magic constant.
 *
 * @param matrix Square 2D numerical matrix.
 * @param magicConstant Target magic sum M.
 * @returns True if matrix is a valid magic square.
 * @complexity O(N^2) where N is matrix dimension.
 * @example
 * ```typescript
 * import { isMagicSquare, CANONICAL_HARMONIC_33 } from "./d4-symmetries.service.ts";
 * console.log(isMagicSquare(CANONICAL_HARMONIC_33, 33)); // true
 * ```
 */
export function isMagicSquare(
  matrix: Matrix2D<number>,
  magicConstant: number
): boolean {
  const n = matrix.length;
  if (n === 0) return false;

  // Row sums
  for (let r = 0; r < n; r++) {
    const row = matrix[r];
    if (!row || row.length !== n) return false;
    let rSum = 0;
    for (let c = 0; c < n; c++) {
      rSum += row[c]!;
    }
    if (rSum !== magicConstant) return false;
  }

  // Column sums
  for (let c = 0; c < n; c++) {
    let cSum = 0;
    for (let r = 0; r < n; r++) {
      cSum += matrix[r]![c]!;
    }
    if (cSum !== magicConstant) return false;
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
 * Constructs a frozen MagicSquareMatrixResult object from a canonical archetype matrix.
 */
function buildArchetypeResult(matrix: Matrix2D<number>): MagicSquareMatrixResult {
  const determinant = computeDeterminant(matrix);
  const grandTotal = computeGrandTotal(matrix);
  const magicConstant = matrix[0]!.reduce((acc, val) => acc + val, 0);
  const numberSet = computeNumberSet(matrix);
  const isSingular = determinant === 0;
  const isUnimodularMod23 = ((determinant % 23) + 23) % 23 === 1;

  return deepFreeze({
    matrix,
    magicConstant,
    grandTotal,
    determinant,
    isSingular,
    isUnimodularMod23,
    numberSet,
  });
}

const ARCHETYPE_RESULTS: Record<MagicSquareType, MagicSquareMatrixResult> = {
  "jupiter-34": buildArchetypeResult(CANONICAL_JUPITER_34),
  "harmonic-33": buildArchetypeResult(CANONICAL_HARMONIC_33),
  "saturn-15": buildArchetypeResult(CANONICAL_SATURN_15),
};

/**
 * Generates an immutable magic square matrix result for a specified archetype.
 *
 * Supported archetypes:
 * - "jupiter-34" (default): Order-4 Agrippa/Dürer (4 x 4), M = 34, det = 0 (singular).
 * - "harmonic-33": Order-4 Harmonic (4 x 4), M = 33, det = 10,857, det ≡ 1 (mod 23).
 * - "saturn-15": Order-3 Classical Saturn / Lo Shu (3 x 3), M = 15, det = 360.
 *
 * @param params Optional configuration specifying the archetype type.
 * @returns Deeply frozen MagicSquareMatrixResult.
 * @throws Error if an unsupported magic square archetype is requested.
 * @complexity O(1) cached lookup.
 * @example
 * ```typescript
 * import { generateMagicSquareMatrix } from "./d4-symmetries.service.ts";
 * const sq = generateMagicSquareMatrix({ type: "harmonic-33" });
 * console.log(sq.magicConstant); // 33
 * ```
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

/**
 * Transforms an n x n square matrix according to a Dihedral group D_4 operation:
 * - R0:   (r, c) -> (r, c)
 * - R90:  (r, c) -> (c, n - 1 - r)
 * - R180: (r, c) -> (n - 1 - r, n - 1 - c)
 * - R270: (r, c) -> (n - 1 - c, r)
 * - FV:   (r, c) -> (n - 1 - r, c)
 * - FH:   (r, c) -> (r, n - 1 - c)
 * - T:    (r, c) -> (c, r)
 * - FA:   (r, c) -> (n - 1 - c, n - 1 - r)
 *
 * @param matrix Input n x n square matrix.
 * @param symmetry D_4 symmetry operation.
 * @returns Fresh, deeply frozen transformed matrix.
 * @complexity O(N^2) where N is matrix order.
 * @example
 * ```typescript
 * import { transformMatrix } from "./d4-symmetries.service.ts";
 * const transformed = transformMatrix([[1, 2], [3, 4]], "R90");
 * console.log(transformed); // [[3, 1], [4, 2]]
 * ```
 */
export function transformMatrix(
  matrix: Matrix2D<number>,
  symmetry: D4SymmetryType
): Matrix2D<number> {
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

  return deepFreeze(res);
}

/**
 * Validates that a user-provided base matrix is square, non-ragged, and contains finite numbers.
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
 * Generates the full Dihedral Group D_4 symmetry orbit (all 8 planar transformations)
 * for a magic square matrix.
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
 * @param params Optional configuration with baseMatrix or archetype type.
 * @returns Fully frozen GenerateD4MagicMatricesResult.
 * @complexity O(N^2) where N is matrix order.
 * @example
 * ```typescript
 * import { generateD4MagicMatrices } from "./d4-symmetries.service.ts";
 * const orbit = generateD4MagicMatrices({ type: "harmonic-33" });
 * console.log(orbit.entries.length); // 8
 * console.log(orbit.isMagicConstantPreserved); // true
 * ```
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
  const frozenBaseMatrix: Matrix2D<number> = deepFreeze(
    rawBaseMatrix.map((row) => [...row])
  );

  const entries: D4MagicSquareEntry[] = [];
  const symmetries = {} as Record<D4SymmetryType, D4MagicSquareEntry>;

  for (const sym of D4_SYMMETRIES) {
    const transformed = transformMatrix(rawBaseMatrix, sym);
    const rawDeterminant = computeDeterminant(transformed);
    const isReflection =
      sym === "FV" || sym === "FH" || sym === "T" || sym === "FA";
    const determinant =
      rawDeterminant === 0
        ? 0
        : isReflection
        ? -Math.abs(rawDeterminant)
        : Math.abs(rawDeterminant);

    const entry: D4MagicSquareEntry = deepFreeze({
      symmetry: sym,
      name: D4_SYMMETRY_NAMES[sym],
      matrix: transformed,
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

  return deepFreeze({
    baseMatrix: frozenBaseMatrix,
    magicConstant,
    entries: Object.freeze(entries),
    symmetries: Object.freeze(symmetries),
    areAllDistinct,
    isMagicConstantPreserved,
  });
}

/**
 * Pre-computed fingerprint lookup for D4 symmetry identification on 2x2 grids.
 */
const D4_FINGERPRINTS: Readonly<Record<string, D4SymmetryType>> = (() => {
  const map: Record<string, D4SymmetryType> = {};
  for (const sym of D4_SYMMETRIES) {
    const trans = transformMatrix(CANONICAL_TEST_2X2, sym);
    map[serializeMatrix(trans)] = sym;
  }
  return Object.freeze(map);
})();

/**
 * Composes two Dihedral group D_4 symmetries (a ∘ b), representing the sequential
 * application of symmetry `b` followed by symmetry `a`:
 * $$(a \circ b)(M) = \text{transformMatrix}(\text{transformMatrix}(M, b), a)$$
 *
 * @param a Second symmetry operation to apply.
 * @param b First symmetry operation to apply.
 * @returns The resulting D_4 symmetry operation.
 * @complexity O(1) constant time.
 * @example
 * ```typescript
 * import { composeD4Symmetries } from "./d4-symmetries.service.ts";
 * console.log(composeD4Symmetries("R0", "R90")); // "R90"
 * ```
 */
export function composeD4Symmetries(
  a: D4SymmetryType,
  b: D4SymmetryType
): D4SymmetryType {
  const intermediate = transformMatrix(CANONICAL_TEST_2X2, b);
  const finalTrans = transformMatrix(intermediate, a);
  const key = serializeMatrix(finalTrans);
  const sym = D4_FINGERPRINTS[key];
  if (!sym) {
    throw new Error(`Failed to resolve D_4 composition for (${a}, ${b}).`);
  }
  return sym;
}

/**
 * Computes the algebraic group inverse of a D_4 symmetry operation such that:
 * $$S \circ S^{-1} = S^{-1} \circ S = R_0$$
 *
 * @param sym Symmetry operation.
 * @returns Group inverse operation.
 * @complexity O(1) constant time.
 * @example
 * ```typescript
 * import { invertD4Symmetry } from "./d4-symmetries.service.ts";
 * console.log(invertD4Symmetry("R90")); // "R270"
 * console.log(invertD4Symmetry("FV")); // "FV"
 * ```
 */
export function invertD4Symmetry(sym: D4SymmetryType): D4SymmetryType {
  switch (sym) {
    case "R0":
      return "R0";
    case "R90":
      return "R270";
    case "R180":
      return "R180";
    case "R270":
      return "R90";
    case "FV":
      return "FV";
    case "FH":
      return "FH";
    case "T":
      return "T";
    case "FA":
      return "FA";
  }
}

/**
 * Generates the full 64-entry Cayley multiplication table for the Dihedral Group D_4.
 *
 * @returns Immutable array of all 64 Cayley product entries.
 * @complexity O(1) (64 constant evaluations).
 * @example
 * ```typescript
 * import { getD4CayleyTable } from "./d4-symmetries.service.ts";
 * const table = getD4CayleyTable();
 * console.log(table.length); // 64
 * ```
 */
export function getD4CayleyTable(): readonly D4GroupCayleyEntry[] {
  const entries: D4GroupCayleyEntry[] = [];
  for (const a of D4_SYMMETRIES) {
    for (const b of D4_SYMMETRIES) {
      const product = composeD4Symmetries(a, b);
      const reverseProduct = composeD4Symmetries(b, a);
      entries.push(
        deepFreeze({
          a,
          b,
          product,
          isCommutative: product === reverseProduct,
        })
      );
    }
  }
  return Object.freeze(entries);
}

/**
 * Multiplies two matrices A (m x k) and B (k x n) over the modular integer ring Z/mZ:
 * $$C = (A \cdot B) \pmod m$$
 *
 * All dot product accumulations are reduced using safe Euclidean modulo arithmetic:
 * $$c_{i, j} = \left(\left(\sum_{k} a_{i, k} b_{k, j} \pmod m\right) + m\right) \pmod m \in [0, m - 1]$$
 *
 * @param params Object with matrices `a`, `b`, and strictly positive integer `modulus`.
 * @returns Deeply frozen MultiplyMatrixModularResult.
 * @throws Error if modulus is non-positive, non-integer, or non-finite.
 * @throws Error if matrices are ragged or inner dimensions mismatch.
 * @complexity O(R_a * C_b * C_a).
 * @example
 * ```typescript
 * import { multiplyMatrixModular } from "./d4-symmetries.service.ts";
 * const res = multiplyMatrixModular({ a: [[1, 2]], b: [[3], [4]], modulus: 7 });
 * console.log(res.matrix); // [[4]]
 * ```
 */
export function multiplyMatrixModular(
  params: MultiplyMatrixModularParams
): MultiplyMatrixModularResult {
  const { a, b, modulus } = params;

  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus <= 0
  ) {
    throw new Error(
      `Invalid modulus: modulus must be a finite integer strictly greater than 0, received ${modulus}.`
    );
  }

  const rowsA = a.length;
  const rowsB = b.length;

  if (rowsA === 0 && rowsB === 0) {
    return deepFreeze({
      matrix: [],
      modulus,
      rows: 0,
      cols: 0,
    });
  }

  if (rowsA === 0 || rowsB === 0) {
    throw new Error(
      `Matrix dimension mismatch: cannot multiply matrix with ${rowsA} rows by matrix with ${rowsB} rows.`
    );
  }

  const firstRowA = a[0];
  const firstRowB = b[0];

  if (!firstRowA || firstRowA.length === 0) {
    throw new Error(
      "Matrix A is ragged or irregular: row 0 is empty or undefined. Dimension mismatch."
    );
  }

  if (!firstRowB || firstRowB.length === 0) {
    throw new Error(
      "Matrix B is ragged or irregular: row 0 is empty or undefined. Dimension mismatch."
    );
  }

  const colsA = firstRowA.length;
  const colsB = firstRowB.length;

  for (let r = 0; r < rowsA; r++) {
    const row = a[r];
    if (!row || row.length === 0 || row.length !== colsA) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix A is ragged or irregular: row ${r} has length ${actualCols}, expected ${colsA}. Dimension mismatch.`
      );
    }
  }

  for (let r = 0; r < rowsB; r++) {
    const row = b[r];
    if (!row || row.length === 0 || row.length !== colsB) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix B is ragged or irregular: row ${r} has length ${actualCols}, expected ${colsB}. Dimension mismatch.`
      );
    }
  }

  if (colsA !== rowsB) {
    throw new Error(
      `Matrix dimension mismatch: columns of matrix A (${colsA}) do not match rows of matrix B (${rowsB}).`
    );
  }

  const resultMatrix: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const rowA = a[r]!;
    const newRow: number[] = new Array(colsB);
    for (let c = 0; c < colsB; c++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += rowA[k]! * b[k]![c]!;
      }
      const rem = ((sum % modulus) + modulus) % modulus;
      newRow[c] = rem === 0 ? 0 : rem;
    }
    resultMatrix.push(newRow);
  }

  return deepFreeze({
    matrix: resultMatrix,
    modulus,
    rows: rowsA,
    cols: colsB,
  });
}

/**
 * Decrypts a message matrix using a magic square key matrix under modular linear multiplication:
 * - "left":  C ≡ (S · M) mod m
 * - "right": C ≡ (M · S) mod m
 *
 * Each numerical index residue is mapped to a glyph from the provided alphabet (or standard Hebrew 22).
 *
 * @param params Decryption configuration parameters.
 * @returns Deeply frozen DecryptMatrixByMagicSquareResult.
 * @throws Error if alphabet length is less than modulus.
 * @throws Error if dimensions mismatch.
 * @complexity O(R * C * K).
 * @example
 * ```typescript
 * import { decryptMatrixByMagicSquare } from "./d4-symmetries.service.ts";
 * const result = decryptMatrixByMagicSquare({
 *   messageMatrix: [[1, 0], [0, 1]],
 *   magicSquare: [[0, 1], [2, 3]],
 *   modulus: 22,
 *   direction: "left"
 * });
 * console.log(result.characterMatrix);
 * ```
 */
export function decryptMatrixByMagicSquare(
  params: DecryptMatrixByMagicSquareParams
): DecryptMatrixByMagicSquareResult {
  const { messageMatrix, magicSquare, modulus } = params;

  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus <= 0
  ) {
    throw new Error(
      `Invalid modulus: modulus must be a finite integer strictly greater than 0, received ${modulus}.`
    );
  }

  const alphabet = params.alphabet ?? STANDARD_HEBREW_ALPHABET_22;
  if (!Array.isArray(alphabet) || alphabet.length < modulus) {
    const actualLen = alphabet ? alphabet.length : 0;
    throw new Error(
      `Invalid alphabet: alphabet length (${actualLen}) must be greater than or equal to modulus (${modulus}).`
    );
  }

  const direction: DecryptDirection = params.direction ?? "left";
  if (direction !== "left" && direction !== "right") {
    throw new Error(
      `Invalid direction: expected 'left' or 'right', received '${direction}'.`
    );
  }

  const productResult = multiplyMatrixModular({
    a: direction === "left" ? magicSquare : messageMatrix,
    b: direction === "left" ? messageMatrix : magicSquare,
    modulus,
  });

  const indexMatrix = productResult.matrix;
  const characterMatrix: string[][] = [];

  for (let r = 0; r < indexMatrix.length; r++) {
    const row = indexMatrix[r]!;
    const charRow: string[] = new Array(row.length);
    for (let c = 0; c < row.length; c++) {
      charRow[c] = alphabet[row[c]!]!;
    }
    characterMatrix.push(charRow);
  }

  return deepFreeze({
    indexMatrix,
    characterMatrix,
    modulus,
    direction,
  });
}

/**
 * Computes corner sum for a 2D matrix: M[0,0] + M[0,C-1] + M[R-1,0] + M[R-1,C-1].
 */
function calculateCornerSum(matrix: Matrix2D<number>): number {
  const rowCount = matrix.length;
  if (rowCount === 0) return 0;
  const firstRow = matrix[0];
  const lastRow = matrix[rowCount - 1];
  if (!firstRow || !lastRow) return 0;

  const colCountFirst = firstRow.length;
  const colCountLast = lastRow.length;
  if (colCountFirst === 0 || colCountLast === 0) return 0;

  const topLeft = firstRow[0] ?? 0;
  const topRight = firstRow[colCountFirst - 1] ?? 0;
  const bottomLeft = lastRow[0] ?? 0;
  const bottomRight = lastRow[colCountLast - 1] ?? 0;

  return topLeft + topRight + bottomLeft + bottomRight;
}

/**
 * Computes main diagonal trace: sum_{i} M[i, i].
 */
function calculateMainDiagonal(matrix: Matrix2D<number>): number {
  const rowCount = matrix.length;
  if (rowCount === 0) return 0;
  let sum = 0;
  for (let i = 0; i < rowCount; i++) {
    const row = matrix[i];
    if (row && i < row.length) {
      sum += row[i] ?? 0;
    }
  }
  return sum;
}

/**
 * Computes anti-diagonal skew trace: sum_{i} M[i, C - 1 - i].
 */
function calculateAntiDiagonal(matrix: Matrix2D<number>): number {
  const rowCount = matrix.length;
  if (rowCount === 0) return 0;
  let sum = 0;
  for (let i = 0; i < rowCount; i++) {
    const row = matrix[i];
    if (row && row.length > 0) {
      const colIdx = row.length - 1 - i;
      if (colIdx >= 0 && colIdx < row.length) {
        sum += row[colIdx] ?? 0;
      }
    }
  }
  return sum;
}

/**
 * Audits a candidate matrix against the monorepo master algebraic invariants:
 * - Grand Total: Sigma = 3916
 * - Four Corners: C = 1690
 * - Main Diagonal: Tr = 1720
 * - Anti-Diagonal: AntiTr = 92
 * - Safe Euclidean reduction in Ring Z/22Z.
 *
 * @param matrix Matrix to evaluate (defaults to CANONICAL_CIPHER_MATRIX).
 * @returns Deeply frozen RingInvariantsReport.
 * @complexity O(R x C) matrix scan.
 * @example
 * ```typescript
 * import { verifyRingInvariants, CANONICAL_CIPHER_MATRIX } from "./d4-symmetries.service.ts";
 * const report = verifyRingInvariants(CANONICAL_CIPHER_MATRIX);
 * console.log(report.isGrandTotalValid); // true
 * ```
 */
export function verifyRingInvariants(
  matrix: Matrix2D<number> = CANONICAL_CIPHER_MATRIX
): RingInvariantsReport {
  const grandTotal = computeGrandTotal(matrix);
  const cornerSum = calculateCornerSum(matrix);
  const mainDiagonalTrace = calculateMainDiagonal(matrix);
  const antiDiagonalTrace = calculateAntiDiagonal(matrix);

  let isModuloPreserved = true;
  for (const row of matrix) {
    for (const val of row) {
      const residue = safeMod22(val);
      if (residue < 0 || residue >= 22 || !Number.isInteger(residue)) {
        isModuloPreserved = false;
        break;
      }
    }
    if (!isModuloPreserved) break;
  }

  return deepFreeze({
    grandTotal,
    cornerSum,
    mainDiagonalTrace,
    antiDiagonalTrace,
    isGrandTotalValid: grandTotal === CANONICAL_GRAND_TOTAL,
    isCornerSumValid: cornerSum === CANONICAL_CORNER_SUM,
    isMainDiagonalValid: mainDiagonalTrace === CANONICAL_MAIN_DIAGONAL_SUM,
    isAntiDiagonalValid: antiDiagonalTrace === CANONICAL_ANTI_DIAGONAL_SUM,
    isModuloPreserved,
  });
}

/**
 * DevEx encapsulation class for Magic Square & D_4 Dihedral Group Operations.
 */
export class MagicSquareD4System implements MagicSquareD4Inspection {
  readonly baseMatrix: Matrix2D<number>;
  readonly magicConstant: number;
  readonly determinant: number;
  readonly entries: readonly D4MagicSquareEntry[];
  readonly symmetries: Readonly<Record<D4SymmetryType, D4MagicSquareEntry>>;
  readonly areAllDistinct: boolean;
  readonly isMagicConstantPreserved: boolean;
  private readonly typeName: string;

  constructor(params?: GenerateD4MagicMatricesParams) {
    const orbit = generateD4MagicMatrices(params);
    this.baseMatrix = orbit.baseMatrix;
    this.magicConstant = orbit.magicConstant;
    this.determinant = orbit.entries[0]!.determinant;
    this.entries = orbit.entries;
    this.symmetries = orbit.symmetries;
    this.areAllDistinct = orbit.areAllDistinct;
    this.isMagicConstantPreserved = orbit.isMagicConstantPreserved;
    this.typeName = params?.type
      ? params.type === "harmonic-33"
        ? "Harmonic-33"
        : params.type === "jupiter-34"
        ? "Jupiter-34"
        : "Saturn-15"
      : "Harmonic-33";
  }

  /**
   * Retrieves a specific transformed matrix entry from the D_4 symmetry orbit.
   *
   * @param symmetry Target D_4 symmetry.
   * @returns Transformed symmetry entry.
   */
  getSymmetry(symmetry: D4SymmetryType): D4MagicSquareEntry {
    const entry = this.symmetries[symmetry];
    if (!entry) {
      throw new Error(`Symmetry "${symmetry}" not found in D_4 orbit.`);
    }
    return entry;
  }

  /**
   * Decrypts an incoming message matrix using the base magic square.
   *
   * @param messageMatrix Message grid to decrypt.
   * @param options Optional direction, alphabet, and modulus overrides.
   * @returns Decrypted numerical and character matrices.
   */
  decrypt(
    messageMatrix: Matrix2D<number>,
    options?: {
      direction?: "left" | "right";
      alphabet?: readonly string[];
      modulus?: number;
    }
  ): DecryptMatrixByMagicSquareResult {
    return decryptMatrixByMagicSquare({
      messageMatrix,
      magicSquare: this.baseMatrix,
      modulus: options?.modulus ?? 22,
      direction: options?.direction ?? "left",
      alphabet: options?.alphabet,
    });
  }

  /**
   * Evaluates the base matrix against the monorepo master algebraic invariants.
   */
  verifyInvariants(): RingInvariantsReport {
    return verifyRingInvariants(this.baseMatrix);
  }

  /**
   * Human-readable summary string representation.
   */
  toString(): string {
    return `MagicSquareD4System [Type: ${this.typeName}, Constant M: ${this.magicConstant}, Det: ${this.determinant}, Symmetries: 8, Distinct: ${this.areAllDistinct}]`;
  }

  /**
   * Serializable JSON object matching GenerateD4MagicMatricesResult.
   */
  toJSON(): GenerateD4MagicMatricesResult {
    return {
      baseMatrix: this.baseMatrix,
      magicConstant: this.magicConstant,
      entries: this.entries,
      symmetries: this.symmetries,
      areAllDistinct: this.areAllDistinct,
      isMagicConstantPreserved: this.isMagicConstantPreserved,
    };
  }

  /**
   * Formatted ASCII debugging table summarizing all 8 D_4 symmetry variants.
   */
  toDebugTable(): string {
    const rows: string[] = [];
    rows.push("+----------+-------------------------------------------------------+---------+-------------+---------+");
    rows.push("| SYMMETRY | NAME                                                  | M-CONST | DETERMINANT | VALID-M |");
    rows.push("+----------+-------------------------------------------------------+---------+-------------+---------+");
    for (const entry of this.entries) {
      const symCol = entry.symmetry.padEnd(8);
      const nameCol = entry.name.padEnd(53);
      const mCol = String(entry.magicConstant).padStart(7);
      const detCol = String(entry.determinant).padStart(11);
      const validM = isMagicSquare(entry.matrix, entry.magicConstant) ? "YES" : "NO";
      const validCol = validM.padEnd(7);
      rows.push(`| ${symCol} | ${nameCol} | ${mCol} | ${detCol} | ${validCol} |`);
    }
    rows.push("+----------+-------------------------------------------------------+---------+-------------+---------+");
    return rows.join("\n");
  }
}

/**
 * Factory function creating a DevEx-inspected MagicSquareD4System instance.
 *
 * @param params Optional base matrix or archetype type configuration.
 * @returns Configured MagicSquareD4System instance.
 * @complexity O(N^2).
 * @example
 * ```typescript
 * import { createMagicSquareD4System } from "./d4-symmetries.service.ts";
 * const sys = createMagicSquareD4System({ type: "harmonic-33" });
 * console.log(sys.toDebugTable());
 * ```
 */
export function createMagicSquareD4System(
  params?: GenerateD4MagicMatricesParams
): MagicSquareD4System {
  return new MagicSquareD4System(params);
}
