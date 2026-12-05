import type {
  MatrixCoordinate,
  TriangleGeometry
} from "../classify-triangle-geometry/index.ts";

export type { MatrixCoordinate };

export type AlgorithmType =
  | "STRAIGHT_RAY"
  | "LINEAR_RAY"
  | "BOUSTROPHEDON_RIBBON"
  | "SPIRAL_PERIMETER"
  | "EQUIDISTANT_SKIP"
  | "ELS_SKIP"
  | "DIAMOND_RHOMBUS"
  | "DIAMOND_SYMMETRY"
  | "GEOMETRIC_TRIANGLE"
  | "DISCRETE_TRIANGLE";

export type RayDirection =
  | "HORIZONTAL_LTR"
  | "HORIZONTAL_RTL"
  | "VERTICAL_TTB"
  | "VERTICAL_BTT"
  | "MAIN_DIAG_DOWN"
  | "MAIN_DIAG_UP"
  | "ANTI_DIAG_DOWN"
  | "ANTI_DIAG_UP"
  | "OFFSET_DIAG_DOWN_RIGHT"
  | "OFFSET_DIAG_UP_LEFT"
  | "OFFSET_DIAG_DOWN_LEFT"
  | "OFFSET_DIAG_UP_RIGHT"
  | "BOUSTROPHEDON_SERPENT"
  | "SPIRAL_PERIMETER"
  | "EQUIDISTANT_SKIP"
  | "DIAMOND_RHOMBUS"
  | "GEOMETRIC_TRIANGLE"
  | "LTR"
  | "RTL";

export interface GeometricRay {
  readonly id: string;
  readonly name: string;
  readonly direction: RayDirection;
  readonly algorithmType: AlgorithmType;
  readonly triangleGeometry?: TriangleGeometry;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly characters: readonly string[];
  readonly text: string;
  readonly values: readonly number[];
  readonly gematriaSum: number;
}

export interface TraceGeometricRaysParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}

export const EUCLIDEAN_PERFECT_NUMBER_3 = 496;
export const COL_1_BIDIRECTIONAL_SUM = 496;
