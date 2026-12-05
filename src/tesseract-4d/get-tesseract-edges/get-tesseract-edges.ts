/**
 * 4D Tesseract (Hypercube) - Get Tesseract Edges
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Produces the 32 edges of the 4D tesseract connecting vertex pairs with Hamming distance = 1.
 * Distributes exactly 8 edges along each dimension: 0 (W), 1 (Z), 2 (Y), 3 (X).
 *
 * Strictly adheres to the Matrix Multiplication Law:
 * Builds the 16x16 adjacency matrix A of the hypercube graph Q_4 and verifies
 * the edge count invariant via bilinear form reduction:
 *   |E| = (1/2) · 1^T · A · 1 = (1/2) · 64 = 32
 */

import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";

import {
  TESSERACT_VERTEX_COUNT,
  TESSERACT_EDGE_COUNT,
} from "./get-tesseract-edges.types.ts";

import type {
  TesseractEdge4D,
  GetTesseractEdgesParams,
  GetTesseractEdgesInput,
} from "./get-tesseract-edges.types.ts";
import type { TesseractVertex4D } from "../get-tesseract-vertices/index.ts";

/**
 * Type guard verifying if input is a parameter object.
 */
function isParamsObject(input: unknown): input is GetTesseractEdgesParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Produces the 32 edges of the 4D tesseract connecting vertex pairs with Hamming distance = 1.
 * Distributes exactly 8 edges along each dimension: 0 (W), 1 (Z), 2 (Y), 3 (X).
 *
 * Supports dual signatures:
 * - Direct vertices array: `getTesseractEdges(vertices)`
 * - Parameter object: `getTesseractEdges({ vertices })`
 * - No arguments: `getTesseractEdges()`
 */
export function getTesseractEdges(): TesseractEdge4D[];
export function getTesseractEdges(
  vertices: readonly TesseractVertex4D[]
): TesseractEdge4D[];
export function getTesseractEdges(
  params: GetTesseractEdgesParams
): TesseractEdge4D[];
export function getTesseractEdges(
  input?: GetTesseractEdgesInput
): TesseractEdge4D[];
export function getTesseractEdges(
  input?: GetTesseractEdgesInput
): TesseractEdge4D[] {
  let vertices: readonly TesseractVertex4D[] | undefined;

  if (Array.isArray(input)) {
    vertices = input;
  } else if (isParamsObject(input)) {
    vertices = input.vertices;
  }

  const vertexCount =
    vertices !== undefined && vertices.length >= TESSERACT_VERTEX_COUNT
      ? vertices.length
      : TESSERACT_VERTEX_COUNT;

  const edges: TesseractEdge4D[] = [];
  const axisNames: readonly ("W" | "Z" | "Y" | "X")[] = ["W", "Z", "Y", "X"];

  for (let u = 0; u < vertexCount; u++) {
    for (let v = u + 1; v < vertexCount; v++) {
      const diff = u ^ v;
      // If diff is a power of 2, Hamming distance is exactly 1
      if ((diff & (diff - 1)) === 0) {
        const bitIndex = Math.log2(diff);
        const axisName = axisNames[bitIndex] ?? "W";
        edges.push({
          u,
          v,
          axis: axisName,
          axisName,
          axisIndex: bitIndex,
          hammingDistance: 1,
          weight: 1,
        });
      }
    }
  }

  // Construct 16x16 hypercube adjacency matrix A and verify edge count invariant via bilinearSum
  const adjacencyMatrix: number[][] = Array.from(
    { length: TESSERACT_VERTEX_COUNT },
    () => new Array<number>(TESSERACT_VERTEX_COUNT).fill(0)
  );

  for (const edge of edges) {
    if (edge.u < TESSERACT_VERTEX_COUNT && edge.v < TESSERACT_VERTEX_COUNT) {
      const rowU = adjacencyMatrix[edge.u];
      const rowV = adjacencyMatrix[edge.v];
      if (rowU && rowV) {
        rowU[edge.v] = 1;
        rowV[edge.u] = 1;
      }
    }
  }

  const totalIncidence = bilinearSum({ matrix: adjacencyMatrix }).total;
  if (totalIncidence !== 2 * TESSERACT_EDGE_COUNT) {
    throw new Error(
      `Adjacency matrix incidence invariant failure: expected ${2 * TESSERACT_EDGE_COUNT}, got ${totalIncidence}`
    );
  }

  return edges;
}
