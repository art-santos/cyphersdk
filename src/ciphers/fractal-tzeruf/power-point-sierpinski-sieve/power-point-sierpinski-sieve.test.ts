/**
 * @file power-point-sierpinski-sieve.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/power-point-sierpinski-sieve
 * @description
 * Exhaustive BDD outside-in unit and invariant test suite for the Rule-of-Thirds Power Point
 * and Sierpinski 72-Sieve Quad (Step 38l of the 50-step deciphering lifecycle).
 */

import { describe, it, expect } from "bun:test";
import {
  applySierpinski72Sieve,
  powerPointSierpinskiSieve,
  isPowerPoint,
  intersectsPowerPoint,
  isSanctuary,
  getQuadrantIndex,
  POWER_POINTS,
} from "./power-point-sierpinski-sieve.ts";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  Sierpinski72Result,
  PowerPointCoord,
  SierpinskiCell,
} from "./power-point-sierpinski-sieve.types.ts";

/**
 * Generates a canonical test 9x9 matrix with distinct cell values (value = r * 9 + c).
 */
function createTest9x9Matrix(): number[][] {
  return Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) => r * 9 + c)
  );
}

describe("TB-149: Rule-of-Thirds Power Point & Sierpinski 72-Sieve Quad (Step 38l)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: 9x9 matrix yields exactly 4 power points at (3,3), (3,6), (6,3), (6,6)
  // ---------------------------------------------------------------------------
  describe("Scenario 1: 9x9 matrix yields exactly 4 power points at (3,3), (3,6), (6,3), (6,6)", () => {
    it("should return exactly 4 focal power points with correct coordinates and labels", () => {
      const matrix = createTest9x9Matrix();
      const result: Sierpinski72Result = applySierpinski72Sieve(matrix);

      expect(result.powerPoints.length).toBe(4);

      const [p0, p1, p2, p3] = result.powerPoints as [
        PowerPointCoord,
        PowerPointCoord,
        PowerPointCoord,
        PowerPointCoord
      ];

      expect(p0).toEqual({ row: 3, col: 3, label: "Top-Left Power Point" });
      expect(p1).toEqual({ row: 3, col: 6, label: "Top-Right Power Point" });
      expect(p2).toEqual({ row: 6, col: 3, label: "Bottom-Left Power Point" });
      expect(p3).toEqual({ row: 6, col: 6, label: "Bottom-Right Power Point" });
    });

    it("should match exported POWER_POINTS constant", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      expect(result.powerPoints).toEqual(POWER_POINTS);
    });

    it("should verify isPowerPoint identifies the 4 focal coordinates and rejects others", () => {
      expect(isPowerPoint(3, 3)).toBe(true);
      expect(isPowerPoint(3, 6)).toBe(true);
      expect(isPowerPoint(6, 3)).toBe(true);
      expect(isPowerPoint(6, 6)).toBe(true);

      // Non-power-point coordinates
      expect(isPowerPoint(0, 0)).toBe(false);
      expect(isPowerPoint(4, 4)).toBe(false);
      expect(isPowerPoint(3, 4)).toBe(false);
      expect(isPowerPoint(5, 5)).toBe(false);
      expect(isPowerPoint(6, 5)).toBe(false);
      expect(isPowerPoint(8, 8)).toBe(false);
    });

    it("should produce identical results via component alias powerPointSierpinskiSieve", () => {
      const matrix = createTest9x9Matrix();
      const resultFromAlias = powerPointSierpinskiSieve(matrix);

      expect(resultFromAlias.powerPoints.length).toBe(4);
      expect(resultFromAlias.powerPoints).toEqual(POWER_POINTS);
      expect(resultFromAlias.matrixSize).toBe(9);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Exactly 72 cells isolated as perimeter cells
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Exactly 72 cells isolated as perimeter cells", () => {
    it("should isolate exactly 72 perimeter cells out of 81 total cells", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      expect(result.perimeterCells.length).toBe(72);
    });

    it("should confirm none of the perimeter cells lie inside the central 3x3 sanctuary", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      for (const cell of result.perimeterCells) {
        const inSanctuary = cell.row >= 3 && cell.row <= 5 && cell.col >= 3 && cell.col <= 5;
        expect(inSanctuary).toBe(false);
      }
    });

    it("should preserve correct matrix values and coordinates in perimeter cells", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      for (const cell of result.perimeterCells) {
        const expectedValue = cell.row * 9 + cell.col;
        expect(cell.value).toBe(expectedValue);
        expect(cell.quadrantIndex).toBeGreaterThanOrEqual(0);
        expect(cell.quadrantIndex).toBeLessThanOrEqual(7);
      }
    });

    it("should ensure all 72 perimeter coordinates are strictly unique", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      const coordinateKeys = new Set(
        result.perimeterCells.map((c) => `${c.row},${c.col}`)
      );
      expect(coordinateKeys.size).toBe(72);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Exactly 9 cells isolated as central sanctuary cells (r, c in [3..5])
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Exactly 9 cells isolated as central sanctuary cells (r, c in [3..5])", () => {
    it("should isolate exactly 9 sanctuary cells in the central void", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      expect(result.sanctuaryCells.length).toBe(9);
    });

    it("should ensure every sanctuary cell has row and col in range [3..5]", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      for (const cell of result.sanctuaryCells) {
        expect(cell.row).toBeGreaterThanOrEqual(3);
        expect(cell.row).toBeLessThanOrEqual(5);
        expect(cell.col).toBeGreaterThanOrEqual(3);
        expect(cell.col).toBeLessThanOrEqual(5);
        expect(cell.quadrantIndex).toBe(-1);
        expect(isSanctuary(cell.row, cell.col)).toBe(true);
      }
    });

    it("should verify perimeter and sanctuary cells form an exact partition of all 81 cells", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      expect(result.perimeterCells.length + result.sanctuaryCells.length).toBe(81);

      const allCoordinates = new Set([
        ...result.perimeterCells.map((c) => `${c.row},${c.col}`),
        ...result.sanctuaryCells.map((c) => `${c.row},${c.col}`),
      ]);
      expect(allCoordinates.size).toBe(81);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Perimeter cells partition cleanly into 8 outer quadrants of 9 cells each
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Perimeter cells partition cleanly into 8 outer quadrants of 9 cells each", () => {
    it("should produce exactly 8 outer quadrants, each containing exactly 9 cells", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      expect(result.outerQuadrants.length).toBe(8);

      for (let q = 0; q < 8; q++) {
        const quadrant = result.outerQuadrants[q];
        expect(quadrant).toBeDefined();
        expect(quadrant?.length).toBe(9);

        for (const cell of quadrant ?? []) {
          expect(cell.quadrantIndex).toBe(q);
        }
      }
    });

    it("should map quadrants to correct geographic coordinate blocks", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      const expectedBounds: ReadonlyArray<{
        readonly q: number;
        readonly minR: number;
        readonly maxR: number;
        readonly minC: number;
        readonly maxC: number;
      }> = [
        { q: 0, minR: 0, maxR: 2, minC: 0, maxC: 2 }, // Top-Left
        { q: 1, minR: 0, maxR: 2, minC: 3, maxC: 5 }, // Top-Center
        { q: 2, minR: 0, maxR: 2, minC: 6, maxC: 8 }, // Top-Right
        { q: 3, minR: 3, maxR: 5, minC: 0, maxC: 2 }, // Mid-Left
        { q: 4, minR: 3, maxR: 5, minC: 6, maxC: 8 }, // Mid-Right
        { q: 5, minR: 6, maxR: 8, minC: 0, maxC: 2 }, // Bottom-Left
        { q: 6, minR: 6, maxR: 8, minC: 3, maxC: 5 }, // Bottom-Center
        { q: 7, minR: 6, maxR: 8, minC: 6, maxC: 8 }, // Bottom-Right
      ];

      for (const b of expectedBounds) {
        const quad = result.outerQuadrants[b.q] ?? [];
        for (const cell of quad) {
          expect(cell.row).toBeGreaterThanOrEqual(b.minR);
          expect(cell.row).toBeLessThanOrEqual(b.maxR);
          expect(cell.col).toBeGreaterThanOrEqual(b.minC);
          expect(cell.col).toBeLessThanOrEqual(b.maxC);
          expect(getQuadrantIndex(cell.row, cell.col)).toBe(b.q);
        }
      }
    });

    it("should verify total cells across all outer quadrants equals 72", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      const totalOuterCells = result.outerQuadrants.reduce(
        (sum, q) => sum + q.length,
        0
      );
      expect(totalOuterCells).toBe(72);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Ray intersection correctly detects if a coordinate sequence passes through a power point
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Ray intersection correctly detects if a coordinate sequence passes through a power point", () => {
    it("should return true when a path contains a power point", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      // Horizontal ray passing through (3, 3) and (3, 6)
      const rayRow3 = Array.from({ length: 9 }, (_, c) => ({ row: 3, col: c }));
      expect(intersectsPowerPoint(rayRow3)).toBe(true);
      expect(result.intersectsPowerPoint?.(rayRow3)).toBe(true);

      // Ray containing (6, 3)
      const rayCol3 = Array.from({ length: 9 }, (_, r) => ({ row: r, col: 3 }));
      expect(intersectsPowerPoint(rayCol3)).toBe(true);

      // Ray containing (6, 6)
      const singlePointRay = [{ row: 6, col: 6 }];
      expect(intersectsPowerPoint(singlePointRay)).toBe(true);
    });

    it("should return false when a path does not contain any power point", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      // Row 0 has no power points
      const rayRow0 = Array.from({ length: 9 }, (_, c) => ({ row: 0, col: c }));
      expect(intersectsPowerPoint(rayRow0)).toBe(false);
      expect(result.intersectsPowerPoint?.(rayRow0)).toBe(false);

      // Short path outside power points
      const cornerPath = [
        { row: 0, col: 0 },
        { row: 1, col: 1 },
        { row: 2, col: 2 },
      ];
      expect(intersectsPowerPoint(cornerPath)).toBe(false);

      // Empty coordinate sequence
      expect(intersectsPowerPoint([])).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Non 9x9 matrices throw DomainError (MatrixDimensionError)
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Non 9x9 matrices throw DomainError (MatrixDimensionError)", () => {
    it("should throw MatrixDimensionError when matrix is smaller than 9x9 (e.g. 3x3)", () => {
      const matrix3x3 = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      expect(() => applySierpinski72Sieve(matrix3x3)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix is larger than 9x9 (e.g. 10x10)", () => {
      const matrix10x10 = Array.from({ length: 10 }, () =>
        Array.from({ length: 10 }, () => 0)
      );
      expect(() => applySierpinski72Sieve(matrix10x10)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix is empty array", () => {
      expect(() => applySierpinski72Sieve([])).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix has ragged rows (e.g. row 4 has 8 elements)", () => {
      const raggedMatrix: number[][] = Array.from({ length: 9 }, (_, r) =>
        Array.from({ length: r === 4 ? 8 : 9 }, () => 0)
      );
      expect(() => applySierpinski72Sieve(raggedMatrix)).toThrow(MatrixDimensionError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Returned results and coordinate arrays are deeply frozen
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Returned results and coordinate arrays are deeply frozen", () => {
    it("should deeply freeze the result instance, arrays, and cell records", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      // Result container is frozen
      expect(Object.isFrozen(result)).toBe(true);

      // powerPoints array and each element are frozen
      expect(Object.isFrozen(result.powerPoints)).toBe(true);
      for (const p of result.powerPoints) {
        expect(Object.isFrozen(p)).toBe(true);
      }

      // perimeterCells array and each cell are frozen
      expect(Object.isFrozen(result.perimeterCells)).toBe(true);
      for (const c of result.perimeterCells) {
        expect(Object.isFrozen(c)).toBe(true);
      }

      // sanctuaryCells array and each cell are frozen
      expect(Object.isFrozen(result.sanctuaryCells)).toBe(true);
      for (const c of result.sanctuaryCells) {
        expect(Object.isFrozen(c)).toBe(true);
      }

      // outerQuadrants array, each quadrant array, and each cell are frozen
      expect(Object.isFrozen(result.outerQuadrants)).toBe(true);
      for (const q of result.outerQuadrants) {
        expect(Object.isFrozen(q)).toBe(true);
        for (const c of q) {
          expect(Object.isFrozen(c)).toBe(true);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection formatters toString() and toJSON()", () => {
    it("should format toString() matching canonical DevEx representation", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);

      expect(result.toString()).toBe(
        "Sierpinski72Result(perimeter=72, sanctuary=9, powerPoints=4)"
      );
    });

    it("should format toJSON() into serializable dictionary with all components", () => {
      const matrix = createTest9x9Matrix();
      const result = applySierpinski72Sieve(matrix);
      const json = result.toJSON();

      expect(json.matrixSize).toBe(9);
      expect(Array.isArray(json.powerPoints)).toBe(true);
      expect((json.powerPoints as PowerPointCoord[]).length).toBe(4);
      expect(Array.isArray(json.perimeterCells)).toBe(true);
      expect((json.perimeterCells as SierpinskiCell[]).length).toBe(72);
      expect(Array.isArray(json.sanctuaryCells)).toBe(true);
      expect((json.sanctuaryCells as SierpinskiCell[]).length).toBe(9);
      expect(Array.isArray(json.outerQuadrants)).toBe(true);
      expect((json.outerQuadrants as SierpinskiCell[][]).length).toBe(8);
    });
  });
});
