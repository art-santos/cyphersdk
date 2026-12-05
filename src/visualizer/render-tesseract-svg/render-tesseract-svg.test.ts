import { describe, expect, it } from "bun:test";
import { renderTesseractSvg } from "./index.ts";

describe("renderTesseractSvg", () => {
  it("should generate valid standalone XML starting with <svg and ending with </svg>", () => {
    const svg = renderTesseractSvg();

    expect(typeof svg).toBe("string");
    expect(svg.trim().startsWith("<svg")).toBe(true);
    expect(svg.trim().endsWith("</svg>")).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  });

  it("should render default viewBox 0 0 800 800 and support custom viewBox and dimensions", () => {
    const defaultSvg = renderTesseractSvg();
    expect(defaultSvg).toContain('viewBox="0 0 800 800"');

    const customSvg = renderTesseractSvg({ width: 1000, height: 1000, viewBox: "0 0 1000 1000" });
    expect(customSvg).toContain('viewBox="0 0 1000 1000"');
    expect(customSvg).toContain('width="1000"');
    expect(customSvg).toContain('height="1000"');
  });

  it("should render 16 distinct vertex elements containing the 16 Hebrew characters of Revelation 22:21 Line 2", () => {
    const svg = renderTesseractSvg();

    // Check for 16 vertex group or circle elements
    const vertexMatches = svg.match(/<g[^>]*class="[^"]*tesseract-vertex[^"]*"/gi);
    expect(vertexMatches).toBeDefined();
    expect(vertexMatches!.length).toBe(16);

    // Characters from canonical Line 2 matrix
    for (const char of ["ף", "ז", "ת", "נ", "מ", "א", "פ", "ם", "ר"]) {
      expect(svg).toContain(char);
    }
  });

  it("should render 32 edges of the 4D hypercube connecting Hamming distance 1 vertex pairs", () => {
    const svg = renderTesseractSvg();

    // Check for 32 edge lines
    const edgeMatches = svg.match(/<line[^>]*class="[^"]*tesseract-edge[^"]*"/gi);
    expect(edgeMatches).toBeDefined();
    expect(edgeMatches!.length).toBe(32);

    // Dimension color coding
    expect(svg).toMatch(/#38BDF8/i); // W dimension
    expect(svg).toMatch(/#10B981/i); // Z dimension
    expect(svg).toMatch(/#F59E0B/i); // Y dimension
    expect(svg).toMatch(/#EF4444/i); // X dimension
  });

  it("should illuminate Keystone Tav at index 2 (0,0,1,0) with Tav ת, 400, Paleo cross mark, and gold/purple styling", () => {
    const svg = renderTesseractSvg();

    expect(svg).toContain("ת");
    expect(svg).toContain("400");

    // Keystone styling
    expect(svg).toMatch(/#7C3AED|#FFD700|#F59E0B/i);
    expect(svg).toMatch(/keystone|vertex-2|data-keystone/i);

    // Paleo-Hebrew tau cross mark (+)
    expect(svg).toMatch(/\+|cross/i);
  });

  it("should highlight the 4 Inner Sanctuary / Throne Room vertices (5, 6, 9, 10) in blue", () => {
    const svg = renderTesseractSvg();

    // Inner sanctuary blue / cyan highlights
    expect(svg).toMatch(/#2563EB|#38BDF8/i);
    expect(svg).toMatch(/throne|inner-sanctuary/i);
    expect(svg).toContain("vertex-5");
    expect(svg).toContain("vertex-6");
    expect(svg).toContain("vertex-9");
    expect(svg).toContain("vertex-10");
  });

  it("should render 4D Gray code Hamiltonian ribbon with invariant sum 3916 by default", () => {
    const svg = renderTesseractSvg();

    expect(svg).toMatch(/gray-code-ribbon|ribbon-path/i);
    expect(svg).toContain("3916");

    // Ribbon can be toggled off
    const svgNoRibbon = renderTesseractSvg({ showRibbon: false });
    expect(svgNoRibbon).not.toContain("gray-code-ribbon");
  });

  it("should allow toggling edges and vertices visibility", () => {
    const svgWithEdges = renderTesseractSvg({ showEdges: true });
    const svgNoEdges = renderTesseractSvg({ showEdges: false });

    expect(svgWithEdges).toContain("tesseract-edge");
    expect(svgNoEdges).not.toContain("tesseract-edge");

    const svgWithVertices = renderTesseractSvg({ showVertices: true });
    const svgNoVertices = renderTesseractSvg({ showVertices: false });

    expect(svgWithVertices).toContain("tesseract-vertex");
    expect(svgNoVertices).not.toContain("tesseract-vertex");
  });

  it("should support custom rotation angles and camera distance", () => {
    const defaultSvg = renderTesseractSvg();
    const rotatedSvg = renderTesseractSvg({
      rotationAngles: { xw: 0.5, yw: 0.3, zw: 0.2 },
      cameraDistance: 4.0,
    });

    expect(typeof rotatedSvg).toBe("string");
    expect(rotatedSvg.trim().startsWith("<svg")).toBe(true);
    expect(rotatedSvg).not.toEqual(defaultSvg);
  });

  it("should produce deterministic SVG output for repeated identical calls", () => {
    const svg1 = renderTesseractSvg({ scale: 115 });
    const svg2 = renderTesseractSvg({ scale: 115 });
    expect(svg1).toBe(svg2);
  });
});
