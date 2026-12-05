import { describe, it, expect } from "bun:test";
import {
  calculatePowerPoints,
  renderFractalViewer,
  mod22,
  ruleOfThirdsFractalPlugin,
  calculateFocalPowerPoints,
} from "./rule-of-thirds-fractal.ts";
import type { PowerPointCoordinate, FractalRenderResult } from "./rule-of-thirds-fractal.types.ts";
import type { VisualizerRenderContext } from "../../types.ts";

describe("TB-127 Rule of Thirds Fractal Visualizer Quad (FaaC)", () => {
  // Test fixture matrices
  const matrix3x3: readonly (readonly number[])[] = [
    [10, 20, 30],
    [40, 50, 60],
    [70, 80, 90],
  ];

  const matrix9x9: readonly (readonly number[])[] = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) => (r * 9 + c) % 22)
  );

  describe("Scenario 1: Power Point Calculation for 3x3 Matrix", () => {
    it("returns 4 focal power points at (1,1), (1,2), (2,1), (2,2) with values and labels", () => {
      const powerPoints = calculatePowerPoints(matrix3x3);

      expect(powerPoints.length).toBe(4);
      expect(Object.isFrozen(powerPoints)).toBe(true);

      // Top-Left: (1, 1) -> value 50
      const tl = powerPoints[0]!;
      expect(tl.row).toBe(1);
      expect(tl.col).toBe(1);
      expect(tl.value).toBe(50);
      expect(tl.label).toBe("Top-Left Power Point");
      expect(Object.isFrozen(tl)).toBe(true);

      // Top-Right: (1, 2) -> value 60
      const tr = powerPoints[1]!;
      expect(tr.row).toBe(1);
      expect(tr.col).toBe(2);
      expect(tr.value).toBe(60);
      expect(tr.label).toBe("Top-Right Power Point");
      expect(Object.isFrozen(tr)).toBe(true);

      // Bottom-Left: (2, 1) -> value 80
      const bl = powerPoints[2]!;
      expect(bl.row).toBe(2);
      expect(bl.col).toBe(1);
      expect(bl.value).toBe(80);
      expect(bl.label).toBe("Bottom-Left Power Point");
      expect(Object.isFrozen(bl)).toBe(true);

      // Bottom-Right: (2, 2) -> value 90
      const br = powerPoints[3]!;
      expect(br.row).toBe(2);
      expect(br.col).toBe(2);
      expect(br.value).toBe(90);
      expect(br.label).toBe("Bottom-Right Power Point");
      expect(Object.isFrozen(br)).toBe(true);
    });
  });

  describe("Scenario 2: Power Point Calculation for 9x9 Matrix", () => {
    it("calculates divisions at p1=3, p2=6 returning nodes at (3,3), (3,6), (6,3), (6,6)", () => {
      const powerPoints = calculatePowerPoints(matrix9x9);

      expect(powerPoints.length).toBe(4);

      // p1 = floor(9/3) = 3, p2 = floor(2*9/3) = 6
      expect(powerPoints[0]!.row).toBe(3);
      expect(powerPoints[0]!.col).toBe(3);
      expect(powerPoints[0]!.value).toBe((3 * 9 + 3) % 22);
      expect(powerPoints[0]!.label).toBe("Top-Left Power Point");

      expect(powerPoints[1]!.row).toBe(3);
      expect(powerPoints[1]!.col).toBe(6);
      expect(powerPoints[1]!.value).toBe((3 * 9 + 6) % 22);
      expect(powerPoints[1]!.label).toBe("Top-Right Power Point");

      expect(powerPoints[2]!.row).toBe(6);
      expect(powerPoints[2]!.col).toBe(3);
      expect(powerPoints[2]!.value).toBe((6 * 9 + 3) % 22);
      expect(powerPoints[2]!.label).toBe("Bottom-Left Power Point");

      expect(powerPoints[3]!.row).toBe(6);
      expect(powerPoints[3]!.col).toBe(6);
      expect(powerPoints[3]!.value).toBe((6 * 9 + 6) % 22);
      expect(powerPoints[3]!.label).toBe("Bottom-Right Power Point");
    });
  });

  describe("Scenario 3: Valid Headless SVG Generation", () => {
    it("generates valid standalone SVG XML markup with default 40px cell sizing", () => {
      const result = renderFractalViewer(matrix3x3);

      expect(result.svg.startsWith("<svg")).toBe(true);
      expect(result.svg.endsWith("</svg>")).toBe(true);
      expect(result.svg).toContain('xmlns="http://www.w3.org/2000/svg"');

      // 3 cells * 40px = 120px
      expect(result.dimensions.width).toBe(120);
      expect(result.dimensions.height).toBe(120);
      expect(result.svg).toContain('width="120"');
      expect(result.svg).toContain('height="120"');
      expect(result.svg).toContain('viewBox="0 0 120 120"');

      expect(result.powerPoints.length).toBe(4);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.dimensions)).toBe(true);
    });
  });

  describe("Scenario 4: Rule of Thirds Line Highlighting", () => {
    it("renders partition lines demarcating matrix thirds at x=40, x=80, y=40, y=80", () => {
      const result = renderFractalViewer(matrix3x3, { cellSize: 40 });
      const svg = result.svg;

      // Vertical thirds
      expect(svg).toMatch(/<line[^>]*x1="40"[^>]*x2="40"/);
      expect(svg).toMatch(/<line[^>]*x1="80"[^>]*x2="80"/);

      // Horizontal thirds
      expect(svg).toMatch(/<line[^>]*y1="40"[^>]*y2="40"/);
      expect(svg).toMatch(/<line[^>]*y1="80"[^>]*y2="80"/);

      // Distinct styling class or attribute for third dividers
      expect(svg).toContain("rule-of-thirds-line");
    });
  });

  describe("Scenario 5: Focal Power Point Highlighting", () => {
    it("highlights power point cells with designated highlightColor fill or stroke", () => {
      const highlight = "#FFD700";
      const result = renderFractalViewer(matrix3x3, { highlightColor: highlight });
      const svg = result.svg;

      // Ensure highlightColor is applied
      expect(svg).toContain(highlight);

      // Check that power point cells have distinctive classes or attributes
      expect(svg).toContain("power-point-cell");

      // Verify power point coordinates (1,1), (1,2), (2,1), (2,2) are specifically highlighted
      for (const pt of result.powerPoints) {
        const x = pt.col * 40;
        const y = pt.row * 40;
        // Search for a rect at this coordinate possessing the highlight
        const pattern = new RegExp(
          `<rect[^>]*x="${x}"[^>]*y="${y}"[^>]*(fill="${highlight}"|stroke="${highlight}")`
        );
        expect(svg).toMatch(pattern);
      }
    });
  });

  describe("Scenario 6: Custom Styling Configuration", () => {
    it("applies custom cellSize, highlightColor, and omits values when showValues is false", () => {
      const result = renderFractalViewer(matrix3x3, {
        cellSize: 50,
        highlightColor: "#00FFCC",
        showValues: false,
      });

      // 3 * 50 = 150
      expect(result.dimensions.width).toBe(150);
      expect(result.dimensions.height).toBe(150);
      expect(result.svg).toContain('width="150"');
      expect(result.svg).toContain('height="150"');

      // Custom color applied
      expect(result.svg).toContain("#00FFCC");

      // Text elements omitted when showValues: false
      expect(result.svg).not.toContain("<text");
    });

    it("renders text elements with cell values when showValues is true", () => {
      const result = renderFractalViewer(matrix3x3, {
        cellSize: 40,
        showValues: true,
      });

      expect(result.svg).toContain("<text");
      expect(result.svg).toContain(">50<");
      expect(result.svg).toContain(">60<");
      expect(result.svg).toContain(">80<");
      expect(result.svg).toContain(">90<");
    });
  });

  describe("Scenario 7: DevEx Inspection Methods", () => {
    it("produces clean diagnostic summary via toString()", () => {
      const result = renderFractalViewer(matrix3x3, { cellSize: 40 });
      const str = result.toString();

      expect(str).toBe("FractalRenderResult(3x3, 4 power points, 120x120px)");

      const result9 = renderFractalViewer(matrix9x9, { cellSize: 45 });
      expect(result9.toString()).toBe("FractalRenderResult(9x9, 4 power points, 405x405px)");
    });

    it("produces JSON-serializable snapshot via toJSON()", () => {
      const result = renderFractalViewer(matrix3x3);
      const json = result.toJSON();

      expect(json).toBeDefined();
      expect(json.svg).toBe(result.svg);
      expect(Array.isArray(json.powerPoints)).toBe(true);
      expect(json.dimensions).toEqual({ width: 120, height: 120 });

      // Ensure serializable to valid JSON string
      const serialized = JSON.stringify(json);
      expect(serialized).toContain("dimensions");
      const parsed = JSON.parse(serialized) as Record<string, unknown>;
      expect(parsed.dimensions).toEqual({ width: 120, height: 120 });
    });
  });

  describe("Mathematical Ring Preservation & Helper Invariants", () => {
    it("preserves canonical residues in Hebrew Ring Z/22Z via mod22", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-25)).toBe(19);
    });

    it("handles matrices smaller than 3x3 gracefully", () => {
      const smallMatrix = [
        [1, 2],
        [3, 4],
      ];
      const pts = calculatePowerPoints(smallMatrix);
      expect(pts.length).toBe(0);
      expect(Object.isFrozen(pts)).toBe(true);

      const res = renderFractalViewer(smallMatrix);
      expect(res.powerPoints.length).toBe(0);
      expect(res.dimensions.width).toBe(80);
      expect(res.dimensions.height).toBe(80);
    });
  });

  describe("Backward Compatibility: Plugin & Legacy APIs", () => {
    const context: VisualizerRenderContext = {
      containerId: "test_fractal_thirds",
      width: 600,
      height: 600,
      theme: "dark",
    };

    it("calculates focal power points with pixel coordinates", () => {
      const pts = calculateFocalPowerPoints(3, 300, 300);
      expect(pts.length).toBe(4);
      expect(pts[0]!.colIndex).toBe(1);
      expect(pts[0]!.rowIndex).toBe(1);
      expect(pts[3]!.colIndex).toBe(2);
      expect(pts[3]!.rowIndex).toBe(2);
    });

    it("implements VisualizerPlugin contract cleanly", () => {
      expect(ruleOfThirdsFractalPlugin.id).toBe("rule-of-thirds");
      expect(ruleOfThirdsFractalPlugin.canHandle(matrix3x3)).toBe(true);
      expect(ruleOfThirdsFractalPlugin.canHandle("invalid")).toBe(false);

      const script = ruleOfThirdsFractalPlugin.renderClientScript(matrix3x3, context);
      expect(script).toContain("test_fractal_thirds");
      expect(script).toContain("createGuideline");
    });
  });
});
