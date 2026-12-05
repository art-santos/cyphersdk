import { describe, expect, it } from "bun:test";
import { projectCubeNodeDimetric } from "./index.ts";

describe("projectCubeNodeDimetric", () => {
  it("should project centroid (1, 1, 1) to exact center (400, 400) under dimetric projection", () => {
    const pt = projectCubeNodeDimetric(1, 1, 1);
    expect(pt.x).toBeCloseTo(400, 1);
    expect(pt.y).toBeCloseTo(400, 1);
  });

  it("should support parameter object invocation signature", () => {
    const pt = projectCubeNodeDimetric({
      x: 1,
      y: 1,
      z: 1,
      scale: 120,
      x0: 500,
      y0: 300,
      azimuthDeg: 40,
      pitchDeg: 20,
    });
    expect(pt.x).toBeCloseTo(500, 1);
    expect(pt.y).toBeCloseTo(300, 1);
  });

  it("should map all 27 cubic coordinates bijectively to 27 unique 2D points under dimetric projection", () => {
    const projectedKeys = new Set<string>();

    for (let z = 0; z < 3; z++) {
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 3; x++) {
          const p = projectCubeNodeDimetric(x, y, z);
          expect(Number.isFinite(p.x)).toBe(true);
          expect(Number.isFinite(p.y)).toBe(true);

          // Discretize to 1 decimal place to ensure substantial visual distinction
          const key = `${Math.round(p.x * 10) / 10},${Math.round(p.y * 10) / 10}`;
          expect(projectedKeys.has(key)).toBe(false);
          projectedKeys.add(key);
        }
      }
    }

    expect(projectedKeys.size).toBe(27);
  });

  it("should support custom azimuth and pitch angles producing valid distinct coordinates", () => {
    const pDefault = projectCubeNodeDimetric(2, 0, 1);
    const pRotated = projectCubeNodeDimetric(2, 0, 1, 100, 400, 400, 45, 30);

    expect(Number.isFinite(pRotated.x)).toBe(true);
    expect(Number.isFinite(pRotated.y)).toBe(true);
    expect(pRotated.x !== pDefault.x || pRotated.y !== pDefault.y).toBe(true);
  });

  it("should produce deterministic coordinates for repeated invocations", () => {
    const dim1 = projectCubeNodeDimetric(2, 1, 0, 110, 420, 380, 35, 25);
    const dim2 = projectCubeNodeDimetric(2, 1, 0, 110, 420, 380, 35, 25);
    expect(dim1).toEqual(dim2);
  });
});
