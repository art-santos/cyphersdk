import type {
  Matrix2D,
  MatrixProductInvariantParams,
  MatrixProductInvariantResult,
} from "./compute-matrix-product-invariant.types.ts";

/**
 * Validates that a matrix is a non-empty, rectangular 2D array.
 *
 * @param matrix The 2D matrix to validate.
 * @param name Parameter name used in error messages.
 * @returns Dimension object { rows, cols }.
 * @throws Error if matrix is not an array, is empty, has empty rows, or is ragged.
 */
function validateMatrix(
  matrix: Matrix2D<number>,
  name: string
): { rows: number; cols: number } {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error(`Invalid ${name}: matrix must be a non-empty 2D array.`);
  }

  const rows = matrix.length;
  const firstRow = matrix[0];
  if (!Array.isArray(firstRow) || firstRow.length === 0) {
    throw new Error(
      `Invalid ${name}: row 0 is empty or not an array. Matrix must be rectangular and non-empty.`
    );
  }

  const cols = firstRow.length;
  for (let r = 0; r < rows; r++) {
    const row = matrix[r];
    if (!Array.isArray(row) || row.length !== cols) {
      const actualCols = Array.isArray(row) ? row.length : 0;
      throw new Error(
        `Matrix ${name} is ragged or irregular: row ${r} has length ${actualCols}, expected ${cols}.`
      );
    }
  }

  return { rows, cols };
}

/**
 * Computes the grand total sum of all elements in a 2D matrix.
 *
 * @param matrix The 2D matrix.
 * @returns Sum of all elements.
 */
function computeMatrixSum(matrix: Matrix2D<number>): number {
  let sum = 0;
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r]!;
    for (let c = 0; c < row.length; c++) {
      sum += row[c]!;
    }
  }
  return sum;
}

/**
 * Determines whether a matrix is semi-magic (all row sums and all column sums are equal).
 *
 * @param matrix The rectangular 2D matrix.
 * @returns Object indicating whether it is semi-magic and the magic constant.
 */
function checkSemiMagic(matrix: Matrix2D<number>): {
  isMagic: boolean;
  constant: number;
} {
  const rows = matrix.length;
  const cols = matrix[0]!.length;
  if (rows !== cols || rows === 0) {
    return { isMagic: false, constant: 0 };
  }

  let targetSum = 0;
  for (let c = 0; c < cols; c++) {
    targetSum += matrix[0]![c]!;
  }

  // Check all row sums
  for (let r = 0; r < rows; r++) {
    let rSum = 0;
    const row = matrix[r]!;
    for (let c = 0; c < cols; c++) {
      rSum += row[c]!;
    }
    if (rSum !== targetSum) {
      return { isMagic: false, constant: 0 };
    }
  }

  // Check all column sums
  for (let c = 0; c < cols; c++) {
    let cSum = 0;
    for (let r = 0; r < rows; r++) {
      cSum += matrix[r]![c]!;
    }
    if (cSum !== targetSum) {
      return { isMagic: false, constant: 0 };
    }
  }

  return { isMagic: true, constant: targetSum };
}

/**
 * Computes the matrix product and evaluates the bilinear energy conservation invariant:
 * 1^T · (keyMatrix · messageMatrix) · 1 = magicConstant × messageGrandTotal
 *
 * Pure, side-effect-free function:
 * - Validates dimensional rectangularity and inner-dimension compatibility.
 * - Computes standard linear matrix product C = key · message.
 * - Computes marginal row and column sums.
 * - Computes product grand total and expected bilinear invariant total.
 * - Auto-detects left vs right magic square multiplication if parameters are not provided.
 * - Returns deeply frozen immutable result.
 *
 * @param params Object containing keyMatrix, messageMatrix, and optional magicConstant / messageGrandTotal overrides.
 * @returns Deeply frozen MatrixProductInvariantResult.
 * @throws Error if inputs are invalid or dimensions are incompatible.
 */
export function computeMatrixProductInvariant(
  params: MatrixProductInvariantParams
): MatrixProductInvariantResult {
  if (!params || typeof params !== "object") {
    throw new Error("Invalid parameters: params must be an object.");
  }

  const {
    keyMatrix,
    messageMatrix,
    magicConstant: explicitMagicConstant,
    messageGrandTotal: explicitMessageGrandTotal,
  } = params;

  const { rows: keyRows, cols: keyCols } = validateMatrix(
    keyMatrix,
    "keyMatrix"
  );
  const { rows: msgRows, cols: msgCols } = validateMatrix(
    messageMatrix,
    "messageMatrix"
  );

  if (keyCols !== msgRows) {
    throw new Error(
      `Matrix dimension mismatch: columns of keyMatrix (${keyCols}) do not match rows of messageMatrix (${msgRows}).`
    );
  }

  const productMatrix: (readonly number[])[] = [];
  const rowSums: number[] = new Array(keyRows);
  const colSums: number[] = new Array(msgCols).fill(0);
  let grandTotal = 0;

  for (let i = 0; i < keyRows; i++) {
    const keyRow = keyMatrix[i]!;
    const productRow: number[] = new Array(msgCols);
    let rSum = 0;
    for (let j = 0; j < msgCols; j++) {
      let cellSum = 0;
      for (let k = 0; k < keyCols; k++) {
        cellSum += keyRow[k]! * messageMatrix[k]![j]!;
      }
      productRow[j] = cellSum;
      rSum += cellSum;
      colSums[j] = (colSums[j] ?? 0) + cellSum;
    }
    productMatrix.push(Object.freeze(productRow));
    rowSums[i] = rSum;
    grandTotal += rSum;
  }

  const keyMagic = checkSemiMagic(keyMatrix);
  const msgMagic = checkSemiMagic(messageMatrix);
  const isRightMultiplication = !keyMagic.isMagic && msgMagic.isMagic;

  const defaultMagicConstant = isRightMultiplication
    ? msgMagic.constant
    : keyMatrix[0]!.reduce((sum, val) => sum + val, 0);

  const defaultMessageGrandTotal = isRightMultiplication
    ? computeMatrixSum(keyMatrix)
    : computeMatrixSum(messageMatrix);

  const magicConstant =
    explicitMagicConstant !== undefined
      ? explicitMagicConstant
      : defaultMagicConstant;

  const messageGrandTotal =
    explicitMessageGrandTotal !== undefined
      ? explicitMessageGrandTotal
      : defaultMessageGrandTotal;

  const expectedBilinearTotal = magicConstant * messageGrandTotal;
  const isConserved = grandTotal === expectedBilinearTotal;

  return Object.freeze({
    productMatrix: Object.freeze(productMatrix),
    rowSums: Object.freeze(rowSums),
    colSums: Object.freeze(colSums),
    grandTotal,
    expectedBilinearTotal,
    isConserved,
  });
}
