import { describe, it, expect } from "bun:test";
import { getPathTier } from "./get-path-tier.ts";

describe("getPathTier", () => {
  it("should classify STRAIGHT_RAY as Tier 1", () => {
    expect(getPathTier({ algorithmType: "STRAIGHT_RAY" })).toBe(1);
    expect(getPathTier({ algorithmType: "LINEAR_RAY" })).toBe(1);
    expect(getPathTier({ rayName: "Row 2 (Left-to-Right)" })).toBe(1);
    expect(getPathTier({ rayName: "Col 1 (Top-to-Bottom)" })).toBe(1);
    expect(getPathTier({ rayName: "Main Diagonal (↘)" })).toBe(1);
    expect(getPathTier({ direction: "HORIZONTAL_LTR" })).toBe(1);
    expect(getPathTier({ direction: "VERTICAL_TTB" })).toBe(1);
    expect(getPathTier({ direction: "MAIN_DIAG_SE" })).toBe(1);
    expect(getPathTier({ direction: "ANTI_DIAG_SW" })).toBe(1);
    expect(getPathTier({ direction: "OFFSET_DIAG_1" })).toBe(1);
  });

  it("should classify Serpent Ribbon as Tier 2", () => {
    expect(getPathTier({ algorithmType: "BOUSTROPHEDON_RIBBON" })).toBe(2);
    expect(getPathTier({ direction: "BOUSTROPHEDON_SERPENT" })).toBe(2);
    expect(getPathTier({ rayName: "Boustrophedon Ribbon #1" })).toBe(2);
    expect(getPathTier({ rayName: "Serpent Path" })).toBe(2);
  });

  it("should classify Symmetrical Polygons as Tier 3", () => {
    expect(getPathTier({ algorithmType: "GEOMETRIC_TRIANGLE" })).toBe(3);
    expect(getPathTier({ algorithmType: "DISCRETE_TRIANGLE" })).toBe(3);
    expect(getPathTier({ algorithmType: "DIAMOND_RHOMBUS" })).toBe(3);
    expect(getPathTier({ algorithmType: "DIAMOND_SYMMETRY" })).toBe(3);
    expect(getPathTier({ algorithmType: "SPIRAL_PERIMETER" })).toBe(3);
    expect(getPathTier({ direction: "GEOMETRIC_TRIANGLE" })).toBe(3);
    expect(getPathTier({ direction: "DIAMOND_RHOMBUS" })).toBe(3);
    expect(getPathTier({ direction: "SPIRAL_PERIMETER" })).toBe(3);
    expect(getPathTier({ rayName: "Triangle [Right-Angled]" })).toBe(3);
    expect(getPathTier({ rayName: "Chevron 90°" })).toBe(3);
    expect(getPathTier({ rayName: "Diamond Loop" })).toBe(3);
    expect(getPathTier({ rayName: "Spiral Inward" })).toBe(3);
  });

  it("should classify Equidistant Skips as Tier 4", () => {
    expect(getPathTier({ algorithmType: "EQUIDISTANT_SKIP" })).toBe(4);
    expect(getPathTier({ algorithmType: "ELS_SKIP" })).toBe(4);
    expect(getPathTier({ direction: "EQUIDISTANT_SKIP" })).toBe(4);
    expect(getPathTier({ rayName: "ELS Skip +2" })).toBe(4);
    expect(getPathTier({ rayName: "Skip 3" })).toBe(4);
  });

  it("should default unknown algorithms to Tier 4", () => {
    expect(getPathTier({})).toBe(4);
    expect(getPathTier({ algorithmType: "UNKNOWN" })).toBe(4);
  });
});
