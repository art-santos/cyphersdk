import { describe, expect, it } from "bun:test";
import { partitionTesseractTemple } from "./partition-tesseract-temple.ts";
import {
  KETER_TRANSFER,
  GRAND_TOTAL_INVARIANT,
  INNER_SANCTUARY_RAW_SUM,
  OUTER_WALL_RAW_SUM,
  CONSECRATED_INNER_SUM,
  CONSECRATED_OUTER_SUM,
  INNER_SANCTUARY_INDICES,
  OUTER_WALL_INDICES,
} from "./partition-tesseract-temple.types.ts";
import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";

describe("partitionTesseractTemple", () => {
  it("should partition 16 vertices into 4 Inner Sanctuary and 12 Outer Wall vertices", () => {
    const temple = partitionTesseractTemple();

    expect(temple).toBeDefined();
    expect(temple.innerSanctuary.indices.length).toBe(4);
    expect(new Set(temple.innerSanctuary.indices)).toEqual(new Set(INNER_SANCTUARY_INDICES));
    expect(temple.outerWall.indices.length).toBe(12);
    expect(new Set(temple.outerWall.indices)).toEqual(new Set(OUTER_WALL_INDICES));

    const combined = new Set([...temple.innerSanctuary.indices, ...temple.outerWall.indices]);
    expect(combined.size).toBe(16);
  });

  it("should assert Inner Sanctuary Throne Room centroid is strictly (0, 0, 0, 0) across indices 5, 6, 9, 10", () => {
    const temple = partitionTesseractTemple();
    const c = temple.innerSanctuary.centroid;

    expect(Math.abs(c.x)).toBeLessThan(1e-9);
    expect(Math.abs(c.y)).toBeLessThan(1e-9);
    expect(Math.abs(c.z)).toBeLessThan(1e-9);
    expect(Math.abs(c.w)).toBeLessThan(1e-9);
    expect(temple.innerSanctuary.indices).toEqual([5, 6, 9, 10]);
  });

  it("should assert Outer Wall centroid is strictly (0, 0, 0, 0)", () => {
    const temple = partitionTesseractTemple();
    const c = temple.outerWall.centroid;

    expect(Math.abs(c.x)).toBeLessThan(1e-9);
    expect(Math.abs(c.y)).toBeLessThan(1e-9);
    expect(Math.abs(c.z)).toBeLessThan(1e-9);
    expect(Math.abs(c.w)).toBeLessThan(1e-9);
  });

  it("should assert raw temple gematria sums: inner 122 and outer 3794 totaling 3916", () => {
    const temple = partitionTesseractTemple();

    expect(temple.innerSanctuary.rawSum).toBe(INNER_SANCTUARY_RAW_SUM);
    expect(temple.outerWall.rawSum).toBe(OUTER_WALL_RAW_SUM);
    expect(temple.innerSanctuary.rawSum + temple.outerWall.rawSum).toBe(GRAND_TOTAL_INVARIANT);
  });

  it("should apply Keter transfer (620) yielding consecrated inner 742 and outer 3174", () => {
    const temple = partitionTesseractTemple();

    expect(temple.innerSanctuary.keterTransfer).toBe(KETER_TRANSFER);
    expect(temple.innerSanctuary.consecratedSum).toBe(CONSECRATED_INNER_SUM);
    expect(temple.outerWall.consecratedSum).toBe(CONSECRATED_OUTER_SUM);
    expect(temple.innerSanctuary.consecratedSum + temple.outerWall.consecratedSum).toBe(GRAND_TOTAL_INVARIANT);
  });

  it("should preserve grand total invariant 3916 across both raw and consecrated partitions", () => {
    const temple = partitionTesseractTemple();

    expect(temple.grandTotalSum).toBe(GRAND_TOTAL_INVARIANT);
    expect(temple.isConserved).toBe(true);
  });

  it("should identify exactly 8 cubic hyper-facets (W-, W+, Z-, Z+, Y-, Y+, X-, X+), each containing 8 vertices", () => {
    const temple = partitionTesseractTemple();

    expect(temple.hyperFacets).toBeDefined();
    expect(temple.hyperFacets!.length).toBe(8);

    const expectedLabels = ["W-", "W+", "Z-", "Z+", "Y-", "Y+", "X-", "X+"];
    for (const label of expectedLabels) {
      const facet = temple.hyperFacets!.find((f) => f.label === label);
      expect(facet).toBeDefined();
      expect(facet!.vertexIndices.length).toBe(8);
    }

    // Verify all 8 hyper-facets have 8 vertices each
    for (const facet of temple.hyperFacets!) {
      expect(facet.vertexIndices.length).toBe(8);
      expect(new Set(facet.vertexIndices).size).toBe(8);
    }
  });

  it("should support parameter object input", () => {
    const customVerts = getTesseractVertices();
    const temple = partitionTesseractTemple({ vertices: customVerts });

    expect(temple.isConserved).toBe(true);
    expect(temple.grandTotalSum).toBe(3916);
    expect(temple.innerSanctuary.indices.length).toBe(4);
  });
});
