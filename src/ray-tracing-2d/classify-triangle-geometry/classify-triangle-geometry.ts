import type {
  ClassifyTriangleGeometryParams,
  MatrixCoordinate,
  TriangleGeometry,
  TriangleGeometryType
} from "./classify-triangle-geometry.types.ts";

function isParamsObject(
  arg: MatrixCoordinate | ClassifyTriangleGeometryParams
): arg is ClassifyTriangleGeometryParams {
  return "v1" in arg && "v2" in arg && "v3" in arg;
}

/**
 * Geometrically classifies a 3-point directed trajectory (v1 -> v2 -> v3) where v2 is the apex:
 * - RIGHT_ANGLED_CHEVRON: Leg 1 and Leg 2 meet at an exact 90° angle.
 * - KNIGHTS_LEAP_TRIANGLE: One leg is a chess Knight's move (|Δr|=2, |Δc|=1 or |Δr|=1, |Δc|=2).
 * - ISOSCELES_TRIANGLE: Both legs have equal length.
 * - SCALENE_TRIANGLE: General non-collinear triangle.
 */
export function classifyTriangleGeometry(
  params: ClassifyTriangleGeometryParams
): TriangleGeometry;
export function classifyTriangleGeometry(
  v1: MatrixCoordinate,
  v2: MatrixCoordinate,
  v3: MatrixCoordinate
): TriangleGeometry;
export function classifyTriangleGeometry(
  v1OrParams: MatrixCoordinate | ClassifyTriangleGeometryParams,
  maybeV2?: MatrixCoordinate,
  maybeV3?: MatrixCoordinate
): TriangleGeometry {
  let v1: MatrixCoordinate;
  let v2: MatrixCoordinate;
  let v3: MatrixCoordinate;

  if (isParamsObject(v1OrParams)) {
    v1 = v1OrParams.v1;
    v2 = v1OrParams.v2;
    v3 = v1OrParams.v3;
  } else {
    v1 = v1OrParams;
    if (!maybeV2 || !maybeV3) {
      throw new Error("Missing coordinates for triangle geometry classification.");
    }
    v2 = maybeV2;
    v3 = maybeV3;
  }

  const dr1 = v2.row - v1.row;
  const dc1 = v2.col - v1.col;
  const dr2 = v3.row - v2.row;
  const dc2 = v3.col - v2.col;

  const len1Sq = dr1 * dr1 + dc1 * dc1;
  const len2Sq = dr2 * dr2 + dc2 * dc2;

  const len1 = Math.sqrt(len1Sq);
  const len2 = Math.sqrt(len2Sq);

  // Dot product of vectors pointing outward from apex v2: (v1 - v2) and (v3 - v2)
  const dotApex = (-dr1) * dr2 + (-dc1) * dc2;
  const cosTheta = Math.max(-1, Math.min(1, dotApex / (len1 * len2 || 1)));
  const apexAngleDegrees = Math.round((Math.acos(cosTheta) * 180) / Math.PI);

  let type: TriangleGeometryType = "SCALENE_TRIANGLE";
  let label = "Scalene Triangle";

  if (dotApex === 0) {
    type = "RIGHT_ANGLED_CHEVRON";
    label = "Right-Angled Chevron (90°)";
  } else if (len1Sq === 5 || len2Sq === 5) {
    type = "KNIGHTS_LEAP_TRIANGLE";
    label = "Knight's Leap Triangle";
  } else if (len1Sq === len2Sq) {
    type = "ISOSCELES_TRIANGLE";
    label = "Isosceles Triangle";
  }

  return {
    type,
    label,
    apexIndex: 1,
    apexCoordinate: v2,
    leg1Vector: [dr1, dc1],
    leg2Vector: [dr2, dc2],
    leg1Length: Number(len1.toFixed(2)),
    leg2Length: Number(len2.toFixed(2)),
    apexAngleDegrees
  };
}
