import {
  greekCharToIsopsephy,
  HEBREW_MISPAR_GADOL_TO_VALUE
} from "../../matrix-2d/index.ts";
import { projectionSlice } from "../../matrix-engine/projection-slice/index.ts";
import type {
  MatrixCoordinate,
  TriangleGeometry
} from "../classify-triangle-geometry/index.ts";
import type {
  AlgorithmType,
  GeometricRay,
  RayDirection,
  TraceGeometricRaysParams
} from "./trace-geometric-rays.types.ts";

function isParamsObject(
  arg: readonly (readonly string[])[] | TraceGeometricRaysParams
): arg is TraceGeometricRaysParams {
  return typeof arg === "object" && arg !== null && "matrix" in arg;
}

/**
 * Constructs a GeometricRay from a sequence of coordinates on a grid.
 * Implements the selection matrix operator v = S · vec(M) and bilinear accumulation.
 */
export function buildRay(
  id: string,
  name: string,
  direction: RayDirection,
  algorithmType: AlgorithmType,
  coords: readonly MatrixCoordinate[],
  matrix: readonly (readonly string[])[],
  language: "hebrew" | "greek" = "hebrew",
  triangleGeometry?: TriangleGeometry
): GeometricRay {
  if (coords.length === 0 || matrix.length === 0) {
    return {
      id,
      name,
      direction,
      algorithmType,
      ...(triangleGeometry ? { triangleGeometry } : {}),
      coordinates: coords,
      characters: [],
      text: "",
      values: [],
      gematriaSum: 0
    };
  }

  const numMatrix: number[][] = matrix.map(row =>
    row.map(char =>
      language === "greek"
        ? greekCharToIsopsephy(char)
        : (HEBREW_MISPAR_GADOL_TO_VALUE[char] ?? 0)
    )
  );

  const coordTuples = coords.map(c => [c.row, c.col] as const);
  const slice = projectionSlice({
    matrix: numMatrix,
    coordinates: coordTuples
  });

  const characters = coords.map(c => matrix[c.row]![c.col]!);

  return {
    id,
    name,
    direction,
    algorithmType,
    ...(triangleGeometry ? { triangleGeometry } : {}),
    coordinates: coords,
    characters,
    text: characters.join(""),
    values: slice.vector,
    gematriaSum: slice.sum
  };
}

/**
 * Traces straight geometric rays across a square matrix:
 * 1. Horizontals LTR (→) and RTL (←) = 2 * dim rays
 * 2. Verticals TTB (↓) and BTT (↑) = 2 * dim rays
 * 3. Primary Main Diagonal (↘ and ↖) = 2 rays
 * 4. Primary Anti-Diagonal (↙ and ↗) = 2 rays
 * 5. All offset/secondary diagonals of length >= 2 in both directions
 * For 4x4: Exactly 36 straight rays.
 */
export function traceGeometricRays(
  params: TraceGeometricRaysParams
): GeometricRay[];
export function traceGeometricRays(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceGeometricRays(
  matrixOrParams: readonly (readonly string[])[] | TraceGeometricRaysParams,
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

  // 1. HORIZONTALS (Rows)
  for (let r = 0; r < dim; r++) {
    const ltrCoords: MatrixCoordinate[] = [];
    for (let c = 0; c < dim; c++) {
      ltrCoords.push({ row: r, col: c });
    }
    rays.push(
      buildRay(
        `ROW_${r}_LTR`,
        `Row ${r} (Left-to-Right →)`,
        "HORIZONTAL_LTR",
        "STRAIGHT_RAY",
        ltrCoords,
        matrix,
        language
      )
    );

    const rtlCoords: MatrixCoordinate[] = [];
    for (let c = dim - 1; c >= 0; c--) {
      rtlCoords.push({ row: r, col: c });
    }
    rays.push(
      buildRay(
        `ROW_${r}_RTL`,
        `Row ${r} (Right-to-Left ←)`,
        "HORIZONTAL_RTL",
        "STRAIGHT_RAY",
        rtlCoords,
        matrix,
        language
      )
    );
  }

  // 2. VERTICALS (Columns)
  for (let c = 0; c < dim; c++) {
    const ttbCoords: MatrixCoordinate[] = [];
    for (let r = 0; r < dim; r++) {
      ttbCoords.push({ row: r, col: c });
    }
    rays.push(
      buildRay(
        `COL_${c}_TTB`,
        `Col ${c} (Top-to-Bottom ↓)`,
        "VERTICAL_TTB",
        "STRAIGHT_RAY",
        ttbCoords,
        matrix,
        language
      )
    );

    const bttCoords: MatrixCoordinate[] = [];
    for (let r = dim - 1; r >= 0; r--) {
      bttCoords.push({ row: r, col: c });
    }
    rays.push(
      buildRay(
        `COL_${c}_BTT`,
        `Col ${c} (Bottom-to-Top ↑)`,
        "VERTICAL_BTT",
        "STRAIGHT_RAY",
        bttCoords,
        matrix,
        language
      )
    );
  }

  // 3. MAIN DIAGONAL (Top-Left <-> Bottom-Right)
  const mainDownCoords: MatrixCoordinate[] = [];
  for (let i = 0; i < dim; i++) {
    mainDownCoords.push({ row: i, col: i });
  }
  rays.push(
    buildRay(
      "MAIN_DIAG_DOWN",
      "Main Diagonal (Top-Left to Bottom-Right ↘)",
      "MAIN_DIAG_DOWN",
      "STRAIGHT_RAY",
      mainDownCoords,
      matrix,
      language
    )
  );

  const mainUpCoords: MatrixCoordinate[] = [];
  for (let i = dim - 1; i >= 0; i--) {
    mainUpCoords.push({ row: i, col: i });
  }
  rays.push(
    buildRay(
      "MAIN_DIAG_UP",
      "Main Diagonal (Bottom-Right to Top-Left ↖)",
      "MAIN_DIAG_UP",
      "STRAIGHT_RAY",
      mainUpCoords,
      matrix,
      language
    )
  );

  // 4. ANTI-DIAGONAL (Top-Right <-> Bottom-Left)
  const antiDownCoords: MatrixCoordinate[] = [];
  for (let i = 0; i < dim; i++) {
    antiDownCoords.push({ row: i, col: dim - 1 - i });
  }
  rays.push(
    buildRay(
      "ANTI_DIAG_DOWN",
      "Anti-Diagonal (Top-Right to Bottom-Left ↙)",
      "ANTI_DIAG_DOWN",
      "STRAIGHT_RAY",
      antiDownCoords,
      matrix,
      language
    )
  );

  const antiUpCoords: MatrixCoordinate[] = [];
  for (let i = dim - 1; i >= 0; i--) {
    antiUpCoords.push({ row: i, col: dim - 1 - i });
  }
  rays.push(
    buildRay(
      "ANTI_DIAG_UP",
      "Anti-Diagonal (Bottom-Left to Top-Right ↗)",
      "ANTI_DIAG_UP",
      "STRAIGHT_RAY",
      antiUpCoords,
      matrix,
      language
    )
  );

  // 5. OFFSET DIAGONALS PARALLEL TO MAIN DIAGONAL (k = col - row)
  for (let k = -(dim - 2); k <= dim - 2; k++) {
    if (k === 0) continue;
    const coordsForward: MatrixCoordinate[] = [];
    for (let r = 0; r < dim; r++) {
      const c = r + k;
      if (c >= 0 && c < dim) {
        coordsForward.push({ row: r, col: c });
      }
    }
    if (coordsForward.length >= 2) {
      const tag = k > 0 ? `UPPER_K${k}` : `LOWER_K${Math.abs(k)}`;
      rays.push(
        buildRay(
          `OFFSET_MAIN_${tag}_DOWN`,
          `Offset Main Diagonal ${tag} (↘)`,
          "OFFSET_DIAG_DOWN_RIGHT",
          "STRAIGHT_RAY",
          coordsForward,
          matrix,
          language
        )
      );
      const coordsReverse = [...coordsForward].reverse();
      rays.push(
        buildRay(
          `OFFSET_MAIN_${tag}_UP`,
          `Offset Main Diagonal ${tag} (↖)`,
          "OFFSET_DIAG_UP_LEFT",
          "STRAIGHT_RAY",
          coordsReverse,
          matrix,
          language
        )
      );
    }
  }

  // 6. OFFSET DIAGONALS PARALLEL TO ANTI-DIAGONAL (s = row + col)
  for (let s = 1; s <= 2 * dim - 3; s++) {
    if (s === dim - 1) continue;
    const coordsForward: MatrixCoordinate[] = [];
    for (let r = 0; r < dim; r++) {
      const c = s - r;
      if (c >= 0 && c < dim) {
        coordsForward.push({ row: r, col: c });
      }
    }
    if (coordsForward.length >= 2) {
      const tag = s < dim - 1 ? `UPPER_S${s}` : `LOWER_S${s}`;
      rays.push(
        buildRay(
          `OFFSET_ANTI_${tag}_DOWN`,
          `Offset Anti-Diagonal ${tag} (↙)`,
          "OFFSET_DIAG_DOWN_LEFT",
          "STRAIGHT_RAY",
          coordsForward,
          matrix,
          language
        )
      );
      const coordsReverse = [...coordsForward].reverse();
      rays.push(
        buildRay(
          `OFFSET_ANTI_${tag}_UP`,
          `Offset Anti-Diagonal ${tag} (↗)`,
          "OFFSET_DIAG_UP_RIGHT",
          "STRAIGHT_RAY",
          coordsReverse,
          matrix,
          language
        )
      );
    }
  }

  return rays;
}
