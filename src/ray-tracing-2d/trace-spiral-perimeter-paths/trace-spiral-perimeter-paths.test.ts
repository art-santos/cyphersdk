import { describe, it, expect } from "bun:test";
import { traceSpiralPerimeterPaths } from "./trace-spiral-perimeter-paths.ts";

describe("traceSpiralPerimeterPaths", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("traces 4 spiral perimeter rays for a 4x4 matrix", () => {
    const rays = traceSpiralPerimeterPaths(canonicalHebrewMatrix, "hebrew");
    expect(rays.length).toBe(4);

    const ids = rays.map(r => r.id);
    expect(ids).toContain("PERIMETER_CLOCKWISE");
    expect(ids).toContain("PERIMETER_COUNTER_CLOCKWISE");
    expect(ids).toContain("SPIRAL_INWARD_CLOCKWISE");
    expect(ids).toContain("SPIRAL_OUTWARD_CLOCKWISE");
  });

  it("traces outer perimeter loop of 12 coordinates for 4x4", () => {
    const rays = traceSpiralPerimeterPaths(canonicalHebrewMatrix, "hebrew");
    const cw = rays.find(r => r.id === "PERIMETER_CLOCKWISE");
    const ccw = rays.find(r => r.id === "PERIMETER_COUNTER_CLOCKWISE");

    expect(cw).toBeDefined();
    expect(ccw).toBeDefined();
    expect(cw!.coordinates.length).toBe(12);
    expect(ccw!.coordinates.length).toBe(12);
    expect(cw!.text).toBe([...ccw!.text].reverse().join(""));
  });

  it("traces inward concentric spiral of 16 coordinates for 4x4", () => {
    const rays = traceSpiralPerimeterPaths(canonicalHebrewMatrix, "hebrew");
    const inward = rays.find(r => r.id === "SPIRAL_INWARD_CLOCKWISE");
    const outward = rays.find(r => r.id === "SPIRAL_OUTWARD_CLOCKWISE");

    expect(inward).toBeDefined();
    expect(outward).toBeDefined();
    expect(inward!.coordinates.length).toBe(16);
    expect(outward!.coordinates.length).toBe(16);
    expect(inward!.text).toBe([...outward!.text].reverse().join(""));
  });

  it("supports parameter object invocation", () => {
    const rays = traceSpiralPerimeterPaths({ matrix: canonicalHebrewMatrix });
    expect(rays.length).toBe(4);
  });

  it("returns empty array for matrix dimension < 2", () => {
    expect(traceSpiralPerimeterPaths([["א"]])).toEqual([]);
    expect(traceSpiralPerimeterPaths([])).toEqual([]);
  });
});
