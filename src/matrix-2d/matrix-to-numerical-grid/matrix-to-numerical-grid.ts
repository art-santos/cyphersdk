/**
 * Universal Linguistic Matrix Model (ULMM) - Matrix to Numerical Grid
 *
 * Transforms a 2D character matrix M ∈ ℳ_{n × n}(Σ) into a canonical numerical
 * valuation grid N ∈ ℳ_{n × n}(ℕ), delegating calculations strictly to the
 * Matrix Multiplication Paradigm:
 * - Row sums via matrix-vector product: N · 1 (bilinearSum)
 * - Column sums via vector-matrix product: 1^T · N (bilinearSum)
 * - Grand total via bilinear scalar contraction: 1^T · N · 1 (bilinearSum)
 * - Main diagonal sum via trace operator: Tr(N) = \sum_{i=0}^{n-1} N_{i,i} (traceOperator)
 * - Anti-diagonal sum via anti-trace operator: Tr(N · J_n) = \sum_{i=0}^{n-1} N_{i, n-1-i} (antitraceOperator)
 *
 * For Greek characters, valuations are resolved using Milesian isopsephy via `greekCharToIsopsephy`.
 * For Hebrew characters, valuations are resolved using Mispar Gadol via `HEBREW_MISPAR_GADOL_TO_VALUE`.
 */

import {
  bilinearSum,
  traceOperator,
  antitraceOperator,
} from "../../matrix-engine/index.ts";
import { greekCharToIsopsephy } from "../greek-char-to-isopsephy/index.ts";
import type {
  MatrixToNumericalGridInput,
  MatrixToNumericalGridParams,
  NumericalGridLanguage,
  NumericalGridResult,
} from "./matrix-to-numerical-grid.types.ts";

/**
 * Hebrew Mispar Gadol letter to integer valuation mapping (including final sofit letters).
 */
export const HEBREW_MISPAR_GADOL_TO_VALUE: Readonly<Record<string, number>> =
  Object.freeze({
    "א": 1,
    "ב": 2,
    "ג": 3,
    "ד": 4,
    "ה": 5,
    "ו": 6,
    "ז": 7,
    "ח": 8,
    "ט": 9,
    "י": 10,
    "כ": 20,
    "ל": 30,
    "מ": 40,
    "נ": 50,
    "ס": 60,
    "ע": 70,
    "פ": 80,
    "צ": 90,
    "ק": 100,
    "ר": 200,
    "ש": 300,
    "ת": 400,
    "ך": 500,
    "ם": 600,
    "ן": 700,
    "ף": 800,
    "ץ": 900,
  });

/**
 * Type guard verifying whether the input is a parameter object.
 */
function isParamsObject(
  input: MatrixToNumericalGridInput
): input is MatrixToNumericalGridParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "matrix" in input
  );
}

/**
 * Converts a Greek or Hebrew matrix into a numerical grid and computes invariant row/col/diagonal sums.
 *
 * Supports dual invocation styles:
 * - Direct arguments: `matrixToNumericalGrid(matrix, language?)`
 * - Parameter object: `matrixToNumericalGrid({ matrix, language? })`
 *
 * @param matrix 2D character matrix
 * @param language Language system ("greek" or "hebrew", defaults to "greek")
 * @returns Immutable NumericalGridResult containing grid, row/col sums, and diagonal traces
 */
export function matrixToNumericalGrid(
  matrix: readonly (readonly string[])[],
  language?: NumericalGridLanguage
): NumericalGridResult;

export function matrixToNumericalGrid(
  params: MatrixToNumericalGridParams
): NumericalGridResult;

export function matrixToNumericalGrid(
  matrixOrParams: MatrixToNumericalGridInput,
  languageParam?: NumericalGridLanguage
): NumericalGridResult;

export function matrixToNumericalGrid(
  matrixOrParams: MatrixToNumericalGridInput,
  languageParam?: NumericalGridLanguage
): NumericalGridResult {
  let matrix: readonly (readonly string[])[];
  let language: NumericalGridLanguage;

  if (Array.isArray(matrixOrParams)) {
    matrix = matrixOrParams;
    language = languageParam ?? "greek";
  } else if (isParamsObject(matrixOrParams)) {
    matrix = matrixOrParams.matrix;
    language = matrixOrParams.language ?? languageParam ?? "greek";
  } else {
    throw new TypeError(
      "Invalid input: expected a 2D matrix array or a MatrixToNumericalGridParams object."
    );
  }

  if (!Array.isArray(matrix)) {
    throw new TypeError("Matrix must be a 2D array.");
  }

  if (language !== "greek" && language !== "hebrew") {
    throw new TypeError(
      `Invalid language: "${String(language)}". Expected "greek" or "hebrew".`
    );
  }

  if (matrix.length === 0) {
    const { total: totalSum, rowSums, colSums } = bilinearSum({ matrix: [] });
    const { trace: mainDiagonalSum } = traceOperator({ matrix: [] });
    const { antitrace: antiDiagonalSum } = antitraceOperator({ matrix: [] });

    return {
      grid: Object.freeze([]),
      rowSums: Object.freeze(rowSums),
      colSums: Object.freeze(colSums),
      mainDiagonalSum,
      antiDiagonalSum,
      totalSum,
    };
  }

  const numRows = matrix.length;
  const grid: number[][] = [];

  for (let r = 0; r < numRows; r++) {
    const row = matrix[r];
    if (!Array.isArray(row)) {
      throw new TypeError(`Row at index ${r} is not an array.`);
    }
    const numRow: number[] = [];
    for (let c = 0; c < row.length; c++) {
      const char = row[c];
      if (typeof char !== "string") {
        throw new TypeError(`Matrix cell at (${r}, ${c}) must be a string.`);
      }
      const val =
        language === "hebrew"
          ? (HEBREW_MISPAR_GADOL_TO_VALUE[char] ?? 0)
          : greekCharToIsopsephy(char);
      numRow.push(val);
    }
    grid.push(numRow);
  }

  // 1. Bilinear form: Row sums (M · 1), Col sums (1^T · M), and Total sum (1^T · M · 1)
  const { total: totalSum, rowSums, colSums } = bilinearSum({ matrix: grid });

  // 2. Main diagonal trace: Tr(M)
  const { trace: mainDiagonalSum } = traceOperator({ matrix: grid });

  // 3. Anti-diagonal trace: Tr(M · J_n)
  const { antitrace: antiDiagonalSum } = antitraceOperator({ matrix: grid });

  return {
    grid: Object.freeze(grid.map((row) => Object.freeze([...row]))),
    rowSums: Object.freeze([...rowSums]),
    colSums: Object.freeze([...colSums]),
    mainDiagonalSum,
    antiDiagonalSum,
    totalSum,
  };
}
