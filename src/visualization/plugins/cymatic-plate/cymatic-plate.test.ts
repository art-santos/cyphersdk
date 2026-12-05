import { describe, it, expect } from "bun:test";
import {
  deriveChladniParameters,
  renderCymaticPlate,
  cymaticPlatePlugin,
} from "./cymatic-plate.ts";
import type {
  ChladniParameters,
  CymaticRenderResult,
  PlotlyContourData,
} from "./cymatic-plate.types.ts";
import type { VisualizerRenderContext } from "../../types.ts";

describe("TB-128 Headless Cymatic Chladni Resonance Plate Quad (FaaC)", () => {
  // Canonical 4x4 Associative Magic Matrix from context.md
  const matrix4x4: readonly (readonly number[])[] = [
    [1, 14, 14, 4],
    [11, 7, 6, 9],
    [8, 10, 10, 5],
    [13, 2, 3, 15],
  ];

  const asymmetricMatrix: readonly (readonly number[])[] = [
    [3, 7],
    [5, 9],
  ];

  describe("Scenario 1: Chladni Parameter Derivation", () => {
    it("respects Ring Z/22Z periodicity for amplitudes a and b", () => {
      // Adding 44 (2 * 22) to matrix elements preserves cos and sin phase
      const shiftedMatrix: readonly (readonly number[])[] = [
        [1 + 44, 14, 14, 4],
        [11, 7, 6, 9],
        [8, 10, 10, 5],
        [13, 2, 3, 15],
      ];
      const baseParams = deriveChladniParameters(matrix4x4, 50);
      const shiftedParams = deriveChladniParameters(shiftedMatrix, 50);

      expect(shiftedParams.a).toBeCloseTo(baseParams.a, 8);
      expect(shiftedParams.b).toBeCloseTo(baseParams.b, 8);
    });

    it("derives exact harmonic modes and trigonometric amplitudes for 4x4 matrix", () => {
      // Row sum = 33, Col sum = 33, Grand Total = 132
      const params: ChladniParameters = deriveChladniParameters(matrix4x4, 50);

      // n = (33 mod 7) + 1 = 5 + 1 = 6
      expect(params.n).toBe(6);
      // m = (33 mod 7) + 1 = 5 + 1 = 6
      expect(params.m).toBe(6);
      // a = cos(132 * pi / 22) = cos(6 * pi) = 1
      expect(params.a).toBeCloseTo(1, 8);
      // b = sin(132 * pi / 22) = sin(6 * pi) = 0
      expect(params.b).toBeCloseTo(0, 8);
      expect(params.resolution).toBe(50);
      expect(Object.isFrozen(params)).toBe(true);
    });

    it("derives distinct modes m and n for asymmetric matrix within bounds [1, 7]", () => {
      // Row 0 sum = 10, Col 0 sum = 8, Grand total = 24
      const params = deriveChladniParameters(asymmetricMatrix);

      // n = (10 mod 7) + 1 = 3 + 1 = 4
      expect(params.n).toBe(4);
      // m = (8 mod 7) + 1 = 1 + 1 = 2
      expect(params.m).toBe(2);
      expect(params.m).toBeGreaterThanOrEqual(1);
      expect(params.m).toBeLessThanOrEqual(7);
      expect(params.n).toBeGreaterThanOrEqual(1);
      expect(params.n).toBeLessThanOrEqual(7);

      const expectedA = Math.cos((24 * Math.PI) / 22);
      const expectedB = Math.sin((24 * Math.PI) / 22);
      expect(params.a).toBeCloseTo(expectedA, 8);
      expect(params.b).toBeCloseTo(expectedB, 8);
      expect(params.a).toBeGreaterThanOrEqual(-1);
      expect(params.a).toBeLessThanOrEqual(1);
      expect(params.b).toBeGreaterThanOrEqual(-1);
      expect(params.b).toBeLessThanOrEqual(1);
    });

    it("handles empty matrix gracefully with default modes", () => {
      const emptyParams = deriveChladniParameters([]);
      expect(emptyParams.m).toBe(1);
      expect(emptyParams.n).toBe(1);
      expect(emptyParams.a).toBe(1);
      expect(emptyParams.b).toBe(0);
      expect(emptyParams.resolution).toBe(50);
    });
  });

  describe("Scenario 2: Grid Resolution and Coordinate Symmetry", () => {
    it("generates exact 50x50 contour grid with coordinates spanning [0, 1]", () => {
      const result: CymaticRenderResult = renderCymaticPlate(matrix4x4, { resolution: 50 });

      expect(result.plotlyData.length).toBe(1);
      const contour: PlotlyContourData = result.plotlyData[0]!;

      expect(contour.type).toBe("contour");
      expect(contour.z.length).toBe(50);
      expect(contour.z[0]!.length).toBe(50);
      expect(contour.x.length).toBe(50);
      expect(contour.y.length).toBe(50);

      // Coordinate span assertions: [0, 1]
      expect(contour.x[0]).toBe(0);
      expect(contour.x[49]).toBe(1);
      expect(contour.y[0]).toBe(0);
      expect(contour.y[49]).toBe(1);
    });

    it("scales correctly to custom resolution 60x60", () => {
      const result = renderCymaticPlate(matrix4x4, { resolution: 60 });
      const contour = result.plotlyData[0]!;

      expect(contour.z.length).toBe(60);
      expect(contour.z[0]!.length).toBe(60);
      expect(contour.x.length).toBe(60);
      expect(contour.y.length).toBe(60);
      expect(contour.x[59]).toBe(1);
      expect(contour.y[59]).toBe(1);
    });
  });

  describe("Scenario 3: Zero Energy Nodal Curve Detection", () => {
    it("identifies stationary zero-amplitude nodal lines (|z| < 0.05)", () => {
      const result = renderCymaticPlate(matrix4x4, { resolution: 50 });
      const zGrid = result.plotlyData[0]!.z;

      let nodalPointCount = 0;
      let totalPointCount = 0;

      for (let r = 0; r < zGrid.length; r++) {
        const row = zGrid[r]!;
        for (let c = 0; c < row.length; c++) {
          totalPointCount++;
          if (Math.abs(row[c]!) < 0.05) {
            nodalPointCount++;
          }
        }
      }

      // Assert nodal points exist where stationary sand accumulates
      expect(nodalPointCount).toBeGreaterThan(0);
      expect(nodalPointCount).toBeLessThan(totalPointCount);
    });

    it("satisfies Chladni boundary conditions where w(x, y) = 0 along plate edges", () => {
      const result = renderCymaticPlate(matrix4x4, { resolution: 50 });
      const zGrid = result.plotlyData[0]!.z;

      // Bottom edge y=0 (row 0)
      for (let c = 0; c < 50; c++) {
        expect(Math.abs(zGrid[0]![c]!)).toBeLessThan(1e-10);
      }
      // Top edge y=1 (row 49)
      for (let c = 0; c < 50; c++) {
        expect(Math.abs(zGrid[49]![c]!)).toBeLessThan(1e-10);
      }
      // Left edge x=0
      for (let r = 0; r < 50; r++) {
        expect(Math.abs(zGrid[r]![0]!)).toBeLessThan(1e-10);
      }
      // Right edge x=1
      for (let r = 0; r < 50; r++) {
        expect(Math.abs(zGrid[r]![49]!)).toBeLessThan(1e-10);
      }
    });
  });

  describe("Scenario 4: Standalone HTML Embedding", () => {
    it("generates complete offline HTML with zero external CDN URLs", () => {
      const result = renderCymaticPlate(matrix4x4, {
        title: "4x4 Seal Chladni Resonance",
      });

      expect(result.html.includes("<!DOCTYPE html>")).toBe(true);
      expect(result.html.includes("<div id=\"plot\">")).toBe(true);
      expect(result.html.includes("4x4 Seal Chladni Resonance")).toBe(true);
      expect(result.html.includes("Plotly.newPlot")).toBe(true);

      // Offline Purity Law: zero CDN script URLs
      expect(result.html.includes("http://")).toBe(false);
      expect(result.html.includes("https://")).toBe(false);
      expect(result.html.includes("//cdn.")).toBe(false);
    });
  });

  describe("Scenario 5: Custom Configuration", () => {
    it("applies custom colorScale, title, and resolution", () => {
      const result = renderCymaticPlate(matrix4x4, {
        colorScale: "Electric",
        title: "Custom Seal Spectrum",
        resolution: 40,
      });

      const contour = result.plotlyData[0]!;
      expect(contour.colorscale).toBe("Electric");
      expect(result.parameters.resolution).toBe(40);
      expect(contour.z.length).toBe(40);
      expect(result.html.includes("Custom Seal Spectrum")).toBe(true);
    });

    it("defaults to Viridis colorScale when unspecified", () => {
      const result = renderCymaticPlate(matrix4x4);
      expect(result.plotlyData[0]!.colorscale).toBe("Viridis");
    });
  });

  describe("Scenario 6: Defensive Freezing and Immutability", () => {
    it("deeply freezes the result payload without mutating input matrix", () => {
      const inputMatrix = [
        [1, 14, 14, 4],
        [11, 7, 6, 9],
        [8, 10, 10, 5],
        [13, 2, 3, 15],
      ];
      const clone = inputMatrix.map((r) => [...r]);

      const result = renderCymaticPlate(inputMatrix);

      // Input matrix unchanged
      expect(inputMatrix).toEqual(clone);

      // Deep immutability checks
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.parameters)).toBe(true);
      expect(Object.isFrozen(result.plotlyData)).toBe(true);
      expect(Object.isFrozen(result.plotlyData[0])).toBe(true);
      expect(Object.isFrozen(result.plotlyData[0]!.z)).toBe(true);
      expect(Object.isFrozen(result.plotlyData[0]!.z[0])).toBe(true);
      expect(Object.isFrozen(result.plotlyData[0]!.x)).toBe(true);
      expect(Object.isFrozen(result.plotlyData[0]!.y)).toBe(true);
    });
  });

  describe("Scenario 7: DevEx Inspection Diagnostics", () => {
    it("formats clean diagnostic string summary via toString()", () => {
      const result = renderCymaticPlate(matrix4x4, { resolution: 60 });
      // Mode for 4x4 matrix is 6x6, res is 60x60
      expect(result.toString()).toBe("CymaticRenderResult(mode: 6x6, res: 60x60)");
    });

    it("produces serializable JSON snapshot via toJSON()", () => {
      const result = renderCymaticPlate(matrix4x4, { resolution: 30 });
      const json = result.toJSON();

      expect(typeof json).toBe("object");
      expect(json).not.toBeNull();
      expect("parameters" in json).toBe(true);
      expect("plotlyData" in json).toBe(true);
      expect("html" in json).toBe(true);

      const jsonString = JSON.stringify(json);
      expect(typeof jsonString).toBe("string");
      expect(jsonString.length).toBeGreaterThan(100);
    });
  });

  describe("Backward Compatibility: VisualizerPlugin Contract", () => {
    const context: VisualizerRenderContext = {
      containerId: "test_chladni",
      width: 400,
      height: 400,
      theme: "dark",
    };

    it("identifies supported matrix payloads", () => {
      expect(cymaticPlatePlugin.canHandle([[1, 2], [3, 4]])).toBe(true);
      expect(cymaticPlatePlugin.canHandle({ matrix: [[1, 2], [3, 4]], points: [] })).toBe(true);
      expect(cymaticPlatePlugin.canHandle("invalid")).toBe(false);
      expect(cymaticPlatePlugin.canHandle([])).toBe(false);
    });

    it("emits valid Plotly contour client script", () => {
      const script = cymaticPlatePlugin.renderClientScript([[1, 0], [0, 1]], context);
      expect(script).toContain("Plotly.newPlot");
      expect(script).toContain("test_chladni");
      expect(script).toContain("contour");
      expect(script).toContain("scaleanchor");
    });
  });
});
