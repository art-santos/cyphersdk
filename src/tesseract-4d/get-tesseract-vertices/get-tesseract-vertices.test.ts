import { describe, expect, it } from "bun:test";
import { getTesseractVertices } from "./get-tesseract-vertices.ts";
import {
  TESSERACT_VERTEX_COUNT,
  TESSERACT_EDGE_COUNT,
  TESSERACT_FACE_COUNT,
  TESSERACT_CELL_COUNT,
  TESSERACT_EULER_POINCARE,
  CANONICAL_HEBREW_CHARS,
  CANONICAL_HEBREW_VALUES,
} from "./get-tesseract-vertices.types.ts";

describe("getTesseractVertices component", () => {
  // Canonical 4x4 matrix representation of Revelation 22:21 Line 2
  const canonicalMatrix: readonly (readonly string[])[] = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"],
  ];

  const canonicalNumGrid: readonly (readonly number[])[] = [
    [800, 7, 400, 50],
    [800, 40, 1, 7],
    [40, 1, 80, 600],
    [40, 200, 50, 800],
  ];

  describe("1. Polytope Metrics & 4D Vertex Count", () => {
    it("returns exactly 16 vertices", () => {
      const vertices = getTesseractVertices();
      expect(vertices).toBeDefined();
      expect(vertices).toHaveLength(TESSERACT_VERTEX_COUNT);
      expect(vertices.length).toBe(16);
    });

    it("verifies polytope Euler-Poincaré invariant chi = V - E + F - C = 0", () => {
      const V = TESSERACT_VERTEX_COUNT;
      const E = TESSERACT_EDGE_COUNT;
      const F = TESSERACT_FACE_COUNT;
      const C = TESSERACT_CELL_COUNT;
      const chi = V - E + F - C;
      expect(chi).toBe(TESSERACT_EULER_POINCARE);
      expect(chi).toBe(0);
    });

    it("verifies sequential vertex index, row, and column mappings", () => {
      const vertices = getTesseractVertices();
      for (let i = 0; i < 16; i++) {
        const v = vertices[i]!;
        expect(v.index).toBe(i);
        expect(v.row).toBe(Math.floor(i / 4));
        expect(v.col).toBe(i % 4);
      }
    });

    it("verifies canonical Hebrew characters, values, and grand total invariant 3916", () => {
      const vertices = getTesseractVertices();
      let totalValue = 0;
      for (let i = 0; i < 16; i++) {
        const v = vertices[i]!;
        expect(v.char).toBe(CANONICAL_HEBREW_CHARS[i]!);
        expect(v.value).toBe(CANONICAL_HEBREW_VALUES[i]!);
        totalValue += v.value;
      }
      expect(totalValue).toBe(3916);
    });
  });

  describe("2. Coordinate Geometry & Euclidean Norm Invariant", () => {
    it("maps all binary coordinates to {0, 1}^4 bit patterns", () => {
      const vertices = getTesseractVertices();
      for (let i = 0; i < 16; i++) {
        const v = vertices[i]!;
        const b3 = (i >> 3) & 1;
        const b2 = (i >> 2) & 1;
        const b1 = (i >> 1) & 1;
        const b0 = i & 1;
        expect(v.binary).toEqual([b3, b2, b1, b0]);
      }
    });

    it("all coordinates have Euclidean norm = sqrt(1^2+1^2+1^2+1^2) = 2.0", () => {
      const vertices = getTesseractVertices();
      for (let i = 0; i < 16; i++) {
        const v = vertices[i]!;
        const [c3, c2, c1, c0] = v.centered;

        // Centered coordinates must be {-1, +1}^4
        expect(Math.abs(c3)).toBe(1);
        expect(Math.abs(c2)).toBe(1);
        expect(Math.abs(c1)).toBe(1);
        expect(Math.abs(c0)).toBe(1);

        // Euclidean norm from centered tuple
        const centeredNorm = Math.sqrt(c3 ** 2 + c2 ** 2 + c1 ** 2 + c0 ** 2);
        expect(Math.abs(centeredNorm - 2.0)).toBeLessThan(1e-9);

        // Euclidean norm from coords4D vector
        const coordsNorm = Math.hypot(v.coords4D.x, v.coords4D.y, v.coords4D.z, v.coords4D.w);
        expect(Math.abs(coordsNorm - 2.0)).toBeLessThan(1e-9);
      }
    });
  });

  describe("3. Keystone Tav & Inner Sanctuary Verification", () => {
    it("identifies vertex index 2 as Keystone (row 0, col 2, char 'ת', value 400)", () => {
      const vertices = getTesseractVertices();
      const keystone = vertices[2]!;

      expect(keystone.index).toBe(2);
      expect(keystone.row).toBe(0);
      expect(keystone.col).toBe(2);
      expect(keystone.char).toBe("ת");
      expect(keystone.value).toBe(400);
      expect(keystone.binary).toEqual([0, 0, 1, 0]);
      expect(keystone.isKeystone).toBe(true);

      const totalKeystones = vertices.filter((v) => v.isKeystone).length;
      expect(totalKeystones).toBe(1);
    });

    it("verifies non-keystone vertices have isKeystone = false", () => {
      const vertices = getTesseractVertices();
      for (let i = 0; i < 16; i++) {
        if (i !== 2) {
          expect(vertices[i]!.isKeystone).toBe(false);
        }
      }
    });

    it("identifies throne room vertices (5, 6, 9, 10) with centroid = (0, 0, 0, 0)", () => {
      const vertices = getTesseractVertices();
      const throneIndices = [5, 6, 9, 10];
      const throneChars = ["מ", "א", "א", "פ"];

      for (let k = 0; k < throneIndices.length; k++) {
        const idx = throneIndices[k]!;
        const v = vertices[idx]!;
        expect(v.isInnerSanctuary).toBe(true);
        expect(v.char).toBe(throneChars[k]!);
      }

      const totalInner = vertices.filter((v) => v.isInnerSanctuary).length;
      expect(totalInner).toBe(4);

      // Centroid calculation across throne room vertices: sum / 4 = (0, 0, 0, 0)
      let sumX = 0;
      let sumY = 0;
      let sumZ = 0;
      let sumW = 0;
      for (const idx of throneIndices) {
        const v = vertices[idx]!;
        sumX += v.coords4D.x;
        sumY += v.coords4D.y;
        sumZ += v.coords4D.z;
        sumW += v.coords4D.w;
      }

      expect(sumX / 4).toBe(0);
      expect(sumY / 4).toBe(0);
      expect(sumZ / 4).toBe(0);
      expect(sumW / 4).toBe(0);
    });
  });

  describe("4. Dual Signatures Support", () => {
    it("produces identical output between no-arg call and empty param object", () => {
      const defaultVertices = getTesseractVertices();
      const objectVertices = getTesseractVertices({});
      expect(defaultVertices).toEqual(objectVertices);
    });

    it("produces identical output between direct matrix and params object with matrix", () => {
      const fromMatrix = getTesseractVertices(canonicalMatrix);
      const fromObject = getTesseractVertices({ matrix: canonicalMatrix });
      expect(fromMatrix).toEqual(fromObject);
      expect(fromMatrix).toEqual(getTesseractVertices());
    });

    it("supports params object with both matrix and numGrid", () => {
      const vertices = getTesseractVertices({
        matrix: canonicalMatrix,
        numGrid: canonicalNumGrid,
      });
      expect(vertices).toHaveLength(16);
      expect(vertices[2]!.value).toBe(400);
      expect(vertices[0]!.value).toBe(800);
    });

    it("supports matrixText string parameter", () => {
      const fromString = getTesseractVertices("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      const fromParamObj = getTesseractVertices({ matrixText: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ" });
      expect(fromString).toEqual(fromParamObj);
      expect(fromString).toHaveLength(16);
      expect(fromString[2]!.char).toBe("ת");
      expect(fromString[2]!.value).toBe(400);
    });

    it("supports synthetic custom 4x4 matrix", () => {
      const customMatrix: readonly (readonly string[])[] = [
        ["א", "ב", "ג", "ד"],
        ["ה", "ו", "ז", "ח"],
        ["ט", "י", "כ", "ל"],
        ["מ", "נ", "ס", "ע"],
      ];
      const vertices = getTesseractVertices(customMatrix);
      expect(vertices).toHaveLength(16);
      expect(vertices[0]!.char).toBe("א");
      expect(vertices[0]!.value).toBe(1);
      expect(vertices[1]!.char).toBe("ב");
      expect(vertices[1]!.value).toBe(2);
      expect(vertices[2]!.char).toBe("ג");
      expect(vertices[2]!.value).toBe(3);
    });
  });

  describe("5. Immutability & Determinism", () => {
    it("preserves immutability of input parameters", () => {
      const matrixClone = canonicalMatrix.map((r) => [...r]);
      getTesseractVertices(canonicalMatrix);
      expect(canonicalMatrix).toEqual(matrixClone);
    });

    it("is strictly deterministic: repeated calls produce identical results", () => {
      const call1 = getTesseractVertices();
      const call2 = getTesseractVertices();
      expect(call1).toEqual(call2);
      // Ensures fresh array instances
      expect(call1).not.toBe(call2);
    });
  });
});
