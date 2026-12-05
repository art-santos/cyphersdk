import { traceAllDiscreteTriangles } from "../trace-all-discrete-triangles/index.ts";
import { traceBoustrophedonRibbons } from "../trace-boustrophedon-ribbons/index.ts";
import { traceDiamondSymmetries } from "../trace-diamond-symmetries/index.ts";
import { traceEquidistantLetterSequences } from "../trace-equidistant-letter-sequences/index.ts";
import {
  traceGeometricRays,
  type GeometricRay
} from "../trace-geometric-rays/index.ts";
import { traceSpiralPerimeterPaths } from "../trace-spiral-perimeter-paths/index.ts";
import type {
  CipherOptions,
  TraceAllGeometricPathsParams
} from "./trace-all-geometric-paths.types.ts";

function isParamsObject(
  arg: readonly (readonly string[])[] | TraceAllGeometricPathsParams
): arg is TraceAllGeometricPathsParams {
  return typeof arg === "object" && arg !== null && "matrix" in arg;
}

/**
 * Master multi-algorithm trajectory dispatcher combining Straight Rays,
 * Boustrophedon Ribbons, Spiral/Perimeter, ELS Skips, Diamond Symmetries,
 * and the complete 516-Triangle Geometric Engine.
 */
export function traceAllGeometricPaths(
  params: TraceAllGeometricPathsParams
): GeometricRay[];
export function traceAllGeometricPaths(
  matrix: readonly (readonly string[])[],
  options?: CipherOptions,
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceAllGeometricPaths(
  matrixOrParams: readonly (readonly string[])[] | TraceAllGeometricPathsParams,
  maybeOptions?: CipherOptions,
  maybeLanguage?: "hebrew" | "greek"
): GeometricRay[] {
  let matrix: readonly (readonly string[])[];
  let options: CipherOptions | undefined;
  let language: "hebrew" | "greek" = "hebrew";

  if (isParamsObject(matrixOrParams)) {
    matrix = matrixOrParams.matrix;
    options = matrixOrParams.options;
    if (matrixOrParams.language !== undefined) {
      language = matrixOrParams.language;
    }
  } else {
    matrix = matrixOrParams;
    options = maybeOptions;
    if (maybeLanguage !== undefined) {
      language = maybeLanguage;
    }
  }

  const straight = traceGeometricRays(matrix, language);
  const boustrophedon =
    options?.includeBoustrophedon !== false
      ? traceBoustrophedonRibbons(matrix, language)
      : [];
  const spiral =
    options?.includeSpiral !== false
      ? traceSpiralPerimeterPaths(matrix, language)
      : [];
  const els =
    options?.includeEls !== false
      ? traceEquidistantLetterSequences(matrix, language)
      : [];
  const diamond =
    options?.includeDiamond !== false
      ? traceDiamondSymmetries(matrix, language)
      : [];
  const triangles =
    options?.includeTriangles !== false
      ? traceAllDiscreteTriangles(matrix, language)
      : [];

  return [
    ...straight,
    ...boustrophedon,
    ...spiral,
    ...els,
    ...diamond,
    ...triangles
  ];
}
