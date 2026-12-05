import { describe, it, expect } from "bun:test";
import {
  traceGeometricRays,
  buildRay
} from "./trace-geometric-rays.ts";
import {
  EUCLIDEAN_PERFECT_NUMBER_3,
  COL_1_BIDIRECTIONAL_SUM
} from "./trace-geometric-rays.types.ts";

describe("traceGeometricRays", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("extracts exactly 36 straight rays for a 4x4 matrix", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");
    expect(rays.length).toBe(36);
  });

  it("proves Column 1 bidirectional sum equals 496 (3rd Euclidean Perfect Number)", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");

    const col1Ttb = rays.find(r => r.id === "COL_1_TTB");
    const col1Btt = rays.find(r => r.id === "COL_1_BTT");

    expect(col1Ttb).toBeDefined();
    expect(col1Btt).toBeDefined();

    expect(col1Ttb!.text).toBe("זמאר");
    expect(col1Btt!.text).toBe("ראמז");

    // ז (7) + מ (40) + א (1) + ר (200) = 248
    expect(col1Ttb!.gematriaSum).toBe(248);
    // ר (200) + א (1) + מ (40) + ז (7) = 248
    expect(col1Btt!.gematriaSum).toBe(248);

    const bidirectionalSum = col1Ttb!.gematriaSum + col1Btt!.gematriaSum;
    expect(bidirectionalSum).toBe(COL_1_BIDIRECTIONAL_SUM);
    expect(bidirectionalSum).toBe(EUCLIDEAN_PERFECT_NUMBER_3);
    expect(bidirectionalSum).toBe(496);
  });

  it("extracts main and anti diagonals in both directions", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");

    const mainDown = rays.find(r => r.id === "MAIN_DIAG_DOWN");
    const mainUp = rays.find(r => r.id === "MAIN_DIAG_UP");
    expect(mainDown?.text).toBe("ףמפף");
    expect(mainUp?.text).toBe("ףפמף");

    const antiDown = rays.find(r => r.id === "ANTI_DIAG_DOWN");
    const antiUp = rays.find(r => r.id === "ANTI_DIAG_UP");
    expect(antiDown?.text).toBe("נאאמ");
    expect(antiUp?.text).toBe("מאאנ");
  });

  it("extracts secondary offset diagonals with length >= 2", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");

    const s4Down = rays.find(r => r.id === "OFFSET_ANTI_LOWER_S4_DOWN");
    expect(s4Down?.text).toBe("זפר");
    const s4Up = rays.find(r => r.id === "OFFSET_ANTI_LOWER_S4_UP");
    expect(s4Up?.text).toBe("רפז");
  });

  it("supports Greek matrix and Greek isopsephy evaluation", () => {
    const greekMatrix = [
      ["Μ", "Ε", "Τ", "Α"],
      ["Τ", "Ω", "Ν", "Α"],
      ["Γ", "Ι", "Ω", "Ν"],
      ["Α", "Μ", "Η", "Ν"]
    ];

    const rays = traceGeometricRays(greekMatrix, "greek");
    expect(rays.length).toBe(36);

    const row0 = rays.find(r => r.id === "ROW_0_LTR");
    expect(row0?.text).toBe("ΜΕΤΑ");
    // Μ (40) + Ε (5) + Τ (300) + Α (1) = 346
    expect(row0?.gematriaSum).toBe(346);
  });

  it("returns empty array for matrix dimension < 2", () => {
    expect(traceGeometricRays([["Α"]])).toEqual([]);
    expect(traceGeometricRays([])).toEqual([]);
  });

  it("supports parameter object invocation", () => {
    const rays = traceGeometricRays({ matrix: canonicalHebrewMatrix, language: "hebrew" });
    expect(rays.length).toBe(36);
  });

  it("buildRay extracts characters and values via selection matrix projection", () => {
    const ray = buildRay(
      "TEST_RAY",
      "Test Ray",
      "HORIZONTAL_LTR",
      "STRAIGHT_RAY",
      [{ row: 0, col: 0 }, { row: 0, col: 1 }],
      canonicalHebrewMatrix,
      "hebrew"
    );
    expect(ray.id).toBe("TEST_RAY");
    expect(ray.characters).toEqual(["ף", "ז"]);
    expect(ray.text).toBe("ףז");
    expect(ray.values).toEqual([800, 7]);
    expect(ray.gematriaSum).toBe(807);
  });
});
