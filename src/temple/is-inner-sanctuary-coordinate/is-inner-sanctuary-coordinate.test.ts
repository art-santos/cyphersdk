import { describe, expect, it } from "bun:test";
import { isInnerSanctuaryCoordinate } from "./is-inner-sanctuary-coordinate.ts";
import { isOuterWallCoordinate } from "../is-outer-wall-coordinate/index.ts";
import type { MatrixCoordinate } from "./is-inner-sanctuary-coordinate.types.ts";

describe("isInnerSanctuaryCoordinate", () => {
  describe("Core Sanctuary Classification (Canonical 4x4 Grid)", () => {
    it("should classify exactly 4 central cells as inner sanctuary and 12 perimeter cells as non-inner sanctuary", () => {
      let innerCount = 0;
      let nonInnerCount = 0;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const isInner = isInnerSanctuaryCoordinate(r, c);
          const isExpectedCore =
            (r === 1 && c === 1) ||
            (r === 1 && c === 2) ||
            (r === 2 && c === 1) ||
            (r === 2 && c === 2);

          expect(isInner).toBe(isExpectedCore);
          if (isInner) {
            innerCount++;
          } else {
            nonInnerCount++;
          }
        }
      }

      expect(innerCount).toBe(4);
      expect(nonInnerCount).toBe(12);
      expect(innerCount + nonInnerCount).toBe(16);
    });

    it("should return true for all 4 canonical Holy of Holies core cells", () => {
      expect(isInnerSanctuaryCoordinate(1, 1)).toBe(true);
      expect(isInnerSanctuaryCoordinate(1, 2)).toBe(true);
      expect(isInnerSanctuaryCoordinate(2, 1)).toBe(true);
      expect(isInnerSanctuaryCoordinate(2, 2)).toBe(true);
    });

    it("should return false for all 12 outer wall perimeter cells", () => {
      // Row 0
      expect(isInnerSanctuaryCoordinate(0, 0)).toBe(false);
      expect(isInnerSanctuaryCoordinate(0, 1)).toBe(false);
      expect(isInnerSanctuaryCoordinate(0, 2)).toBe(false);
      expect(isInnerSanctuaryCoordinate(0, 3)).toBe(false);

      // Row 3
      expect(isInnerSanctuaryCoordinate(3, 0)).toBe(false);
      expect(isInnerSanctuaryCoordinate(3, 1)).toBe(false);
      expect(isInnerSanctuaryCoordinate(3, 2)).toBe(false);
      expect(isInnerSanctuaryCoordinate(3, 3)).toBe(false);

      // Flanks
      expect(isInnerSanctuaryCoordinate(1, 0)).toBe(false);
      expect(isInnerSanctuaryCoordinate(1, 3)).toBe(false);
      expect(isInnerSanctuaryCoordinate(2, 0)).toBe(false);
      expect(isInnerSanctuaryCoordinate(2, 3)).toBe(false);
    });
  });

  describe("Orthogonality & Disjoint Partition with Outer Wall", () => {
    it("should prove outer wall and inner sanctuary form an exact orthogonal partition across all 16 cells", () => {
      let outerCount = 0;
      let innerCount = 0;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const outer = isOuterWallCoordinate(r, c);
          const inner = isInnerSanctuaryCoordinate(r, c);

          // Invariant: strict mutual exclusivity (orthogonal decomposition)
          expect(outer !== inner).toBe(true);

          if (outer) outerCount++;
          if (inner) innerCount++;
        }
      }

      expect(outerCount).toBe(12);
      expect(innerCount).toBe(4);
      expect(outerCount + innerCount).toBe(16);
    });

    it("should satisfy orthogonality for arbitrary dimensions (e.g., 3x3, 5x5)", () => {
      // 3x3 grid: 8 outer, 1 inner, total 9
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const outer = isOuterWallCoordinate(r, c, 3);
          const inner = isInnerSanctuaryCoordinate(r, c, 3);
          expect(outer !== inner).toBe(true);
        }
      }

      // 5x5 grid: 16 outer, 9 inner, total 25
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const outer = isOuterWallCoordinate(r, c, 5);
          const inner = isInnerSanctuaryCoordinate(r, c, 5);
          expect(outer !== inner).toBe(true);
        }
      }
    });
  });

  describe("Dual Signatures & Input Formats", () => {
    const innerSample: MatrixCoordinate = { row: 1, col: 2 };
    const outerSample: MatrixCoordinate = { row: 0, col: 2 };

    it("should accept (row, col) positional arguments", () => {
      expect(isInnerSanctuaryCoordinate(1, 2)).toBe(true);
      expect(isInnerSanctuaryCoordinate(0, 2)).toBe(false);
      expect(isInnerSanctuaryCoordinate(1, 2, 4)).toBe(true);
      expect(isInnerSanctuaryCoordinate(0, 2, 4)).toBe(false);
    });

    it("should accept (coord: MatrixCoordinate) object signature", () => {
      expect(isInnerSanctuaryCoordinate(innerSample)).toBe(true);
      expect(isInnerSanctuaryCoordinate(outerSample)).toBe(false);
      expect(isInnerSanctuaryCoordinate(innerSample, 4)).toBe(true);
      expect(isInnerSanctuaryCoordinate(outerSample, 4)).toBe(false);
    });

    it("should accept ({ row, col }) parameter object signature", () => {
      expect(isInnerSanctuaryCoordinate({ row: 1, col: 2 })).toBe(true);
      expect(isInnerSanctuaryCoordinate({ row: 0, col: 2 })).toBe(false);
      expect(isInnerSanctuaryCoordinate({ row: 1, col: 2, dimension: 4 })).toBe(true);
      expect(isInnerSanctuaryCoordinate({ row: 0, col: 2, dimension: 4 })).toBe(false);
    });

    it("should accept ({ coord }) wrapped parameter object signature", () => {
      expect(isInnerSanctuaryCoordinate({ coord: innerSample })).toBe(true);
      expect(isInnerSanctuaryCoordinate({ coord: outerSample })).toBe(false);
      expect(isInnerSanctuaryCoordinate({ coord: innerSample, dimension: 4 })).toBe(true);
      expect(isInnerSanctuaryCoordinate({ coord: outerSample, dimension: 4 })).toBe(false);
    });

    it("should accept tuple [row, col] format", () => {
      expect(isInnerSanctuaryCoordinate([1, 2])).toBe(true);
      expect(isInnerSanctuaryCoordinate([0, 2])).toBe(false);
      expect(isInnerSanctuaryCoordinate([1, 2], 4)).toBe(true);
      expect(isInnerSanctuaryCoordinate([0, 2], 4)).toBe(false);
    });

    it("should accept { r, c } alternate coordinate format", () => {
      expect(isInnerSanctuaryCoordinate({ r: 1, c: 2 })).toBe(true);
      expect(isInnerSanctuaryCoordinate({ r: 0, c: 2 })).toBe(false);
      expect(isInnerSanctuaryCoordinate({ r: 1, c: 2 }, 4)).toBe(true);
      expect(isInnerSanctuaryCoordinate({ r: 0, c: 2 }, 4)).toBe(false);
    });
  });

  describe("Out-of-Bounds & Invalid Inputs", () => {
    it("should return false for negative coordinates (not erroneously treating them as inner)", () => {
      expect(isInnerSanctuaryCoordinate(-1, 1)).toBe(false);
      expect(isInnerSanctuaryCoordinate(1, -1)).toBe(false);
      expect(isInnerSanctuaryCoordinate(-1, -1)).toBe(false);
      expect(isInnerSanctuaryCoordinate({ row: -1, col: 1 }, 4)).toBe(false);
      expect(isInnerSanctuaryCoordinate([-1, 1], 4)).toBe(false);
    });

    it("should return false for coordinates exceeding matrix dimension", () => {
      expect(isInnerSanctuaryCoordinate(4, 1, 4)).toBe(false);
      expect(isInnerSanctuaryCoordinate(1, 4, 4)).toBe(false);
      expect(isInnerSanctuaryCoordinate(5, 5, 4)).toBe(false);
      expect(isInnerSanctuaryCoordinate({ row: 4, col: 1 }, 4)).toBe(false);
    });

    it("should return false for NaN or non-numeric coordinates", () => {
      expect(isInnerSanctuaryCoordinate(Number.NaN, 1)).toBe(false);
      expect(isInnerSanctuaryCoordinate(1, Number.NaN)).toBe(false);
      expect(isInnerSanctuaryCoordinate({ row: Number.NaN, col: 1 })).toBe(false);
    });

    it("should return false for invalid / empty objects", () => {
      expect(isInnerSanctuaryCoordinate(null as unknown as MatrixCoordinate)).toBe(false);
      expect(isInnerSanctuaryCoordinate(undefined as unknown as MatrixCoordinate)).toBe(false);
      expect(isInnerSanctuaryCoordinate({} as unknown as MatrixCoordinate)).toBe(false);
    });
  });
});
