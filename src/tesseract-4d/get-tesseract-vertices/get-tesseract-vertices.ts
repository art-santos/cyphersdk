/**
 * 4D Tesseract (Hypercube) - Get Tesseract Vertices
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Produces the 16 4D tesseract vertices mapping 4x4 matrix cells to {0, 1}^4 binary coordinates
 * and {-1, +1}^4 centered coordinates with exact Euclidean norm 2.0:
 *   ||v|| = sqrt(c3^2 + c2^2 + c1^2 + c0^2) = sqrt(1 + 1 + 1 + 1) = 2.0
 *
 * Identifies:
 * - Vertex 2 as Keystone Tav: (0, 0, 1, 0) at (row 0, col 2) with value 400.
 * - Vertices 5, 6, 9, 10 as Throne Room (Inner Sanctuary) with centroid (0, 0, 0, 0).
 */

import {
  normalizeUncialGreek,
  createSquareMatrix,
  applyGreekAtbashMatrix,
  mirrorMatrix,
  matrixToNumericalGrid,
  numericalGridToHebrewMatrix,
  greekCharToIsopsephy,
} from "../../matrix-2d/index.ts";

import {
  TESSERACT_VERTEX_COUNT,
  CANONICAL_HEBREW_CHARS,
  CANONICAL_HEBREW_VALUES,
} from "./get-tesseract-vertices.types.ts";

import type {
  Vector4D,
  TesseractVertex4D,
  GetTesseractVerticesParams,
  GetTesseractVerticesInput,
} from "./get-tesseract-vertices.types.ts";

/**
 * Standard Hebrew letter Mispar Gadol lookup table for matrix cells.
 */
const HEBREW_GEMATRIA: Readonly<Record<string, number>> = Object.freeze({
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10,
  "כ": 20, "ל": 30, "מ": 40, "נ": 50, "ס": 60, "ע": 70, "פ": 80, "צ": 90,
  "ק": 100, "ר": 200, "ש": 300, "ת": 400,
  "ך": 500, "ם": 600, "ן": 700, "ף": 800, "ץ": 900,
});

/**
 * Type guard checking if the input is a parameter object.
 */
function isParamsObject(input: unknown): input is GetTesseractVerticesParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Maps a single character to its numerical value (Hebrew Mispar Gadol or Greek isopsephy).
 */
function charToValue(char: string): number {
  if (char in HEBREW_GEMATRIA) {
    return HEBREW_GEMATRIA[char] ?? 0;
  }
  return greekCharToIsopsephy(char);
}

/**
 * Produces the 16 4D tesseract vertices mapping 4x4 matrix cells to {0, 1}^4 binary coordinates
 * and {-1, +1}^4 centered coordinates with exact Euclidean norm 2.0.
 *
 * Supports dual signatures:
 * - Direct matrix array or matrix text string: `getTesseractVertices(matrix)` / `getTesseractVertices(matrixText)`
 * - Parameter object: `getTesseractVertices({ matrix, numGrid, matrixText })`
 * - No arguments (canonical Line 2 default): `getTesseractVertices()`
 */
export function getTesseractVertices(): TesseractVertex4D[];
export function getTesseractVertices(
  matrix: readonly (readonly string[])[]
): TesseractVertex4D[];
export function getTesseractVertices(
  params: GetTesseractVerticesParams
): TesseractVertex4D[];
export function getTesseractVertices(
  matrixText: string
): TesseractVertex4D[];
export function getTesseractVertices(
  input?: GetTesseractVerticesInput
): TesseractVertex4D[];
export function getTesseractVertices(
  input?: GetTesseractVerticesInput
): TesseractVertex4D[] {
  let chars: readonly string[] = CANONICAL_HEBREW_CHARS;
  let values: readonly number[] = CANONICAL_HEBREW_VALUES;

  let matrixText: string | undefined;
  let matrix: readonly (readonly string[])[] | undefined;
  let numGrid: readonly (readonly number[])[] | undefined;

  if (typeof input === "string") {
    matrixText = input;
  } else if (Array.isArray(input)) {
    matrix = input;
  } else if (isParamsObject(input)) {
    matrixText = input.matrixText;
    matrix = input.matrix;
    numGrid = input.numGrid;
  }

  if (matrixText !== undefined && matrixText.trim().length > 0) {
    const matrixUncial = normalizeUncialGreek(matrixText);
    const validMatrixText =
      matrixUncial.length >= 16
        ? matrixUncial.slice(0, 16)
        : matrixText.slice(0, 16);

    if (validMatrixText.length === 16) {
      const sourceMatrix = createSquareMatrix(validMatrixText, 4);
      const atbashMatrix = applyGreekAtbashMatrix(sourceMatrix);
      const mirroredAtbash = mirrorMatrix(atbashMatrix, "horizontal");
      const gridResult = matrixToNumericalGrid(mirroredAtbash);
      const hebrewMatrix = numericalGridToHebrewMatrix(gridResult.grid);

      const dynamicChars: string[] = [];
      const dynamicValues: number[] = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          dynamicChars.push(hebrewMatrix[r]?.[c] ?? "");
          dynamicValues.push(gridResult.grid[r]?.[c] ?? 0);
        }
      }
      chars = dynamicChars;
      values = dynamicValues;
    }
  } else if (matrix !== undefined && matrix.length > 0) {
    const extractedChars: string[] = [];
    const extractedValues: number[] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const char = matrix[r]?.[c] ?? "";
        extractedChars.push(char);
        const val = numGrid?.[r]?.[c] ?? charToValue(char);
        extractedValues.push(val);
      }
    }
    chars = extractedChars;
    values = extractedValues;
  } else if (numGrid !== undefined && numGrid.length > 0) {
    const hebrewMatrix = numericalGridToHebrewMatrix(numGrid);
    const extractedChars: string[] = [];
    const extractedValues: number[] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        extractedChars.push(hebrewMatrix[r]?.[c] ?? "");
        extractedValues.push(numGrid[r]?.[c] ?? 0);
      }
    }
    chars = extractedChars;
    values = extractedValues;
  }

  const vertices: TesseractVertex4D[] = [];

  for (let i = 0; i < TESSERACT_VERTEX_COUNT; i++) {
    const b3 = (i >> 3) & 1;
    const b2 = (i >> 2) & 1;
    const b1 = (i >> 1) & 1;
    const b0 = i & 1;

    const row = Math.floor(i / 4);
    const col = i % 4;

    const c3 = 2 * b3 - 1;
    const c2 = 2 * b2 - 1;
    const c1 = 2 * b1 - 1;
    const c0 = 2 * b0 - 1;

    const binary: readonly [number, number, number, number] = [b3, b2, b1, b0];
    const centered: readonly [number, number, number, number] = [c3, c2, c1, c0];
    const coords4D: Vector4D = { x: c3, y: c2, z: c1, w: c0 };

    const isKeystone = i === 2; // (row 0, col 2) Tav = 400
    const isInnerSanctuary = i === 5 || i === 6 || i === 9 || i === 10;

    vertices.push({
      index: i,
      binary,
      centered,
      coords4D,
      row,
      col,
      char: chars[i] ?? "",
      value: values[i] ?? 0,
      isKeystone,
      isInnerSanctuary,
    });
  }

  return vertices;
}
