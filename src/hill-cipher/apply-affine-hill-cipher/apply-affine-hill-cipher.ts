/**
 * Universal Linguistic Matrix Model (ULMM) - Apply Affine Hill Cipher
 *
 * Implements Affine Hill Cipher block transformation for matrices and vectors:
 * - Encryption: C = (K · P + B) mod m
 * - Decryption: P = K^{-1} · (C - B) mod m
 *
 * Strictly adheres to the Matrix Multiplication Paradigm:
 * All linear transformations are computed via matrix-engine primitives:
 * - `modularMatrixMultiply`
 * - `matrixMultiply`
 */

import { modularMatrixMultiply } from "../../matrix-engine/modular-matrix-multiply/index.ts";
import { matrixMultiply } from "../../matrix-engine/matrix-multiply/index.ts";
import type {
  ApplyAffineHillCipherParams,
  ApplyAffineHillCipherResult,
} from "./apply-affine-hill-cipher.types.ts";

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isApplyAffineHillCipherParams(
  input: unknown
): input is ApplyAffineHillCipherParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "matrix" in input &&
    "key" in input
  );
}

/**
 * Validates that a key matrix is non-empty, non-ragged, and square.
 */
function validateKeyMatrix(
  key: readonly (readonly number[])[]
): number {
  if (key.length === 0) {
    throw new Error(
      "Key matrix is empty: cannot perform Hill cipher operation. Dimension mismatch."
    );
  }

  const firstRow = key[0];
  if (!firstRow || firstRow.length === 0) {
    throw new Error(
      "Key matrix has empty rows: dimension mismatch."
    );
  }

  const n = key.length;
  for (let r = 0; r < n; r++) {
    const row = key[r];
    if (!row || row.length !== n) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Key matrix must be square: row ${r} has ${actualCols} columns, expected ${n}. Dimension mismatch.`
      );
    }
  }

  return n;
}

/**
 * Validates that the input matrix is non-empty, non-ragged, and compatible with key dimension.
 */
function validateAndNormalizeInputMatrix(
  matrix: readonly (readonly number[])[],
  keyDim: number
): { normalized: number[][]; isRowVector: boolean; numRows: number; numCols: number } {
  if (matrix.length === 0) {
    return { normalized: [], isRowVector: false, numRows: 0, numCols: 0 };
  }

  const firstRow = matrix[0];
  if (!firstRow || firstRow.length === 0) {
    throw new Error(
      "Input matrix has empty rows: dimension mismatch."
    );
  }

  const rows = matrix.length;
  const cols = firstRow.length;

  for (let r = 0; r < rows; r++) {
    const row = matrix[r];
    if (!row || row.length !== cols) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `Input matrix is ragged or irregular: row ${r} has ${actualCols} columns, expected ${cols}. Dimension mismatch.`
      );
    }
  }

  // Row vector case: 1 x n where n === keyDim and keyDim > 1
  if (rows === 1 && cols === keyDim && keyDim > 1) {
    const colVector: number[][] = [];
    for (let c = 0; c < cols; c++) {
      colVector.push([firstRow[c]!]);
    }
    return {
      normalized: colVector,
      isRowVector: true,
      numRows: keyDim,
      numCols: 1,
    };
  }

  // Standard column-block matrix: rows must equal keyDim
  if (rows !== keyDim) {
    throw new Error(
      `Matrix dimension mismatch: key dimension is ${keyDim}x${keyDim}, but input matrix has ${rows} rows.`
    );
  }

  const copy: number[][] = matrix.map(row => [...row]);
  return {
    normalized: copy,
    isRowVector: false,
    numRows: rows,
    numCols: cols,
  };
}

/**
 * Extracts the appropriate bias scalar for element at row r, column c.
 * Supports 1D bias vector, 2D bias matrix, broadcast column/row, or broadcast scalar.
 */
function getBiasValue(
  bias: readonly (readonly number[])[] | readonly number[] | undefined,
  r: number,
  c: number,
  numRows: number,
  numCols: number
): number {
  if (bias === undefined) return 0;
  if (!Array.isArray(bias) || bias.length === 0) return 0;

  // 1D array: bias vector applied per row
  if (typeof bias[0] === "number") {
    const biasVec = bias as readonly number[];
    return r < biasVec.length ? (biasVec[r] ?? 0) : 0;
  }

  // 2D array
  const biasMat = bias as readonly (readonly number[])[];
  const bRows = biasMat.length;
  if (bRows === 0) return 0;
  const firstBRow = biasMat[0];
  if (!firstBRow || firstBRow.length === 0) return 0;
  const bCols = firstBRow.length;

  // Exact shape match
  if (bRows === numRows && bCols === numCols) {
    return biasMat[r]?.[c] ?? 0;
  }
  // Column vector broadcast (bCols === 1)
  if (bCols === 1 && r < bRows) {
    return biasMat[r]?.[0] ?? 0;
  }
  // Row vector broadcast (bRows === 1)
  if (bRows === 1 && c < bCols) {
    return biasMat[0]?.[c] ?? 0;
  }
  // Scalar broadcast (1x1)
  if (bRows === 1 && bCols === 1) {
    return biasMat[0]?.[0] ?? 0;
  }
  // In-bounds fallback
  if (r < bRows && c < (biasMat[r]?.length ?? 0)) {
    return biasMat[r]?.[c] ?? 0;
  }
  return 0;
}

/**
 * Encrypts or decrypts a matrix or vector using an Affine Hill Cipher:
 * - Encryption: C = (K · P + B) mod m
 * - Decryption: P = K^{-1} · (C - B) mod m
 *
 * Supports dual invocation signatures:
 * - Parameter object: `applyAffineHillCipher({ matrix, key, bias?, modulus?, direction? })`
 * - Positional arguments: `applyAffineHillCipher(matrix, key, bias?, modulus?, direction?)`
 *
 * @param params Object containing matrix, key, optional bias, optional modulus, and optional direction.
 * @returns Object containing transformed result matrix and modulus (if applied).
 */
export function applyAffineHillCipher(
  params: ApplyAffineHillCipherParams
): ApplyAffineHillCipherResult;
export function applyAffineHillCipher(
  matrix: readonly (readonly number[])[],
  key: readonly (readonly number[])[],
  bias?: readonly (readonly number[])[] | readonly number[],
  modulus?: number,
  direction?: "encrypt" | "decrypt"
): ApplyAffineHillCipherResult;
export function applyAffineHillCipher(
  arg1: ApplyAffineHillCipherParams | readonly (readonly number[])[],
  arg2?: readonly (readonly number[])[],
  arg3?: readonly (readonly number[])[] | readonly number[],
  arg4?: number,
  arg5?: "encrypt" | "decrypt"
): ApplyAffineHillCipherResult {
  let matrix: readonly (readonly number[])[];
  let key: readonly (readonly number[])[];
  let bias: readonly (readonly number[])[] | readonly number[] | undefined;
  let modulus: number | undefined;
  let direction: "encrypt" | "decrypt";

  if (isApplyAffineHillCipherParams(arg1)) {
    matrix = arg1.matrix;
    key = arg1.key;
    bias = arg1.bias;
    modulus = arg1.modulus;
    direction = arg1.direction ?? "encrypt";
  } else {
    matrix = arg1;
    key = arg2!;
    bias = arg3;
    modulus = arg4;
    direction = arg5 ?? "encrypt";
  }

  if (!matrix || !key) {
    throw new Error(
      "Missing required arguments: both matrix and key are required."
    );
  }

  if (direction !== "encrypt" && direction !== "decrypt") {
    throw new Error(
      `Invalid direction: "${String(direction)}". Expected "encrypt" or "decrypt".`
    );
  }

  if (modulus !== undefined) {
    if (!Number.isFinite(modulus) || !Number.isInteger(modulus) || modulus <= 1) {
      throw new Error(
        `Invalid modulus: modulus must be a finite integer strictly greater than 1, received ${modulus}.`
      );
    }
  }

  const keyDim = validateKeyMatrix(key);
  const { normalized, isRowVector, numRows, numCols } = validateAndNormalizeInputMatrix(
    matrix,
    keyDim
  );

  if (numRows === 0) {
    return {
      result: [],
      modulus,
    };
  }

  let finalMatrix: number[][];

  if (direction === "encrypt") {
    // 1. Multiply K · P
    const kp = modulus !== undefined
      ? modularMatrixMultiply({ a: key, b: normalized, modulus })
      : matrixMultiply({ a: key, b: normalized });

    // 2. Add bias B: (K · P + B)
    finalMatrix = [];
    for (let r = 0; r < numRows; r++) {
      const row: number[] = [];
      const kpRow = kp[r]!;
      for (let c = 0; c < numCols; c++) {
        let val = kpRow[c]! + getBiasValue(bias, r, c, numRows, numCols);
        if (modulus !== undefined) {
          val = ((val % modulus) + modulus) % modulus;
          if (val === 0) val = 0;
        }
        row.push(val);
      }
      finalMatrix.push(row);
    }
  } else {
    // Decryption: P = K^{-1} · (C - B)
    // 1. Subtract bias B: (C - B)
    const diffMatrix: number[][] = [];
    for (let r = 0; r < numRows; r++) {
      const row: number[] = [];
      const cRow = normalized[r]!;
      for (let c = 0; c < numCols; c++) {
        let val = cRow[c]! - getBiasValue(bias, r, c, numRows, numCols);
        if (modulus !== undefined) {
          val = ((val % modulus) + modulus) % modulus;
          if (val === 0) val = 0;
        }
        row.push(val);
      }
      diffMatrix.push(row);
    }

    // 2. Multiply K · (C - B)
    finalMatrix = modulus !== undefined
      ? (modularMatrixMultiply({ a: key, b: diffMatrix, modulus }) as number[][])
      : (matrixMultiply({ a: key, b: diffMatrix }) as number[][]);
  }

  // Restore row-vector orientation if input was a 1 x n row vector
  if (isRowVector) {
    const rowVec: number[] = [];
    for (let r = 0; r < keyDim; r++) {
      rowVec.push(finalMatrix[r]![0]!);
    }
    return {
      result: [rowVec],
      modulus,
    };
  }

  return {
    result: finalMatrix,
    modulus,
  };
}
