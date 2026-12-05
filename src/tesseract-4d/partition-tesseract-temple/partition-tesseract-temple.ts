/**
 * Universal Linguistic Matrix Model (ULMM) - Temple Facet Partition Operator
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Partitions the 16 tesseract vertices into the 4-cell Inner Sanctuary (Throne Room)
 * and 12-cell Outer Wall. Adheres strictly to the Matrix Multiplication Paradigm:
 * - Throne Room centroid via vector-matrix contraction: C_inner = (1/4 1^T) · V_inner = (0, 0, 0, 0)
 * - Outer Wall centroid via vector-matrix contraction: C_outer = (1/12 1^T) · V_outer = (0, 0, 0, 0)
 * - Gematria sums via scalar contraction: 1^T · v_values
 * - Evaluates 8 cubic boundary hyper-facets (W-, W+, Z-, Z+, Y-, Y+, X-, X+).
 */

import { matrixVectorMultiply } from "../../matrix-engine/index.ts";
import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";
import {
  KETER_TRANSFER,
  GRAND_TOTAL_INVARIANT,
  INNER_SANCTUARY_RAW_SUM,
  OUTER_WALL_RAW_SUM,
  CONSECRATED_INNER_SUM,
  CONSECRATED_OUTER_SUM,
  INNER_SANCTUARY_INDICES,
  OUTER_WALL_INDICES,
  type PartitionTesseractTempleInput,
  type PartitionTesseractTempleParams,
  type TempleFacetPartition,
  type TempleHyperFacet,
} from "./partition-tesseract-temple.types.ts";
import type { TesseractVertex4D, Vector4D } from "../get-tesseract-vertices/index.ts";

/**
 * Type guard for parameter object.
 */
function isParamsObject(input: unknown): input is PartitionTesseractTempleParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Partitions the 16 tesseract vertices into the 4-cell Inner Sanctuary and 12-cell Outer Wall.
 * Computes centroids via linear algebra contractions, raw and consecrated sums, and hyper-facets.
 *
 * @param input Optional Tesseract vertices array or parameter object.
 * @returns Immutable TempleFacetPartition.
 */
export function partitionTesseractTemple(
  input?: PartitionTesseractTempleInput
): TempleFacetPartition {
  let vertices: readonly TesseractVertex4D[] | undefined;

  if (Array.isArray(input)) {
    vertices = input;
  } else if (isParamsObject(input)) {
    vertices = input.vertices;
  }

  const verts = vertices ?? getTesseractVertices();

  const innerIndices = INNER_SANCTUARY_INDICES;
  const outerIndices = OUTER_WALL_INDICES;

  const innerChars = Object.freeze(innerIndices.map((i) => verts[i]!.char));
  const outerChars = Object.freeze(outerIndices.map((i) => verts[i]!.char));

  const innerValues = innerIndices.map((i) => verts[i]!.value);
  const outerValues = outerIndices.map((i) => verts[i]!.value);

  // Raw inner sum via 1^T · v_inner
  const innerContraction = matrixVectorMultiply({
    matrix: [Array.from({ length: 4 }, () => 1)],
    vector: innerValues,
    mode: "matrix-vector",
  });
  const rawInnerSum = innerContraction[0] ?? INNER_SANCTUARY_RAW_SUM;

  // Raw outer sum via 1^T · v_outer
  const outerContraction = matrixVectorMultiply({
    matrix: [Array.from({ length: 12 }, () => 1)],
    vector: outerValues,
    mode: "matrix-vector",
  });
  const rawOuterSum = outerContraction[0] ?? OUTER_WALL_RAW_SUM;

  const keterTransfer = KETER_TRANSFER;
  const consecratedInnerSum = rawInnerSum + keterTransfer;
  const consecratedOuterSum = rawOuterSum - keterTransfer;
  const grandTotalSum = rawInnerSum + rawOuterSum;
  const isConserved = grandTotalSum === GRAND_TOTAL_INVARIANT;

  // Centroid computation via vector-matrix contraction:
  // C = (1/N · 1^T) · V_coords
  const innerCoordsMatrix = innerIndices.map((i) => [
    verts[i]!.coords4D.x,
    verts[i]!.coords4D.y,
    verts[i]!.coords4D.z,
    verts[i]!.coords4D.w,
  ]);
  const innerWeights = Array.from({ length: 4 }, () => 0.25);
  const innerCentroidVec = matrixVectorMultiply({
    matrix: innerCoordsMatrix,
    vector: innerWeights,
    mode: "vector-matrix",
  });
  const centroidInner: Vector4D = {
    x: innerCentroidVec[0] ?? 0,
    y: innerCentroidVec[1] ?? 0,
    z: innerCentroidVec[2] ?? 0,
    w: innerCentroidVec[3] ?? 0,
  };

  const outerCoordsMatrix = outerIndices.map((i) => [
    verts[i]!.coords4D.x,
    verts[i]!.coords4D.y,
    verts[i]!.coords4D.z,
    verts[i]!.coords4D.w,
  ]);
  const outerWeights = Array.from({ length: 12 }, () => 1 / 12);
  const outerCentroidVec = matrixVectorMultiply({
    matrix: outerCoordsMatrix,
    vector: outerWeights,
    mode: "vector-matrix",
  });
  const centroidOuter: Vector4D = {
    x: outerCentroidVec[0] ?? 0,
    y: outerCentroidVec[1] ?? 0,
    z: outerCentroidVec[2] ?? 0,
    w: outerCentroidVec[3] ?? 0,
  };

  // 8 cubic boundary hyper-facets: x_i = +/- 1 across 4 axes (W-, W+, Z-, Z+, Y-, Y+, X-, X+)
  const axisConfigs = [
    { name: "W", coordIndex: 3 },
    { name: "Z", coordIndex: 2 },
    { name: "Y", coordIndex: 1 },
    { name: "X", coordIndex: 0 },
  ] as const;

  const hyperFacets: TempleHyperFacet[] = [];
  for (const { name, coordIndex } of axisConfigs) {
    for (const sign of [-1, 1]) {
      const facetVertices: number[] = [];
      for (const v of verts) {
        if (v.centered[coordIndex] === sign) {
          facetVertices.push(v.index);
        }
      }
      hyperFacets.push({
        axis: name,
        sign,
        label: `${name}${sign > 0 ? "+" : "-"}`,
        vertexIndices: Object.freeze(facetVertices),
      });
    }
  }

  return {
    innerSanctuary: {
      indices: innerIndices,
      chars: innerChars,
      rawSum: rawInnerSum,
      keterTransfer,
      consecratedSum: consecratedInnerSum,
      centroid: centroidInner,
    },
    outerWall: {
      indices: outerIndices,
      chars: outerChars,
      rawSum: rawOuterSum,
      consecratedSum: consecratedOuterSum,
      centroid: centroidOuter,
    },
    grandTotalSum,
    isConserved,
    hyperFacets: Object.freeze(hyperFacets),
  };
}
