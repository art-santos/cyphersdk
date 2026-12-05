import {
  buildRay,
  type GeometricRay,
  type MatrixCoordinate
} from "../trace-geometric-rays/index.ts";
import type { TraceSpiralPerimeterPathsParams } from "./trace-spiral-perimeter-paths.types.ts";

function isParamsObject(
  arg: readonly (readonly string[])[] | TraceSpiralPerimeterPathsParams
): arg is TraceSpiralPerimeterPathsParams {
  return typeof arg === "object" && arg !== null && "matrix" in arg;
}

/**
 * Traces Outer Perimeter and Concentric Spiral Traversals across square matrices.
 */
export function traceSpiralPerimeterPaths(
  params: TraceSpiralPerimeterPathsParams
): GeometricRay[];
export function traceSpiralPerimeterPaths(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceSpiralPerimeterPaths(
  matrixOrParams: readonly (readonly string[])[] | TraceSpiralPerimeterPathsParams,
  maybeLang?: "hebrew" | "greek"
): GeometricRay[] {
  let matrix: readonly (readonly string[])[];
  let language: "hebrew" | "greek" = "hebrew";

  if (isParamsObject(matrixOrParams)) {
    matrix = matrixOrParams.matrix;
    if (matrixOrParams.language !== undefined) {
      language = matrixOrParams.language;
    }
  } else {
    matrix = matrixOrParams;
    if (maybeLang !== undefined) {
      language = maybeLang;
    }
  }

  const dim = matrix.length;
  if (dim < 2) return [];
  const rays: GeometricRay[] = [];

  // 1. Outer Perimeter (12 cells for 4x4)
  const perimeterCoords: MatrixCoordinate[] = [];
  for (let c = 0; c < dim; c++) perimeterCoords.push({ row: 0, col: c });
  for (let r = 1; r < dim; r++) perimeterCoords.push({ row: r, col: dim - 1 });
  for (let c = dim - 2; c >= 0; c--) perimeterCoords.push({ row: dim - 1, col: c });
  for (let r = dim - 2; r >= 1; r--) perimeterCoords.push({ row: r, col: 0 });

  rays.push(
    buildRay(
      "PERIMETER_CLOCKWISE",
      "Outer Perimeter Loop (Clockwise ↻)",
      "SPIRAL_PERIMETER",
      "SPIRAL_PERIMETER",
      perimeterCoords,
      matrix,
      language
    )
  );
  rays.push(
    buildRay(
      "PERIMETER_COUNTER_CLOCKWISE",
      "Outer Perimeter Loop (Counter-Clockwise ↺)",
      "SPIRAL_PERIMETER",
      "SPIRAL_PERIMETER",
      [...perimeterCoords].reverse(),
      matrix,
      language
    )
  );

  // 2. Inward Concentric Spiral (16 cells for 4x4)
  if (dim === 4) {
    const spiralCoords: MatrixCoordinate[] = [
      ...perimeterCoords,
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 2, col: 2 },
      { row: 2, col: 1 }
    ];
    rays.push(
      buildRay(
        "SPIRAL_INWARD_CLOCKWISE",
        "Concentric Inward Spiral (Clockwise ↻)",
        "SPIRAL_PERIMETER",
        "SPIRAL_PERIMETER",
        spiralCoords,
        matrix,
        language
      )
    );
    rays.push(
      buildRay(
        "SPIRAL_OUTWARD_CLOCKWISE",
        "Concentric Outward Spiral (Center to Corner)",
        "SPIRAL_PERIMETER",
        "SPIRAL_PERIMETER",
        [...spiralCoords].reverse(),
        matrix,
        language
      )
    );
  }

  return rays;
}
