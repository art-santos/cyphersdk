import type {
  ModularMatrixInverseParams,
  ModularMatrixInverseResult,
} from "./modular-matrix-inverse.types.ts";

/**
 * Pure helper to compute extended greatest common divisor using BigInt:
 * Finds [gcd, x, y] such that a*x + b*y = gcd.
 */
function extendedGcdBigInt(a: bigint, b: bigint): [bigint, bigint, bigint] {
  let oldR = a;
  let r = b;
  let oldS = 1n;
  let s = 0n;
  let oldT = 0n;
  let t = 1n;

  while (r !== 0n) {
    const quotient = oldR / r;
    const tempR = r;
    r = oldR - quotient * r;
    oldR = tempR;

    const tempS = s;
    s = oldS - quotient * s;
    oldS = tempS;

    const tempT = t;
    t = oldT - quotient * t;
    oldT = tempT;
  }

  return [oldR, oldS, oldT];
}

/**
 * Pure helper to extract an (n-1) x (n-1) submatrix by dropping specified row and column.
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
 * Pure helper to compute the exact integer determinant of an n x n matrix using BigInt.
 * Uses closed-form expressions for n <= 3 and Laplace cofactor expansion for n >= 4.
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
 * Pure deterministic Modular Matrix Inverse operator:
 * M^{-1} = (det(M)^{-1} · adj(M)) mod m
 *
 * Inverts an n × n square matrix over the modular ring ℤ/mℤ.
 * Validates that the modulus is an integer > 1, the matrix is square and non-ragged,
 * and the determinant is coprime to the modulus (gcd(det, m) === 1).
 *
 * Mathematical Invariants:
 * - Fundamental identity: (M · M^{-1}) mod m === (M^{-1} · M) mod m === I_n.
 * - Adjugate identity: (M · adj(M)) mod m === (det(M) · I_n) mod m.
 * - Involutory property: ((M^{-1})^{-1}) mod m === M mod m.
 * - Normalization: Every element of inverse and adjugate strictly belongs to [0, m - 1].
 *
 * @param params Object containing square matrix `matrix` and positive integer `modulus`.
 * @returns Object containing modular inverse matrix, determinant, determinant modular inverse,
 *          adjugate matrix, and invertibility flag (always true if returned without error).
 * @throws Error if modulus <= 1, non-integer, or non-finite.
 * @throws Error if matrix is empty, non-square, or ragged.
 * @throws Error if matrix is singular or determinant is not coprime to modulus.
 */
export function modularMatrixInverse(
  params: ModularMatrixInverseParams
): ModularMatrixInverseResult {
  const { matrix, modulus } = params;

  if (!Number.isFinite(modulus) || !Number.isInteger(modulus) || modulus <= 1) {
    throw new Error(
      `Invalid modulus: modulus must be a finite integer strictly greater than 1, received ${modulus}.`
    );
  }

  if (matrix.length === 0) {
    throw new Error(
      "Matrix is empty: cannot compute modular inverse of an empty matrix. Dimension mismatch."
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

  if (numRows === 1) {
    const rawVal = matrix[0]![0]!;
    const detMod = ((rawVal % modulus) + modulus) % modulus;
    if (detMod === 0) {
      throw new Error(
        `Matrix is singular or not invertible: determinant is 0 mod ${modulus}.`
      );
    }

    const [gcd, x] = extendedGcdBigInt(BigInt(detMod), BigInt(modulus));
    if (gcd !== 1n) {
      throw new Error(
        `Matrix is not invertible: determinant (${detMod}) is singular or not coprime to modulus (${modulus}).`
      );
    }

    const mBig = BigInt(modulus);
    const detInvBig = ((x % mBig) + mBig) % mBig;
    const detInv = Number(detInvBig);

    return {
      inverse: [[detInv === 0 ? 0 : detInv]],
      determinant: detMod,
      determinantInverse: detInv,
      adjugate: [[1]],
      isInvertible: true,
    };
  }

  const bigMatrix: bigint[][] = matrix.map((row) =>
    row.map((val) => BigInt(val))
  );
  const mBig = BigInt(modulus);
  const detBig = computeDeterminantBigInt(bigMatrix);
  const detModBig = ((detBig % mBig) + mBig) % mBig;
  const detMod = Number(detModBig);

  if (detMod === 0) {
    throw new Error(
      `Matrix is singular or not invertible: determinant is 0 mod ${modulus}.`
    );
  }

  const [gcd, x] = extendedGcdBigInt(detModBig, mBig);
  if (gcd !== 1n) {
    throw new Error(
      `Matrix is not invertible: determinant (${detMod}) is singular or not coprime to modulus (${modulus}).`
    );
  }

  const detInvBig = ((x % mBig) + mBig) % mBig;
  const detInv = Number(detInvBig);

  const adjugate: number[][] = [];
  const inverse: number[][] = [];

  for (let r = 0; r < numRows; r++) {
    const adjRow: number[] = [];
    const invRow: number[] = [];
    for (let c = 0; c < numCols; c++) {
      // Adjugate is the transpose of the cofactor matrix: adj[r][c] = cofactor(c, r)
      const minor = getSubmatrixBigInt(bigMatrix, c, r);
      const minorDet = computeDeterminantBigInt(minor);
      const sign = (r + c) % 2 === 0 ? 1n : -1n;
      const cofactor = sign * minorDet;
      const adjValBig = ((cofactor % mBig) + mBig) % mBig;
      const adjVal = Number(adjValBig);
      adjRow.push(adjVal === 0 ? 0 : adjVal);

      const invValBig = ((adjValBig * detInvBig) % mBig + mBig) % mBig;
      const invVal = Number(invValBig);
      invRow.push(invVal === 0 ? 0 : invVal);
    }
    adjugate.push(adjRow);
    inverse.push(invRow);
  }

  return {
    inverse,
    determinant: detMod,
    determinantInverse: detInv,
    adjugate,
    isInvertible: true,
  };
}
