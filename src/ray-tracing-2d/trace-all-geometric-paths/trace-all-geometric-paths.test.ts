import { describe, it, expect } from "bun:test";
import { traceAllGeometricPaths } from "./trace-all-geometric-paths.ts";

describe("traceAllGeometricPaths", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("combines all 6 trajectory families to produce exactly 3,180 rays for 4x4 matrix", () => {
    // 36 straight + 6 ribbon + 4 perimeter + 32 els + 6 diamond + 3096 triangles = 3180
    const rays = traceAllGeometricPaths(canonicalHebrewMatrix, {}, "hebrew");
    expect(rays.length).toBe(3180);
  });

  it("selectively disables trajectory families using options", () => {
    const onlyStraight = traceAllGeometricPaths(canonicalHebrewMatrix, {
      includeBoustrophedon: false,
      includeSpiral: false,
      includeEls: false,
      includeDiamond: false,
      includeTriangles: false
    });
    expect(onlyStraight.length).toBe(36);

    const withRibbons = traceAllGeometricPaths(canonicalHebrewMatrix, {
      includeBoustrophedon: true,
      includeSpiral: false,
      includeEls: false,
      includeDiamond: false,
      includeTriangles: false
    });
    expect(withRibbons.length).toBe(36 + 6);
  });

  it("supports parameter object invocation", () => {
    const rays = traceAllGeometricPaths({
      matrix: canonicalHebrewMatrix,
      options: { includeTriangles: false }
    });
    expect(rays.length).toBe(36 + 6 + 4 + 32 + 6); // 84 rays
  });
});
