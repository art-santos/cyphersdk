import { describe, expect, it } from "bun:test";
import { projectTesseract } from "./project-tesseract.ts";
import {
  DEFAULT_4D_CAMERA_DISTANCE,
  MIN_4D_CAMERA_DISTANCE,
  type RotationAngles4D,
  type Tesseract4DModel,
  type TesseractEdge4D,
  type TesseractVertex4D,
} from "./project-tesseract.types.ts";

/**
 * Helper to build a canonical synthetic 16-vertex, 32-edge tesseract model for testing.
 */
function createSyntheticTesseract(): Tesseract4DModel {
  const chars = [
    "ף", "ז", "ת", "נ",
    "ף", "מ", "א", "ז",
    "מ", "א", "פ", "ם",
    "מ", "ר", "נ", "ף",
  ];
  const values = [
    800, 7, 400, 50,
    800, 40, 1, 7,
    40, 1, 80, 600,
    40, 200, 50, 800,
  ];

  const vertices: TesseractVertex4D[] = [];
  for (let i = 0; i < 16; i++) {
    const b3 = (i >> 3) & 1;
    const b2 = (i >> 2) & 1;
    const b1 = (i >> 1) & 1;
    const b0 = i & 1;

    const c3 = 2 * b3 - 1;
    const c2 = 2 * b2 - 1;
    const c1 = 2 * b1 - 1;
    const c0 = 2 * b0 - 1;

    vertices.push({
      index: i,
      binary: [b3, b2, b1, b0],
      centered: [c3, c2, c1, c0],
      coords4D: { x: c3, y: c2, z: c1, w: c0 },
      row: Math.floor(i / 4),
      col: i % 4,
      char: chars[i] ?? "",
      value: values[i] ?? 0,
      isKeystone: i === 2,
      isInnerSanctuary: i === 5 || i === 6 || i === 9 || i === 10,
    });
  }

  const edges: TesseractEdge4D[] = [];
  const axisNames = ["W", "Z", "Y", "X"] as const;
  for (let u = 0; u < 16; u++) {
    for (let v = u + 1; v < 16; v++) {
      const diff = u ^ v;
      if ((diff & (diff - 1)) === 0) {
        const bitIndex = Math.log2(diff);
        edges.push({
          u,
          v,
          axis: axisNames[bitIndex] ?? "W",
          axisName: axisNames[bitIndex] ?? "W",
          axisIndex: bitIndex,
          hammingDistance: 1,
          weight: 1,
        });
      }
    }
  }

  return {
    vertices,
    edges,
    eulerPoincare: 0,
    grandInvariantSum: 3916,
  };
}

describe("projectTesseract", () => {
  const model = createSyntheticTesseract();

  describe("Topological & Metric Completeness", () => {
    it("should project exactly 16 vertices and retain 32 edges in 3D space", () => {
      const projected = projectTesseract(model, {}, 3.0);

      expect(projected).toBeDefined();
      expect(projected.projectedVertices).toBeDefined();
      expect(projected.projectedVertices.length).toBe(16);
      expect(projected.edges).toBeDefined();
      expect(projected.edges.length).toBe(32);
    });

    it("should generate all finite, non-NaN 3D coordinates", () => {
      const projected = projectTesseract(model, { xw: 0.5, yw: 0.3 }, 3.0);

      for (const pv of projected.projectedVertices) {
        expect(Number.isFinite(pv.x)).toBe(true);
        expect(Number.isFinite(pv.y)).toBe(true);
        expect(Number.isFinite(pv.z)).toBe(true);
        expect(Number.isNaN(pv.x)).toBe(false);
        expect(Number.isNaN(pv.y)).toBe(false);
        expect(Number.isNaN(pv.z)).toBe(false);
      }
    });

    it("should preserve vertex metadata (char, value, keystone, sanctuary flags)", () => {
      const projected = projectTesseract(model, { zw: 0.2 }, 3.0);

      // Keystone Tav is index 2
      const keystonePv = projected.projectedVertices[2]!;
      expect(keystonePv.char).toBe("ת");
      expect(keystonePv.value).toBe(400);
      expect(keystonePv.isKeystone).toBe(true);

      // Inner sanctuary vertices are [5, 6, 9, 10]
      const innerIndices = [5, 6, 9, 10];
      for (const idx of innerIndices) {
        expect(projected.projectedVertices[idx]!.isInnerSanctuary).toBe(true);
      }

      // Outer wall vertices should NOT have isInnerSanctuary = true
      const outerIndices = [0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15];
      for (const idx of outerIndices) {
        expect(projected.projectedVertices[idx]!.isInnerSanctuary).toBe(false);
      }
    });

    it("should report isSingularityFree as true and record camera distance in projection result", () => {
      const projected = projectTesseract(model, {}, 3.5);

      expect(projected.isSingularityFree).toBe(true);
      expect(projected.cameraDistance).toBe(3.5);
    });
  });

  describe("4D Rotations Prior to 3D Projection", () => {
    it("should project unrotated coordinates when angles are empty or zero", () => {
      const unrotated = projectTesseract(model, {}, 3.0);

      // Vertex 0: centered coords are [-1, -1, -1, -1]
      // w = -1, d = 3.0, denom = 3 - (-1) = 4, scale = 3 / 4 = 0.75
      // x = -1 * 0.75 = -0.75, y = -0.75, z = -0.75
      const v0 = unrotated.projectedVertices[0]!;
      expect(v0.x).toBeCloseTo(-0.75, 9);
      expect(v0.y).toBeCloseTo(-0.75, 9);
      expect(v0.z).toBeCloseTo(-0.75, 9);

      // Vertex 15: centered coords are [1, 1, 1, 1]
      // w = 1, d = 3.0, denom = 3 - 1 = 2, scale = 3 / 2 = 1.5
      // x = 1 * 1.5 = 1.5, y = 1.5, z = 1.5
      const v15 = unrotated.projectedVertices[15]!;
      expect(v15.x).toBeCloseTo(1.5, 9);
      expect(v15.y).toBeCloseTo(1.5, 9);
      expect(v15.z).toBeCloseTo(1.5, 9);
    });

    it("should alter 3D coordinates when 4D rotation angles are applied", () => {
      const unrotated = projectTesseract(model, {}, 3.0);
      const rotated = projectTesseract(model, { xw: Math.PI / 4 }, 3.0);

      // Rotated vertices should differ from unrotated
      let differencesFound = 0;
      for (let i = 0; i < 16; i++) {
        const u = unrotated.projectedVertices[i]!;
        const r = rotated.projectedVertices[i]!;
        if (
          Math.abs(u.x - r.x) > 1e-4 ||
          Math.abs(u.y - r.y) > 1e-4 ||
          Math.abs(u.z - r.z) > 1e-4
        ) {
          differencesFound++;
        }
      }
      expect(differencesFound).toBeGreaterThan(0);
    });

    it("should support composite rotations across multiple planes", () => {
      const angles: RotationAngles4D = {
        xy: 0.1,
        xz: 0.2,
        yz: 0.3,
        xw: 0.4,
        yw: 0.5,
        zw: 0.6,
      };

      const result = projectTesseract(model, angles, 3.0);
      expect(result.projectedVertices.length).toBe(16);
      expect(result.angles).toEqual(angles);

      for (const pv of result.projectedVertices) {
        expect(Number.isFinite(pv.x)).toBe(true);
        expect(Number.isFinite(pv.y)).toBe(true);
        expect(Number.isFinite(pv.z)).toBe(true);
      }
    });

    it("should yield identical coordinates after 2π rotation in any plane", () => {
      const base = projectTesseract(model, {}, 3.0);
      const rotated2Pi = projectTesseract(model, { xw: 2 * Math.PI }, 3.0);

      for (let i = 0; i < 16; i++) {
        const b = base.projectedVertices[i]!;
        const r = rotated2Pi.projectedVertices[i]!;
        expect(r.x).toBeCloseTo(b.x, 6);
        expect(r.y).toBeCloseTo(b.y, 6);
        expect(r.z).toBeCloseTo(b.z, 6);
      }
    });
  });

  describe("Camera Distance Clamping", () => {
    it("should clamp camera distance to MIN_4D_CAMERA_DISTANCE when below threshold", () => {
      const result = projectTesseract(model, {}, 1.0);

      expect(result.cameraDistance).toBe(MIN_4D_CAMERA_DISTANCE);
      for (const pv of result.projectedVertices) {
        expect(Number.isFinite(pv.x)).toBe(true);
        expect(Number.isFinite(pv.y)).toBe(true);
        expect(Number.isFinite(pv.z)).toBe(true);
      }
    });

    it("should use DEFAULT_4D_CAMERA_DISTANCE when camera distance is not specified", () => {
      const result = projectTesseract(model, {});
      expect(result.cameraDistance).toBe(DEFAULT_4D_CAMERA_DISTANCE);
    });
  });

  describe("Dual Signatures (Positional & Parameter Object)", () => {
    it("should produce identical results between positional arguments and parameter object", () => {
      const angles: RotationAngles4D = { xw: 0.3, yz: -0.2 };
      const resPos = projectTesseract(model, angles, 3.2);
      const resObj = projectTesseract({
        tesseract: model,
        angles,
        cameraDistance: 3.2,
      });

      expect(resObj.cameraDistance).toBe(resPos.cameraDistance);
      expect(resObj.projectedVertices.length).toBe(resPos.projectedVertices.length);

      for (let i = 0; i < 16; i++) {
        const vp = resPos.projectedVertices[i]!;
        const vo = resObj.projectedVertices[i]!;
        expect(vo.x).toBeCloseTo(vp.x, 12);
        expect(vo.y).toBeCloseTo(vp.y, 12);
        expect(vo.z).toBeCloseTo(vp.z, 12);
        expect(vo.char).toBe(vp.char);
        expect(vo.value).toBe(vp.value);
      }
    });

    it("should support default parameters when called with empty object or undefined", () => {
      const res = projectTesseract({});
      expect(res.projectedVertices.length).toBe(16);
      expect(res.edges.length).toBe(32);
      expect(res.cameraDistance).toBe(DEFAULT_4D_CAMERA_DISTANCE);
      expect(res.isSingularityFree).toBe(true);
    });

    it("should support parameter object with only angles specified", () => {
      const res = projectTesseract({ angles: { zw: 0.5 } });
      expect(res.projectedVertices.length).toBe(16);
      expect(res.edges.length).toBe(32);
      expect(res.angles.zw).toBe(0.5);
    });
  });

  describe("Immutability & Purity", () => {
    it("should not mutate the input model or its vertices/edges", () => {
      const originalVertices = JSON.stringify(model.vertices);
      const originalEdges = JSON.stringify(model.edges);

      projectTesseract(model, { xy: 0.5, zw: 0.5 }, 3.0);

      expect(JSON.stringify(model.vertices)).toBe(originalVertices);
      expect(JSON.stringify(model.edges)).toBe(originalEdges);
    });
  });
});
