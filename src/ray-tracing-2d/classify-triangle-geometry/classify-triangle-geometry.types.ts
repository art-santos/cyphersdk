export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

export type TriangleGeometryType =
  | "RIGHT_ANGLED_CHEVRON"
  | "KNIGHTS_LEAP_TRIANGLE"
  | "ISOSCELES_TRIANGLE"
  | "SCALENE_TRIANGLE";

export interface TriangleGeometry {
  readonly type: TriangleGeometryType;
  readonly label: string;
  readonly apexIndex: number;
  readonly apexCoordinate: MatrixCoordinate;
  readonly leg1Vector: readonly [number, number];
  readonly leg2Vector: readonly [number, number];
  readonly leg1Length: number;
  readonly leg2Length: number;
  readonly apexAngleDegrees: number;
}

export interface ClassifyTriangleGeometryParams {
  readonly v1: MatrixCoordinate;
  readonly v2: MatrixCoordinate;
  readonly v3: MatrixCoordinate;
}
