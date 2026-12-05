/**
 * Headless Cymatic Chladni Resonance Plate Quad Implementation.
 *
 * Mathematical Algorithm:
 * Ernst Chladni demonstrated that 2D vibrating plates produce stationary nodal curves
 * where sand grains settle at zero-amplitude equilibrium points ($w(x, y) = 0$).
 * In cryptographic matrix harmonics, matrix invariants (row sums, column sums, and grand totals)
 * map directly into modal parameters of the classical 2D Chladni wave equation:
 *
 * $$w(x, y) = a \sin(n \pi x) \sin(m \pi y) + b \sin(m \pi x) \sin(n \pi y)$$
 *
 * Modal Parameter Mapping:
 * - Vertical Harmonic Mode:   $$n = (\text{row\_sum} \pmod 7) + 1 \in [1, 7]$$
 * - Horizontal Harmonic Mode: $$m = (\text{col\_sum} \pmod 7) + 1 \in [1, 7]$$
 * - Horizontal Amplitude:     $$a = \cos(\text{grand\_total} \times \pi / 22) \in [-1, 1]$$
 * - Vertical Amplitude:       $$b = \sin(\text{grand\_total} \times \pi / 22) \in [-1, 1]$$
 *
 * Ring Z/22Z Preservation:
 * In Hebrew gematria matrix arithmetic, canonical residues satisfy:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Harmonic Parameter Derivation: $O(N \times M)$ for an $N \times M$ input matrix.
 * - Headless Wave Grid Computation: $O(R^2)$ where $R$ is calculation grid resolution.
 *
 * @module CymaticPlate
 */

import type {
  VisualizerPlugin,
  VisualizerRenderContext,
  CipherGeometry,
} from "../../types.ts";
import type {
  ChladniParameters,
  CymaticPlateConfig,
  PlotlyContourData,
  CymaticRenderResult,
} from "./cymatic-plate.types.ts";

/**
 * Preserves canonical residues in the Hebrew alphabet Ring Z/22Z.
 *
 * Mathematical Formula:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Guarantees that any integer gematria sum or matrix transformation wraps
 * deterministically into the range $[0..21]$.
 *
 * @param n - Any integer gematria or matrix residue.
 * @returns Non-negative canonical residue in $[0..21]$.
 */
function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Calculates non-negative Euclidean modulo 7.
 *
 * @param val - Integer value.
 * @returns Non-negative residue in $[0..6]$.
 */
function mod7(val: number): number {
  return ((val % 7) + 7) % 7;
}

/**
 * Derives physical Chladni wave parameters from matrix invariants.
 *
 * Mathematical Logic:
 * 1. Computes the primary row sum from row 0 (or fallback 0 for empty matrix).
 * 2. Computes the primary column sum from column 0 (or fallback 0 for empty matrix).
 * 3. Computes the grand total sum across all matrix elements.
 * 4. Determines harmonic modal frequencies:
 *    $$n = (row\_sum \pmod 7) + 1, \quad m = (col\_sum \pmod 7) + 1$$
 * 5. Determines orthogonal superposition amplitudes in Ring Z/22Z:
 *    $$a = \cos(grand\_total \times \pi / 22), \quad b = \sin(grand\_total \times \pi / 22)$$
 * 6. Returns a deeply frozen ChladniParameters record.
 *
 * @param matrix - 2D rectangular array of numbers.
 * @param resolution - Calculation grid resolution per axis (default: 50).
 * @returns Deeply frozen ChladniParameters.
 *
 * @example
 * ```typescript
 * const matrix = [
 *   [1, 14, 14, 4],
 *   [11, 7, 6, 9],
 *   [8, 10, 10, 5],
 *   [13, 2, 3, 15]
 * ];
 * const params = deriveChladniParameters(matrix, 50);
 * console.log(params.m, params.n); // 6, 6
 * console.log(params.a, params.b); // 1, 0
 * ```
 */
export function deriveChladniParameters(
  matrix: readonly (readonly number[])[],
  resolution: number = 50
): ChladniParameters {
  const safeRes = resolution > 0 ? Math.floor(resolution) : 50;

  if (!matrix || matrix.length === 0 || !matrix[0] || matrix[0].length === 0) {
    return Object.freeze({
      m: 1,
      n: 1,
      a: 1,
      b: 0,
      resolution: safeRes,
    });
  }

  const rowSum = matrix[0].reduce((acc, val) => acc + val, 0);
  const colSum = matrix.reduce((acc, row) => acc + (row[0] ?? 0), 0);
  const grandTotal = matrix.reduce(
    (sum, row) => sum + row.reduce((rSum, val) => rSum + val, 0),
    0
  );

  const n = mod7(rowSum) + 1;
  const m = mod7(colSum) + 1;
  const a = Math.cos((grandTotal * Math.PI) / 22);
  const b = Math.sin((grandTotal * Math.PI) / 22);

  return Object.freeze({
    m,
    n,
    a,
    b,
    resolution: safeRes,
  });
}

/**
 * Escapes unsafe characters for HTML text insertion.
 *
 * @param text - Raw text string.
 * @returns Sanitized HTML string.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Generates headless Plotly contour datasets and standalone offline HTML
 * simulating 2D Chladni sand resonance patterns.
 *
 * Mathematical Algorithm:
 * 1. Derives physical wave parameters $(m, n, a, b)$ from the input matrix invariants.
 * 2. Generates linear spatial coordinate vectors $x, y \in [0, 1]^R$.
 * 3. Evaluates standing wave superposition heights for each grid cell $(x_i, y_j)$:
 *    $$z_{j, i} = a \sin(n \pi x_i) \sin(m \pi y_j) + b \sin(m \pi x_i) \sin(n \pi y_j)$$
 * 4. Assembles a headless PlotlyContourData object with frozen coordinates and z-heights.
 * 5. Builds an offline-pure standalone HTML string with zero external CDN dependencies.
 * 6. Returns a deeply frozen CymaticRenderResult with DevEx diagnostic formatters.
 *
 * @param matrix - 2D numerical matrix input.
 * @param config - Optional configuration for resolution, colorScale, and chart title.
 * @returns Deeply frozen CymaticRenderResult.
 *
 * @example
 * ```typescript
 * const result = renderCymaticPlate(matrix, {
 *   resolution: 60,
 *   colorScale: "Viridis",
 *   title: "Chladni Resonance Plate"
 * });
 * console.log(result.plotlyData[0].type); // "contour"
 * console.log(result.toString()); // "CymaticRenderResult(mode: 6x6, res: 60x60)"
 * ```
 */
export function renderCymaticPlate(
  matrix: readonly (readonly number[])[],
  config?: CymaticPlateConfig
): CymaticRenderResult {
  const resolution = config?.resolution && config.resolution > 0 ? Math.floor(config.resolution) : 50;
  const colorScale = config?.colorScale ?? "Viridis";
  const title = config?.title ?? "Chladni Resonance Plate";

  const parameters = deriveChladniParameters(matrix, resolution);

  const xCoords: number[] = new Array(resolution);
  const yCoords: number[] = new Array(resolution);
  for (let i = 0; i < resolution; i++) {
    const coord = resolution > 1 ? (i === resolution - 1 ? 1 : i / (resolution - 1)) : 0;
    xCoords[i] = coord;
    yCoords[i] = coord;
  }

  const zGrid: (readonly number[])[] = new Array(resolution);

  for (let j = 0; j < resolution; j++) {
    const yVal = yCoords[j] ?? 0;
    const rowZ: number[] = new Array(resolution);

    for (let i = 0; i < resolution; i++) {
      const xVal = xCoords[i] ?? 0;
      const term1 = parameters.a * Math.sin(parameters.n * Math.PI * xVal) * Math.sin(parameters.m * Math.PI * yVal);
      const term2 = parameters.b * Math.sin(parameters.m * Math.PI * xVal) * Math.sin(parameters.n * Math.PI * yVal);
      rowZ[i] = term1 + term2;
    }

    zGrid[j] = Object.freeze(rowZ);
  }

  const frozenX = Object.freeze(xCoords);
  const frozenY = Object.freeze(yCoords);
  const frozenZ = Object.freeze(zGrid);

  const contourData: PlotlyContourData = Object.freeze({
    type: "contour",
    z: frozenZ,
    x: frozenX,
    y: frozenY,
    colorscale: colorScale,
    showscale: false,
  });

  const plotlyData: readonly [PlotlyContourData] = Object.freeze([contourData]);

  const sanitizedTitle = escapeHtml(title);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${sanitizedTitle}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      margin: 0;
      padding: 24px;
      background: #09090b;
      color: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
    }
    .container {
      background: #18181b;
      border: 1px solid #27272a;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-shadow: 0 8px 32px rgba(0,0,0,0.35);
    }
    h1 {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.01em;
      margin-bottom: 16px;
      color: #f4f4f5;
    }
    #plot {
      width: 600px;
      height: 600px;
      max-width: 100%;
      border-radius: 8px;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>${sanitizedTitle}</h1>
    <div id="plot"></div>
  </div>
  <script>
    (function() {
      var data = ${JSON.stringify(plotlyData)};
      var layout = {
        title: ${JSON.stringify(title)},
        paper_bgcolor: "#09090b",
        plot_bgcolor: "#09090b",
        xaxis: { showgrid: false, zeroline: false, showticklabels: false },
        yaxis: { showgrid: false, zeroline: false, showticklabels: false, scaleanchor: "x" },
        margin: { l: 20, r: 20, t: 40, b: 20 }
      };
      var config = {
        responsive: true,
        displayModeBar: false
      };
      if (typeof Plotly !== "undefined") {
        Plotly.newPlot("plot", data, layout, config);
      }
    })();
  </script>
</body>
</html>`;

  const result: CymaticRenderResult = {
    parameters,
    plotlyData,
    html,
    toString(): string {
      return `CymaticRenderResult(mode: ${parameters.m}x${parameters.n}, res: ${parameters.resolution}x${parameters.resolution})`;
    },
    toJSON(): Record<string, unknown> {
      return {
        parameters: { ...parameters },
        plotlyData,
        html,
      };
    },
  };

  return Object.freeze(result);
}

/**
 * Extracts raw 2D matrix array from unknown data payload.
 *
 * @param data - Input data which may be CipherGeometry or raw 2D array.
 * @returns 2D matrix array or null if incompatible.
 */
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

/**
 * Legacy VisualizerPlugin adapter for Cymatics Resonant Plate.
 * Maintains complete backward compatibility with VisualizerRegistry and CompositeVisualizer.
 */
export const cymaticPlatePlugin: VisualizerPlugin = {
  id: "cymatics",
  name: "Cymatics Resonant Plate (Chladni Sand Pattern)",
  description: "Simulates vibrational nodal sand patterns on a square resonant plate using Plotly.js",
  requiredLibraries: ["plotly"],

  canHandle(data: unknown): boolean {
    return extractMatrix(data) !== null;
  },

  renderClientScript(data: unknown, context: VisualizerRenderContext): string {
    const matrix = extractMatrix(data);
    if (!matrix) return `console.error("Invalid matrix for Cymatics visualization");`;

    const isLight = context.theme === "light";
    const bg = isLight ? "#ffffff" : "#09090b";
    const lineColor = isLight ? "#18181b" : "#ffffff";
    const colorscale = isLight
      ? JSON.stringify([
          [0.0, "#fafafa"],
          [0.2, "#e4e4e7"],
          [0.5, "#71717a"],
          [0.8, "#27272a"],
          [1.0, "#09090b"],
        ])
      : JSON.stringify([
          [0.0, "#09090b"],
          [0.2, "#18181b"],
          [0.5, "#52525b"],
          [0.8, "#d4d4d8"],
          [1.0, "#ffffff"],
        ]);

    return `
      (function() {
        var container = document.getElementById("${context.containerId}");
        if (!container) return;
        var matrixData = ${JSON.stringify(matrix)};

        var plotData = [{
          z: matrixData,
          type: 'contour',
          colorscale: ${colorscale},
          showscale: false,
          contours: {
            coloring: 'heatmap',
            showlines: true,
            size: 0.05
          },
          line: {
            width: 0.6,
            color: '${lineColor}'
          },
          hoverinfo: 'none'
        }];

        var layout = {
          width: ${context.width},
          height: ${context.height},
          margin: { l: 0, r: 0, t: 0, b: 0, pad: 0 },
          paper_bgcolor: '${bg}',
          plot_bgcolor: '${bg}',
          xaxis: { visible: false, showgrid: false, zeroline: false, showticklabels: false },
          yaxis: { visible: false, showgrid: false, zeroline: false, showticklabels: false, scaleanchor: 'x' },
          autosize: false
        };

        var config = {
          responsive: false,
          displayModeBar: false,
          staticPlot: true
        };

        Plotly.newPlot("${context.containerId}", plotData, layout, config);
      })();
    `;
  },
};
