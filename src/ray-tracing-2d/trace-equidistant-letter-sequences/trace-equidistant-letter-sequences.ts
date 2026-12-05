import {
  buildRay,
  type GeometricRay,
  type MatrixCoordinate
} from "../trace-geometric-rays/index.ts";
import type { TraceEquidistantLetterSequencesParams } from "./trace-equidistant-letter-sequences.types.ts";

function isParamsObject(
  arg: readonly (readonly string[])[] | TraceEquidistantLetterSequencesParams
): arg is TraceEquidistantLetterSequencesParams {
  return typeof arg === "object" && arg !== null && "matrix" in arg;
}

const DEFAULT_SKIPS: readonly number[] = [2, 3, 5, 7];

/**
 * Traces Equidistant Letter Sequences (ELS / Skip Codes) across the flattened matrix.
 */
export function traceEquidistantLetterSequences(
  params: TraceEquidistantLetterSequencesParams
): GeometricRay[];
export function traceEquidistantLetterSequences(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek",
  skips?: readonly number[]
): GeometricRay[];
export function traceEquidistantLetterSequences(
  matrixOrParams: readonly (readonly string[])[] | TraceEquidistantLetterSequencesParams,
  maybeLang?: "hebrew" | "greek",
  maybeSkips?: readonly number[]
): GeometricRay[] {
  let matrix: readonly (readonly string[])[];
  let language: "hebrew" | "greek" = "hebrew";
  let skips: readonly number[] = DEFAULT_SKIPS;

  if (isParamsObject(matrixOrParams)) {
    matrix = matrixOrParams.matrix;
    if (matrixOrParams.language !== undefined) {
      language = matrixOrParams.language;
    }
    if (matrixOrParams.skips !== undefined) {
      skips = matrixOrParams.skips;
    }
  } else {
    matrix = matrixOrParams;
    if (maybeLang !== undefined) {
      language = maybeLang;
    }
    if (maybeSkips !== undefined) {
      skips = maybeSkips;
    }
  }

  const dim = matrix.length;
  const totalCells = dim * dim;
  if (totalCells < 4) return [];
  const rays: GeometricRay[] = [];

  for (const k of skips) {
    for (let s = 0; s < totalCells; s += 2) {
      const coordsFwd: MatrixCoordinate[] = [];
      for (let step = 0; step < 4; step++) {
        const idx = (s + step * k) % totalCells;
        coordsFwd.push({ row: Math.floor(idx / dim), col: idx % dim });
      }
      rays.push(
        buildRay(
          `ELS_SKIP_${k}_START_${s}`,
          `ELS Skip +${k} (Start Cell ${s})`,
          "EQUIDISTANT_SKIP",
          "EQUIDISTANT_SKIP",
          coordsFwd,
          matrix,
          language
        )
      );
    }
  }

  return rays;
}
