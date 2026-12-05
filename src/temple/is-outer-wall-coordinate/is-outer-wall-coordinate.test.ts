import { describe, expect, it } from "bun:test";
import { isOuterWallCoordinate } from "./is-outer-wall-coordinate.ts";
import type { MatrixCoordinate } from "./is-outer-wall-coordinate.types.ts";

describe("isOuterWallCoordinate", () => {
  describe("Perimeter Classification (Canonical 4x4 Grid)", () => {
    it("should classify exactly 12 perimeter cells as outer wall and 4 inner cells as non-outer wall", () => {
      let outerCount = 0;
      let innerCount = 0;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const isOuter = isOuterWallCoordinate(r, c);
          const isPerimeter = r === 0 || r === 3 || c === 0 || c === 3;

          expect(isOuter).toBe(isPerimeter);
          if (isOuter) {
            outerCount++;
          } else {
            innerCount++;
          }
        }
      }

      expect(outerCount).toBe(12);
      expect(innerCount).toBe(4);
      expect(outerCount + innerCount).toBe(16);
    });

    it("should correctly identify all Row 0 perimeter cells", () => {
      expect(isOuterWallCoordinate(0, 0)).toBe(true);
      expect(isOuterWallCoordinate(0, 1)).toBe(true);
      expect(isOuterWallCoordinate(0, 2)).toBe(true);
      expect(isOuterWallCoordinate(0, 3)).toBe(true);
    });

    it("should correctly identify all Row 3 perimeter cells", () => {
      expect(isOuterWallCoordinate(3, 0)).toBe(true);
      expect(isOuterWallCoordinate(3, 1)).toBe(true);
      expect(isOuterWallCoordinate(3, 2)).toBe(true);
      expect(isOuterWallCoordinate(3, 3)).toBe(true);
    });

    it("should correctly identify Lateral Flank perimeter cells", () => {
      // Left Flank
      expect(isOuterWallCoordinate(1, 0)).toBe(true);
      expect(isOuterWallCoordinate(2, 0)).toBe(true);

      // Right Flank
      expect(isOuterWallCoordinate(1, 3)).toBe(true);
      expect(isOuterWallCoordinate(2, 3)).toBe(true);
    });

    it("should return false for all 4 central inner sanctuary cells", () => {
      expect(isOuterWallCoordinate(1, 1)).toBe(false);
      expect(isOuterWallCoordinate(1, 2)).toBe(false);
      expect(isOuterWallCoordinate(2, 1)).toBe(false);
      expect(isOuterWallCoordinate(2, 2)).toBe(false);
    });
  });

  describe("Dual Signatures & Input Formats", () => {
    const outerSample: MatrixCoordinate = { row: 0, col: 2 };
    const innerSample: MatrixCoordinate = { row: 1, col: 1 };

    it("should accept (row, col) positional arguments", () => {
      expect(isOuterWallCoordinate(0, 2)).toBe(true);
      expect(isOuterWallCoordinate(1, 1)).toBe(false);
      expect(isOuterWallCoordinate(0, 2, 4)).toBe(true);
      expect(isOuterWallCoordinate(1, 1, 4)).toBe(false);
    });

    it("should accept (coord: MatrixCoordinate) object signature", () => {
      expect(isOuterWallCoordinate(outerSample)).toBe(true);
      expect(isOuterWallCoordinate(innerSample)).toBe(false);
      expect(isOuterWallCoordinate(outerSample, 4)).toBe(true);
      expect(isOuterWallCoordinate(innerSample, 4)).toBe(false);
    });

    it("should accept ({ row, col }) parameter object signature", () => {
      expect(isOuterWallCoordinate({ row: 0, col: 2 })).toBe(true);
      expect(isOuterWallCoordinate({ row: 1, col: 1 })).toBe(false);
      expect(isOuterWallCoordinate({ row: 0, col: 2, dimension: 4 })).toBe(true);
      expect(isOuterWallCoordinate({ row: 1, col: 1, dimension: 4 })).toBe(false);
    });

    it("should accept ({ coord }) wrapped parameter object signature", () => {
      expect(isOuterWallCoordinate({ coord: outerSample })).toBe(true);
      expect(isOuterWallCoordinate({ coord: innerSample })).toBe(false);
      expect(isOuterWallCoordinate({ coord: outerSample, dimension: 4 })).toBe(true);
      expect(isOuterWallCoordinate({ coord: innerSample, dimension: 4 })).toBe(false);
    });

    it("should accept tuple [row, col] format", () => {
      expect(isOuterWallCoordinate([0, 2])).toBe(true);
      expect(isOuterWallCoordinate([1, 1])).toBe(false);
      expect(isOuterWallCoordinate([0, 2], 4)).toBe(true);
      expect(isOuterWallCoordinate([1, 1], 4)).toBe(false);
    });

    it("should accept { r, c } alternate coordinate format", () => {
      expect(isOuterWallCoordinate({ r: 0, c: 2 })).toBe(true);
      expect(isOuterWallCoordinate({ r: 1, c: 1 })).toBe(false);
      expect(isOuterWallCoordinate({ r: 0, c: 2 }, 4)).toBe(true);
      expect(isOuterWallCoordinate({ r: 1, c: 1 }, 4)).toBe(false);
    });
  });

  describe("Out-of-Bounds & Invalid Inputs", () => {
    it("should return false for negative row or col coordinates", () => {
      expect(isOuterWallCoordinate(-1, 0)).toBe(false);
      expect(isOuterWallCoordinate(0, -1)).toBe(false);
      expect(isOuterWallCoordinate(-1, -1)).toBe(false);
      expect(isOuterWallCoordinate({ row: -1, col: 0 }, 4)).toBe(false);
      expect(isOuterWallCoordinate({ row: 0, col: -1 }, 4)).toBe(false);
      expect(isOuterWallCoordinate([-1, 0], 4)).toBe(false);
    });

    it("should return false for coordinates exceeding matrix dimension", () => {
      expect(isOuterWallCoordinate(4, 0, 4)).toBe(false);
      expect(isOuterWallCoordinate(0, 4, 4)).toBe(false);
      expect(isOuterWallCoordinate(5, 5, 4)).toBe(false);
      expect(isOuterWallCoordinate({ row: 4, col: 2 }, 4)).toBe(false);
      expect(isOuterWallCoordinate({ row: 2, col: 4 }, 4)).toBe(false);
    });

    it("should return false for NaN or non-numeric coordinates", () => {
      expect(isOuterWallCoordinate(Number.NaN, 0)).toBe(false);
      expect(isOuterWallCoordinate(0, Number.NaN)).toBe(false);
      expect(isOuterWallCoordinate({ row: Number.NaN, col: 0 })).toBe(false);
    });

    it("should return false for invalid / empty objects", () => {
      expect(isOuterWallCoordinate(null as unknown as MatrixCoordinate)).toBe(false);
      expect(isOuterWallCoordinate(undefined as unknown as MatrixCoordinate)).toBe(false);
      expect(isOuterWallCoordinate({} as unknown as MatrixCoordinate)).toBe(false);
    });
  });

  describe("Variable Dimension Support", () => {
    it("should correctly classify perimeter cells for a 3x3 matrix", () => {
      // In 3x3, only (1, 1) is inner; the remaining 8 cells are outer wall
      let outerCount = 0;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (isOuterWallCoordinate(r, c, 3)) {
            outerCount++;
          }
        }
      }
      expect(outerCount).toBe(8);
      expect(isOuterWallCoordinate(1, 1, 3)).toBe(false);
      expect(isOuterWallCoordinate(0, 0, 3)).toBe(true);
      expect(isOuterWallCoordinate(2, 2, 3)).toBe(true);
    });

    it("should correctly classify perimeter cells for a 5x5 matrix", () => {
      // In 5x5, 16 perimeter cells (25 - 9 = 16)
      let outerCount = 0;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          if (isOuterWallCoordinate(r, c, 5)) {
            outerCount++;
          }
        }
      }
      expect(outerCount).toBe(16);
      expect(isOuterWallCoordinate(2, 2, 5)).toBe(false);
      expect(isOuterWallCoordinate(0, 4, 5)).toBe(true);
    });
  });
});
