import {
  buildRay,
  type GeometricRay,
  type MatrixCoordinate
} from "../trace-geometric-rays/index.ts";
import type { TraceBoustrophedonRibbonsParams } from "./trace-boustrophedon-ribbons.types.ts";

function isParamsObject(
  arg: readonly (readonly string[])[] | TraceBoustrophedonRibbonsParams
): arg is TraceBoustrophedonRibbonsParams {
  return typeof arg === "object" && arg !== null && "matrix" in arg;
}

/**
 * Traces Boustrophedon Serpent Ribbons (continuous snakes across rows, columns, and central core).
 */
export function traceBoustrophedonRibbons(
  params: TraceBoustrophedonRibbonsParams
): GeometricRay[];
export function traceBoustrophedonRibbons(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceBoustrophedonRibbons(
  matrixOrParams: readonly (readonly string[])[] | TraceBoustrophedonRibbonsParams,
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

  // 1. Full Column Serpent (Down Col 0 -> Up Col 1 -> Down Col 2 -> Up Col 3)
  const colSnakeCoords: MatrixCoordinate[] = [];
  for (let c = 0; c < dim; c++) {
    if (c % 2 === 0) {
      for (let r = 0; r < dim; r++) colSnakeCoords.push({ row: r, col: c });
    } else {
      for (let r = dim - 1; r >= 0; r--) colSnakeCoords.push({ row: r, col: c });
    }
  }
  rays.push(
    buildRay(
      "BOUSTROPHEDON_COL_SNAKE",
      "Boustrophedon Column Serpent (Down-Up-Down-Up)",
      "BOUSTROPHEDON_SERPENT",
      "BOUSTROPHEDON_RIBBON",
      colSnakeCoords,
      matrix,
      language
    )
  );
  rays.push(
    buildRay(
      "BOUSTROPHEDON_COL_SNAKE_REV",
      "Boustrophedon Column Serpent Reverse",
      "BOUSTROPHEDON_SERPENT",
      "BOUSTROPHEDON_RIBBON",
      [...colSnakeCoords].reverse(),
      matrix,
      language
    )
  );

  // 2. Full Row Serpent (LTR Row 0 -> RTL Row 1 -> LTR Row 2 -> RTL Row 3)
  const rowSnakeCoords: MatrixCoordinate[] = [];
  for (let r = 0; r < dim; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < dim; c++) rowSnakeCoords.push({ row: r, col: c });
    } else {
      for (let c = dim - 1; c >= 0; c--) rowSnakeCoords.push({ row: r, col: c });
    }
  }
  rays.push(
    buildRay(
      "BOUSTROPHEDON_ROW_SNAKE",
      "Boustrophedon Row Serpent (LTR-RTL-LTR-RTL)",
      "BOUSTROPHEDON_SERPENT",
      "BOUSTROPHEDON_RIBBON",
      rowSnakeCoords,
      matrix,
      language
    )
  );
  rays.push(
    buildRay(
      "BOUSTROPHEDON_ROW_SNAKE_REV",
      "Boustrophedon Row Serpent Reverse",
      "BOUSTROPHEDON_SERPENT",
      "BOUSTROPHEDON_RIBBON",
      [...rowSnakeCoords].reverse(),
      matrix,
      language
    )
  );

  // 3. Central Core Snake Path (Down Col 1 -> Up Col 2)
  if (dim >= 4) {
    const centralSnakeCoords: MatrixCoordinate[] = [
      { row: 0, col: 1 },
      { row: 1, col: 1 },
      { row: 2, col: 1 },
      { row: 3, col: 1 },
      { row: 3, col: 2 },
      { row: 2, col: 2 },
      { row: 1, col: 2 },
      { row: 0, col: 2 }
    ];
    rays.push(
      buildRay(
        "BOUSTROPHEDON_CENTRAL_CORE_SNAKE",
        "Central Core Snake Ribbon (Down Col 1 -> Up Col 2)",
        "BOUSTROPHEDON_SERPENT",
        "BOUSTROPHEDON_RIBBON",
        centralSnakeCoords,
        matrix,
        language
      )
    );
    rays.push(
      buildRay(
        "BOUSTROPHEDON_CENTRAL_CORE_SNAKE_REV",
        "Central Core Snake Ribbon Reverse (Down Col 2 -> Up Col 1)",
        "BOUSTROPHEDON_SERPENT",
        "BOUSTROPHEDON_RIBBON",
        [...centralSnakeCoords].reverse(),
        matrix,
        language
      )
    );
  }

  return rays;
}
