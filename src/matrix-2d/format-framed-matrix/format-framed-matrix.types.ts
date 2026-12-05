/**
 * Universal Linguistic Matrix Model (ULMM) - Format Framed Matrix Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - A framed matrix representation integrates the 2D planar matrix M in M_{r x c}(T)
 *   with its isometric numerical valuations:
 *   - Row Sums: M . 1_c directly beside each row r_i.
 *   - Column Sums: 1_r^T . M directly underneath each column c_j.
 *   - Main Diagonal (SE trace): Tr(M).
 *   - Anti-Diagonal (SW antitrace): Tr(M . J_c).
 *   - Grand Total Bilinear Sum: 1_r^T . M . 1_c.
 */

import type { NumericalGridResult } from "../matrix-to-numerical-grid/index.ts";

/**
 * Configuration options for formatting a framed matrix.
 */
export interface FormatFramedMatrixOptions {
  /**
   * Column width in characters for padding cell contents (defaults to 4).
   */
  readonly cellWidth?: number;

  /**
   * Optional header/title banner rendered above the framed grid.
   */
  readonly title?: string;
}

/**
 * Parameter object contract for `formatFramedMatrix`.
 */
export interface FormatFramedMatrixParams {
  /**
   * 2D planar matrix containing strings, numbers, or characters.
   */
  readonly matrix: readonly (readonly (string | number)[])[];

  /**
   * Numerical evaluation containing row sums, column sums, diagonal traces, and grand total.
   */
  readonly numGrid: NumericalGridResult;

  /**
   * Formatting configuration options.
   */
  readonly options?: FormatFramedMatrixOptions;
}

/**
 * Dual input contract: allows either parameter object or positional arguments.
 */
export type FormatFramedMatrixInput =
  | readonly (readonly (string | number)[])[]
  | FormatFramedMatrixParams;

/**
 * Formatted framed matrix representation string.
 */
export type FormatFramedMatrixResult = string;
