import { describe, it, expect } from "bun:test";
import { numericMatrixPlugin } from "./numeric-matrix.ts";
import type { VisualizerRenderContext } from "../../types.ts";

describe("numeric-matrix Plugin (FaaC Quad)", () => {
  const context: VisualizerRenderContext = {
    containerId: "test_matrix",
    width: 400,
    height: 400,
    theme: "dark",
  };

  it("handles valid matrix inputs", () => {
    expect(numericMatrixPlugin.canHandle([[10, 20], [30, 40]])).toBe(true);
    expect(numericMatrixPlugin.canHandle({ matrix: [[1, 2]], points: [] })).toBe(true);
    expect(numericMatrixPlugin.canHandle(null)).toBe(false);
  });

  it("emits Plotly heatmap client script", () => {
    const script = numericMatrixPlugin.renderClientScript([[1, 2], [3, 4]], context);
    expect(script).toContain("Plotly.newPlot");
    expect(script).toContain("test_matrix");
    expect(script).toContain("Viridis");
  });
});
