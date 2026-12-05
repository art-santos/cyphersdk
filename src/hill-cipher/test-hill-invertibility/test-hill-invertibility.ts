/**
 * Universal Linguistic Matrix Model (ULMM) - Hill Cipher Invertibility Operator
 *
 * Implements the fundamental Hill cipher key matrix invertibility test:
 * A key matrix K ∈ ℳ_{n × n}(ℤ/mℤ) is invertible if and only if
 *   gcd(det(K) mod m, m) = 1
 *
 * Adheres strictly to the Matrix Multiplication Law, Strict Determinism, and Purity.
 */

import type {
  TestHillInvertibilityParams,
  TestHillInvertibilityResult,
} from "./test-hill-invertibility.types.ts";

/**
 * Canonical Greek Plaintext Matrix G in 24-letter ordinal space (0-indexed):
 * Derived from Revelation 22:21 Line 2 uncial text: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ"
 * Row 0: [11,  4, 18,  0]  (Μ, Ε, Τ, Α)
 * Row 1: [18, 23, 12,  0]  (Τ, Ω, Ν, Α)
 * Row 2: [ 2,  8, 23, 12]  (Γ, Ι, Ω, Ν)
 * Row 3: [ 0, 11,  6, 12]  (Α, Μ, Η, Ν)
 *
 * Invariant Determinant: det(G_ord) = 21228.
 */
export const CANONICAL_G_ORD: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([11, 4, 18, 0]),
  Object.freeze([18, 23, 12, 0]),
  Object.freeze([2, 8, 23, 12]),
  Object.freeze([0, 11, 6, 12]),
]);

/**
 * Canonical Hebrew Keystone Matrix H in 24-letter ordinal space (0-indexed):
 * Derived via 24-letter Atbash and horizontal reflection: H_ord = -G_ord · J_4 + 23
 * Row 0: [23,  5, 19, 12]
 * Row 1: [23, 11,  0,  5]
 * Row 2: [11,  0, 15, 21]
 * Row 3: [11, 17, 12, 23]
 *
 * Invariant Determinant: det(H_ord) = -92484.
 */
export const CANONICAL_H_ORD: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([23, 5, 19, 12]),
  Object.freeze([23, 11, 0, 5]),
  Object.freeze([11, 0, 15, 21]),
  Object.freeze([11, 17, 12, 23]),
]);

/**
 * Pure helper to compute greatest common divisor of two non-negative BigInts
 * using the classical Euclidean algorithm.
 */
function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Pure helper to extract an (n-1) × (n-1) submatrix by omitting specified row and column.
 */
function getSubmatrixBigInt(
  matrix: readonly (readonly bigint[])[],
  skipRow: number,
  skipCol: number
): bigint[][] {
  const n = matrix.length;
  const sub: bigint[][] = [];
  for (let r = 0; r < n; r++) {
    if (r === skipRow) continue;
    const row = matrix[r]!;
    const subRow: bigint[] = [];
    for (let c = 0; c < n; c++) {
      if (c === skipCol) continue;
      subRow.push(row[c]!);
    }
    sub.push(subRow);
  }
  return sub;
}

/**
 * Pure helper to compute the exact integer determinant of an n × n square matrix using BigInt.
 * Uses closed-form expressions for n <= 3 and Laplace cofactor expansion along row 0 for n >= 4.
 */
function computeDeterminantBigInt(
  matrix: readonly (readonly bigint[])[]
): bigint {
  const n = matrix.length;
  if (n === 1) {
    return matrix[0]![0]!;
  }
  if (n === 2) {
    return (
      matrix[0]![0]! * matrix[1]![1]! -
      matrix[0]![1]! * matrix[1]![0]!
    );
  }
  if (n === 3) {
    const a = matrix[0]![0]!;
    const b = matrix[0]![1]!;
    const c = matrix[0]![2]!;
    const d = matrix[1]![0]!;
    const e = matrix[1]![1]!;
    const f = matrix[1]![2]!;
    const g = matrix[2]![0]!;
    const h = matrix[2]![1]!;
    const k = matrix[2]![2]!;
    return (
      a * (e * k - f * h) -
      b * (d * k - f * g) +
      c * (d * h - e * g)
    );
  }

  let det = 0n;
  for (let j = 0; j < n; j++) {
    const minor = getSubmatrixBigInt(matrix, 0, j);
    const term = matrix[0]![j]! * computeDeterminantBigInt(minor);
    det = j % 2 === 0 ? det + term : det - term;
  }
  return det;
}

/**
 * Type guard for TestHillInvertibilityParams.
 */
function isTestHillInvertibilityParams(
  arg: readonly (readonly number[])[] | TestHillInvertibilityParams
): arg is TestHillInvertibilityParams {
  return (
    typeof arg === "object" &&
    arg !== null &&
    "matrix" in arg &&
    "modulus" in arg
  );
}

/**
 * Evaluates whether a square matrix is invertible as a Hill cipher key
 * over the modular ring or field ℤ/mℤ.
 *
 * Mathematical Theorem:
 * A square matrix M ∈ ℳ_{n × n}(ℤ/mℤ) is invertible if and only if
 *   gcd(det(M) mod m, m) = 1.
 *
 * Supports dual signatures:
 * - Positional arguments: `testHillInvertibility(matrix, modulus)`
 * - Parameter object: `testHillInvertibility({ matrix, modulus })`
 *
 * @param matrix Square numeric matrix or parameter object
 * @param modulus Integer modulus m > 1 (when using positional arguments)
 * @returns Object containing isInvertible, determinant, determinantMod, gcd, and modulus
 * @throws Error if modulus is <= 1, non-integer, or non-finite
 * @throws Error if matrix is empty, non-square, or ragged
 */
export function testHillInvertibility(
  matrix: readonly (readonly number[])[],
  modulus: number
): TestHillInvertibilityResult;
export function testHillInvertibility(
  params: TestHillInvertibilityParams
): TestHillInvertibilityResult;
export function testHillInvertibility(
  matrixOrParams: readonly (readonly number[])[] | TestHillInvertibilityParams,
  modulusArg?: number
): TestHillInvertibilityResult {
  let matrix: readonly (readonly number[])[];
  let modulus: number;

  if (isTestHillInvertibilityParams(matrixOrParams)) {
    matrix = matrixOrParams.matrix;
    modulus = matrixOrParams.modulus;
  } else {
    matrix = matrixOrParams;
    if (modulusArg === undefined) {
      throw new Error(
        "Missing required parameter: modulus must be provided when using positional signature."
      );
    }
    modulus = modulusArg;
  }

  if (!Number.isFinite(modulus) || !Number.isInteger(modulus) || modulus <= 1) {
    throw new Error(
      `Invalid modulus: modulus must be a finite integer strictly greater than 1, received ${modulus}.`
    );
  }

  if (matrix.length === 0) {
    throw new Error(
      "Matrix is empty: cannot compute invertibility of an empty matrix. Dimension mismatch."
    );
  }

  const firstRow = matrix[0];
  if (!firstRow || firstRow.length === 0) {
    throw new Error(
      "Matrix has empty rows or zero columns: irregular empty square dimension mismatch."
    );
  }

  const numRows = matrix.length;
  const numCols = firstRow.length;

  for (let r = 0; r < numRows; r++) {
    const row = matrix[r];
    if (!row || row.length !== numCols) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix is ragged or irregular: row ${r} has ${actualCols} columns, expected ${numCols}. Dimension mismatch.`
      );
    }
  }

  if (numRows !== numCols) {
    throw new Error(
      `Matrix must be square: received rectangular matrix with ${numRows} rows and ${numCols} columns. Dimension mismatch.`
    );
  }

  for (let r = 0; r < numRows; r++) {
    const row = matrix[r]!;
    for (let c = 0; c < numCols; c++) {
      const val = row[c]!;
      if (!Number.isFinite(val)) {
        throw new Error(
          `Matrix element at [${r}, ${c}] is not a finite number: received ${val}.`
        );
      }
      if (!Number.isInteger(val)) {
        throw new Error(
          `Matrix element at [${r}, ${c}] is not an integer: received ${val}. Matrix elements must be integers.`
        );
      }
    }
  }

  const bigMatrix: bigint[][] = matrix.map((row) =>
    row.map((val) => BigInt(val))
  );
  const detBig = computeDeterminantBigInt(bigMatrix);
  const determinant = Number(detBig);

  const mBig = BigInt(modulus);
  const detModBig = ((detBig % mBig) + mBig) % mBig;
  const determinantMod = Number(detModBig);

  const gBig = gcdBigInt(detModBig, mBig);
  const gcd = Number(gBig);
  const isInvertible = gcd === 1;

  return {
    isInvertible,
    determinant,
    determinantMod,
    gcd,
    modulus,
  };
}
