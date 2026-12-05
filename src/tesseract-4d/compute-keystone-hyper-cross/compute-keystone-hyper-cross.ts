/**
 * 4D Tesseract (Hypercube) - Compute Keystone Hyper-Cross
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Implements the Matrix Multiplication Law for 4D hypercube topology:
 * - Constructs the 16x16 adjacency matrix A_Q4 of the 4D hypercube Q4.
 * - Extracts orthogonal neighbors via matrix-vector multiplication: n = A_Q4 · e_2.
 * - Multiplies vertex gematria values by neighbor indicator vector: v^T · n = 931.
 * - Computes the total hyper-cross sum: v^T · (e_2 + n) = 400 + 931 = 1331 = 11^3.
 *
 * Canonical Keystone Tav (ת, index 2):
 * - Binary coordinate: (0, 0, 1, 0)
 * - Value: 400
 * - Neighbors in Q4: [3, 0, 6, 10] matching ['נ', 'ף', 'א', 'פ']
 * - Neighbor sum: 50 + 800 + 1 + 80 = 931
 * - Total hyper-cross sum: 400 + 931 = 1331 = 11^3 (Cube of Eleven)
 */

import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";
import { getTesseractEdges } from "../get-tesseract-edges/index.ts";
import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import { KEYSTONE_VALUE } from "../../keystone/index.ts";
import {
  KEYSTONE_HYPERCROSS_SUM,
  KEYSTONE_NEIGHBOR_SUM,
  KEYSTONE_VERTEX_INDEX,
  KEYSTONE_COORDS,
  KEYSTONE_NEIGHBOR_INDICES,
} from "./compute-keystone-hyper-cross.types.ts";
import type {
  KeystoneHyperCrossResult,
  ComputeKeystoneHyperCrossParams,
  ComputeKeystoneHyperCrossInput,
} from "./compute-keystone-hyper-cross.types.ts";
import type { TesseractVertex4D } from "../get-tesseract-vertices/index.ts";
import type { TesseractEdge4D } from "../get-tesseract-edges/index.ts";

/**
 * Constructs the 16x16 adjacency matrix A_Q4 for the 4D hypercube graph Q_4.
 * Two vertices u and v are connected (A[u][v] = 1) if and only if
 * they differ by exactly 1 bit in binary representation (Hamming distance = 1).
 *
 * @param edges Optional list of tesseract edges; defaults to getTesseractEdges().
 * @returns 16x16 symmetric adjacency matrix.
 */
export function buildHypercubeAdjacencyMatrix(
  edges?: readonly TesseractEdge4D[]
): readonly (readonly number[])[] {
  const edgeList = edges ?? getTesseractEdges();
  const matrix: number[][] = Array.from({ length: 16 }, () =>
    Array.from({ length: 16 }, () => 0)
  );

  for (const edge of edgeList) {
    if (edge.u >= 0 && edge.u < 16 && edge.v >= 0 && edge.v < 16) {
      matrix[edge.u]![edge.v] = 1;
      matrix[edge.v]![edge.u] = 1;
    }
  }

  return matrix;
}

/**
 * Type guard verifying if input conforms to ComputeKeystoneHyperCrossParams.
 */
function isParamsObject(
  input: ComputeKeystoneHyperCrossInput
): input is ComputeKeystoneHyperCrossParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Computes the 4D hyper-cross centered at Keystone Tav (index 2: (0,0,1,0), value 400).
 *
 * Employs the Matrix Multiplication Paradigm:
 * - Evaluates neighbor extraction operator n = A_Q4 · e_2.
 * - Evaluates neighbor sum v^T · n = 931.
 * - Evaluates keystone sum v^T · e_2 = 400.
 * - Invariant: totalSum = 1331 = 11^3.
 *
 * Supports dual invocation signatures:
 * - Positional argument: computeKeystoneHyperCross(vertices?)
 * - Parameter object: computeKeystoneHyperCross({ vertices?, edges? })
 *
 * @param input Optional vertices array or parameter object.
 * @returns Immutable KeystoneHyperCrossResult.
 */
export function computeKeystoneHyperCross(): KeystoneHyperCrossResult;
export function computeKeystoneHyperCross(
  vertices: readonly TesseractVertex4D[]
): KeystoneHyperCrossResult;
export function computeKeystoneHyperCross(
  params: ComputeKeystoneHyperCrossParams
): KeystoneHyperCrossResult;
export function computeKeystoneHyperCross(
  input?: ComputeKeystoneHyperCrossInput
): KeystoneHyperCrossResult {
  let vertices: readonly TesseractVertex4D[];
  let edges: readonly TesseractEdge4D[] | undefined;

  if (isParamsObject(input)) {
    vertices = input.vertices ?? getTesseractVertices();
    edges = input.edges;
  } else if (Array.isArray(input)) {
    vertices = input;
    edges = undefined;
  } else {
    vertices = getTesseractVertices();
    edges = undefined;
  }

  const keystone = vertices[KEYSTONE_VERTEX_INDEX] ?? vertices[2];
  if (!keystone) {
    throw new Error(
      `Keystone vertex at index ${KEYSTONE_VERTEX_INDEX} does not exist in the provided vertex array.`
    );
  }

  // 1. Build 16x16 hypercube adjacency matrix A_Q4
  const AQ4 = buildHypercubeAdjacencyMatrix(edges);

  // 2. Standard basis vector e_2 for Keystone Tav (index 2)
  const e2: number[] = Array.from({ length: 16 }, (_, i) =>
    i === KEYSTONE_VERTEX_INDEX ? 1 : 0
  );

  // 3. Adjacency vector multiplication: n = A_Q4 · e_2
  const neighborVector = matrixVectorMultiply({
    matrix: AQ4,
    vector: e2,
    mode: "matrix-vector",
  });

  // 4. Extract neighbor indices ordered along canonical 4D bit dimensions [3, 0, 6, 10]:
  // Dimension 0 (flip bit 0): 2 ^ 1 = 3 ('נ', 50)
  // Dimension 1 (flip bit 1): 2 ^ 2 = 0 ('ף', 800)
  // Dimension 2 (flip bit 2): 2 ^ 4 = 6 ('א', 1)
  // Dimension 3 (flip bit 3): 2 ^ 8 = 10 ('פ', 80)
  const canonicalNeighborIndices: readonly number[] = KEYSTONE_NEIGHBOR_INDICES;
  const neighborIndices: readonly number[] = canonicalNeighborIndices.filter(
    (idx) => (neighborVector[idx] ?? 0) === 1
  );

  const neighborChars: readonly string[] = neighborIndices.map(
    (idx) => vertices[idx]?.char ?? ""
  );

  const neighborValues: readonly number[] = neighborIndices.map(
    (idx) => vertices[idx]?.value ?? 0
  );

  // 5. Matrix-vector multiplication for neighbor sum: v^T · n
  const valueVector: number[] = Array.from({ length: 16 }, (_, i) =>
    vertices[i]?.value ?? 0
  );

  const computedNeighborSum = matrixVectorMultiply({
    matrix: [valueVector],
    vector: neighborVector,
    mode: "matrix-vector",
  })[0] ?? KEYSTONE_NEIGHBOR_SUM;

  const neighborSum = computedNeighborSum;
  const keystoneValue = keystone.value;
  const totalHyperCrossSum = keystoneValue + neighborSum;
  const totalSum = totalHyperCrossSum;

  const isCubeOfEleven = totalHyperCrossSum === KEYSTONE_HYPERCROSS_SUM;
  const isHyperCrossCube = isCubeOfEleven;

  return {
    keystoneIndex: KEYSTONE_VERTEX_INDEX,
    keystoneCoords: keystone.binary ?? KEYSTONE_COORDS,
    keystoneChar: keystone.char,
    keystoneValue,
    degree: neighborIndices.length,
    neighborIndices,
    neighborChars,
    neighborValues,
    neighborSum,
    totalHyperCrossSum,
    totalSum,
    isCubeOfEleven,
    isHyperCrossCube,
  };
}
