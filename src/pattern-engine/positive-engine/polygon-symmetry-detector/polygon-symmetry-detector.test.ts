import { describe, expect, it } from "bun:test";
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import {
  detectPolygonSymmetries,
  type ChevronPair,
  type PolygonClassification,
} from "./index.ts";

describe("TB-112: Polygon Symmetry & Orthogonal Chevron Detector Quad", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Invalid Vertex Guard
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Invalid Vertex Guard", () => {
    it("throws MatrixDimensionError when vertices array has 0 elements", () => {
      expect(() => detectPolygonSymmetries([])).toThrow(MatrixDimensionError);
    });

    it("throws MatrixDimensionError when vertices array has 1 element", () => {
      const singleVertex: readonly Coordinate[] = [[0, 0]];
      expect(() => detectPolygonSymmetries(singleVertex)).toThrow(
        MatrixDimensionError
      );
    });

    it("throws MatrixDimensionError when vertices array has 2 elements", () => {
      const twoVertices: readonly Coordinate[] = [
        [0, 0],
        [1, 1],
      ];
      expect(() => detectPolygonSymmetries(twoVertices)).toThrow(
        MatrixDimensionError
      );
    });

    it("throws MatrixDimensionError when coordinate is not a valid 2-element tuple", () => {
      const malformedCoordinates = [
        [0, 0],
        [1],
        [2, 2],
      ] as unknown as readonly Coordinate[];
      expect(() => detectPolygonSymmetries(malformedCoordinates)).toThrow(
        MatrixDimensionError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Right-Isosceles Triangle
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Right-Isosceles Triangle", () => {
    it("accurately classifies vertices [[0, 0], [0, 3], [3, 0]] as right-isosceles", () => {
      const triangleCoords: readonly Coordinate[] = [
        [0, 0],
        [0, 3],
        [3, 0],
      ];
      const poly: PolygonClassification =
        detectPolygonSymmetries(triangleCoords);

      expect(poly.vertexCount).toBe(3);
      expect(poly.type).toBe("right-isosceles");
      expect(poly.hasRightAngle).toBe(true);
      expect(poly.isIsosceles).toBe(true);
      expect(poly.isEquilateral).toBe(false);

      // Edge 0: [0,0] -> [0,3] = 3
      // Edge 1: [0,3] -> [3,0] = sqrt(18) ≈ 4.24264
      // Edge 2: [3,0] -> [0,0] = 3
      expect(poly.sideLengths.length).toBe(3);
      expect(poly.sideLengths[0]).toBeCloseTo(3, 5);
      expect(poly.sideLengths[1]).toBeCloseTo(Math.sqrt(18), 5);
      expect(poly.sideLengths[2]).toBeCloseTo(3, 5);

      // Perimeter: 3 + sqrt(18) + 3 = 6 + sqrt(18)
      expect(poly.perimeter).toBeCloseTo(6 + Math.sqrt(18), 5);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: 90° Orthogonal Chevron Detection
  // ---------------------------------------------------------------------------
  describe("Scenario 3: 90° Orthogonal Chevron Detection", () => {
    it("identifies exactly one 90° orthogonal chevron with apex [0, 0] in right-isosceles triangle", () => {
      const triangleCoords: readonly Coordinate[] = [
        [0, 0],
        [0, 3],
        [3, 0],
      ];
      const poly: PolygonClassification =
        detectPolygonSymmetries(triangleCoords);

      expect(poly.chevrons.length).toBe(1);

      const chevron: ChevronPair = poly.chevrons[0]!;
      expect(chevron.apex).toEqual([0, 0]);
      expect(chevron.dotProduct).toBe(0);

      // Arms radiating outward from [0, 0] are [3, 0] and [0, 3]
      const armPoints = [chevron.arm1, chevron.arm2];
      expect(armPoints).toContainEqual([3, 0]);
      expect(armPoints).toContainEqual([0, 3]);
    });

    it("identifies four orthogonal chevrons in an axis-aligned square polygon", () => {
      const squareCoords: readonly Coordinate[] = [
        [0, 0],
        [0, 2],
        [2, 2],
        [2, 0],
      ];
      const poly: PolygonClassification = detectPolygonSymmetries(squareCoords);

      expect(poly.chevrons.length).toBe(4);
      expect(poly.hasRightAngle).toBe(true);
      for (const chevron of poly.chevrons) {
        expect(chevron.dotProduct).toBe(0);
      }

      const apices = poly.chevrons.map((c) => c.apex);
      expect(apices).toContainEqual([0, 0]);
      expect(apices).toContainEqual([0, 2]);
      expect(apices).toContainEqual([2, 2]);
      expect(apices).toContainEqual([2, 0]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Equilateral / Scalene Shapes
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Equilateral / Scalene Shapes", () => {
    it("accurately classifies an equilateral triangle", () => {
      // Side length 2: vertices at [0, 0], [2, 0], [1, sqrt(3)]
      const equilateralCoords: readonly Coordinate[] = [
        [0, 0],
        [2, 0],
        [1, Math.sqrt(3)],
      ];
      const poly: PolygonClassification =
        detectPolygonSymmetries(equilateralCoords);

      expect(poly.vertexCount).toBe(3);
      expect(poly.type).toBe("equilateral");
      expect(poly.isEquilateral).toBe(true);
      expect(poly.isIsosceles).toBe(true);
      expect(poly.hasRightAngle).toBe(false);
      expect(poly.chevrons.length).toBe(0);
      expect(poly.perimeter).toBeCloseTo(6, 5);
    });

    it("accurately classifies a general scalene triangle without right angles", () => {
      // Triangle with sides sqrt(10), sqrt(13), sqrt(17) (all distinct, no right angle)
      const scaleneCoords: readonly Coordinate[] = [
        [0, 0],
        [3, 1],
        [1, 4],
      ];
      const poly: PolygonClassification = detectPolygonSymmetries(scaleneCoords);

      expect(poly.vertexCount).toBe(3);
      expect(poly.type).toBe("scalene");
      expect(poly.isEquilateral).toBe(false);
      expect(poly.isIsosceles).toBe(false);
      expect(poly.hasRightAngle).toBe(false);
      expect(poly.chevrons.length).toBe(0);
    });

    it("accurately classifies a right-scalene 3-4-5 triangle", () => {
      // Classic 3-4-5 right triangle
      const rightScaleneCoords: readonly Coordinate[] = [
        [0, 0],
        [3, 0],
        [0, 4],
      ];
      const poly: PolygonClassification =
        detectPolygonSymmetries(rightScaleneCoords);

      expect(poly.vertexCount).toBe(3);
      expect(poly.type).toBe("right-scalene");
      expect(poly.isEquilateral).toBe(false);
      expect(poly.isIsosceles).toBe(false);
      expect(poly.hasRightAngle).toBe(true);
      expect(poly.chevrons.length).toBe(1);
      expect(poly.chevrons[0]!.apex).toEqual([0, 0]);
      expect(poly.perimeter).toBeCloseTo(3 + 5 + 4, 5);
    });

    it("accurately classifies an isosceles triangle without right angles", () => {
      // Triangle with base 4, apex at [2, 3]: side lengths are 4, sqrt(13), sqrt(13)
      const isoscelesCoords: readonly Coordinate[] = [
        [0, 0],
        [4, 0],
        [2, 3],
      ];
      const poly: PolygonClassification =
        detectPolygonSymmetries(isoscelesCoords);

      expect(poly.vertexCount).toBe(3);
      expect(poly.type).toBe("isosceles");
      expect(poly.isIsosceles).toBe(true);
      expect(poly.isEquilateral).toBe(false);
      expect(poly.hasRightAngle).toBe(false);
    });

    it("accurately classifies a non-equilateral 4-vertex polygon", () => {
      // Scalene 4-vertex quadrilateral
      const quadCoords: readonly Coordinate[] = [
        [0, 0],
        [0, 2],
        [3, 5],
        [4, 0],
      ];
      const poly: PolygonClassification = detectPolygonSymmetries(quadCoords);

      expect(poly.vertexCount).toBe(4);
      expect(poly.type).toBe("polygon");
      expect(poly.isEquilateral).toBe(false);
      expect(poly.isIsosceles).toBe(false);
    });

    it("accurately classifies an equilateral square polygon as equilateral", () => {
      const squareCoords: readonly Coordinate[] = [
        [0, 0],
        [0, 2],
        [2, 2],
        [2, 0],
      ];
      const poly: PolygonClassification = detectPolygonSymmetries(squareCoords);

      expect(poly.vertexCount).toBe(4);
      expect(poly.type).toBe("equilateral");
      expect(poly.isEquilateral).toBe(true);
      expect(poly.perimeter).toBe(8);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Deep Immutability
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Deep Immutability", () => {
    it("returns deeply frozen objects, side lengths, and chevron arrays", () => {
      const triangleCoords: readonly Coordinate[] = [
        [0, 0],
        [0, 3],
        [3, 0],
      ];
      const poly: PolygonClassification =
        detectPolygonSymmetries(triangleCoords);

      // Root report object is frozen
      expect(Object.isFrozen(poly)).toBe(true);

      // Side lengths array is frozen
      expect(Object.isFrozen(poly.sideLengths)).toBe(true);

      // Chevrons array is frozen
      expect(Object.isFrozen(poly.chevrons)).toBe(true);

      // Individual chevron objects and their coordinate tuples are frozen
      for (const chevron of poly.chevrons) {
        expect(Object.isFrozen(chevron)).toBe(true);
        expect(Object.isFrozen(chevron.apex)).toBe(true);
        expect(Object.isFrozen(chevron.arm1)).toBe(true);
        expect(Object.isFrozen(chevron.arm2)).toBe(true);
      }

      // Attempted mutation fails on frozen object
      expect(Reflect.set(poly, "perimeter", 999)).toBe(false);
      expect(() => {
        (poly as { perimeter: number }).perimeter = 999;
      }).toThrow();
    });
  });
});
