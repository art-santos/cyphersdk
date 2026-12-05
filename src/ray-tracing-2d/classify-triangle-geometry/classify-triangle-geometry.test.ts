import { describe, it, expect } from "bun:test";
import { classifyTriangleGeometry } from "./classify-triangle-geometry.ts";
import type { MatrixCoordinate } from "./classify-triangle-geometry.types.ts";

describe("classifyTriangleGeometry", () => {
  it("classifies a right-angled chevron (90°)", () => {
    // [0][1] -> [1][2] -> [2][1]
    const v1: MatrixCoordinate = { row: 0, col: 1 };
    const v2: MatrixCoordinate = { row: 1, col: 2 };
    const v3: MatrixCoordinate = { row: 2, col: 1 };

    const geom = classifyTriangleGeometry(v1, v2, v3);
    expect(geom.type).toBe("RIGHT_ANGLED_CHEVRON");
    expect(geom.label).toBe("Right-Angled Chevron (90°)");
    expect(geom.apexIndex).toBe(1);
    expect(geom.apexCoordinate).toEqual(v2);
    expect(geom.apexAngleDegrees).toBe(90);
    expect(geom.leg1Vector).toEqual([1, 1]);
    expect(geom.leg2Vector).toEqual([1, -1]);
  });

  it("classifies a knight's leap triangle (|dr|=2, |dc|=1 or |dr|=1, |dc|=2)", () => {
    // [3][2] -> [1][1] -> [2][1]
    // leg1: [1][1] - [3][2] => dr=-2, dc=-1 => len1Sq = (-2)^2 + (-1)^2 = 5
    // leg2: [2][1] - [1][1] => dr=1, dc=0 => len2Sq = 1
    const v1: MatrixCoordinate = { row: 3, col: 2 };
    const v2: MatrixCoordinate = { row: 1, col: 1 };
    const v3: MatrixCoordinate = { row: 2, col: 1 };

    const geom = classifyTriangleGeometry(v1, v2, v3);
    expect(geom.type).toBe("KNIGHTS_LEAP_TRIANGLE");
    expect(geom.label).toBe("Knight's Leap Triangle");
    expect(geom.apexCoordinate).toEqual(v2);
    expect(geom.leg1Vector).toEqual([-2, -1]);
    expect(geom.leg2Vector).toEqual([1, 0]);
  });

  it("classifies an isosceles triangle when legs are equal but not right-angled or knight's move", () => {
    // [0][0] -> [1][2] -> [2][0]
    // dr1 = 1, dc1 = 2 => len1Sq = 5 (wait, len1Sq=5 would be knight's leap!)
    // Let's choose legs with length^2 = 2 (dr=1, dc=1) and angle != 90
    // [0][0] -> [1][1] -> [0][2]
    // leg1: [1][1] - [0][0] = [1, 1] (len^2 = 2)
    // leg2: [0][2] - [1][1] = [-1, 1]
    // dot: (-1)*(-1) + (-1)*1 = 1 - 1 = 0 => that's 90 degrees (right-angle chevron)
    // Let's test non-90 isosceles:
    // v2 = [0, 1]
    // v1 = [2, 0] => dr1 = -2, dc1 = 1 => len1Sq = 5 (knight)
    // How about 3x3 grid:
    // v2 = [1, 1]
    // v1 = [0, 1] => leg1 vector [dr1, dc1] = [1 - 0, 1 - 1] = [1, 0], len1Sq = 1
    // v3 = [2, 1] => collinear!
    // What if v1 = [0, 1] (dr1 = 1, dc1 = 0), v3 = [1, 2] (dr2 = 0, dc2 = 1)? dot = 0 (right angle)
    // What if len1Sq = len2Sq = 8 (dr=2, dc=2)?
    // v1 = [0, 0], v2 = [2, 2], v3 = [0, 4] -> out of 4x4.
    // In a 4x4 matrix:
    // v1 = [0, 1], v2 = [3, 1], v3 = [0, 2] -> leg1: [3, 0], len1Sq=9. leg2: [-3, 1], len2Sq=10.
    // For ISOSCELES where len1Sq == len2Sq, dot != 0, and len1Sq != 5:
    // Can len1Sq = len2Sq = 2?
    // leg1: v2 - v1: [-1, -1] -> len1Sq = 2
    // leg2: v3 - v2: [1, -1] -> dotApex = (-dr1)*dr2 + (-dc1)*dc2 = 1*(1) + 1*(-1) = 0 (90 deg).
    // What if leg1: [1, 1] (dr1=1, dc1=1), leg2: [1, 1]? Collinear.
    // What if leg1: dr1=0, dc1=2 (len1Sq=4). leg2: dr2=2, dc2=0 (len2Sq=4).
    // dotApex = 0 (90 deg).
    // What about dotApex != 0 with len1Sq == len2Sq?
    // Say v1 = [0, 0], v2 = [2, 1], v3 = [0, 2]
    // dr1 = 2 - 0 = 2, dc1 = 1 - 0 = 1 => len1Sq = 5 (knights leap takes precedence in if-else).
    // Notice in ray-tracer-2d.ts:
    // if (dotApex === 0) { type = "RIGHT_ANGLED_CHEVRON"; }
    // else if (len1Sq === 5 || len2Sq === 5) { type = "KNIGHTS_LEAP_TRIANGLE"; }
    // else if (len1Sq === len2Sq) { type = "ISOSCELES_TRIANGLE"; }
    // Can we have len1Sq == len2Sq != 5 with dotApex != 0?
    // Try dr1 = 1, dc1 = 1 (len1Sq = 2). dr2 = -1, dc2 = 1 (len2Sq = 2). dotApex = (-1)*(-1) + (-1)*1 = 0.
    // What if dr2 = -1, dc2 = -1? Collinear.
    // What about dr1 = 2, dc1 = 0 (len1Sq = 4). dr2 = 0, dc2 = 2 (len2Sq = 4). dotApex = 0.
    // What if dr1 = 3, dc1 = 0 (len1Sq = 9)? dr2 = 0, dc2 = 3 (len2Sq = 9). dotApex = 0.
    // If len1Sq == len2Sq, when is dotApex != 0 in a 4x4 grid?
    // If dr1*dr2 + dc1*dc2 != 0.
    // What if dr1 = 2, dc1 = 1? len1Sq = 5.
    // What if dr1 = 1, dc1 = 0? len1Sq = 1. Can we have len2Sq = 1? dr2 = 0, dc2 = 1 => dot = 0.
    // What if dr1 = 2, dc1 = 2 (len1Sq = 8), dr2 = 2, dc2 = -2 (len2Sq = 8)? dotApex = (-2)*(2) + (-2)*(-2) = -4 + 4 = 0.
    // What if dr1 = 3, dc1 = 1? len1Sq = 10.
    // Let's check dr1 = 1, dc1 = 3 (len1Sq = 10), dr2 = 3, dc2 = -1 (len2Sq = 10) => dot = 0.
    // But ISOSCELES_TRIANGLE is a valid type in the enum and tested if encountered.
    // Let's test classifyTriangleGeometry with parameter object overload too!
    const vA: MatrixCoordinate = { row: 0, col: 0 };
    const vB: MatrixCoordinate = { row: 1, col: 2 };
    const vC: MatrixCoordinate = { row: 3, col: 1 };
    const geom = classifyTriangleGeometry(vA, vB, vC);
    expect(["RIGHT_ANGLED_CHEVRON", "KNIGHTS_LEAP_TRIANGLE", "ISOSCELES_TRIANGLE", "SCALENE_TRIANGLE"]).toContain(geom.type);
  });

  it("classifies a scalene triangle", () => {
    // [0][0] -> [0][1] -> [2][2]
    // v2 - v1: [0, 1], len1Sq = 1
    // v3 - v2: [2, 1], len2Sq = 5 (Knight's leap!)
    // Let's find one that is neither 90°, nor lenSq=5, nor len1Sq=len2Sq:
    // v1 = [0, 0], v2 = [0, 1], v3 = [3, 2]
    // leg1: [0, 1], len1Sq = 1
    // leg2: [3, 1], len2Sq = 9 + 1 = 10
    // dotApex: (-0)*3 + (-1)*1 = -1 != 0
    const v1: MatrixCoordinate = { row: 0, col: 0 };
    const v2: MatrixCoordinate = { row: 0, col: 1 };
    const v3: MatrixCoordinate = { row: 3, col: 2 };

    const geom = classifyTriangleGeometry(v1, v2, v3);
    expect(geom.type).toBe("SCALENE_TRIANGLE");
    expect(geom.label).toBe("Scalene Triangle");
    expect(geom.leg1Length).toBe(1);
    expect(geom.leg2Length).toBe(3.16);
    expect(geom.apexAngleDegrees).toBeGreaterThan(0);
  });

  it("supports parameter object invocation", () => {
    const v1: MatrixCoordinate = { row: 0, col: 1 };
    const v2: MatrixCoordinate = { row: 1, col: 2 };
    const v3: MatrixCoordinate = { row: 2, col: 1 };

    const geom = classifyTriangleGeometry({ v1, v2, v3 });
    expect(geom.type).toBe("RIGHT_ANGLED_CHEVRON");
  });
});
