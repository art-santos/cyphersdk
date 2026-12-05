import { describe, it, expect } from "bun:test";
import { traceAllDiscreteTriangles } from "./trace-all-discrete-triangles.ts";
import {
  TOTAL_DISCRETE_TRIANGLES_4X4,
  TOTAL_DIRECTED_TRIANGLE_PATHS_4X4
} from "./trace-all-discrete-triangles.types.ts";

describe("traceAllDiscreteTriangles", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("extracts exactly 3,096 directed triangle rays for a 4x4 matrix", () => {
    const rays = traceAllDiscreteTriangles(canonicalHebrewMatrix, "hebrew");
    expect(rays.length).toBe(TOTAL_DIRECTED_TRIANGLE_PATHS_4X4);
    expect(rays.length).toBe(TOTAL_DISCRETE_TRIANGLES_4X4 * 6);
  });

  it("attaches valid triangleGeometry to every ray", () => {
    const rays = traceAllDiscreteTriangles(canonicalHebrewMatrix, "hebrew");
    expect(rays.every(r => r.triangleGeometry !== undefined)).toBe(true);
    expect(rays.every(r => r.triangleGeometry?.apexIndex === 1)).toBe(true);
    expect(rays.every(r => r.coordinates.length === 3)).toBe(true);
  });

  it("contains right-angled chevrons and knight's leap triangles", () => {
    const rays = traceAllDiscreteTriangles(canonicalHebrewMatrix, "hebrew");
    const chevrons = rays.filter(r => r.triangleGeometry?.type === "RIGHT_ANGLED_CHEVRON");
    const knights = rays.filter(r => r.triangleGeometry?.type === "KNIGHTS_LEAP_TRIANGLE");
    const scalene = rays.filter(r => r.triangleGeometry?.type === "SCALENE_TRIANGLE");

    expect(chevrons.length).toBeGreaterThan(0);
    expect(knights.length).toBeGreaterThan(0);
    expect(scalene.length).toBeGreaterThan(0);
  });

  it("supports parameter object invocation", () => {
    const rays = traceAllDiscreteTriangles({ matrix: canonicalHebrewMatrix });
    expect(rays.length).toBe(3096);
  });

  it("returns empty array for matrix dimension < 3", () => {
    const matrix2x2 = [
      ["א", "ב"],
      ["ג", "ד"]
    ];
    expect(traceAllDiscreteTriangles(matrix2x2)).toEqual([]);
    expect(traceAllDiscreteTriangles([])).toEqual([]);
  });
});
