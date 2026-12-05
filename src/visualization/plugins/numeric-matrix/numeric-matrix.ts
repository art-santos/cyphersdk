import type { VisualizerPlugin, VisualizerRenderContext, CipherGeometry } from "../../types.ts";

function extractMatrix(data: unknown): readonly (readonly number[])[] | null {
  if (typeof data === "object" && data !== null) {
    if ("matrix" in data && Array.isArray((data as CipherGeometry).matrix)) {
      return (data as CipherGeometry).matrix;
    }
  }
  if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
    return data as readonly (readonly number[])[];
  }
  return null;
}

export const numericMatrixPlugin: VisualizerPlugin = {
  id: "matrix-heatmap",
  name: "Numeric Matrix Heatmap",
  description: "Renders cell numerical density and value distribution with interactive coordinates",
  requiredLibraries: ["plotly"],

  canHandle(data: unknown): boolean {
    return extractMatrix(data) !== null;
  },

  renderClientScript(data: unknown, context: VisualizerRenderContext): string {
    const matrix = extractMatrix(data);
    if (!matrix) return `console.error("Invalid matrix for Numeric Heatmap visualization");`;

    const isLight = context.theme === "light";
    const bg = isLight ? "#ffffff" : "#09090b";
    const fontColor = isLight ? "#18181b" : "#f4f4f5";

    return `
      (function() {
        var container = document.getElementById("${context.containerId}");
        if (!container) return;
        var matrixData = ${JSON.stringify(matrix)};

        var plotData = [{
          z: matrixData,
          type: 'heatmap',
          colorscale: 'Viridis',
          showscale: true,
          hoverongaps: false
        }];

        var layout = {
          width: ${context.width},
          height: ${context.height},
          margin: { l: 40, r: 20, t: 20, b: 40 },
          paper_bgcolor: '${bg}',
          plot_bgcolor: '${bg}',
          font: { color: '${fontColor}' }
        };

        var config = {
          responsive: false,
          displayModeBar: false
        };

        Plotly.newPlot("${context.containerId}", plotData, layout, config);
      })();
    `;
  },
};
