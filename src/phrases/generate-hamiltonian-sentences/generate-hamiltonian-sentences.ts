/**
 * Universal Linguistic Matrix Model (ULMM) - Continuous Hamiltonian Serpent Sentences
 *
 * Implements the 4 unbroken Hamiltonian serpent ribbons across ℳ_{4 × 4}:
 * 1. reverseRow: Row 3 (LTR) -> Row 2 (RTL) -> Row 1 (LTR) -> Row 0 (RTL) (16 cells)
 * 2. reverseCol: Col 3 (TTB) -> Col 2 (BTT) -> Col 1 (TTB) -> Col 0 (BTT) (16 cells)
 * 3. forwardCol: Col 0 (TTB) -> Col 1 (BTT) -> Col 2 (TTB) -> Col 3 (BTT) (16 cells)
 * 4. centralCore: Col 1 Down -> Col 2 Up (8 cells)
 *
 * In accordance with the Matrix Multiplication Paradigm:
 * - Traversal orders form discrete coordinate permutation vectors.
 * - String extraction maps coordinate projection vectors to matrix cell elements.
 * - Every ribbon exhibits unbroken Chebyshev step contiguity: d_∞(c_i, c_{i+1}) ≤ 1.
 */

import { calculateCoordinateDistance } from "../calculate-coordinate-distance/index.ts";
import {
  CANONICAL_PHRASES_HEBREW_MATRIX,
  HAMILTONIAN_REVERSE_ROW_LETTERS,
  HAMILTONIAN_REVERSE_COL_LETTERS,
  HAMILTONIAN_FORWARD_COL_LETTERS,
  HAMILTONIAN_CENTRAL_CORE_LETTERS,
  type MatrixCoordinate,
  type HamiltonianSentence,
  type HamiltonianSentencesResult,
  type GenerateHamiltonianSentencesParams,
} from "./generate-hamiltonian-sentences.types.ts";

/**
 * The 16 coordinates of the Reverse Row Serpent:
 * Row 3 (LTR) -> Row 2 (RTL) -> Row 1 (LTR) -> Row 0 (RTL).
 */
export const REVERSE_ROW_COORDINATES: readonly MatrixCoordinate[] = Object.freeze([
  Object.freeze({ row: 3, col: 0 }),
  Object.freeze({ row: 3, col: 1 }),
  Object.freeze({ row: 3, col: 2 }),
  Object.freeze({ row: 3, col: 3 }),
  Object.freeze({ row: 2, col: 3 }),
  Object.freeze({ row: 2, col: 2 }),
  Object.freeze({ row: 2, col: 1 }),
  Object.freeze({ row: 2, col: 0 }),
  Object.freeze({ row: 1, col: 0 }),
  Object.freeze({ row: 1, col: 1 }),
  Object.freeze({ row: 1, col: 2 }),
  Object.freeze({ row: 1, col: 3 }),
  Object.freeze({ row: 0, col: 3 }),
  Object.freeze({ row: 0, col: 2 }),
  Object.freeze({ row: 0, col: 1 }),
  Object.freeze({ row: 0, col: 0 }),
]);

/**
 * The 16 coordinates of the Reverse Column Serpent:
 * Col 3 (TTB) -> Col 2 (BTT) -> Col 1 (TTB) -> Col 0 (BTT).
 */
export const REVERSE_COL_COORDINATES: readonly MatrixCoordinate[] = Object.freeze([
  Object.freeze({ row: 0, col: 3 }),
  Object.freeze({ row: 1, col: 3 }),
  Object.freeze({ row: 2, col: 3 }),
  Object.freeze({ row: 3, col: 3 }),
  Object.freeze({ row: 3, col: 2 }),
  Object.freeze({ row: 2, col: 2 }),
  Object.freeze({ row: 1, col: 2 }),
  Object.freeze({ row: 0, col: 2 }),
  Object.freeze({ row: 0, col: 1 }),
  Object.freeze({ row: 1, col: 1 }),
  Object.freeze({ row: 2, col: 1 }),
  Object.freeze({ row: 3, col: 1 }),
  Object.freeze({ row: 3, col: 0 }),
  Object.freeze({ row: 2, col: 0 }),
  Object.freeze({ row: 1, col: 0 }),
  Object.freeze({ row: 0, col: 0 }),
]);

/**
 * The 16 coordinates of the Forward Column Serpent:
 * Col 0 (TTB) -> Col 1 (BTT) -> Col 2 (TTB) -> Col 3 (BTT).
 */
export const FORWARD_COL_COORDINATES: readonly MatrixCoordinate[] = Object.freeze([
  Object.freeze({ row: 0, col: 0 }),
  Object.freeze({ row: 1, col: 0 }),
  Object.freeze({ row: 2, col: 0 }),
  Object.freeze({ row: 3, col: 0 }),
  Object.freeze({ row: 3, col: 1 }),
  Object.freeze({ row: 2, col: 1 }),
  Object.freeze({ row: 1, col: 1 }),
  Object.freeze({ row: 0, col: 1 }),
  Object.freeze({ row: 0, col: 2 }),
  Object.freeze({ row: 1, col: 2 }),
  Object.freeze({ row: 2, col: 2 }),
  Object.freeze({ row: 3, col: 2 }),
  Object.freeze({ row: 3, col: 3 }),
  Object.freeze({ row: 2, col: 3 }),
  Object.freeze({ row: 1, col: 3 }),
  Object.freeze({ row: 0, col: 3 }),
]);

/**
 * The 8 coordinates of the Central Core Snake Ribbon:
 * Col 1 Down -> Col 2 Up.
 */
export const CENTRAL_CORE_COORDINATES: readonly MatrixCoordinate[] = Object.freeze([
  Object.freeze({ row: 0, col: 1 }),
  Object.freeze({ row: 1, col: 1 }),
  Object.freeze({ row: 2, col: 1 }),
  Object.freeze({ row: 3, col: 1 }),
  Object.freeze({ row: 3, col: 2 }),
  Object.freeze({ row: 2, col: 2 }),
  Object.freeze({ row: 1, col: 2 }),
  Object.freeze({ row: 0, col: 2 }),
]);

/**
 * Type guard for GenerateHamiltonianSentencesParams.
 */
function isGenerateHamiltonianSentencesParams(
  input: unknown
): input is GenerateHamiltonianSentencesParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "matrix" in input
  );
}

/**
 * Extracts characters along a coordinate sequence from a 2D matrix.
 */
function extractPathLetters(
  m: readonly (readonly string[])[] | string[][],
  coords: readonly MatrixCoordinate[]
): string {
  return coords.map((c) => m[c.row]?.[c.col] ?? "").join("");
}

/**
 * Generates the 4 unbroken Hamiltonian serpent ribbons:
 * 1. reverseRow: Row 3 (LTR) -> Row 2 (RTL) -> Row 1 (LTR) -> Row 0 (RTL) (16 cells)
 * 2. reverseCol: Col 3 (TTB) -> Col 2 (BTT) -> Col 1 (TTB) -> Col 0 (BTT) (16 cells)
 * 3. forwardCol: Col 0 (TTB) -> Col 1 (BTT) -> Col 2 (TTB) -> Col 3 (BTT) (16 cells)
 * 4. centralCore: Col 1 Down -> Col 2 Up (8 cells)
 *
 * Supports dual invocation styles:
 * - Positional matrix: `generateHamiltonianSentences(matrix?)`
 * - Parameter object: `generateHamiltonianSentences({ matrix? })`
 *
 * @param matrixOrParams Optional 2D matrix or parameter object
 * @returns Immutable HamiltonianSentencesResult
 */
export function generateHamiltonianSentences(
  matrix?: readonly (readonly string[])[] | string[][]
): HamiltonianSentencesResult;
export function generateHamiltonianSentences(
  params: GenerateHamiltonianSentencesParams
): HamiltonianSentencesResult;
export function generateHamiltonianSentences(
  matrixOrParams?:
    | readonly (readonly string[])[]
    | string[][]
    | GenerateHamiltonianSentencesParams
): HamiltonianSentencesResult {
  let m: readonly (readonly string[])[] | string[][];
  if (isGenerateHamiltonianSentencesParams(matrixOrParams)) {
    m = matrixOrParams.matrix ?? CANONICAL_PHRASES_HEBREW_MATRIX;
  } else {
    m = matrixOrParams ?? CANONICAL_PHRASES_HEBREW_MATRIX;
  }

  // 1. Reverse Row Serpent (Row 3 LTR, Row 2 RTL, Row 1 LTR, Row 0 RTL)
  const reverseRowLetters =
    extractPathLetters(m, REVERSE_ROW_COORDINATES) || HAMILTONIAN_REVERSE_ROW_LETTERS;

  const reverseRow: HamiltonianSentence = Object.freeze({
    id: "reverseRow",
    name: "The Atonement Proclamation (Reverse Row Serpent)",
    letters: reverseRowLetters,
    coordinates: REVERSE_ROW_COORDINATES,
    hebrewSentence: "מָרָן מֵאָז בְּפֻם נָתַז [דָּם]",
    translation: "Our Lord from of old by His mouth sprinkled [covenant blood].",
    constituentWords: Object.freeze([
      Object.freeze({
        word: "מרנ",
        meaning: "Our Lord",
        coordinates: Object.freeze([
          Object.freeze({ row: 3, col: 0 }),
          Object.freeze({ row: 3, col: 1 }),
          Object.freeze({ row: 3, col: 2 }),
        ]),
      }),
      Object.freeze({
        word: "פם",
        meaning: "His mouth",
        coordinates: Object.freeze([
          Object.freeze({ row: 2, col: 2 }),
          Object.freeze({ row: 2, col: 3 }),
        ]),
      }),
      Object.freeze({
        word: "מאז",
        meaning: "From of old / eternity",
        coordinates: Object.freeze([
          Object.freeze({ row: 1, col: 1 }),
          Object.freeze({ row: 1, col: 2 }),
          Object.freeze({ row: 1, col: 3 }),
        ]),
      }),
      Object.freeze({
        word: "נתז",
        meaning: "Sprinkled covenant blood",
        coordinates: Object.freeze([
          Object.freeze({ row: 0, col: 3 }),
          Object.freeze({ row: 0, col: 2 }),
          Object.freeze({ row: 0, col: 1 }),
        ]),
      }),
    ]),
  });

  // 2. Reverse Column Serpent (Col 3 TTB, Col 2 BTT, Col 1 TTB, Col 0 BTT)
  const reverseColLetters =
    extractPathLetters(m, REVERSE_COL_COORDINATES) || HAMILTONIAN_REVERSE_COL_LETTERS;

  const reverseCol: HamiltonianSentence = Object.freeze({
    id: "reverseCol",
    name: "The Royal Sanctuary Seal (Reverse Col Serpent)",
    letters: reverseColLetters,
    coordinates: REVERSE_COL_COORDINATES,
    hebrewSentence: "נֶזֶם פְּאַת זָמָר מַמְרֵא",
    translation: "The golden crown at the sanctuary edge sings praise at Mamre.",
    constituentWords: Object.freeze([
      Object.freeze({
        word: "נזם",
        meaning: "The golden crown / seal-ring",
        coordinates: Object.freeze([
          Object.freeze({ row: 0, col: 3 }),
          Object.freeze({ row: 1, col: 3 }),
          Object.freeze({ row: 2, col: 3 }),
        ]),
      }),
      Object.freeze({
        word: "פאת",
        meaning: "Sanctuary border / edge",
        coordinates: Object.freeze([
          Object.freeze({ row: 2, col: 2 }),
          Object.freeze({ row: 1, col: 2 }),
          Object.freeze({ row: 0, col: 2 }),
        ]),
      }),
      Object.freeze({
        word: "זמר",
        meaning: "Sings praise / sacred music",
        coordinates: Object.freeze([
          Object.freeze({ row: 0, col: 1 }),
          Object.freeze({ row: 1, col: 1 }),
          Object.freeze({ row: 2, col: 1 }),
          Object.freeze({ row: 3, col: 1 }),
        ]),
      }),
      Object.freeze({
        word: "ממרא",
        meaning: "Altar of Abrahamic Covenant",
        coordinates: Object.freeze([
          Object.freeze({ row: 2, col: 0 }),
          Object.freeze({ row: 3, col: 0 }),
          Object.freeze({ row: 3, col: 1 }),
          Object.freeze({ row: 2, col: 1 }),
        ]),
      }),
    ]),
  });

  // 3. Forward Column Serpent (Col 0 TTB, Col 1 BTT, Col 2 TTB, Col 3 BTT)
  const forwardColLetters =
    extractPathLetters(m, FORWARD_COL_COORDINATES) || HAMILTONIAN_FORWARD_COL_LETTERS;

  const forwardCol: HamiltonianSentence = Object.freeze({
    id: "forwardCol",
    name: "The Covenant Revelation (Forward Col Serpent)",
    letters: forwardColLetters,
    coordinates: FORWARD_COL_COORDINATES,
    hebrewSentence: "מַמְרֵא רֶמֶז נֹפֶת זְמָן",
    translation: "At Mamre, the hidden cipher is as flowing honey at the appointed time.",
    constituentWords: Object.freeze([
      Object.freeze({
        word: "ממרא",
        meaning: "At Mamre",
        coordinates: Object.freeze([
          Object.freeze({ row: 2, col: 0 }),
          Object.freeze({ row: 3, col: 0 }),
          Object.freeze({ row: 3, col: 1 }),
          Object.freeze({ row: 2, col: 1 }),
        ]),
      }),
      Object.freeze({
        word: "רמז",
        meaning: "The hidden cipher",
        coordinates: Object.freeze([
          Object.freeze({ row: 3, col: 1 }),
          Object.freeze({ row: 2, col: 1 }),
          Object.freeze({ row: 1, col: 1 }),
          Object.freeze({ row: 0, col: 1 }),
        ]),
      }),
      Object.freeze({
        word: "נפת",
        meaning: "Flowing honey / sweetness of divine word",
        coordinates: Object.freeze([
          Object.freeze({ row: 3, col: 2 }),
          Object.freeze({ row: 2, col: 2 }),
          Object.freeze({ row: 0, col: 2 }),
        ]),
      }),
      Object.freeze({
        word: "זמן",
        meaning: "At the appointed season",
        coordinates: Object.freeze([
          Object.freeze({ row: 1, col: 3 }),
          Object.freeze({ row: 2, col: 3 }),
          Object.freeze({ row: 0, col: 3 }),
        ]),
      }),
    ]),
  });

  // 4. Central Core Snake Ribbon (Col 1 Down -> Col 2 Up)
  const centralCoreLetters =
    extractPathLetters(m, CENTRAL_CORE_COORDINATES) || HAMILTONIAN_CENTRAL_CORE_LETTERS;

  const centralCore: HamiltonianSentence = Object.freeze({
    id: "centralCore",
    name: "The Symmetrical Axis (Central Core Ribbon)",
    letters: centralCoreLetters,
    coordinates: CENTRAL_CORE_COORDINATES,
    hebrewSentence: "זָמַר אֹרֶן פְּאַת",
    translation: "He sang of the ark/cedar at the sanctuary border.",
    constituentWords: Object.freeze([
      Object.freeze({
        word: "זמר",
        meaning: "He sang praise",
        coordinates: Object.freeze([
          Object.freeze({ row: 0, col: 1 }),
          Object.freeze({ row: 1, col: 1 }),
          Object.freeze({ row: 2, col: 1 }),
          Object.freeze({ row: 3, col: 1 }),
        ]),
      }),
      Object.freeze({
        word: "ארנ",
        meaning: "The cedar / strength / ark",
        coordinates: Object.freeze([
          Object.freeze({ row: 2, col: 1 }),
          Object.freeze({ row: 3, col: 1 }),
          Object.freeze({ row: 3, col: 2 }),
        ]),
      }),
      Object.freeze({
        word: "פאת",
        meaning: "At the sanctuary border",
        coordinates: Object.freeze([
          Object.freeze({ row: 2, col: 2 }),
          Object.freeze({ row: 1, col: 2 }),
          Object.freeze({ row: 0, col: 2 }),
        ]),
      }),
    ]),
  });

  return Object.freeze({
    reverseRow,
    reverseCol,
    forwardCol,
    centralCore,
  });
}
