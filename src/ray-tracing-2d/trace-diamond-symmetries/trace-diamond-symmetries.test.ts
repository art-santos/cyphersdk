import { describe, it, expect } from "bun:test";
import { traceDiamondSymmetries } from "./trace-diamond-symmetries.ts";

describe("traceDiamondSymmetries", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("traces exactly 6 diamond symmetry rays for a 4x4 matrix", () => {
    const rays = traceDiamondSymmetries(canonicalHebrewMatrix, "hebrew");
    expect(rays.length).toBe(6);

    const ids = rays.map(r => r.id);
    expect(ids).toContain("DIAMOND_OCTAGON_CW");
    expect(ids).toContain("DIAMOND_OCTAGON_CCW");
    expect(ids).toContain("DIAMOND_RHOMBUS_A");
    expect(ids).toContain("DIAMOND_RHOMBUS_A_REV");
    expect(ids).toContain("DIAMOND_RHOMBUS_B");
    expect(ids).toContain("DIAMOND_RHOMBUS_B_REV");
  });

  it("extracts 8-cell midpoint octagon diamond with clockwise and counter-clockwise symmetry", () => {
    const rays = traceDiamondSymmetries(canonicalHebrewMatrix, "hebrew");
    const cw = rays.find(r => r.id === "DIAMOND_OCTAGON_CW");
    const ccw = rays.find(r => r.id === "DIAMOND_OCTAGON_CCW");

    expect(cw).toBeDefined();
    expect(ccw).toBeDefined();
    expect(cw!.coordinates.length).toBe(8);
    expect(ccw!.coordinates.length).toBe(8);
    expect(cw!.text).toBe([...ccw!.text].reverse().join(""));
  });

  it("extracts dual 4-cell inscribed rhombuses A and B", () => {
    const rays = traceDiamondSymmetries(canonicalHebrewMatrix, "hebrew");
    const rhA = rays.find(r => r.id === "DIAMOND_RHOMBUS_A");
    const rhB = rays.find(r => r.id === "DIAMOND_RHOMBUS_B");

    expect(rhA).toBeDefined();
    expect(rhB).toBeDefined();
    expect(rhA!.coordinates.length).toBe(4);
    expect(rhB!.coordinates.length).toBe(4);
  });

  it("supports parameter object invocation", () => {
    const rays = traceDiamondSymmetries({ matrix: canonicalHebrewMatrix });
    expect(rays.length).toBe(6);
  });

  it("returns empty array for matrix dimension < 4", () => {
    const matrix3x3 = [
      ["א", "ב", "ג"],
      ["ד", "ה", "ו"],
      ["ז", "ח", "ט"]
    ];
    expect(traceDiamondSymmetries(matrix3x3)).toEqual([]);
  });
});
