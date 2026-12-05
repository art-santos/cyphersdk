/**
 * 4D Tesseract (Hypercube) Edge Geometry Types.
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * In the 4-dimensional hypercube {-1, +1}^4:
 * - 32 edges connect pairs of vertices with Hamming distance d_H(u, v) = 1.
 * - Exactly 8 edges are distributed along each dimension: 0 (W), 1 (Z), 2 (Y), 3 (X).
 * - Every vertex has degree = 4 (4-regular hypercube graph Q_4).
 */

import type { TesseractVertex4D } from "../get-tesseract-vertices/index.ts";

export {
  TESSERACT_VERTEX_COUNT,
  TESSERACT_EDGE_COUNT,
  TESSERACT_FACE_COUNT,
  TESSERACT_CELL_COUNT,
  TESSERACT_EULER_POINCARE,
} from "../get-tesseract-vertices/index.ts";

/**
 * 4D Tesseract Edge connecting two vertices u and v with Hamming distance 1.
 */
export interface TesseractEdge4D {
  readonly u: number;
  readonly v: number;
  readonly axis?: "X" | "Y" | "Z" | "W" | number | string;
  readonly axisName?: "X" | "Y" | "Z" | "W";
  readonly axisIndex?: number;
  readonly hammingDistance: number;
  readonly weight?: number;
}

/**
 * Parameter object for getTesseractEdges.
 */
export interface GetTesseractEdgesParams {
  readonly vertices?: readonly TesseractVertex4D[];
}

/**
 * Dual input contract: accepts either a direct vertices array,
 * a parameter object, or no arguments.
 */
export type GetTesseractEdgesInput =
  | readonly TesseractVertex4D[]
  | GetTesseractEdgesParams
  | undefined;
