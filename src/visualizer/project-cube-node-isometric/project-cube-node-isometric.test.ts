import { describe, expect, it } from "bun:test";
import { projectCubeNodeIsometric } from "./index.ts";

describe("projectCubeNodeIsometric", () => {
  it("should project centroid (1, 1, 1) to exact center (400, 400) under isometric projection", () => {
    const pt = projectCubeNodeIsometric(1, 1, 1);
    expect(pt.x).toBeCloseTo(400, 1);
    expect(pt.y).toBeCloseTo(400, 1);
  });

  it("should project centroid (1, 1, 1) to custom origin (x0, y0) regardless of scale", () => {
    const pt = projectCubeNodeIsometric(1, 1, 1, 150, 500, 350);
    expect(pt.x).toBeCloseTo(500, 1);
    expect(pt.y).toBeCloseTo(350, 1);
  });

  it("should support parameter object invocation signature", () => {
    const pt = projectCubeNodeIsometric({
      x: 1,
      y: 1,
      z: 1,
      scale: 120,
      x0: 450,
      y0: 450,
    });
    expect(pt.x).toBeCloseTo(450, 1);
    expect(pt.y).toBeCloseTo(450, 1);
  });

  it("should maintain antipodal point reflection symmetry across centroid for all 4 space diagonal corner pairs", () => {
    const antipodalPairs: [
      { x: number; y: number; z: number },
      { x: number; y: number; z: number }
    ][] = [
      [{ x: 0, y: 0, z: 0 }, { x: 2, y: 2, z: 2 }],
      [{ x: 2, y: 0, z: 0 }, { x: 0, y: 2, z: 2 }],
      [{ x: 0, y: 2, z: 0 }, { x: 2, y: 0, z: 2 }],
      [{ x: 0, y: 0, z: 2 }, { x: 2, y: 2, z: 0 }],
    ];

    for (const [c1, c2] of antipodalPairs) {
      const p1 = projectCubeNodeIsometric(c1.x, c1.y, c1.z, 100, 400, 400);
      const p2 = projectCubeNodeIsometric(c2.x, c2.y, c2.z, 100, 400, 400);

      const dx1 = p1.x - 400;
      const dy1 = p1.y - 400;
      const dx2 = p2.x - 400;
      const dy2 = p2.y - 400;

      expect(dx1).toBeCloseTo(-dx2, 1);
      expect(dy1).toBeCloseTo(-dy2, 1);
    }
  });

  it("should exhibit linear scaling with respect to scale parameter", () => {
    const p100 = projectCubeNodeIsometric(2, 1, 1, 100, 400, 400);
    const p200 = projectCubeNodeIsometric(2, 1, 1, 200, 400, 400);

    const dx1 = p100.x - 400;
    const dy1 = p100.y - 400;
    const dx2 = p200.x - 400;
    const dy2 = p200.y - 400;

    expect(dx2).toBeCloseTo(2 * dx1, 1);
    expect(dy2).toBeCloseTo(2 * dy1, 1);
  });

  it("should produce deterministic coordinates for repeated invocations", () => {
    const iso1 = projectCubeNodeIsometric(0, 1, 2, 120, 350, 450);
    const iso2 = projectCubeNodeIsometric(0, 1, 2, 120, 350, 450);
    expect(iso1).toEqual(iso2);
  });
});
