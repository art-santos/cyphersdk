/**
 * Universal Linguistic Matrix Model (ULMM) - Known-Plaintext Hill Key Recovery
 *
 * Implements Known-Plaintext Attack cryptanalysis for Hill Ciphers:
 * Given plaintext matrix P and ciphertext matrix C satisfying C = K · P (mod m),
 * uniquely recovers the secret encryption key K = C · P^{-1} (mod m) over
 * finite rings ℤ_m, finite fields 𝔽_p, or the field of real numbers ℝ.
 *
 * Strictly adheres to the Matrix Multiplication Paradigm by delegating modular
 * and real matrix operations to matrix-engine primitives:
 * - `modularMatrixInverse`
 * - `modularMatrixMultiply`
 * - `matrixMultiply`
 */

import { modularMatrixInverse } from "../../matrix-engine/modular-matrix-inverse/index.ts";
import { modularMatrixMultiply } from "../../matrix-engine/modular-matrix-multiply/index.ts";
import { matrixMultiply } from "../../matrix-engine/matrix-multiply/index.ts";
import type {
  RecoverHillKeyParams,
  RecoverHillKeyResult,
} from "./recover-hill-key.types.ts";

/**
 * Type guard verifying if input conforms to parameter object contract.
 */
function isRecoverHillKeyParams(input: unknown): input is RecoverHillKeyParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "plaintext" in input &&
    "ciphertext" in input
  );
}

/**
 * Validates that a 2D matrix is non-empty, non-ragged, and rectangular.
 */
function validateMatrix(
  matrix: readonly (readonly number[])[],
  name: string
): { numRows: number; numCols: number } {
  if (matrix.length === 0) {
    throw new Error(
      `Matrix ${name} is empty: cannot perform operations on empty matrix. Dimension mismatch.`
    );
  }

  const firstRow = matrix[0];
  if (!firstRow || firstRow.length === 0) {
    throw new Error(
      `Matrix ${name} has empty rows: dimension mismatch.`
    );
  }

  const numRows = matrix.length;
  const numCols = firstRow.length;

  for (let r = 0; r < numRows; r++) {
    const row = matrix[r];
    if (!row || row.length !== numCols) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Matrix ${name} is ragged or irregular: row ${r} has ${actualCols} columns, expected ${numCols}. Dimension mismatch.`
      );
    }
  }

  return { numRows, numCols };
}

/**
 * Pure helper to compute real matrix inversion via Gauss-Jordan elimination with partial pivoting.
 */
function invertRealMatrix(
  matrix: readonly (readonly number[])[]
): number[][] {
  const n = matrix.length;
  const aug: number[][] = [];
  for (let i = 0; i < n; i++) {
    const row = matrix[i]!;
    const augRow: number[] = [];
    for (let j = 0; j < n; j++) {
      augRow.push(row[j]!);
    }
    for (let j = 0; j < n; j++) {
      augRow.push(i === j ? 1 : 0);
    }
    aug.push(augRow);
  }

  for (let i = 0; i < n; i++) {
    let pivotRow = i;
    let maxAbs = Math.abs(aug[i]![i]!);
    for (let r = i + 1; r < n; r++) {
      const absVal = Math.abs(aug[r]![i]!);
      if (absVal > maxAbs) {
        maxAbs = absVal;
        pivotRow = r;
      }
    }

    if (maxAbs < 1e-12) {
      throw new Error(
        "Matrix is singular or not invertible: cannot invert over R. Determinant is zero."
      );
    }

    if (pivotRow !== i) {
      const temp = aug[i]!;
      aug[i] = aug[pivotRow]!;
      aug[pivotRow] = temp;
    }

    const pivotVal = aug[i]![i]!;
    for (let c = 0; c < 2 * n; c++) {
      aug[i]![c] = aug[i]![c]! / pivotVal;
    }

    for (let r = 0; r < n; r++) {
      if (r !== i) {
        const factor = aug[r]![i]!;
        if (Math.abs(factor) > 1e-15) {
          for (let c = 0; c < 2 * n; c++) {
            aug[r]![c] = aug[r]![c]! - factor * aug[i]![c]!;
          }
        }
      }
    }
  }

  const inverse: number[][] = [];
  for (let i = 0; i < n; i++) {
    inverse.push(aug[i]!.slice(n));
  }
  return inverse;
}

/**
 * Recovers secret Hill key matrix K satisfying C = K · P (mod m) or C = K · P over ℝ.
 *
 * Supports dual invocation signatures:
 * - Parameter object: `recoverHillKey({ plaintext, ciphertext, modulus? })`
 * - Positional arguments: `recoverHillKey(plaintext, ciphertext, modulus?)`
 *
 * @param params Object containing plaintext matrix, ciphertext matrix, and optional modulus.
 * @returns Object containing recovered key matrix, modulus (if applied), and isExact flag.
 */
export function recoverHillKey(
  params: RecoverHillKeyParams
): RecoverHillKeyResult;
export function recoverHillKey(
  plaintext: readonly (readonly number[])[],
  ciphertext: readonly (readonly number[])[],
  modulus?: number
): RecoverHillKeyResult;
export function recoverHillKey(
  arg1: RecoverHillKeyParams | readonly (readonly number[])[],
  arg2?: readonly (readonly number[])[],
  arg3?: number
): RecoverHillKeyResult {
  let plaintext: readonly (readonly number[])[];
  let ciphertext: readonly (readonly number[])[];
  let modulus: number | undefined;

  if (isRecoverHillKeyParams(arg1)) {
    plaintext = arg1.plaintext;
    ciphertext = arg1.ciphertext;
    modulus = arg1.modulus;
  } else {
    plaintext = arg1;
    ciphertext = arg2!;
    modulus = arg3;
  }

  if (!plaintext || !ciphertext) {
    throw new Error(
      "Missing required arguments: both plaintext and ciphertext matrices are required."
    );
  }

  const pDims = validateMatrix(plaintext, "plaintext");
  const cDims = validateMatrix(ciphertext, "ciphertext");

  if (pDims.numRows !== pDims.numCols) {
    throw new Error(
      `Plaintext matrix must be square to be invertible: received ${pDims.numRows}x${pDims.numCols}. Dimension mismatch.`
    );
  }

  if (cDims.numCols !== pDims.numRows) {
    throw new Error(
      `Ciphertext column count (${cDims.numCols}) must match plaintext row count (${pDims.numRows}). Dimension mismatch.`
    );
  }

  if (modulus !== undefined) {
    if (!Number.isFinite(modulus) || !Number.isInteger(modulus) || modulus <= 1) {
      throw new Error(
        `Invalid modulus: modulus must be a finite integer strictly greater than 1, received ${modulus}.`
      );
    }

    // Solve over finite ring / field ℤ_m: K = C · P^{-1} (mod m)
    const pInvResult = modularMatrixInverse({ matrix: plaintext, modulus });
    const key = modularMatrixMultiply({
      a: ciphertext,
      b: pInvResult.inverse,
      modulus,
    });

    // Verification check: K · P mod m === C mod m
    const verification = modularMatrixMultiply({
      a: key,
      b: plaintext,
      modulus,
    });

    let isExact = true;
    for (let r = 0; r < cDims.numRows; r++) {
      for (let c = 0; c < cDims.numCols; c++) {
        const expectedVal = ((ciphertext[r]![c]! % modulus) + modulus) % modulus;
        if (verification[r]![c]! !== expectedVal) {
          isExact = false;
          break;
        }
      }
      if (!isExact) break;
    }

    return {
      key,
      modulus,
      isExact,
    };
  }

  // Solve over the field of real numbers ℝ: K = C · P^{-1}
  const pInvReal = invertRealMatrix(plaintext);
  const key = matrixMultiply({
    a: ciphertext,
    b: pInvReal,
  });

  // Verification check: ||K · P - C|| < 1e-4
  const verification = matrixMultiply({
    a: key,
    b: plaintext,
  });

  let isExact = true;
  for (let r = 0; r < cDims.numRows; r++) {
    for (let c = 0; c < cDims.numCols; c++) {
      const diff = Math.abs(verification[r]![c]! - ciphertext[r]![c]!);
      if (diff > 1e-4) {
        isExact = false;
        break;
      }
    }
    if (!isExact) break;
  }

  return {
    key,
    isExact,
  };
}
