import {
  buildRay,
  type GeometricRay,
  type MatrixCoordinate
} from "../trace-geometric-rays/index.ts";
import type { TraceDiamondSymmetriesParams } from "./trace-diamond-symmetries.types.ts";

function isParamsObject(
  arg: readonly (readonly string[])[] | TraceDiamondSymmetriesParams
): arg is TraceDiamondSymmetriesParams {
  return typeof arg === "object" && arg !== null && "matrix" in arg;
}

/**
 * Traces Diamond & Rhombus Symmetries across edge midpoints.
 */
export function traceDiamondSymmetries(
  params: TraceDiamondSymmetriesParams
): GeometricRay[];
export function traceDiamondSymmetries(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceDiamondSymmetries(
  matrixOrParams: readonly (readonly string[])[] | TraceDiamondSymmetriesParams,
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
  if (dim < 4) return [];
  const rays: GeometricRay[] = [];

  // Midpoint Octagonal Diamond (8 cells)
  const diamondRingCoords: MatrixCoordinate[] = [
    { row: 0, col: 1 },
    { row: 0, col: 2 },
    { row: 1, col: 3 },
    { row: 2, col: 3 },
    { row: 3, col: 2 },
    { row: 3, col: 1 },
    { row: 2, col: 0 },
    { row: 1, col: 0 }
  ];
  rays.push(
    buildRay(
      "DIAMOND_OCTAGON_CW",
      "Inscribed Midpoint Diamond (Clockwise ↻)",
      "DIAMOND_RHOMBUS",
      "DIAMOND_RHOMBUS",
      diamondRingCoords,
      matrix,
      language
    )
  );
  rays.push(
    buildRay(
      "DIAMOND_OCTAGON_CCW",
      "Inscribed Midpoint Diamond (Counter-Clockwise ↺)",
      "DIAMOND_RHOMBUS",
      "DIAMOND_RHOMBUS",
      [...diamondRingCoords].reverse(),
      matrix,
      language
    )
  );

  // Dual 4-Cell Diamonds A & B
  const diamondACoords: MatrixCoordinate[] = [
    { row: 0, col: 1 },
    { row: 1, col: 3 },
    { row: 3, col: 2 },
    { row: 2, col: 0 }
  ];
  rays.push(
    buildRay(
      "DIAMOND_RHOMBUS_A",
      "Inscribed Rhombus A ((0,1)->(1,3)->(3,2)->(2,0))",
      "DIAMOND_RHOMBUS",
      "DIAMOND_RHOMBUS",
      diamondACoords,
      matrix,
      language
    )
  );
  rays.push(
    buildRay(
      "DIAMOND_RHOMBUS_A_REV",
      "Inscribed Rhombus A Reverse",
      "DIAMOND_RHOMBUS",
      "DIAMOND_RHOMBUS",
      [...diamondACoords].reverse(),
      matrix,
      language
    )
  );

  const diamondBCoords: MatrixCoordinate[] = [
    { row: 0, col: 2 },
    { row: 2, col: 3 },
    { row: 3, col: 1 },
    { row: 1, col: 0 }
  ];
  rays.push(
    buildRay(
      "DIAMOND_RHOMBUS_B",
      "Inscribed Rhombus B ((0,2)->(2,3)->(3,1)->(1,0))",
      "DIAMOND_RHOMBUS",
      "DIAMOND_RHOMBUS",
      diamondBCoords,
      matrix,
      language
    )
  );
  rays.push(
    buildRay(
      "DIAMOND_RHOMBUS_B_REV",
      "Inscribed Rhombus B Reverse",
      "DIAMOND_RHOMBUS",
      "DIAMOND_RHOMBUS",
      [...diamondBCoords].reverse(),
      matrix,
      language
    )
  );

  return rays;
}
