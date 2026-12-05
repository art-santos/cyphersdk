import { describe, it, expect } from "bun:test";
import { traceBoustrophedonRibbons } from "./trace-boustrophedon-ribbons.ts";

describe("traceBoustrophedonRibbons", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("traces exactly 6 boustrophedon ribbons for a 4x4 matrix", () => {
    const ribbons = traceBoustrophedonRibbons(canonicalHebrewMatrix, "hebrew");
    expect(ribbons.length).toBe(6);

    const ids = ribbons.map(r => r.id);
    expect(ids).toContain("BOUSTROPHEDON_COL_SNAKE");
    expect(ids).toContain("BOUSTROPHEDON_COL_SNAKE_REV");
    expect(ids).toContain("BOUSTROPHEDON_ROW_SNAKE");
    expect(ids).toContain("BOUSTROPHEDON_ROW_SNAKE_REV");
    expect(ids).toContain("BOUSTROPHEDON_CENTRAL_CORE_SNAKE");
    expect(ids).toContain("BOUSTROPHEDON_CENTRAL_CORE_SNAKE_REV");
  });

  it("produces correct row snake coordinates and reverse parity", () => {
    const ribbons = traceBoustrophedonRibbons(canonicalHebrewMatrix, "hebrew");
    const rowSnake = ribbons.find(r => r.id === "BOUSTROPHEDON_ROW_SNAKE");
    const rowSnakeRev = ribbons.find(r => r.id === "BOUSTROPHEDON_ROW_SNAKE_REV");

    expect(rowSnake).toBeDefined();
    expect(rowSnakeRev).toBeDefined();
    expect(rowSnake!.coordinates.length).toBe(16);
    expect(rowSnakeRev!.coordinates.length).toBe(16);
    expect(rowSnake!.text).toBe([...rowSnakeRev!.text].reverse().join(""));
  });

  it("produces central core snake path of 8 cells for 4x4", () => {
    const ribbons = traceBoustrophedonRibbons(canonicalHebrewMatrix, "hebrew");
    const centralSnake = ribbons.find(r => r.id === "BOUSTROPHEDON_CENTRAL_CORE_SNAKE");
    expect(centralSnake).toBeDefined();
    expect(centralSnake!.coordinates.length).toBe(8);
    // Down col 1 -> Up col 2
    // [0,1], [1,1], [2,1], [3,1], [3,2], [2,2], [1,2], [0,2]
    // [0,1]=ז, [1,1]=מ, [2,1]=א, [3,1]=ר, [3,2]=נ, [2,2]=פ, [1,2]=א, [0,2]=ת
    expect(centralSnake!.text).toBe("זמארנפאת");
  });

  it("supports parameter object invocation", () => {
    const ribbons = traceBoustrophedonRibbons({ matrix: canonicalHebrewMatrix });
    expect(ribbons.length).toBe(6);
  });

  it("returns empty array for matrix dimension < 2", () => {
    expect(traceBoustrophedonRibbons([["א"]])).toEqual([]);
    expect(traceBoustrophedonRibbons([])).toEqual([]);
  });
});
