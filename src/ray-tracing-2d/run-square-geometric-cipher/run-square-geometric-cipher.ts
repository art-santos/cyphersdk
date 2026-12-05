import {
  applyGreekAtbashMatrix,
  createSquareMatrix,
  extractSquareSegment,
  matrixToNumericalGrid,
  mirrorMatrix,
  normalizeUncialGreek,
  numericalGridToHebrewMatrix
} from "../../matrix-2d/index.ts";
import { extractRayWordPaths } from "../extract-ray-word-paths/index.ts";
import { traceAllGeometricPaths } from "../trace-all-geometric-paths/index.ts";
import type {
  CipherOptions,
  CipherPipelineResult,
  RunSquareGeometricCipherParams
} from "./run-square-geometric-cipher.types.ts";

function isParamsObject(
  arg: string | RunSquareGeometricCipherParams
): arg is RunSquareGeometricCipherParams {
  return typeof arg === "object" && arg !== null && "rawText" in arg;
}

/**
 * Runs the complete geometric matrix cipher pipeline:
 * 1. Uncializes Greek text and extracts square coordinate grid
 * 2. Scans Greek Plaintext Matrix across multi-algorithm trajectories
 * 3. Applies Alpha-Omega Reciprocal Cipher (Greek Atbash) and mirrors grid
 * 4. Transposes to Hebrew Mispar Gadol and executes all search algorithms
 * 5. Executes Direct Branch (without Atbash) across all search algorithms
 * 6. Classifies word paths with numerical sequences, clusters, and lexicon matches
 */
export function runSquareGeometricCipher(
  params: RunSquareGeometricCipherParams
): CipherPipelineResult;
export function runSquareGeometricCipher(
  rawText: string,
  options?: CipherOptions
): CipherPipelineResult;
export function runSquareGeometricCipher(
  textOrParams: string | RunSquareGeometricCipherParams,
  maybeOptions?: CipherOptions
): CipherPipelineResult {
  let rawText: string;
  let options: CipherOptions;

  if (isParamsObject(textOrParams)) {
    rawText = textOrParams.rawText;
    options = textOrParams.options ?? {};
  } else {
    rawText = textOrParams;
    options = maybeOptions ?? {};
  }

  const dim = options.dimension ?? 4;
  const mirrorAxis = options.mirrorAxis ?? "horizontal";
  const minWordLength = options.minWordLength ?? 2;
  const maxWordLength = options.maxWordLength ?? 4;

  const cleanedUncial = normalizeUncialGreek(rawText);
  const squareSegment = extractSquareSegment(cleanedUncial, dim);

  // 1. Greek Source Matrix
  const sourceMatrix = createSquareMatrix(squareSegment.text, dim);
  const sourceNumericalGrid = matrixToNumericalGrid(sourceMatrix, "greek");
  const greekRays = traceAllGeometricPaths(sourceMatrix, options, "greek");
  const greekWordPaths = extractRayWordPaths(greekRays, minWordLength, maxWordLength, {
    language: "greek"
  });

  // 2. ATBASH BRANCH (Alpha-Omega Reciprocal Inversion)
  const atbashGreekMatrix = applyGreekAtbashMatrix(sourceMatrix);
  const mirroredGreekMatrix = mirrorMatrix(atbashGreekMatrix, mirrorAxis);
  const numericalGrid = matrixToNumericalGrid(mirroredGreekMatrix, "greek");
  const hebrewMatrix = numericalGridToHebrewMatrix(numericalGrid.grid);
  const rays = traceAllGeometricPaths(hebrewMatrix, options, "hebrew");
  const wordPaths = extractRayWordPaths(rays, minWordLength, maxWordLength, {
    language: "hebrew"
  });

  // 3. DIRECT BRANCH (Without Atbash)
  const directMirroredGreekMatrix = mirrorMatrix(sourceMatrix, mirrorAxis);
  const directNumericalGrid = matrixToNumericalGrid(directMirroredGreekMatrix, "greek");
  const directHebrewMatrix = numericalGridToHebrewMatrix(directNumericalGrid.grid);
  const directRays = traceAllGeometricPaths(directHebrewMatrix, options, "hebrew");
  const directWordPaths = extractRayWordPaths(directRays, minWordLength, maxWordLength, {
    language: "hebrew"
  });

  return {
    sourceRaw: rawText,
    cleanedUncial: squareSegment.text,
    dimension: dim,
    sourceMatrix,
    sourceNumericalGrid,
    greekRays,
    greekWordPaths,
    atbashGreekMatrix,
    mirroredGreekMatrix,
    numericalGrid,
    hebrewMatrix,
    rays,
    wordPaths,
    directMirroredGreekMatrix,
    directNumericalGrid,
    directHebrewMatrix,
    directRays,
    directWordPaths
  };
}
