import { describe, it, expect } from "bun:test";
import { traceEquidistantLetterSequences } from "./trace-equidistant-letter-sequences.ts";

describe("traceEquidistantLetterSequences", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("extracts 32 ELS skip rays by default for 4x4 matrix (4 skips x 8 start positions)", () => {
    const rays = traceEquidistantLetterSequences(canonicalHebrewMatrix, "hebrew");
    expect(rays.length).toBe(32);
    expect(rays.every(r => r.algorithmType === "EQUIDISTANT_SKIP")).toBe(true);
    expect(rays.every(r => r.direction === "EQUIDISTANT_SKIP")).toBe(true);
  });

  it("supports custom skip intervals", () => {
    const rays = traceEquidistantLetterSequences(canonicalHebrewMatrix, "hebrew", [3]);
    // 8 start positions for 1 skip interval = 8 rays
    expect(rays.length).toBe(8);
    expect(rays[0]?.id).toBe("ELS_SKIP_3_START_0");
  });

  it("calculates correct wrapped toroidal coordinate sequences", () => {
    // skip = 5, start = 0, length = 4 on 4x4
    // idx: 0, 5, 10, 15
    // [0,0], [1,1], [2,2], [3,3] -> main diagonal
    const rays = traceEquidistantLetterSequences(canonicalHebrewMatrix, "hebrew", [5]);
    const start0 = rays.find(r => r.id === "ELS_SKIP_5_START_0");
    expect(start0).toBeDefined();
    expect(start0!.coordinates).toEqual([
      { row: 0, col: 0 },
      { row: 1, col: 1 },
      { row: 2, col: 2 },
      { row: 3, col: 3 }
    ]);
    expect(start0!.text).toBe("ףמפף");
  });

  it("supports parameter object invocation", () => {
    const rays = traceEquidistantLetterSequences({
      matrix: canonicalHebrewMatrix,
      skips: [2, 5]
    });
    expect(rays.length).toBe(16);
  });

  it("returns empty array for matrix with total cells < 4", () => {
    expect(traceEquidistantLetterSequences([["א"]])).toEqual([]);
    expect(traceEquidistantLetterSequences([])).toEqual([]);
  });
});
