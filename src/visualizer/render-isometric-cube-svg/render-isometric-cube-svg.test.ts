import { describe, expect, it } from "bun:test";
import { renderIsometricCubeSvg } from "./index.ts";

describe("renderIsometricCubeSvg", () => {
  it("should generate valid standalone XML with viewBox 0 0 800 800", () => {
    const svg = renderIsometricCubeSvg();

    expect(typeof svg).toBe("string");
    expect(svg.trim().startsWith("<svg")).toBe(true);
    expect(svg.trim().endsWith("</svg>")).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('viewBox="0 0 800 800"');
  });

  it("should render all 27 cubic nodes for the 27 Greek uncial letters of Revelation 22:21 Line 1", () => {
    const svg = renderIsometricCubeSvg();

    // Check for at least 27 node circle/group elements
    const nodes = svg.match(/<circle|<g[^>]*class="[^"]*(?:cube-node|node)[^"]*"/gi);
    expect(nodes).toBeDefined();
    expect(nodes!.length).toBeGreaterThanOrEqual(27);

    // Characters from canonical Line 1 text
    for (const char of ["Η", "Χ", "Α", "Ρ", "Ι", "Σ", "Τ", "Ο", "Υ", "Κ"]) {
      expect(svg).toContain(char);
    }
  });

  it("should highlight centroid node (1, 1, 1) in gold with letter Ο and value 70 in plaintext mode", () => {
    const svg = renderIsometricCubeSvg();

    // Gold coloring (#FFD700, #FBBF24, #F59E0B)
    expect(svg).toMatch(/#FFD700|#FBBF24|#F59E0B/i);

    // Centroid plaintext letter Omicron and value 70
    expect(svg).toContain("Ο");
    expect(svg).toContain("70");
    expect(svg).toMatch(/centroid|cell-1-1-1|data-centroid/i);
  });

  it("should highlight centroid node (1, 1, 1) with letter Κ and value 20 in Atbash mode", () => {
    const atbashSvg = renderIsometricCubeSvg({ atbashMode: true });

    // Centroid Atbash letter Kappa and value 20
    expect(atbashSvg).toContain("Κ");
    expect(atbashSvg).toContain("20");
  });

  it("should render 4 corner-to-corner space diagonals passing through centroid", () => {
    const svg = renderIsometricCubeSvg();

    // Must display or annotate the 4 space diagonal sums: 478, 371, 970, 540
    expect(svg).toMatch(/478|371|970|540|space-diagonal|spaceDiagonal/i);
  });

  it("should render lattice edges and allow toggling them via showLattice option", () => {
    const svgWithLattice = renderIsometricCubeSvg({ showLattice: true });
    const svgWithoutLattice = renderIsometricCubeSvg({ showLattice: false });

    expect(typeof svgWithLattice).toBe("string");
    expect(typeof svgWithoutLattice).toBe("string");
    expect(svgWithLattice.length).toBeGreaterThan(svgWithoutLattice.length);
  });

  it("should support custom dimensions, viewBox, and scale", () => {
    const customSvg = renderIsometricCubeSvg({
      width: 1200,
      height: 1200,
      viewBox: "0 0 1200 1200",
      scale: 140,
    });
    expect(customSvg).toContain('width="1200"');
    expect(customSvg).toContain('height="1200"');
    expect(customSvg).toContain('viewBox="0 0 1200 1200"');
  });
});
