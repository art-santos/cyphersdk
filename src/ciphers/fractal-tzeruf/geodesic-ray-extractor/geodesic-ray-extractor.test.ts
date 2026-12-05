/**
 * @file geodesic-ray-extractor.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-ray-extractor
 * @description
 * BDD Outside-In Behavioral Test Suite for TB-146: Geodesic Ray Extractor Quad (Step 38i).
 */

import { describe, it, expect } from "bun:test";
import {
  extractGeodesicRays,
  geodesicRayExtractor,
} from "./geodesic-ray-extractor.ts";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type {
  ExtractGeodesicRaysResult,
  GeodesicRay,
} from "./geodesic-ray-extractor.types.ts";

describe("TB-146: Geodesic Ray Extractor Quad (Step 38i)", () => {
  // Deterministic 9x9 test matrix where cell (r, c) = r * 9 + c
  const createTestMatrix9x9 = (): number[][] => {
    const m: number[][] = [];
    for (let r = 0; r < 9; r++) {
      const row: number[] = [];
      for (let c = 0; c < 9; c++) {
        row.push(r * 9 + c);
      }
      m.push(row);
    }
    return m;
  };

  // ---------------------------------------------------------------------------
  // Scenario 1: 9x9 matrix yields strictly 20 geodesic rays
  // ---------------------------------------------------------------------------
  describe("Scenario 1: 9x9 matrix yields strictly 20 geodesic rays", () => {
    it("should extract exactly 20 rays from a 9x9 matrix", () => {
      const matrix = createTestMatrix9x9();
      const result: ExtractGeodesicRaysResult = extractGeodesicRays(matrix);

      expect(result.totalRays).toBe(20);
      expect(result.rays.length).toBe(20);

      const horizontalRays = result.rays.filter((r) => r.type === "horizontal");
      const verticalRays = result.rays.filter((r) => r.type === "vertical");
      const mainDiagRays = result.rays.filter((r) => r.type === "main-diagonal");
      const antiDiagRays = result.rays.filter((r) => r.type === "anti-diagonal");

      expect(horizontalRays.length).toBe(9);
      expect(verticalRays.length).toBe(9);
      expect(mainDiagRays.length).toBe(1);
      expect(antiDiagRays.length).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: 9 horizontal rays have length 9 and row index 0..8
  // ---------------------------------------------------------------------------
  describe("Scenario 2: 9 horizontal rays have length 9 and row index 0..8", () => {
    it("should extract 9 horizontal rays with correct row indices, vectors, and coordinates", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);
      const horizontalRays = result.rays.filter((r) => r.type === "horizontal");

      expect(horizontalRays.length).toBe(9);

      for (let r = 0; r < 9; r++) {
        const ray = horizontalRays[r] as GeodesicRay;
        expect(ray.type).toBe("horizontal");
        expect(ray.index).toBe(r);
        expect(ray.id).toBe(`horizontal-${r}`);
        expect(ray.vector.length).toBe(9);
        expect(ray.vector).toEqual(matrix[r] as number[]);
        expect(ray.coordinates.length).toBe(9);

        for (let c = 0; c < 9; c++) {
          expect(ray.coordinates[c]).toEqual({ row: r, col: c });
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: 9 vertical rays have length 9 and column index 0..8
  // ---------------------------------------------------------------------------
  describe("Scenario 3: 9 vertical rays have length 9 and column index 0..8", () => {
    it("should extract 9 vertical rays with correct column indices, vectors, and coordinates", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);
      const verticalRays = result.rays.filter((r) => r.type === "vertical");

      expect(verticalRays.length).toBe(9);

      for (let c = 0; c < 9; c++) {
        const ray = verticalRays[c] as GeodesicRay;
        expect(ray.type).toBe("vertical");
        expect(ray.index).toBe(c);
        expect(ray.id).toBe(`vertical-${c}`);
        expect(ray.vector.length).toBe(9);

        const expectedColVector = matrix.map((row) => row[c] as number);
        expect(ray.vector).toEqual(expectedColVector);
        expect(ray.coordinates.length).toBe(9);

        for (let r = 0; r < 9; r++) {
          expect(ray.coordinates[r]).toEqual({ row: r, col: c });
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: 2 diagonal rays correspond to main diagonal and anti-diagonal
  // ---------------------------------------------------------------------------
  describe("Scenario 4: 2 diagonal rays correspond to main diagonal and anti-diagonal", () => {
    it("should extract main diagonal ray with SE trajectory", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);
      const mainDiag = result.rays.find((r) => r.type === "main-diagonal") as GeodesicRay;

      expect(mainDiag).toBeDefined();
      expect(mainDiag.id).toBe("main-diagonal");
      expect(mainDiag.index).toBe(0);
      expect(mainDiag.vector.length).toBe(9);

      const expectedMainVector = [
        matrix[0]![0]!,
        matrix[1]![1]!,
        matrix[2]![2]!,
        matrix[3]![3]!,
        matrix[4]![4]!,
        matrix[5]![5]!,
        matrix[6]![6]!,
        matrix[7]![7]!,
        matrix[8]![8]!,
      ];
      expect(mainDiag.vector).toEqual(expectedMainVector);
      expect(mainDiag.coordinates).toEqual([
        { row: 0, col: 0 },
        { row: 1, col: 1 },
        { row: 2, col: 2 },
        { row: 3, col: 3 },
        { row: 4, col: 4 },
        { row: 5, col: 5 },
        { row: 6, col: 6 },
        { row: 7, col: 7 },
        { row: 8, col: 8 },
      ]);
    });

    it("should extract anti-diagonal ray with SW trajectory", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);
      const antiDiag = result.rays.find((r) => r.type === "anti-diagonal") as GeodesicRay;

      expect(antiDiag).toBeDefined();
      expect(antiDiag.id).toBe("anti-diagonal");
      expect(antiDiag.index).toBe(1);
      expect(antiDiag.vector.length).toBe(9);

      const expectedAntiVector = [
        matrix[0]![8]!,
        matrix[1]![7]!,
        matrix[2]![6]!,
        matrix[3]![5]!,
        matrix[4]![4]!,
        matrix[5]![3]!,
        matrix[6]![2]!,
        matrix[7]![1]!,
        matrix[8]![0]!,
      ];
      expect(antiDiag.vector).toEqual(expectedAntiVector);
      expect(antiDiag.coordinates).toEqual([
        { row: 0, col: 8 },
        { row: 1, col: 7 },
        { row: 2, col: 6 },
        { row: 3, col: 5 },
        { row: 4, col: 4 },
        { row: 5, col: 3 },
        { row: 6, col: 2 },
        { row: 7, col: 1 },
        { row: 8, col: 0 },
      ]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Each ray divides strictly into 3 slots of length 3
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Each ray divides strictly into 3 slots of length 3: slot0 [0..2], slot1 [3..5], slot2 [6..8]", () => {
    it("should partition every ray into exactly 3 contiguous 3-letter slots without dropped elements", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);

      for (const ray of result.rays) {
        expect(ray.slots.length).toBe(3);

        const [s0, s1, s2] = ray.slots;

        // Slot 0: indices 0..2
        expect(s0.slotIndex).toBe(0);
        expect(s0.vector.length).toBe(3);
        expect(s0.vector).toEqual([ray.vector[0]!, ray.vector[1]!, ray.vector[2]!]);
        expect(s0.coordinates).toEqual([ray.coordinates[0]!, ray.coordinates[1]!, ray.coordinates[2]!]);

        // Slot 1: indices 3..5
        expect(s1.slotIndex).toBe(1);
        expect(s1.vector.length).toBe(3);
        expect(s1.vector).toEqual([ray.vector[3]!, ray.vector[4]!, ray.vector[5]!]);
        expect(s1.coordinates).toEqual([ray.coordinates[3]!, ray.coordinates[4]!, ray.coordinates[5]!]);

        // Slot 2: indices 6..8
        expect(s2.slotIndex).toBe(2);
        expect(s2.vector.length).toBe(3);
        expect(s2.vector).toEqual([ray.vector[6]!, ray.vector[7]!, ray.vector[8]!]);
        expect(s2.coordinates).toEqual([ray.coordinates[6]!, ray.coordinates[7]!, ray.coordinates[8]!]);

        // Reconstituted vector matches original exactly
        const reconstituted = [...s0.vector, ...s1.vector, ...s2.vector];
        expect(reconstituted).toEqual([...ray.vector]);

        // Reconstituted coordinates match original exactly
        const reconstitutedCoords = [...s0.coordinates, ...s1.coordinates, ...s2.coordinates];
        expect(reconstitutedCoords).toEqual([...ray.coordinates]);
      }
    });

    it("should deeply freeze all slots and their internal arrays", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);

      for (const ray of result.rays) {
        expect(Object.isFrozen(ray.slots)).toBe(true);
        for (const slot of ray.slots) {
          expect(Object.isFrozen(slot)).toBe(true);
          expect(Object.isFrozen(slot.vector)).toBe(true);
          expect(Object.isFrozen(slot.coordinates)).toBe(true);
          for (const coord of slot.coordinates) {
            expect(Object.isFrozen(coord)).toBe(true);
          }
        }
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Non-square matrices or matrices with N < 9 throw DomainError
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Non-square matrices or matrices with N < 9 throw DomainError", () => {
    it("should throw MatrixDimensionError when matrix is empty", () => {
      expect(() => extractGeodesicRays([])).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix is 3x3 (N < 9)", () => {
      const smallMatrix = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      expect(() => extractGeodesicRays(smallMatrix)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix is 8x8 (N < 9)", () => {
      const m8x8 = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0));
      expect(() => extractGeodesicRays(m8x8)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix is non-square 9x8", () => {
      const m9x8 = Array.from({ length: 9 }, () => Array.from({ length: 8 }, () => 0));
      expect(() => extractGeodesicRays(m9x8)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when matrix has a ragged row", () => {
      const ragged = createTestMatrix9x9();
      ragged[4] = [0, 1, 2, 3]; // Row 4 only has 4 items
      expect(() => extractGeodesicRays(ragged)).toThrow(MatrixDimensionError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Power point intersection detected for rays passing through (3, 3), (3, 6), (6, 3), (6, 6)
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Power point intersection detected for rays passing through (3, 3), (3, 6), (6, 3), (6, 6)", () => {
    it("should flag exactly the 5 rays intersecting the 4 Rule-of-Thirds power points", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);

      expect(result.powerPointRays.length).toBe(5);

      const powerPointRayIds = result.powerPointRays.map((r) => r.id);
      expect(powerPointRayIds).toEqual([
        "horizontal-3",
        "horizontal-6",
        "vertical-3",
        "vertical-6",
        "main-diagonal",
      ]);

      // Verify horizontal-3 intersects (3, 3) and (3, 6)
      const h3 = result.rays.find((r) => r.id === "horizontal-3");
      expect(h3?.intersectsPowerPoint).toBe(true);

      // Verify horizontal-6 intersects (6, 3) and (6, 6)
      const h6 = result.rays.find((r) => r.id === "horizontal-6");
      expect(h6?.intersectsPowerPoint).toBe(true);

      // Verify vertical-3 intersects (3, 3) and (6, 3)
      const v3 = result.rays.find((r) => r.id === "vertical-3");
      expect(v3?.intersectsPowerPoint).toBe(true);

      // Verify vertical-6 intersects (3, 6) and (6, 6)
      const v6 = result.rays.find((r) => r.id === "vertical-6");
      expect(v6?.intersectsPowerPoint).toBe(true);

      // Verify main-diagonal intersects (3, 3) and (6, 6)
      const mainDiag = result.rays.find((r) => r.id === "main-diagonal");
      expect(mainDiag?.intersectsPowerPoint).toBe(true);

      // Verify anti-diagonal does NOT intersect power points
      const antiDiag = result.rays.find((r) => r.id === "anti-diagonal");
      expect(antiDiag?.intersectsPowerPoint).toBe(false);

      // Check that other horizontal rays do not intersect
      for (const r of [0, 1, 2, 4, 5, 7, 8]) {
        const ray = result.rays.find((rayItem) => rayItem.id === `horizontal-${r}`);
        expect(ray?.intersectsPowerPoint).toBe(false);
      }

      // Check that other vertical rays do not intersect
      for (const c of [0, 1, 2, 4, 5, 7, 8]) {
        const ray = result.rays.find((rayItem) => rayItem.id === `vertical-${c}`);
        expect(ray?.intersectsPowerPoint).toBe(false);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection formatters toString() and toJSON()", () => {
    it("should format readable inspection string via toString()", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);

      expect(result.toString()).toBe(
        "ExtractGeodesicRaysResult(totalRays=20, powerPointHits=5)"
      );
    });

    it("should format plain serializable record via toJSON() and JSON.stringify()", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);
      const json = result.toJSON();

      expect(json.totalRays).toBe(20);
      expect(Array.isArray(json.rays)).toBe(true);
      expect((json.rays as unknown[]).length).toBe(20);
      expect(Array.isArray(json.powerPointRays)).toBe(true);
      expect((json.powerPointRays as unknown[]).length).toBe(5);

      const serialized = JSON.stringify(json);
      expect(serialized).toContain('"totalRays":20');
      expect(serialized).toContain('"horizontal-0"');
      expect(serialized).toContain('"main-diagonal"');
      expect(serialized).toContain('"anti-diagonal"');
    });

    it("should deeply freeze the returned result and its collections", () => {
      const matrix = createTestMatrix9x9();
      const result = extractGeodesicRays(matrix);

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.rays)).toBe(true);
      expect(Object.isFrozen(result.powerPointRays)).toBe(true);

      for (const ray of result.rays) {
        expect(Object.isFrozen(ray)).toBe(true);
        expect(Object.isFrozen(ray.vector)).toBe(true);
        expect(Object.isFrozen(ray.coordinates)).toBe(true);
      }
    });

    it("should verify geodesicRayExtractor alias is identical to extractGeodesicRays", () => {
      const matrix = createTestMatrix9x9();
      const res1 = extractGeodesicRays(matrix);
      const res2 = geodesicRayExtractor(matrix);

      expect(res1.totalRays).toBe(res2.totalRays);
      expect(res1.rays.length).toBe(res2.rays.length);
      expect(res1.powerPointRays.length).toBe(res2.powerPointRays.length);
      expect(res1.toString()).toBe(res2.toString());
    });
  });
});
