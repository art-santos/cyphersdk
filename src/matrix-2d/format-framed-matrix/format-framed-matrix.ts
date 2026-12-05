/**
 * Universal Linguistic Matrix Model (ULMM) - Framed Matrix Formatter
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A framed matrix representation visually couples the 2D planar matrix
 *   M in M_{r x c}(T) with its tensor-derived dimensional metrics:
 *   - Row Sums: M . 1_c directly beside each row r_i.
 *   - Column Sums: 1_r^T . M directly underneath each column c_j.
 *   - Main Diagonal (SE trace): Tr(M).
 *   - Anti-Diagonal (SW antitrace): Tr(M . J_c).
 *   - Grand Total Bilinear Sum: 1_r^T . M . 1_c.
 *
 * Pure, deterministic string rendering with zero side effects and strict immutability.
 */

import type { NumericalGridResult } from "../matrix-to-numerical-grid/index.ts";
import type {
  FormatFramedMatrixOptions,
  FormatFramedMatrixParams,
  FormatFramedMatrixResult,
} from "./format-framed-matrix.types.ts";

/**
 * Type guard verifying whether input conforms to the parameter object contract.
 */
function isParamsObject(
  input: readonly (readonly (string | number)[])[] | FormatFramedMatrixParams
): input is FormatFramedMatrixParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "matrix" in input &&
    "numGrid" in input
  );
}

/**
 * Formats any matrix with integrated:
 * - Row Sums directly to the right of each row
 * - Column Sums directly underneath
 * - Main Diagonal (↘) and Anti-Diagonal (↙) Sums to the side
 * - Grand Total Sum
 *
 * @param matrix Matrix of characters or numbers.
 * @param numGrid Numerical evaluation containing row sums, column sums, diagonal traces, and grand total.
 * @param options Formatting options (cellWidth, title).
 * @returns Formatted ASCII grid string.
 */
export function formatFramedMatrix(
  matrix: readonly (readonly (string | number)[])[],
  numGrid: NumericalGridResult,
  options?: FormatFramedMatrixOptions
): FormatFramedMatrixResult;

/**
 * Formats a framed matrix using parameter object convention.
 *
 * @param params Parameter object containing matrix, numGrid, and optional options.
 * @returns Formatted ASCII grid string.
 */
export function formatFramedMatrix(
  params: FormatFramedMatrixParams
): FormatFramedMatrixResult;

/**
 * Implementation of formatFramedMatrix supporting dual calling conventions.
 */
export function formatFramedMatrix(
  matrixOrParams:
    | readonly (readonly (string | number)[])[]
    | FormatFramedMatrixParams,
  numGridParam?: NumericalGridResult,
  optionsParam?: FormatFramedMatrixOptions
): FormatFramedMatrixResult {
  let matrix: readonly (readonly (string | number)[])[];
  let numGrid: NumericalGridResult | undefined;
  let options: FormatFramedMatrixOptions | undefined;

  if (isParamsObject(matrixOrParams)) {
    matrix = matrixOrParams.matrix;
    numGrid = matrixOrParams.numGrid;
    options = matrixOrParams.options;
  } else {
    matrix = matrixOrParams;
    numGrid = numGridParam;
    options = optionsParam;
  }

  if (!Array.isArray(matrix)) {
    throw new Error("Invalid input: matrix must be a 2D array.");
  }

  const dim = matrix.length;
  if (dim === 0) {
    return "";
  }

  if (!numGrid) {
    throw new Error("Invalid input: numGrid is required when matrix is non-empty.");
  }

  const cellWidth = options?.cellWidth ?? 4;
  const lines: string[] = [];

  if (options?.title) {
    lines.push(options.title);
  }

  for (let r = 0; r < dim; r++) {
    const row = matrix[r];
    const rowStr = (row ?? [])
      .map((cell: string | number) => (cell !== undefined && cell !== null ? cell.toString() : "").padStart(cellWidth, " "))
      .join(" ");
    const rowSumVal = numGrid.rowSums[r] ?? 0;
    const rowSumStr = rowSumVal.toString().padStart(5, " ");
    lines.push(`  Row ${r}: [ ${rowStr} ]  | Row Sum: ${rowSumStr}`);
  }

  const dividerLength = Math.max(cellWidth * dim + dim + 15, 36);
  const divider = "-".repeat(dividerLength);
  lines.push(`  ${divider}`);

  const colSumsStr = numGrid.colSums
    .map(c => c.toString().padStart(cellWidth, " "))
    .join(" ");
  const mainDiagStr = numGrid.mainDiagonalSum.toString().padStart(5, " ");
  const antiDiagStr = numGrid.antiDiagonalSum.toString().padStart(5, " ");
  const totalSumStr = numGrid.totalSum.toString().padStart(5, " ");

  lines.push(`  Col Σ: [ ${colSumsStr} ]  | Main Diag (↘): ${mainDiagStr}`);
  lines.push(
    `  Grand Total: ${totalSumStr}`.padEnd(dividerLength + 4, " ") +
      `| Anti Diag (↙): ${antiDiagStr}`
  );

  return lines.join("\n");
}
