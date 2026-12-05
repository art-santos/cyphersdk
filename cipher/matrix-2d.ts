/**
 * Matrix 2D Ingestion, Transformation, and Invariant Verification Module.
 * Part of Geometric Matrix Cipher Pipeline (Phase 1).
 */

import {
  classifyDimensionGeometry,
  normalizeUncialGreek,
  extractSquareSegment,
  createSquareMatrix,
  greekAtbashChar,
  applyGreekAtbashMatrix,
  GREEK_24_ALPHABET,
  GREEK_ATBASH_MAP,
  greekCharToIsopsephy,
  GREEK_ISOPSEPHY_MAP,
  mirrorMatrix,
  matrixToNumericalGrid,
  VALUE_TO_HEBREW_MISPAR_GADOL,
  HEBREW_MISPAR_GADOL_TO_VALUE,
  valueToMisparGadolChar,
  numericalGridToHebrewMatrix,
  formatFramedMatrix,
} from "../src/matrix-2d/index.ts";

export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

export type {
  DimensionGeometryType,
  DimensionGeometryInfo,
  SquareSegment,
  ExtractSquareSegmentParams,
  ExtractSquareSegmentResult,
  NormalizeUncialGreekParams,
  NormalizeUncialGreekInput,
  NormalizeUncialGreekResult,
  Matrix2D,
  CreateSquareMatrixParams,
  CreateSquareMatrixResult,
  GreekAlphabetChar,
  GreekAtbashCharParams,
  GreekAtbashCharInput,
  GreekAtbashCharResult,
  ApplyGreekAtbashMatrixParams,
  ApplyGreekAtbashMatrixInput,
  ApplyGreekAtbashMatrixResult,
  GreekCharToIsopsephyParams,
  GreekCharToIsopsephyInput,
  GreekCharToIsopsephyResult,
  MirrorMatrixAxis,
  MirrorMatrixParams,
  MirrorMatrixResult,
  NumericalGridResult,
  NumericalGridLanguage,
  MatrixToNumericalGridParams,
  MatrixToNumericalGridInput,
  ValueToMisparGadolCharParams,
  ValueToMisparGadolCharInput,
  ValueToMisparGadolCharResult,
  NumericalGridToHebrewMatrixParams,
  NumericalGridToHebrewMatrixInput,
  NumericalGridToHebrewMatrixResult,
  FormatFramedMatrixOptions,
  FormatFramedMatrixParams,
  FormatFramedMatrixInput,
  FormatFramedMatrixResult,
} from "../src/matrix-2d/index.ts";

export {
  classifyDimensionGeometry,
  normalizeUncialGreek,
  extractSquareSegment,
  createSquareMatrix,
  greekAtbashChar,
  applyGreekAtbashMatrix,
  GREEK_24_ALPHABET,
  GREEK_ATBASH_MAP,
  greekCharToIsopsephy,
  GREEK_ISOPSEPHY_MAP,
  mirrorMatrix,
  matrixToNumericalGrid,
  VALUE_TO_HEBREW_MISPAR_GADOL,
  HEBREW_MISPAR_GADOL_TO_VALUE,
  valueToMisparGadolChar,
  numericalGridToHebrewMatrix,
  formatFramedMatrix,
};

