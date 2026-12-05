import { describe, it, expect } from "bun:test";
import {
  generateAlphabetVertices,
  renderWordMandala,
  wordPolygonPlugin,
} from "./word-polygon.ts";
import type { VisualizerRenderContext } from "../../types.ts";

describe("TB-129: Vector Glyph Mandala SVG Exporter Quad", () => {
  describe("Scenario 1: Circular 22-Vertex Disk Generation", () => {
    it("generates exactly 22 vertices distributed on circle with Alef at top (theta = -pi/2)", () => {
      const radius = 200;
      const center = { x: 250, y: 250 };
      const vertices = generateAlphabetVertices(radius, center);

      expect(vertices.length).toBe(22);
      expect(Object.isFrozen(vertices)).toBe(true);

      // Vertex 0: Alef at top (-pi/2) -> (250, 50)
      const v0 = vertices[0]!;
      expect(v0.index).toBe(0);
      expect(v0.label).toBe("א");
      expect(v0.x).toBe(250);
      expect(v0.y).toBe(50);
      expect(Object.isFrozen(v0)).toBe(true);

      // Vertex 11: Opposite Alef (pi/2) -> (250, 450)
      const v11 = vertices[11]!;
      expect(v11.index).toBe(11);
      expect(v11.label).toBe("ל");
      expect(v11.x).toBe(250);
      expect(v11.y).toBe(450);

      // Verify all 22 labels are present and indexed 0..21
      const expectedAlphabet = [
        "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
        "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"
      ];
      for (let i = 0; i < 22; i++) {
        expect(vertices[i]!.index).toBe(i);
        expect(vertices[i]!.label).toBe(expectedAlphabet[i]!);
      }
    });

    it("defaults center to radius when center coordinate is omitted", () => {
      const vertices = generateAlphabetVertices(100);
      expect(vertices.length).toBe(22);
      expect(vertices[0]!.x).toBe(100);
      expect(vertices[0]!.y).toBe(0);
    });
  });

  describe("Scenario 2: Word to Polygonal Chord Path Mapping", () => {
    it("maps word letters to polygon coordinates connecting letter vertices", () => {
      const result = renderWordMandala(["אמת"]);
      expect(result.polygons.length).toBe(1);

      const poly = result.polygons[0]!;
      expect(poly.word).toBe("אמת");
      expect(poly.points.length).toBe(3);
      expect(Object.isFrozen(poly)).toBe(true);
      expect(Object.isFrozen(poly.points)).toBe(true);

      // Check points match Alef (0), Mem (12), Tav (21)
      const v0 = result.vertices[0]!;
      const v12 = result.vertices[12]!;
      const v21 = result.vertices[21]!;

      expect(poly.points[0]!.x).toBe(v0.x);
      expect(poly.points[0]!.y).toBe(v0.y);

      expect(poly.points[1]!.x).toBe(v12.x);
      expect(poly.points[1]!.y).toBe(v12.y);

      expect(poly.points[2]!.x).toBe(v21.x);
      expect(poly.points[2]!.y).toBe(v21.y);
    });

    it("normalizes final letters (sofit) to their base consonant vertices", () => {
      // שלום: ש (20), ל (11), ו (5), ם (final mem -> 12)
      const result = renderWordMandala(["שלום"]);
      const poly = result.polygons[0]!;
      expect(poly.points.length).toBe(4);

      const vMem = result.vertices[12]!;
      expect(poly.points[3]!.x).toBe(vMem.x);
      expect(poly.points[3]!.y).toBe(vMem.y);
    });
  });

  describe("Scenario 3: Multi-Word Overlay", () => {
    it("renders multiple words as distinct polygon layers inscribed in mandala", () => {
      const words = ["אמת", "שלום", "בראשית"];
      const result = renderWordMandala(words);

      expect(result.polygons.length).toBe(3);
      expect(result.polygons[0]!.word).toBe("אמת");
      expect(result.polygons[1]!.word).toBe("שלום");
      expect(result.polygons[2]!.word).toBe("בראשית");

      // Verify all 3 polygon elements appear in the SVG markup
      const polygonCount = (result.svg.match(/<polygon/g) ?? []).length;
      expect(polygonCount).toBe(3);
    });
  });

  describe("Scenario 4: Numerical Input Support in Ring Z/22Z", () => {
    it("maps 1D numerical vectors modulo 22 to letter vertices", () => {
      const numericalVectors = [
        [0, 12, 21],
        [21, 0, 1],
      ];
      const result = renderWordMandala(numericalVectors);

      expect(result.polygons.length).toBe(2);

      // First vector: 0, 12, 21
      expect(result.polygons[0]!.points[0]!.x).toBe(result.vertices[0]!.x);
      expect(result.polygons[0]!.points[1]!.x).toBe(result.vertices[12]!.x);
      expect(result.polygons[0]!.points[2]!.x).toBe(result.vertices[21]!.x);

      // Second vector: 21, 0, 1
      expect(result.polygons[1]!.points[0]!.x).toBe(result.vertices[21]!.x);
      expect(result.polygons[1]!.points[1]!.x).toBe(result.vertices[0]!.x);
      expect(result.polygons[1]!.points[2]!.x).toBe(result.vertices[1]!.x);
    });

    it("safely handles negative numbers and numbers >= 22 using modular arithmetic", () => {
      const result = renderWordMandala([[-1, 22, 43]]);
      expect(result.polygons.length).toBe(1);

      // -1 mod 22 = 21 (Tav)
      // 22 mod 22 = 0 (Alef)
      // 43 mod 22 = 21 (Tav)
      const poly = result.polygons[0]!;
      expect(poly.points[0]!.x).toBe(result.vertices[21]!.x);
      expect(poly.points[1]!.x).toBe(result.vertices[0]!.x);
      expect(poly.points[2]!.x).toBe(result.vertices[21]!.x);
    });
  });

  describe("Scenario 5: Valid Standalone SVG Markup", () => {
    it("emits valid SVG XML starting with <svg containing polygon, circle, and text tags", () => {
      const result = renderWordMandala(["שלום"]);

      expect(result.svg.startsWith("<svg")).toBe(true);
      expect(result.svg.endsWith("</svg>")).toBe(true);
      expect(result.svg).toContain("<polygon");
      expect(result.svg).toContain("<circle");
      expect(result.svg).toContain("<text");

      // Verify Hebrew letters appear in the text nodes
      expect(result.svg).toContain("א");
      expect(result.svg).toContain("ת");
    });
  });

  describe("Scenario 6: Custom Configuration", () => {
    it("applies custom canvas dimensions, radius, colors, and suppresses labels when requested", () => {
      const result = renderWordMandala(["אמת"], {
        radius: 150,
        width: 600,
        height: 600,
        strokeColor: "#FF0055",
        fillColor: "rgba(255, 0, 85, 0.2)",
        strokeWidth: 4,
        showLabels: false,
      });

      expect(result.dimensions.width).toBe(600);
      expect(result.dimensions.height).toBe(600);
      expect(result.svg).toContain('viewBox="0 0 600 600"');
      expect(result.svg).toContain('stroke="#FF0055"');
      expect(result.svg).toContain('stroke-width="4"');
      expect(result.svg).toContain('fill="rgba(255, 0, 85, 0.2)"');

      // Labels should be omitted
      expect(result.svg).not.toContain("<text");
    });
  });

  describe("Scenario 7: DevEx Inspection Diagnostics", () => {
    it("provides human-readable toString() summary and toJSON() snapshot", () => {
      const words = ["אמת", "שלום", "בראשית"];
      const result = renderWordMandala(words);

      expect(result.toString()).toBe("MandalaSvgResult(3 polygons, 22 vertices, 500x500px)");

      const json = result.toJSON();
      expect(json.svg).toBe(result.svg);
      expect(json.vertices).toEqual(result.vertices as unknown as Record<string, unknown>[]);
      expect(json.polygons).toEqual(result.polygons as unknown as Record<string, unknown>[]);
      expect(json.dimensions).toEqual({ width: 500, height: 500 });
    });
  });

  describe("Legacy Visualizer Plugin Compatibility", () => {
    const context: VisualizerRenderContext = {
      containerId: "test_mandala",
      width: 400,
      height: 400,
      theme: "dark",
    };

    it("identifies supported point payload structures", () => {
      expect(wordPolygonPlugin.canHandle([{ x: 0, y: 1 }, { x: 2, y: 3 }])).toBe(true);
      expect(wordPolygonPlugin.canHandle({ points: [{ x: 0, y: 1 }, { x: 2, y: 3 }], matrix: [] })).toBe(true);
      expect(wordPolygonPlugin.canHandle("invalid")).toBe(false);
    });

    it("emits valid Two.js client script", () => {
      const script = wordPolygonPlugin.renderClientScript([{ x: 0, y: 0 }, { x: 10, y: 10 }], context);
      expect(script).toContain("new Two");
      expect(script).toContain("test_mandala");
      expect(script).toContain("two.makePath");
      expect(script).toContain("two.update");
    });
  });
});
