import { describe, it, expect } from "bun:test";
import { compositeVisualizerPlugin } from "./composite-visualizer.ts";
import type { VisualizerRenderContext, CipherGeometry } from "../../types.ts";

describe("composite-visualizer Plugin (FaaC Quad)", () => {
  const context: VisualizerRenderContext = {
    containerId: "test_composite",
    width: 900,
    height: 450,
    theme: "dark",
  };

  const sampleGeo: CipherGeometry = {
    points: [{ x: 0, y: 0 }, { x: 10, y: 10 }],
    matrix: [[1, 2], [3, 4]],
  };

  it("handles full CipherGeometry objects", () => {
    expect(compositeVisualizerPlugin.canHandle(sampleGeo)).toBe(true);
    expect(compositeVisualizerPlugin.canHandle({ matrix: [[1]] })).toBe(false);
  });

  it("emits dual panel HTML markup with Chladni and Two.js scripts", () => {
    const script = compositeVisualizerPlugin.renderClientScript(sampleGeo, context);
    expect(script).toContain("test_composite_cymatics");
    expect(script).toContain("test_composite_polygon");
    expect(script).toContain("Plotly.newPlot");
    expect(script).toContain("new Two");
  });
});
