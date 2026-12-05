import {
  classifyTriangleGeometry,
  type MatrixCoordinate
} from "../classify-triangle-geometry/index.ts";
import {
  buildRay,
  type GeometricRay
} from "../trace-geometric-rays/index.ts";
import type { TraceAllDiscreteTrianglesParams } from "./trace-all-discrete-triangles.types.ts";

function isParamsObject(
  arg: readonly (readonly string[])[] | TraceAllDiscreteTrianglesParams
): arg is TraceAllDiscreteTrianglesParams {
  return typeof arg === "object" && arg !== null && "matrix" in arg;
}

/**
 * Enumerates all 516 non-collinear geometric triangles on the grid and produces
 * all 3,096 directed paths (3 apex choices x 2 directions = 6 paths per triangle).
 */
export function traceAllDiscreteTriangles(
  params: TraceAllDiscreteTrianglesParams
): GeometricRay[];
export function traceAllDiscreteTriangles(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceAllDiscreteTriangles(
  matrixOrParams: readonly (readonly string[])[] | TraceAllDiscreteTrianglesParams,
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
  const totalCells = dim * dim;
  if (dim < 3) return [];
  const rays: GeometricRay[] = [];

  for (let i = 0; i < totalCells; i++) {
    const r1 = Math.floor(i / dim);
    const c1 = i % dim;
    for (let j = i + 1; j < totalCells; j++) {
      const r2 = Math.floor(j / dim);
      const c2 = j % dim;
      for (let k = j + 1; k < totalCells; k++) {
        const r3 = Math.floor(k / dim);
        const c3 = k % dim;

        // Non-collinear cross product check: (c2 - c1)*(r3 - r1) !== (c3 - c1)*(r2 - r1)
        if ((c2 - c1) * (r3 - r1) === (c3 - c1) * (r2 - r1)) {
          continue;
        }

        const v1: MatrixCoordinate = { row: r1, col: c1 };
        const v2: MatrixCoordinate = { row: r2, col: c2 };
        const v3: MatrixCoordinate = { row: r3, col: c3 };

        // 3 apex choices x 2 traversal directions = 6 permutations
        const perms: readonly (readonly [MatrixCoordinate, MatrixCoordinate, MatrixCoordinate])[] = [
          [v1, v2, v3],
          [v3, v2, v1],
          [v2, v1, v3],
          [v3, v1, v2],
          [v1, v3, v2],
          [v2, v3, v1]
        ];

        for (let pIdx = 0; pIdx < perms.length; pIdx++) {
          const coords = perms[pIdx]!;
          const geom = classifyTriangleGeometry(coords[0], coords[1], coords[2]);
          const id = `TRIANGLE_${i}_${j}_${k}_P${pIdx}`;
          const ray = buildRay(
            id,
            `Triangle [${geom.label}] (${coords[0].row},${coords[0].col})->(${coords[1].row},${coords[1].col})->(${coords[2].row},${coords[2].col})`,
            "GEOMETRIC_TRIANGLE",
            "GEOMETRIC_TRIANGLE",
            coords,
            matrix,
            language,
            geom
          );
          rays.push(ray);
        }
      }
    }
  }

  return rays;
}
