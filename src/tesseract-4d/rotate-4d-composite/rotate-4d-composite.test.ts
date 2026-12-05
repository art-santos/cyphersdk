import { describe, it, expect } from "bun:test";
import { rotate4DComposite } from "./rotate-4d-composite.ts";
import { rotate4D, extractVec4 } from "../rotate-4d/index.ts";
import type {
  Vector4D,
  RotationAngles4D,
  Rotate4DCompositeParams,
} from "./rotate-4d-composite.types.ts";

function calcNorm4D(v: Vector4D | readonly number[]): number {
  const [x, y, z, w] = extractVec4(v);
  return Math.sqrt(x * x + y * y + z * z + w * w);
}

/**
 * Generates the 16 canonical centered vertices of the 4D tesseract in {-1, +1}^4.
 * Each vertex has exact Euclidean norm sqrt((-1)^2 + 1^2 + (-1)^2 + 1^2) = 2.0.
 */
function generateTesseractVertices(): readonly Vector4D[] {
  const vertices: Vector4D[] = [];
  for (let i = 0; i < 16; i++) {
    vertices.push({
      x: (i & 1) ? 1 : -1,
      y: (i & 2) ? 1 : -1,
      z: (i & 4) ? 1 : -1,
      w: (i & 8) ? 1 : -1,
    });
  }
  return vertices;
}

describe("rotate4DComposite - 4D Multi-Plane Composite Rotation Engine", () => {
  const EPSILON = 1e-9;

  describe("1. Composite Rotation Across Multiple Planes", () => {
    it("should chain multiple planar rotations in canonical order (XY -> XZ -> YZ -> XW -> YW -> ZW)", () => {
      const v: Vector4D = { x: 1, y: 2, z: 3, w: 4 };
      const angles: RotationAngles4D = {
        xy: 0.3,
        xz: 0.5,
        yz: 0.7,
        xw: 0.9,
        yw: 1.1,
        zw: 1.3,
      };

      // Composite result
      const compositeResult = rotate4DComposite(v, angles);

      // Manual chain using rotate4D
      let step: Vector4D = v;
      step = rotate4D(step, "XY", 0.3);
      step = rotate4D(step, "XZ", 0.5);
      step = rotate4D(step, "YZ", 0.7);
      step = rotate4D(step, "XW", 0.9);
      step = rotate4D(step, "YW", 1.1);
      step = rotate4D(step, "ZW", 1.3);

      expect(Math.abs(compositeResult.x - step.x)).toBeLessThan(EPSILON);
      expect(Math.abs(compositeResult.y - step.y)).toBeLessThan(EPSILON);
      expect(Math.abs(compositeResult.z - step.z)).toBeLessThan(EPSILON);
      expect(Math.abs(compositeResult.w - step.w)).toBeLessThan(EPSILON);
    });

    it("should preserve Euclidean norm across composite rotations", () => {
      const v: Vector4D = { x: -1, y: -1, z: 1, w: 1 };
      const initialNorm = calcNorm4D(v);

      const rotated = rotate4DComposite(v, {
        xy: 0.25,
        xz: 0.5,
        yz: 0.75,
        xw: 1.0,
        yw: 1.25,
        zw: 1.5,
      });

      const rotNorm = calcNorm4D(rotated);
      expect(Math.abs(rotNorm - initialNorm)).toBeLessThan(EPSILON);
    });

    it("should act as identity when angles object is empty or all zero", () => {
      const v: Vector4D = { x: 1.2, y: -3.4, z: 5.6, w: -7.8 };

      const emptyRot = rotate4DComposite(v, {});
      expect(Math.abs(emptyRot.x - v.x)).toBeLessThan(EPSILON);
      expect(Math.abs(emptyRot.y - v.y)).toBeLessThan(EPSILON);
      expect(Math.abs(emptyRot.z - v.z)).toBeLessThan(EPSILON);
      expect(Math.abs(emptyRot.w - v.w)).toBeLessThan(EPSILON);

      const zeroRot = rotate4DComposite(v, {
        xy: 0,
        xz: 0,
        yz: 0,
        xw: 0,
        yw: 0,
        zw: 0,
      });
      expect(Math.abs(zeroRot.x - v.x)).toBeLessThan(EPSILON);
      expect(Math.abs(zeroRot.y - v.y)).toBeLessThan(EPSILON);
      expect(Math.abs(zeroRot.z - v.z)).toBeLessThan(EPSILON);
      expect(Math.abs(zeroRot.w - v.w)).toBeLessThan(EPSILON);
    });
  });

  describe("2. Single Point Rotation Support", () => {
    const pt: Vector4D = { x: 1, y: 0, z: 0, w: 0 };
    const angles: RotationAngles4D = { xy: Math.PI / 2 };

    it("should rotate a single Vector4D object via positional arguments", () => {
      const res = rotate4DComposite(pt, angles);
      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 1)).toBeLessThan(EPSILON);
      expect(res.z).toBe(0);
      expect(res.w).toBe(0);
    });

    it("should rotate a single coordinate tuple via positional arguments", () => {
      const tuple = [1, 0, 0, 0] as const;
      const res = rotate4DComposite(tuple, angles);
      expect(Math.abs(res.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(res.y - 1)).toBeLessThan(EPSILON);
      expect(res.z).toBe(0);
      expect(res.w).toBe(0);
    });

    it("should rotate a single point via parameter object", () => {
      const params: Rotate4DCompositeParams = { point: pt, angles };
      const res = rotate4DComposite(params);
      if (Array.isArray(res)) {
        throw new Error("Expected single Vector4D, got array");
      }
      const single = res as Vector4D;
      expect(Math.abs(single.x - 0)).toBeLessThan(EPSILON);
      expect(Math.abs(single.y - 1)).toBeLessThan(EPSILON);
    });
  });

  describe("3. Array of Vertices Support", () => {
    const vertices: readonly Vector4D[] = [
      { x: 1, y: 0, z: 0, w: 0 },
      { x: 0, y: 1, z: 0, w: 0 },
      { x: 0, y: 0, z: 1, w: 0 },
      { x: 0, y: 0, z: 0, w: 1 },
    ];
    const angles: RotationAngles4D = { xy: Math.PI / 2, zw: Math.PI / 2 };

    it("should rotate an array of vertices via positional arguments", () => {
      const rotated = rotate4DComposite(vertices, angles);

      expect(rotated.length).toBe(4);
      // Vertex 0: (1, 0, 0, 0) rotated by XY(pi/2) -> (0, 1, 0, 0)
      expect(Math.abs(rotated[0]?.x ?? -1)).toBeLessThan(EPSILON);
      expect(Math.abs((rotated[0]?.y ?? 0) - 1)).toBeLessThan(EPSILON);

      // Vertex 1: (0, 1, 0, 0) rotated by XY(pi/2) -> (-1, 0, 0, 0)
      expect(Math.abs((rotated[1]?.x ?? 0) - (-1))).toBeLessThan(EPSILON);
      expect(Math.abs(rotated[1]?.y ?? -1)).toBeLessThan(EPSILON);

      // Vertex 2: (0, 0, 1, 0) rotated by ZW(pi/2) -> (0, 0, 0, 1)
      expect(Math.abs(rotated[2]?.z ?? -1)).toBeLessThan(EPSILON);
      expect(Math.abs((rotated[2]?.w ?? 0) - 1)).toBeLessThan(EPSILON);

      // Vertex 3: (0, 0, 0, 1) rotated by ZW(pi/2) -> (0, 0, -1, 0)
      expect(Math.abs((rotated[3]?.z ?? 0) - (-1))).toBeLessThan(EPSILON);
      expect(Math.abs(rotated[3]?.w ?? -1)).toBeLessThan(EPSILON);
    });

    it("should rotate an array of tuple vertices via positional arguments", () => {
      const tupleVertices = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
      ] as const;
      const rotated = rotate4DComposite(tupleVertices, angles);
      expect(rotated.length).toBe(2);
      expect(Math.abs(rotated[0]?.x ?? -1)).toBeLessThan(EPSILON);
      expect(Math.abs((rotated[0]?.y ?? 0) - 1)).toBeLessThan(EPSILON);
    });

    it("should support parameter object with vertices array", () => {
      const rotated = rotate4DComposite({ vertices, angles });
      expect(rotated.length).toBe(4);
      expect(Math.abs(rotated[0]?.x ?? -1)).toBeLessThan(EPSILON);
      expect(Math.abs((rotated[0]?.y ?? 0) - 1)).toBeLessThan(EPSILON);
    });

    it("should support parameter object with points array", () => {
      const rotated = rotate4DComposite({ points: vertices, angles });
      expect(rotated.length).toBe(4);
      expect(Math.abs(rotated[0]?.x ?? -1)).toBeLessThan(EPSILON);
      expect(Math.abs((rotated[0]?.y ?? 0) - 1)).toBeLessThan(EPSILON);
    });

    it("should support parameter object with point as an array of vertices", () => {
      const rotated = rotate4DComposite({ point: vertices, angles });
      expect(rotated.length).toBe(4);
      expect(Math.abs(rotated[0]?.x ?? -1)).toBeLessThan(EPSILON);
      expect(Math.abs((rotated[0]?.y ?? 0) - 1)).toBeLessThan(EPSILON);
    });

    it("should return an empty array when given an empty array of vertices", () => {
      const emptyVertices: readonly Vector4D[] = [];
      const rotatedPos = rotate4DComposite(emptyVertices, angles);
      expect(rotatedPos).toEqual([]);

      const rotatedObj = rotate4DComposite({ vertices: emptyVertices, angles });
      expect(rotatedObj).toEqual([]);
    });
  });

  describe("4. Norm Conservation Across All Vertices", () => {
    it("should conserve Euclidean norm 2.0 across all 16 tesseract vertices", () => {
      const tesseractVertices = generateTesseractVertices();
      expect(tesseractVertices.length).toBe(16);

      // Verify all vertices initially have norm 2.0
      for (const v of tesseractVertices) {
        expect(Math.abs(calcNorm4D(v) - 2.0)).toBeLessThan(EPSILON);
      }

      const compositeAngles: RotationAngles4D = {
        xy: 0.42,
        xz: -0.88,
        yz: 1.15,
        xw: -0.63,
        yw: 2.05,
        zw: -1.41,
      };

      const rotatedVertices = rotate4DComposite(tesseractVertices, compositeAngles);
      expect(rotatedVertices.length).toBe(16);

      // Verify every single rotated vertex conserved Euclidean norm 2.0
      for (let i = 0; i < 16; i++) {
        const rotV = rotatedVertices[i]!;
        const norm = calcNorm4D(rotV);
        expect(Math.abs(norm - 2.0)).toBeLessThan(EPSILON);
      }
    });

    it("should conserve Euclidean norm across arbitrary vertex sets", () => {
      const arbitraryVertices: readonly Vector4D[] = [
        { x: 3, y: 4, z: 0, w: 0 },         // norm = 5
        { x: 1, y: 2, z: 2, w: 4 },         // norm = 5
        { x: 0, y: 0, z: 0, w: 10 },        // norm = 10
        { x: -2, y: 3, z: -6, w: 0 },       // norm = 7
      ];

      const angles: RotationAngles4D = {
        xy: Math.PI / 3,
        xz: Math.PI / 5,
        yz: -Math.PI / 6,
        xw: Math.PI / 4,
        yw: -Math.PI / 7,
        zw: Math.PI / 8,
      };

      const rotated = rotate4DComposite(arbitraryVertices, angles);
      for (let i = 0; i < arbitraryVertices.length; i++) {
        const origNorm = calcNorm4D(arbitraryVertices[i]!);
        const rotNorm = calcNorm4D(rotated[i]!);
        expect(Math.abs(rotNorm - origNorm)).toBeLessThan(EPSILON);
      }
    });
  });

  describe("5. Dual Signatures Equivalence", () => {
    it("should yield identical results between positional and parameter object calls for single points", () => {
      const pt: Vector4D = { x: 2.1, y: -3.5, z: 4.8, w: -1.2 };
      const angles: RotationAngles4D = { xy: 0.7, xw: 1.2, zw: 0.4 };

      const positionalResult = rotate4DComposite(pt, angles);
      const paramObjectResult = rotate4DComposite({ point: pt, angles });

      expect(Math.abs(positionalResult.x - paramObjectResult.x)).toBeLessThan(EPSILON);
      expect(Math.abs(positionalResult.y - paramObjectResult.y)).toBeLessThan(EPSILON);
      expect(Math.abs(positionalResult.z - paramObjectResult.z)).toBeLessThan(EPSILON);
      expect(Math.abs(positionalResult.w - paramObjectResult.w)).toBeLessThan(EPSILON);
    });

    it("should yield identical results between positional and parameter object calls for vertex arrays", () => {
      const vertices = generateTesseractVertices();
      const angles: RotationAngles4D = { xz: 0.9, yw: 1.4 };

      const positionalResult = rotate4DComposite(vertices, angles);
      const paramObjectResult = rotate4DComposite({ vertices, angles });

      expect(positionalResult.length).toBe(paramObjectResult.length);
      for (let i = 0; i < positionalResult.length; i++) {
        const p = positionalResult[i]!;
        const o = paramObjectResult[i]!;
        expect(Math.abs(p.x - o.x)).toBeLessThan(EPSILON);
        expect(Math.abs(p.y - o.y)).toBeLessThan(EPSILON);
        expect(Math.abs(p.z - o.z)).toBeLessThan(EPSILON);
        expect(Math.abs(p.w - o.w)).toBeLessThan(EPSILON);
      }
    });
  });
});
