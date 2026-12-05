import { describe, expect, it } from "bun:test";
import { renderKeystoneSvg } from "./index.ts";

describe("renderKeystoneSvg", () => {
  it("should generate valid standalone XML starting with <svg and ending with </svg>", () => {
    const svg = renderKeystoneSvg();

    expect(typeof svg).toBe("string");
    expect(svg.trim().startsWith("<svg")).toBe(true);
    expect(svg.trim().endsWith("</svg>")).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  });

  it("should render default viewBox 0 0 800 800 and support custom viewBox and dimensions", () => {
    const defaultSvg = renderKeystoneSvg();
    expect(defaultSvg).toContain('viewBox="0 0 800 800"');

    const customSvg = renderKeystoneSvg({ width: 1000, height: 1000, viewBox: "0 0 1000 1000" });
    expect(customSvg).toContain('viewBox="0 0 1000 1000"');
    expect(customSvg).toContain('width="1000"');
    expect(customSvg).toContain('height="1000"');
  });

  it("should render 16 distinct matrix cells containing the 16 Hebrew characters of Revelation 22:21 Line 2", () => {
    const svg = renderKeystoneSvg();

    // Check for 16 cell elements
    const cellMatches = svg.match(/<rect[^>]*class="[^"]*cell[^"]*"|<rect[^>]*data-cell/gi) || svg.match(/<rect/gi);
    expect(cellMatches).toBeDefined();
    expect(cellMatches!.length).toBeGreaterThanOrEqual(16);

    // All canonical characters from Line 2 matrix
    for (const char of ["ף", "ז", "ת", "נ", "מ", "א", "פ", "ם", "ר"]) {
      expect(svg).toContain(char);
    }
  });

  it("should illuminate Keystone cell at (0, 2) with Tav ת, 400, Paleo cross mark, and gold/purple styling", () => {
    const svg = renderKeystoneSvg();

    expect(svg).toContain("ת");
    expect(svg).toContain("400");

    // Keystone styling: purple/gold palette (#7C3AED, #6B21A8, #F59E0B, #FFD700, #FBBF24)
    expect(svg).toMatch(/#7C3AED|#6B21A8|#F59E0B|#FFD700|#FBBF24/i);

    // Marker or class identifying Keystone cell
    expect(svg).toMatch(/keystone|cell-0-2|data-keystone/i);

    // Paleo-Hebrew tau cross mark (+) representation
    expect(svg).toMatch(/\+|cross|line|path/i);
  });

  it("should color-code 12 outer wall cells in Amber #D97706 and 4 inner sanctuary cells in Blue #2563EB in Temple Mode", () => {
    const templeSvg = renderKeystoneSvg({ templeMode: true });

    // Amber #D97706 for outer wall (12 gates)
    expect(templeSvg).toContain("#D97706");

    // Blue #2563EB for inner sanctuary (Holy of Holies)
    expect(templeSvg).toContain("#2563EB");

    // Verifies temple decomposition sums in annotations/legend
    expect(templeSvg).toContain("3174");
    expect(templeSvg).toContain("742");
    expect(templeSvg).toContain("3916");
  });

  it("should render covenant word ray-tracing overlays when showRays option is enabled", () => {
    const raySvg = renderKeystoneSvg({ showRays: true });

    // Contains ray overlay lines or paths
    const linesOrPaths = raySvg.match(/<line|<path/gi);
    expect(linesOrPaths).toBeDefined();
    expect(linesOrPaths!.length).toBeGreaterThan(16);

    // Contains canonical covenant word references
    expect(raySvg).toMatch(/פתר|מפת|פאת|נתז|תרפא|מתת|תת|ray/i);
  });

  it("should support custom matrix input and preserve geometry rendering", () => {
    const customMatrix: string[][] = [
      ["A", "B", "C", "D"],
      ["E", "F", "G", "H"],
      ["I", "J", "K", "L"],
      ["M", "N", "O", "P"]
    ];
    const svg = renderKeystoneSvg({ matrix: customMatrix });
    expect(svg).toContain("A");
    expect(svg).toContain("P");
    expect(svg.trim().startsWith("<svg")).toBe(true);
  });
});
