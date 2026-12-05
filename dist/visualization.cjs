"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/visualization/index.ts
var visualization_exports = {};
__export(visualization_exports, {
  ChladniParametersSchema: () => ChladniParametersSchema,
  CymaticPlateConfigSchema: () => CymaticPlateConfigSchema,
  FractalViewerConfigSchema: () => FractalViewerConfigSchema,
  HEBREW_ALPHABET_22: () => HEBREW_ALPHABET_22,
  MandalaPolygonConfigSchema: () => MandalaPolygonConfigSchema,
  MandalaVertexSchema: () => MandalaVertexSchema,
  OfflineViolationError: () => OfflineViolationError,
  PowerPointCoordinateSchema: () => PowerPointCoordinateSchema,
  SOFIT_TO_BASE_INDEX: () => SOFIT_TO_BASE_INDEX,
  VisualizerNotFoundError: () => VisualizerNotFoundError,
  VisualizerRegistry: () => VisualizerRegistry,
  WindowLaunchError: () => WindowLaunchError,
  assertOfflineHtml: () => assertOfflineHtml,
  buildStandaloneHtml: () => buildStandaloneHtml,
  calculateFocalPowerPoints: () => calculateFocalPowerPoints,
  calculatePowerPoints: () => calculatePowerPoints,
  compositeVisualizerPlugin: () => compositeVisualizerPlugin,
  cymaticPlatePlugin: () => cymaticPlatePlugin,
  defaultVisualizerRegistry: () => defaultVisualizerRegistry,
  deriveChladniParameters: () => deriveChladniParameters,
  exportHtml: () => exportHtml,
  exportMatrixHtml: () => exportMatrixHtml,
  formatLaunchArguments: () => formatLaunchArguments,
  generateAlphabetVertices: () => generateAlphabetVertices,
  mod22: () => mod22,
  numericMatrixPlugin: () => numericMatrixPlugin,
  openStandaloneWindow: () => openStandaloneWindow,
  registerVisualizer: () => registerVisualizer,
  renderCymaticPlate: () => renderCymaticPlate,
  renderFractalViewer: () => renderFractalViewer,
  renderWordMandala: () => renderWordMandala,
  ruleOfThirdsFractalPlugin: () => ruleOfThirdsFractalPlugin,
  show: () => show,
  showMatrix: () => showMatrix,
  wordPolygonPlugin: () => wordPolygonPlugin
});
module.exports = __toCommonJS(visualization_exports);

// src/visualization/visualizer-registry/visualizer-registry.types.ts
var import_effect = require("effect");
var VisualizerNotFoundError = class extends import_effect.Schema.TaggedError()(
  "VisualizerNotFoundError",
  {
    name: import_effect.Schema.String,
    message: import_effect.Schema.String
  }
) {
};

// src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.types.ts
var import_effect2 = require("effect");
var PowerPointCoordinateSchema = import_effect2.Schema.Struct({
  row: import_effect2.Schema.Number,
  col: import_effect2.Schema.Number,
  value: import_effect2.Schema.Number,
  label: import_effect2.Schema.String
});
var FractalViewerConfigSchema = import_effect2.Schema.Struct({
  cellSize: import_effect2.Schema.optional(import_effect2.Schema.Number),
  highlightColor: import_effect2.Schema.optional(import_effect2.Schema.String),
  gridStrokeColor: import_effect2.Schema.optional(import_effect2.Schema.String),
  showValues: import_effect2.Schema.optional(import_effect2.Schema.Boolean)
});

// src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.ts
function mod22(n) {
  return (n % 22 + 22) % 22;
}
function calculatePowerPoints(matrix) {
  if (!matrix || matrix.length < 3) {
    return Object.freeze([]);
  }
  const n = matrix.length;
  const p1 = Math.floor(n / 3);
  const p2 = Math.floor(2 * n / 3);
  const getCellValue = (r, c) => {
    const row = matrix[r];
    if (!row) return 0;
    return row[c] ?? 0;
  };
  const powerPoints = Object.freeze([
    Object.freeze({
      row: p1,
      col: p1,
      value: getCellValue(p1, p1),
      label: "Top-Left Power Point"
    }),
    Object.freeze({
      row: p1,
      col: p2,
      value: getCellValue(p1, p2),
      label: "Top-Right Power Point"
    }),
    Object.freeze({
      row: p2,
      col: p1,
      value: getCellValue(p2, p1),
      label: "Bottom-Left Power Point"
    }),
    Object.freeze({
      row: p2,
      col: p2,
      value: getCellValue(p2, p2),
      label: "Bottom-Right Power Point"
    })
  ]);
  return powerPoints;
}
function renderFractalViewer(matrix, config) {
  const n = matrix.length;
  const cellSize = config?.cellSize ?? 40;
  const highlightColor = config?.highlightColor ?? "#FFD700";
  const gridStrokeColor = config?.gridStrokeColor ?? "#4A5568";
  const showValues = config?.showValues ?? true;
  const width = n * cellSize;
  const height = n * cellSize;
  const powerPoints = calculatePowerPoints(matrix);
  const p1 = Math.floor(n / 3);
  const p2 = Math.floor(2 * n / 3);
  const x1 = p1 * cellSize;
  const x2 = p2 * cellSize;
  const y1 = p1 * cellSize;
  const y2 = p2 * cellSize;
  const svgParts = [];
  svgParts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`
  );
  svgParts.push("<style>");
  svgParts.push(`.fractal-bg { fill: #1A202C; }`);
  svgParts.push(`.fractal-cell { stroke: ${gridStrokeColor}; stroke-width: 1; }`);
  svgParts.push(
    `.power-point-cell { fill: ${highlightColor}; stroke: ${highlightColor}; stroke-width: 2; }`
  );
  svgParts.push(
    `.rule-of-thirds-line { stroke: ${gridStrokeColor}; stroke-width: 2; stroke-dasharray: 4 2; opacity: 0.85; }`
  );
  svgParts.push(
    `.cell-value { font-family: monospace; text-anchor: middle; dominant-baseline: central; }`
  );
  svgParts.push("</style>");
  svgParts.push(
    `<rect class="fractal-bg" x="0" y="0" width="${width}" height="${height}" fill="#1A202C" />`
  );
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const isPowerPoint = n >= 3 && (r === p1 || r === p2) && (c === p1 || c === p2);
      const cellX = c * cellSize;
      const cellY = r * cellSize;
      const cellFill = isPowerPoint ? highlightColor : "#2D3748";
      const cellStroke = isPowerPoint ? highlightColor : gridStrokeColor;
      const strokeWidth = isPowerPoint ? 2 : 1;
      const className = isPowerPoint ? "fractal-cell power-point-cell" : "fractal-cell";
      const dataAttr = isPowerPoint ? 'data-power-point="true"' : 'data-power-point="false"';
      svgParts.push(
        `<rect class="${className}" x="${cellX}" y="${cellY}" width="${cellSize}" height="${cellSize}" fill="${cellFill}" stroke="${cellStroke}" stroke-width="${strokeWidth}" ${dataAttr} />`
      );
    }
  }
  if (n >= 3) {
    svgParts.push(
      `<line class="rule-of-thirds-line" x1="${x1}" y1="0" x2="${x1}" y2="${height}" stroke="${gridStrokeColor}" stroke-width="2" stroke-dasharray="4 2" />`
    );
    svgParts.push(
      `<line class="rule-of-thirds-line" x1="${x2}" y1="0" x2="${x2}" y2="${height}" stroke="${gridStrokeColor}" stroke-width="2" stroke-dasharray="4 2" />`
    );
    svgParts.push(
      `<line class="rule-of-thirds-line" x1="0" y1="${y1}" x2="${width}" y2="${y1}" stroke="${gridStrokeColor}" stroke-width="2" stroke-dasharray="4 2" />`
    );
    svgParts.push(
      `<line class="rule-of-thirds-line" x1="0" y1="${y2}" x2="${width}" y2="${y2}" stroke="${gridStrokeColor}" stroke-width="2" stroke-dasharray="4 2" />`
    );
  }
  if (showValues) {
    const fontSize = Math.max(10, Math.floor(cellSize * 0.35));
    for (let r = 0; r < n; r++) {
      const row = matrix[r];
      for (let c = 0; c < n; c++) {
        const val = row?.[c] ?? 0;
        const textX = c * cellSize + cellSize / 2;
        const textY = r * cellSize + cellSize / 2;
        const isPowerPoint = n >= 3 && (r === p1 || r === p2) && (c === p1 || c === p2);
        const textColor = isPowerPoint ? "#000000" : "#FFFFFF";
        svgParts.push(
          `<text class="cell-value" x="${textX}" y="${textY}" fill="${textColor}" font-size="${fontSize}" font-family="monospace" text-anchor="middle" dominant-baseline="central">${val}</text>`
        );
      }
    }
  }
  svgParts.push("</svg>");
  const svg = svgParts.join("");
  const frozenPowerPoints = Object.freeze(
    powerPoints.map((pt) => Object.freeze({ ...pt }))
  );
  const frozenDimensions = Object.freeze({ width, height });
  const result = Object.freeze({
    svg,
    powerPoints: frozenPowerPoints,
    dimensions: frozenDimensions,
    toString() {
      return `FractalRenderResult(${n}x${n}, ${powerPoints.length} power points, ${width}x${height}px)`;
    },
    toJSON() {
      return {
        svg,
        powerPoints: Array.from(powerPoints),
        dimensions: { width, height }
      };
    }
  });
  return result;
}
function extractMatrix(data) {
  if (typeof data === "object" && data !== null) {
    if ("matrix" in data) {
      const candidate = data.matrix;
      if (Array.isArray(candidate)) {
        return candidate;
      }
    }
  }
  if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
    return data;
  }
  return null;
}
function calculateFocalPowerPoints(n, viewWidth, viewHeight) {
  if (n < 3) return Object.freeze([]);
  const col1 = Math.floor(n / 3);
  const col2 = Math.floor(2 * n / 3);
  const row1 = Math.floor(n / 3);
  const row2 = Math.floor(2 * n / 3);
  const cellWidth = viewWidth / n;
  const cellHeight = viewHeight / n;
  const pairs = [
    [col1, row1],
    [col2, row1],
    [col1, row2],
    [col2, row2]
  ];
  return Object.freeze(
    pairs.map(
      ([col, row]) => Object.freeze({
        colIndex: col,
        rowIndex: row,
        pixelX: (col + 0.5) * cellWidth,
        pixelY: (row + 0.5) * cellHeight
      })
    )
  );
}
var ruleOfThirdsFractalPlugin = {
  id: "rule-of-thirds",
  name: "Rule of Thirds Fractal Pixel Viewer",
  description: "Renders fractal matrices with 3x3 macro region dividers and focal node power points",
  requiredLibraries: [],
  canHandle(data) {
    return extractMatrix(data) !== null;
  },
  renderClientScript(data, context) {
    const matrix = extractMatrix(data);
    if (!matrix || matrix.length === 0) {
      return `console.error("Invalid matrix for Rule of Thirds Fractal visualization");`;
    }
    const n = matrix.length;
    const isLight = context.theme === "light";
    const bg = isLight ? "#ffffff" : "#09090b";
    const guidelineColor = isLight ? "#0284c7" : "#38bdf8";
    const powerPointColor = isLight ? "#e11d48" : "#fb7185";
    const width = context.width;
    const height = context.height;
    const powerPoints = calculateFocalPowerPoints(n, width, height);
    return `
      (function() {
        var container = document.getElementById("${context.containerId}");
        if (!container) return;
        container.innerHTML = "";

        var matrix = ${JSON.stringify(matrix)};
        var n = matrix.length;
        var w = ${width};
        var h = ${height};
        var cellW = w / n;
        var cellH = h / n;

        var minVal = Infinity, maxVal = -Infinity;
        for (var r = 0; r < n; r++) {
          for (var c = 0; c < matrix[r].length; c++) {
            var v = matrix[r][c];
            if (v < minVal) minVal = v;
            if (v > maxVal) maxVal = v;
          }
        }
        var range = (maxVal - minVal) || 1;

        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", String(w));
        svg.setAttribute("height", String(h));
        svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        svg.style.borderRadius = "8px";
        svg.style.backgroundColor = "${bg}";

        for (var row = 0; row < n; row++) {
          for (var col = 0; col < n; col++) {
            var val = matrix[row][col] || 0;
            var norm = (val - minVal) / range;

            var rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            rect.setAttribute("x", String(col * cellW));
            rect.setAttribute("y", String(row * cellH));
            rect.setAttribute("width", String(cellW));
            rect.setAttribute("height", String(cellH));

            var intensity = Math.round(norm * 240) + 15;
            rect.setAttribute("fill", "rgb(" + intensity + "," + intensity + "," + intensity + ")");
            svg.appendChild(rect);
          }
        }

        var line1X = Math.floor(n / 3) * cellW;
        var line2X = Math.floor(2 * n / 3) * cellW;
        var line1Y = Math.floor(n / 3) * cellH;
        var line2Y = Math.floor(2 * n / 3) * cellH;

        function createGuideline(x1, y1, x2, y2) {
          var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", String(x1));
          line.setAttribute("y1", String(y1));
          line.setAttribute("x2", String(x2));
          line.setAttribute("y2", String(y2));
          line.setAttribute("stroke", "${guidelineColor}");
          line.setAttribute("stroke-width", "2");
          line.setAttribute("stroke-dasharray", "6 4");
          line.setAttribute("opacity", "0.85");
          return line;
        }

        svg.appendChild(createGuideline(line1X, 0, line1X, h));
        svg.appendChild(createGuideline(line2X, 0, line2X, h));
        svg.appendChild(createGuideline(0, line1Y, w, line1Y));
        svg.appendChild(createGuideline(0, line2Y, w, line2Y));

        var powerPoints = ${JSON.stringify(powerPoints)};
        for (var p = 0; p < powerPoints.length; p++) {
          var pt = powerPoints[p];

          var halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          halo.setAttribute("cx", String(pt.pixelX));
          halo.setAttribute("cy", String(pt.pixelY));
          halo.setAttribute("r", "12");
          halo.setAttribute("fill", "${powerPointColor}");
          halo.setAttribute("opacity", "0.35");
          svg.appendChild(halo);

          var core = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          core.setAttribute("cx", String(pt.pixelX));
          core.setAttribute("cy", String(pt.pixelY));
          core.setAttribute("r", "5");
          core.setAttribute("fill", "${powerPointColor}");
          core.setAttribute("stroke", "#ffffff");
          core.setAttribute("stroke-width", "1.5");
          svg.appendChild(core);
        }

        container.appendChild(svg);
      })();
    `;
  }
};

// src/visualization/plugins/cymatic-plate/cymatic-plate.types.ts
var import_effect3 = require("effect");
var ChladniParametersSchema = import_effect3.Schema.Struct({
  m: import_effect3.Schema.Number,
  n: import_effect3.Schema.Number,
  a: import_effect3.Schema.Number,
  b: import_effect3.Schema.Number,
  resolution: import_effect3.Schema.Number
});
var CymaticPlateConfigSchema = import_effect3.Schema.Struct({
  resolution: import_effect3.Schema.optional(import_effect3.Schema.Number),
  colorScale: import_effect3.Schema.optional(import_effect3.Schema.String),
  title: import_effect3.Schema.optional(import_effect3.Schema.String)
});

// src/visualization/plugins/cymatic-plate/cymatic-plate.ts
function mod7(val) {
  return (val % 7 + 7) % 7;
}
function deriveChladniParameters(matrix, resolution = 50) {
  const safeRes = resolution > 0 ? Math.floor(resolution) : 50;
  if (!matrix || matrix.length === 0 || !matrix[0] || matrix[0].length === 0) {
    return Object.freeze({
      m: 1,
      n: 1,
      a: 1,
      b: 0,
      resolution: safeRes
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
  const a = Math.cos(grandTotal * Math.PI / 22);
  const b = Math.sin(grandTotal * Math.PI / 22);
  return Object.freeze({
    m,
    n,
    a,
    b,
    resolution: safeRes
  });
}
function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
function renderCymaticPlate(matrix, config) {
  const resolution = config?.resolution && config.resolution > 0 ? Math.floor(config.resolution) : 50;
  const colorScale = config?.colorScale ?? "Viridis";
  const title = config?.title ?? "Chladni Resonance Plate";
  const parameters = deriveChladniParameters(matrix, resolution);
  const xCoords = new Array(resolution);
  const yCoords = new Array(resolution);
  for (let i = 0; i < resolution; i++) {
    const coord = resolution > 1 ? i === resolution - 1 ? 1 : i / (resolution - 1) : 0;
    xCoords[i] = coord;
    yCoords[i] = coord;
  }
  const zGrid = new Array(resolution);
  for (let j = 0; j < resolution; j++) {
    const yVal = yCoords[j] ?? 0;
    const rowZ = new Array(resolution);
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
  const contourData = Object.freeze({
    type: "contour",
    z: frozenZ,
    x: frozenX,
    y: frozenY,
    colorscale: colorScale,
    showscale: false
  });
  const plotlyData = Object.freeze([contourData]);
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
  const result = {
    parameters,
    plotlyData,
    html,
    toString() {
      return `CymaticRenderResult(mode: ${parameters.m}x${parameters.n}, res: ${parameters.resolution}x${parameters.resolution})`;
    },
    toJSON() {
      return {
        parameters: { ...parameters },
        plotlyData,
        html
      };
    }
  };
  return Object.freeze(result);
}
function extractMatrix2(data) {
  if (typeof data === "object" && data !== null) {
    if ("matrix" in data && Array.isArray(data.matrix)) {
      return data.matrix;
    }
  }
  if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
    return data;
  }
  return null;
}
var cymaticPlatePlugin = {
  id: "cymatics",
  name: "Cymatics Resonant Plate (Chladni Sand Pattern)",
  description: "Simulates vibrational nodal sand patterns on a square resonant plate using Plotly.js",
  requiredLibraries: ["plotly"],
  canHandle(data) {
    return extractMatrix2(data) !== null;
  },
  renderClientScript(data, context) {
    const matrix = extractMatrix2(data);
    if (!matrix) return `console.error("Invalid matrix for Cymatics visualization");`;
    const isLight = context.theme === "light";
    const bg = isLight ? "#ffffff" : "#09090b";
    const lineColor = isLight ? "#18181b" : "#ffffff";
    const colorscale = isLight ? JSON.stringify([
      [0, "#fafafa"],
      [0.2, "#e4e4e7"],
      [0.5, "#71717a"],
      [0.8, "#27272a"],
      [1, "#09090b"]
    ]) : JSON.stringify([
      [0, "#09090b"],
      [0.2, "#18181b"],
      [0.5, "#52525b"],
      [0.8, "#d4d4d8"],
      [1, "#ffffff"]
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
  }
};

// src/visualization/plugins/word-polygon/word-polygon.types.ts
var import_effect4 = require("effect");
var MandalaVertexSchema = import_effect4.Schema.Struct({
  index: import_effect4.Schema.Number,
  x: import_effect4.Schema.Number,
  y: import_effect4.Schema.Number,
  label: import_effect4.Schema.String
});
var MandalaPolygonConfigSchema = import_effect4.Schema.Struct({
  radius: import_effect4.Schema.optional(import_effect4.Schema.Number),
  width: import_effect4.Schema.optional(import_effect4.Schema.Number),
  height: import_effect4.Schema.optional(import_effect4.Schema.Number),
  strokeColor: import_effect4.Schema.optional(import_effect4.Schema.String),
  fillColor: import_effect4.Schema.optional(import_effect4.Schema.String),
  strokeWidth: import_effect4.Schema.optional(import_effect4.Schema.Number),
  showLabels: import_effect4.Schema.optional(import_effect4.Schema.Boolean)
});

// src/visualization/plugins/word-polygon/word-polygon.ts
var HEBREW_ALPHABET_22 = Object.freeze([
  "\u05D0",
  "\u05D1",
  "\u05D2",
  "\u05D3",
  "\u05D4",
  "\u05D5",
  "\u05D6",
  "\u05D7",
  "\u05D8",
  "\u05D9",
  "\u05DB",
  "\u05DC",
  "\u05DE",
  "\u05E0",
  "\u05E1",
  "\u05E2",
  "\u05E4",
  "\u05E6",
  "\u05E7",
  "\u05E8",
  "\u05E9",
  "\u05EA"
]);
var SOFIT_TO_BASE_INDEX = Object.freeze({
  "\u05DA": 10,
  // Kaf sofit -> Kaf (10)
  "\u05DD": 12,
  // Mem sofit -> Mem (12)
  "\u05DF": 13,
  // Nun sofit -> Nun (13)
  "\u05E3": 16,
  // Pe sofit -> Pe (16)
  "\u05E5": 17
  // Tsadi sofit -> Tsadi (17)
});
function mod222(n) {
  return (n % 22 + 22) % 22;
}
function roundCoord(val) {
  const rounded = Math.round(val * 1e4) / 1e4;
  return Object.is(rounded, -0) ? 0 : rounded;
}
var generateAlphabetVertices = (radius, center) => {
  const cx = center?.x ?? radius;
  const cy = center?.y ?? radius;
  const vertices = [];
  for (let k = 0; k < 22; k++) {
    const theta = -Math.PI / 2 + 2 * Math.PI * k / 22;
    const x = roundCoord(cx + radius * Math.cos(theta));
    const y = roundCoord(cy + radius * Math.sin(theta));
    vertices.push(
      Object.freeze({
        index: k,
        x,
        y,
        label: HEBREW_ALPHABET_22[k]
      })
    );
  }
  return Object.freeze(vertices);
};
var renderWordMandala = (words, config) => {
  const radius = config?.radius ?? 200;
  const width = config?.width ?? 500;
  const height = config?.height ?? 500;
  const strokeColor = config?.strokeColor ?? "#38B2AC";
  const fillColor = config?.fillColor ?? "rgba(56, 178, 172, 0.15)";
  const strokeWidth = config?.strokeWidth ?? 2;
  const showLabels = config?.showLabels ?? true;
  const cx = width / 2;
  const cy = height / 2;
  const vertices = generateAlphabetVertices(radius, { x: cx, y: cy });
  const polygons = [];
  for (const wordItem of words) {
    const points = [];
    let wordLabel = "";
    if (typeof wordItem === "string") {
      wordLabel = wordItem;
      for (const ch of wordItem) {
        let letterIndex = SOFIT_TO_BASE_INDEX[ch];
        if (letterIndex === void 0) {
          const idx = HEBREW_ALPHABET_22.indexOf(ch);
          if (idx !== -1) {
            letterIndex = idx;
          }
        }
        if (letterIndex !== void 0) {
          const v = vertices[mod222(letterIndex)];
          points.push(Object.freeze({ x: v.x, y: v.y }));
        }
      }
    } else if (Array.isArray(wordItem)) {
      wordLabel = wordItem.map((n) => HEBREW_ALPHABET_22[mod222(n)] ?? "").join("");
      for (const n of wordItem) {
        const v = vertices[mod222(n)];
        points.push(Object.freeze({ x: v.x, y: v.y }));
      }
    }
    polygons.push(
      Object.freeze({
        word: wordLabel,
        points: Object.freeze(points)
      })
    );
  }
  const svgLines = [];
  svgLines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`
  );
  svgLines.push(
    `  <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="1" />`
  );
  for (const poly of polygons) {
    if (poly.points.length > 0) {
      const pointsAttr = poly.points.map((p) => `${p.x},${p.y}`).join(" ");
      svgLines.push(
        `  <polygon points="${pointsAttr}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`
      );
    }
  }
  for (const v of vertices) {
    svgLines.push(
      `  <circle cx="${v.x}" cy="${v.y}" r="4" fill="${strokeColor}" />`
    );
    if (showLabels) {
      const theta = -Math.PI / 2 + 2 * Math.PI * v.index / 22;
      const labelDist = radius + 18;
      const lx = roundCoord(cx + labelDist * Math.cos(theta));
      const ly = roundCoord(cy + labelDist * Math.sin(theta));
      svgLines.push(
        `  <text x="${lx}" y="${ly}" font-family="sans-serif" font-size="14" text-anchor="middle" dominant-baseline="central">${v.label}</text>`
      );
    }
  }
  svgLines.push(`</svg>`);
  const svg = svgLines.join("\n");
  const frozenPolygons = Object.freeze(polygons);
  const dimensions = Object.freeze({ width, height });
  const result = {
    svg,
    vertices,
    polygons: frozenPolygons,
    dimensions,
    toString() {
      return `MandalaSvgResult(${frozenPolygons.length} polygons, ${vertices.length} vertices, ${dimensions.width}x${dimensions.height}px)`;
    },
    toJSON() {
      return {
        svg,
        vertices,
        polygons: frozenPolygons,
        dimensions
      };
    }
  };
  return Object.freeze(result);
};
function extractPoints(data) {
  if (typeof data === "object" && data !== null) {
    if ("points" in data && Array.isArray(data.points)) {
      return data.points;
    }
  }
  if (Array.isArray(data) && data.length > 0 && typeof data[0] === "object" && data[0] !== null && "x" in data[0] && "y" in data[0]) {
    return data;
  }
  return null;
}
var wordPolygonPlugin = {
  id: "polygon",
  name: "Word Geometric Vector Path (Two.js Mandala)",
  description: "Renders sequential word coordinate glyphs and closed polygonal paths using Two.js vector graphics",
  requiredLibraries: ["two"],
  canHandle(data) {
    return extractPoints(data) !== null;
  },
  renderClientScript(data, context) {
    const points = extractPoints(data);
    if (!points || points.length === 0) {
      return `console.error("Invalid points for Word Polygon visualization");`;
    }
    const isLight = context.theme === "light";
    const bg = isLight ? "#ffffff" : "#09090b";
    const stroke = isLight ? "#0284c7" : "#38bdf8";
    const nodeColor = isLight ? "#e11d48" : "#fb7185";
    return `
      (function() {
        var container = document.getElementById("${context.containerId}");
        if (!container) return;
        container.innerHTML = "";

        var two = new Two({
          width: ${context.width},
          height: ${context.height},
          type: Two.Types.svg
        }).appendTo(container);

        var bg = two.makeRectangle(${context.width} / 2, ${context.height} / 2, ${context.width}, ${context.height});
        bg.fill = "${bg}";
        bg.noStroke();

        var pts = ${JSON.stringify(points)};
        if (pts.length < 2) return;

        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }

        var rangeX = (maxX - minX) || 1;
        var rangeY = (maxY - minY) || 1;
        var padding = 48;
        var drawW = ${context.width} - padding * 2;
        var drawH = ${context.height} - padding * 2;
        var scale = Math.min(drawW / rangeX, drawH / rangeY);

        var offsetX = (${context.width} - rangeX * scale) / 2 - minX * scale;
        var offsetY = (${context.height} - rangeY * scale) / 2 - minY * scale;

        var anchors = [];
        for (var j = 0; j < pts.length; j++) {
          anchors.push(new Two.Anchor(pts[j].x * scale + offsetX, pts[j].y * scale + offsetY));
        }

        var path = two.makePath(anchors, true);
        path.stroke = "${stroke}";
        path.linewidth = 2.5;
        path.fill = "transparent";
        path.cap = "round";
        path.join = "round";

        for (var k = 0; k < anchors.length; k++) {
          var circle = two.makeCircle(anchors[k].x, anchors[k].y, 4);
          circle.fill = "${nodeColor}";
          circle.noStroke();
        }

        two.update();
      })();
    `;
  }
};

// src/visualization/visualizer-registry/visualizer-registry.ts
function isPowerOfThree(n) {
  if (n < 3) return false;
  let val = n;
  while (val > 1) {
    if (val % 3 !== 0) return false;
    val = Math.floor(val / 3);
  }
  return val === 1;
}
function isSquareMatrix(input) {
  if (!Array.isArray(input) || input.length === 0) return false;
  const n = input.length;
  for (let i = 0; i < n; i++) {
    const row = input[i];
    if (!Array.isArray(row) || row.length !== n) return false;
    for (let j = 0; j < n; j++) {
      if (typeof row[j] !== "number") return false;
    }
  }
  return true;
}
function isStringArray(input) {
  if (!Array.isArray(input) || input.length === 0) return false;
  for (let i = 0; i < input.length; i++) {
    if (typeof input[i] !== "string") return false;
  }
  return true;
}
function adaptPlugin(plugin) {
  if ("canRender" in plugin) {
    const p = plugin;
    const legacyId = "id" in p && typeof p.id === "string" ? p.id : p.name;
    const reqLibs = "requiredLibraries" in p && Array.isArray(p.requiredLibraries) ? p.requiredLibraries : [];
    return {
      name: p.name,
      id: legacyId,
      aliases: p.aliases ?? [],
      description: p.description,
      requiredLibraries: reqLibs,
      canRender: (input) => p.canRender(input),
      canHandle: (data) => {
        if ("canHandle" in p && typeof p.canHandle === "function") {
          return p.canHandle(data);
        }
        return p.canRender(data);
      },
      render: (input, options) => p.render(input, options),
      renderClientScript: (data, context) => {
        if ("renderClientScript" in p && typeof p.renderClientScript === "function") {
          return p.renderClientScript(data, context);
        }
        const output = p.render(data);
        return `
          (function() {
            var container = document.getElementById("${context.containerId}");
            if (container) {
              container.innerHTML = ${JSON.stringify(output.html)};
            }
          })();
        `;
      }
    };
  }
  const legacy = plugin;
  return {
    name: legacy.id,
    id: legacy.id,
    aliases: [],
    description: legacy.description,
    requiredLibraries: legacy.requiredLibraries ?? [],
    canRender: (input) => legacy.canHandle(input),
    canHandle: (data) => legacy.canHandle(data),
    render: (input) => ({
      html: `<div id="legacy-viz-${legacy.id}"></div>`,
      data: input
    }),
    renderClientScript: (data, context) => legacy.renderClientScript(data, context)
  };
}
var defaultFractalPlugin = Object.freeze({
  name: "fractal",
  id: "rule-of-thirds",
  aliases: Object.freeze(["rule-of-thirds", "thirds", "fractal-pixels"]),
  description: "Rule of Thirds fractal pixel visualizer with 3x3 macro region dividers and focal node power points",
  requiredLibraries: Object.freeze([]),
  canRender: (input) => isSquareMatrix(input),
  canHandle: (data) => isSquareMatrix(data),
  render: (input, options) => {
    if (isSquareMatrix(input)) {
      const result = renderFractalViewer(input, options);
      return Object.freeze({
        html: `<div class="fractal-visualizer-container">${result.svg}</div>`,
        svg: result.svg,
        data: result
      });
    }
    return Object.freeze({
      html: `<div class="visualizer-error">Fractal visualizer requires a square numeric matrix.</div>`
    });
  },
  renderClientScript: (data, context) => {
    return ruleOfThirdsFractalPlugin.renderClientScript(data, context);
  }
});
var defaultCymaticPlugin = Object.freeze({
  name: "cymatic",
  id: "cymatics",
  aliases: Object.freeze(["chladni", "cymatics", "sand"]),
  description: "Cymatics resonant plate simulating vibrational nodal sand patterns on a square plate",
  requiredLibraries: Object.freeze(["plotly"]),
  canRender: (input) => isSquareMatrix(input),
  canHandle: (data) => isSquareMatrix(data),
  render: (input, options) => {
    if (isSquareMatrix(input)) {
      const result = renderCymaticPlate(input, options);
      return Object.freeze({
        html: result.html,
        data: result
      });
    }
    return Object.freeze({
      html: `<div class="visualizer-error">Cymatic plate visualizer requires a square numeric matrix.</div>`
    });
  },
  renderClientScript: (data, context) => {
    return cymaticPlatePlugin.renderClientScript(data, context);
  }
});
var defaultMandalaPlugin = Object.freeze({
  name: "mandala",
  id: "polygon",
  aliases: Object.freeze(["glyph-circle", "word-polygon", "polygon"]),
  description: "Word geometric vector path circular mandala visualizer using Two.js vector graphics",
  requiredLibraries: Object.freeze(["two"]),
  canRender: (input) => isStringArray(input) || Array.isArray(input) && input.length > 0,
  canHandle: (data) => isStringArray(data) || typeof data === "object" && data !== null && "points" in data,
  render: (input, options) => {
    if (isStringArray(input)) {
      const result = renderWordMandala(input, options);
      return Object.freeze({
        html: `<div class="mandala-visualizer-container">${result.svg}</div>`,
        svg: result.svg,
        data: result
      });
    }
    return Object.freeze({
      html: `<div class="visualizer-error">Mandala visualizer requires a 1D word array or coordinate vectors.</div>`
    });
  },
  renderClientScript: (data, context) => {
    return wordPolygonPlugin.renderClientScript(data, context);
  }
});
var VisualizerRegistry = class {
  plugins = /* @__PURE__ */ new Map();
  aliases = /* @__PURE__ */ new Map();
  /**
   * Constructs a new VisualizerRegistry instance.
   *
   * @param registerDefaults - If true, pre-registers fractal, cymatic, and mandala plugins.
   */
  constructor(registerDefaults = true) {
    if (registerDefaults) {
      this.register(defaultFractalPlugin);
      this.register(defaultCymaticPlugin);
      this.register(defaultMandalaPlugin);
    }
  }
  /**
   * Total number of registered primary plugins.
   */
  get size() {
    return this.plugins.size;
  }
  /**
   * Registers a new visualizer plugin, indexing its primary name and all specified aliases.
   *
   * Algorithmic Complexity: O(A) where A is the count of aliases.
   *
   * @param plugin - Plugin implementation satisfying IVisualizerPlugin or VisualizerPlugin.
   *
   * @example
   * ```typescript
   * registry.register({
   *   name: "custom-viz",
   *   aliases: ["custom-alias"],
   *   description: "Custom visualizer plugin",
   *   canRender: (input) => Array.isArray(input),
   *   render: () => ({ html: "<div>Custom</div>" }),
   * });
   * ```
   */
  register(plugin) {
    const unified = adaptPlugin(plugin);
    const primaryKey = unified.name.toLowerCase();
    this.plugins.set(primaryKey, unified);
    if (unified.aliases) {
      for (const alias of unified.aliases) {
        this.aliases.set(alias.toLowerCase(), primaryKey);
      }
    }
  }
  /**
   * Retrieves a plugin by primary name or registered alias (case-insensitive).
   *
   * Algorithmic Complexity: O(1) hash map lookup.
   *
   * @param nameOrAlias - Primary identifier or alias key.
   * @returns The resolved UnifiedVisualizerPlugin instance.
   * @throws {VisualizerNotFoundError} If no plugin matches the provided identifier.
   *
   * @example
   * ```typescript
   * const plugin = registry.get("fractal");
   * const aliasPlugin = registry.get("rule-of-thirds");
   * ```
   */
  get(nameOrAlias) {
    const key = nameOrAlias.toLowerCase();
    const direct = this.plugins.get(key);
    if (direct) return direct;
    const target = this.aliases.get(key);
    if (target) {
      const resolved = this.plugins.get(target);
      if (resolved) return resolved;
    }
    throw new VisualizerNotFoundError({
      name: nameOrAlias,
      message: `Visualizer plugin not found: '${nameOrAlias}'`
    });
  }
  /**
   * Returns true if a plugin is registered under the given primary name or alias.
   *
   * Algorithmic Complexity: O(1).
   *
   * @param nameOrAlias - Primary identifier or alias key.
   *
   * @example
   * ```typescript
   * if (registry.has("fractal")) {
   *   // Proceed with rendering
   * }
   * ```
   */
  has(nameOrAlias) {
    const key = nameOrAlias.toLowerCase();
    return this.plugins.has(key) || this.aliases.has(key);
  }
  /**
   * Automatically selects the optimal visualizer plugin based on input dimensions and topology.
   *
   * Dimension Heuristics:
   * - 2D square matrix with dimension N = 3^k (k >= 1) -> "fractal"
   * - General 2D square matrix (m = n) -> "cymatic"
   * - 1D string array -> "mandala"
   * - Fallback: First registered plugin where plugin.canRender(input) returns true.
   *
   * Algorithmic Complexity: O(R) where R is row count of matrix.
   *
   * @param input - Candidate matrix, word array, or geometric structure.
   * @returns The resolved UnifiedVisualizerPlugin instance.
   * @throws {VisualizerNotFoundError} If no compatible plugin is registered.
   *
   * @example
   * ```typescript
   * const plugin = registry.autoDetect([[1, 2], [3, 4]]);
   * console.log(plugin.name); // "cymatic"
   * ```
   */
  autoDetect(input) {
    if (isSquareMatrix(input)) {
      const n = input.length;
      if (isPowerOfThree(n) && this.has("fractal")) {
        return this.get("fractal");
      }
      if (this.has("cymatic")) {
        return this.get("cymatic");
      }
    }
    if (isStringArray(input) && this.has("mandala")) {
      return this.get("mandala");
    }
    for (const plugin of this.plugins.values()) {
      if (plugin.canRender(input)) {
        return plugin;
      }
    }
    throw new VisualizerNotFoundError({
      name: "auto-detect",
      message: "No compatible visualizer plugin found for the provided input data."
    });
  }
  /**
   * Lists descriptors for all registered plugins.
   * All returned descriptor records and arrays are deeply frozen.
   *
   * Algorithmic Complexity: O(P) where P is plugin count.
   *
   * @returns Readonly frozen array of frozen VisualizerPluginDescriptor records.
   *
   * @example
   * ```typescript
   * const descriptors = registry.listPlugins();
   * console.log(descriptors.map(d => d.name)); // ["fractal", "cymatic", "mandala"]
   * ```
   */
  listPlugins() {
    return Object.freeze(
      Array.from(this.plugins.values()).map(
        (p) => Object.freeze({
          name: p.name,
          aliases: Object.freeze([...p.aliases ?? []]),
          description: p.description
        })
      )
    );
  }
  /**
   * Unregisters a plugin by primary name, removing both the primary registration and all aliases.
   *
   * Algorithmic Complexity: O(A) where A is count of aliases.
   *
   * @param name - Primary identifier of the plugin to unregister.
   * @returns True if the plugin existed and was removed, false otherwise.
   *
   * @example
   * ```typescript
   * const removed = registry.unregister("custom-plugin");
   * ```
   */
  unregister(name) {
    const key = name.toLowerCase();
    const plugin = this.plugins.get(key);
    if (!plugin) return false;
    this.plugins.delete(key);
    if (plugin.aliases) {
      for (const alias of plugin.aliases) {
        if (this.aliases.get(alias.toLowerCase()) === key) {
          this.aliases.delete(alias.toLowerCase());
        }
      }
    }
    for (const [alias, target] of this.aliases.entries()) {
      if (target === key) {
        this.aliases.delete(alias);
      }
    }
    return true;
  }
  /**
   * Backward-compatibility method to find a plugin capable of handling the data.
   *
   * @param data - Candidate payload.
   * @returns Resolved plugin or undefined if none compatible.
   */
  findHandler(data) {
    try {
      return this.autoDetect(data);
    } catch {
      return void 0;
    }
  }
  /**
   * Backward-compatibility method listing all registered plugins.
   *
   * @returns Readonly array of active plugins.
   */
  list() {
    return Object.freeze(Array.from(this.plugins.values()));
  }
  /**
   * Iterator implementation allowing for...of traversal over all registered plugins.
   */
  [Symbol.iterator]() {
    return this.plugins.values();
  }
  /**
   * Formats the registry as a clean diagnostic string.
   *
   * @returns String summary in the form "VisualizerRegistry(N plugins: p1, p2, ...)".
   */
  toString() {
    const names = Array.from(this.plugins.keys()).join(", ");
    return `VisualizerRegistry(${this.plugins.size} plugins: ${names})`;
  }
};
var defaultVisualizerRegistry = new VisualizerRegistry();

// src/visualization/build-standalone-html/build-standalone-html.ts
var import_node_fs = require("fs");
var import_node_path = require("path");
function resolveVendorScript(lib) {
  const searchPaths = {
    plotly: [
      (0, import_node_path.resolve)("node_modules/plotly.js-dist-min/plotly.min.js"),
      (0, import_node_path.resolve)("../node_modules/plotly.js-dist-min/plotly.min.js"),
      (0, import_node_path.resolve)("geometry/node_modules/plotly.js-dist-min/plotly.min.js")
    ],
    two: [
      (0, import_node_path.resolve)("node_modules/two.js/build/two.min.js"),
      (0, import_node_path.resolve)("../node_modules/two.js/build/two.min.js"),
      (0, import_node_path.resolve)("geometry/node_modules/two.js/build/two.min.js")
    ]
  };
  for (const candidate of searchPaths[lib]) {
    if ((0, import_node_fs.existsSync)(candidate)) {
      return candidate;
    }
  }
  return null;
}
function buildLibraryTags(libraries, inline) {
  const tags = [];
  for (const lib of libraries) {
    const localPath = resolveVendorScript(lib);
    if (localPath && inline) {
      try {
        const code = (0, import_node_fs.readFileSync)(localPath, "utf-8");
        tags.push(`<!-- ${lib} (inlined offline) -->
<script>
${code}
</script>`);
        continue;
      } catch {
      }
    }
    if (localPath) {
      tags.push(`<script src="file://${localPath}"></script>`);
    } else {
      const cdnMap = {
        plotly: "https://cdn.plot.ly/plotly-2.35.2.min.js",
        two: "https://cdnjs.cloudflare.com/ajax/libs/two.js/0.8.14/two.min.js"
      };
      tags.push(`<script src="${cdnMap[lib]}"></script>`);
    }
  }
  return tags.join("\n");
}
function buildStandaloneHtml(params) {
  const { plugins, data, options } = params;
  const title = options?.title ?? "Geometric Matrix Visualizer";
  const theme = options?.theme ?? "dark";
  const inlineScripts = options?.inlineScripts ?? true;
  const isLight = theme === "light";
  const bg = isLight ? "#f4f4f5" : "#09090b";
  const cardBg = isLight ? "#ffffff" : "#18181b";
  const textColor = isLight ? "#18181b" : "#f4f4f5";
  const subtextColor = isLight ? "#71717a" : "#a1a1aa";
  const border = isLight ? "#e4e4e7" : "#27272a";
  const requiredLibs = /* @__PURE__ */ new Set();
  for (const p of plugins) {
    for (const lib of p.requiredLibraries) {
      requiredLibs.add(lib);
    }
  }
  const scriptTags = buildLibraryTags(requiredLibs, inlineScripts);
  const totalW = options?.width ?? (plugins.length > 1 ? 1160 : 640);
  const totalH = options?.height ?? 640;
  const panelW = plugins.length > 1 ? Math.floor((totalW - 80) / plugins.length) : totalW - 60;
  const panelH = totalH - 120;
  const panelContainers = [];
  const clientScripts = [];
  plugins.forEach((plugin, index) => {
    const containerId = `panel_container_${plugin.id}_${index}`;
    const context = {
      containerId,
      width: panelW,
      height: panelH,
      theme,
      options: options?.pluginOptions
    };
    panelContainers.push(`
      <div class="panel-card">
        <div class="panel-header">
          <span class="panel-title">${plugin.name}</span>
          <span class="panel-badge">${plugin.id}</span>
        </div>
        <div id="${containerId}" class="panel-canvas"></div>
      </div>
    `);
    clientScripts.push(plugin.renderClientScript(data, context));
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  ${scriptTags}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: ${bg};
      color: ${textColor};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      overflow-x: hidden;
    }
    .header {
      width: 100%;
      max-width: ${totalW}px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .title-group h1 {
      font-size: 20px;
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    .title-group p {
      font-size: 12px;
      color: ${subtextColor};
      margin-top: 4px;
    }
    .dashboard-grid {
      display: flex;
      flex-direction: row;
      gap: 20px;
      width: 100%;
      max-width: ${totalW}px;
      justify-content: center;
      align-items: stretch;
    }
    .panel-card {
      background: ${cardBg};
      border: 1px solid ${border};
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 24px rgba(0,0,0,0.25);
    }
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .panel-title {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: ${textColor};
    }
    .panel-badge {
      font-size: 10px;
      font-family: monospace;
      padding: 2px 8px;
      border-radius: 4px;
      background: ${border};
      color: ${subtextColor};
      text-transform: uppercase;
    }
    .panel-canvas {
      width: ${panelW}px;
      height: ${panelH}px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      overflow: hidden;
      background: ${theme === "light" ? "#ffffff" : "#000000"};
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="title-group">
      <h1>${title}</h1>
      <p>Universal Linguistic Matrix Model \u2022 Standalone Geometric Viewer</p>
    </div>
  </div>

  <div class="dashboard-grid">
    ${panelContainers.join("\n")}
  </div>

  <script>
    document.addEventListener("DOMContentLoaded", function() {
      ${clientScripts.join("\n")}
    });
  </script>
</body>
</html>`;
}

// src/visualization/open-standalone-window/open-standalone-window.types.ts
var import_effect5 = require("effect");
var OfflineViolationError = class extends import_effect5.Schema.TaggedError()(
  "OfflineViolationError",
  {
    url: import_effect5.Schema.String,
    message: import_effect5.Schema.String
  }
) {
};
var WindowLaunchError = class extends import_effect5.Schema.TaggedError()(
  "WindowLaunchError",
  {
    command: import_effect5.Schema.String,
    message: import_effect5.Schema.String,
    cause: import_effect5.Schema.optional(import_effect5.Schema.Unknown)
  }
) {
};

// src/visualization/open-standalone-window/open-standalone-window.ts
var import_node_fs2 = require("fs");
var import_node_path2 = require("path");
var import_node_os = require("os");
var import_node_child_process = require("child_process");
var EXTERNAL_URL_REGEX = /<(?:script|link|img|iframe)\b[^>]*?\b(?:src|href)=["']?(https?:\/\/[^\s"'>]+)["']?/i;
var assertOfflineHtml = function assertOfflineHtml2(html) {
  const match = EXTERNAL_URL_REGEX.exec(html);
  if (match && match[1]) {
    throw new OfflineViolationError({
      url: match[1],
      message: `Offline violation: external resource detected: ${match[1]}`
    });
  }
};
var formatLaunchArguments = function formatLaunchArguments2(filePath, options, osPlatform = (0, import_node_os.platform)()) {
  const width = options?.width ?? 1024;
  const height = options?.height ?? 768;
  const frameless = options?.frameless ?? options?.appMode ?? true;
  const fileUrl = `file://${filePath}`;
  if (frameless) {
    if (osPlatform === "darwin") {
      return {
        command: "open",
        args: [
          "-na",
          "Google Chrome",
          "--args",
          `--app=${fileUrl}`,
          `--window-size=${width},${height}`
        ]
      };
    }
    if (osPlatform === "win32") {
      return {
        command: "cmd.exe",
        args: [
          "/c",
          "start",
          "chrome",
          `--app=${fileUrl}`,
          `--window-size=${width},${height}`
        ]
      };
    }
    return {
      command: "google-chrome",
      args: [`--app=${fileUrl}`, `--window-size=${width},${height}`]
    };
  }
  if (osPlatform === "darwin") {
    return {
      command: "open",
      args: [filePath]
    };
  }
  if (osPlatform === "win32") {
    return {
      command: "cmd.exe",
      args: ["/c", "start", filePath]
    };
  }
  return {
    command: "xdg-open",
    args: [filePath]
  };
};
var openStandaloneWindow = function openStandaloneWindow2(html, options) {
  assertOfflineHtml(html);
  const outputPath = options?.outputPath ?? (0, import_node_path2.join)(
    (0, import_node_os.tmpdir)(),
    `cipher-visualizer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.html`
  );
  (0, import_node_fs2.mkdirSync)((0, import_node_path2.dirname)(outputPath), { recursive: true });
  (0, import_node_fs2.writeFileSync)(outputPath, html, "utf-8");
  const autoOpen = options?.autoOpen ?? true;
  const autoCleanTempFile = options?.autoCleanTempFile ?? true;
  const launchConfig = formatLaunchArguments(outputPath, options);
  let child;
  if (autoOpen) {
    try {
      if (options?.spawnFn) {
        child = options.spawnFn(launchConfig.command, launchConfig.args, {
          detached: true,
          stdio: "ignore"
        });
      } else {
        const nativeChild = (0, import_node_child_process.spawn)(launchConfig.command, launchConfig.args, {
          detached: true,
          stdio: "ignore"
        });
        nativeChild.unref();
        child = nativeChild;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new WindowLaunchError({
        command: `${launchConfig.command} ${launchConfig.args.join(" ")}`,
        message: `Failed to spawn desktop window process: ${message}`,
        cause: err
      });
    }
  }
  let isClosed = false;
  const close = () => {
    if (isClosed) return;
    isClosed = true;
    if (child?.kill) {
      try {
        child.kill();
      } catch {
      }
    }
    if (autoCleanTempFile && (0, import_node_fs2.existsSync)(outputPath)) {
      try {
        (0, import_node_fs2.unlinkSync)(outputPath);
      } catch {
      }
    }
  };
  const handle = {
    pid: child?.pid,
    filePath: outputPath,
    close,
    html,
    command: `${launchConfig.command} ${launchConfig.args.join(" ")}`
  };
  const promise = Promise.resolve(handle);
  const combined = Object.assign(promise, handle);
  return combined;
};

// src/visualization/cipher-show/cipher-show.ts
var import_promises = require("fs/promises");
var import_node_path3 = require("path");
var showMatrix = async function showMatrix2(matrix, options) {
  const registry = options?.registry ?? defaultVisualizerRegistry;
  const plugin = options?.visualizer ? registry.get(options.visualizer) : registry.autoDetect(matrix);
  const output = plugin.render(matrix, options?.pluginOptions);
  const html = output.html;
  assertOfflineHtml(html);
  const shouldLaunch = options?.launchWindow ?? true;
  let windowHandle;
  if (shouldLaunch) {
    const handle = await openStandaloneWindow(html, options);
    windowHandle = handle;
  }
  const visualizerUsed = plugin.name;
  const result = {
    html,
    windowHandle,
    visualizerUsed,
    toString() {
      const winState = windowHandle ? `PID ${windowHandle.pid ?? "active"}` : "headless";
      return `ShowMatrixResult(visualizer: "${visualizerUsed}", window: ${winState}, bytes: ${html.length})`;
    },
    toJSON() {
      return {
        visualizerUsed,
        html,
        windowHandle: windowHandle ? {
          pid: windowHandle.pid,
          filePath: windowHandle.filePath,
          command: windowHandle.command
        } : void 0
      };
    }
  };
  return Object.freeze(result);
};
var exportMatrixHtml = async function exportMatrixHtml2(matrix, options) {
  const registry = options.registry ?? defaultVisualizerRegistry;
  const plugin = options.visualizer ? registry.get(options.visualizer) : registry.autoDetect(matrix);
  const output = plugin.render(matrix, options.pluginOptions);
  const html = output.html;
  assertOfflineHtml(html);
  const destPath = options.outputPath;
  await (0, import_promises.mkdir)((0, import_node_path3.dirname)(destPath), { recursive: true });
  await (0, import_promises.writeFile)(destPath, html, "utf-8");
  return destPath;
};
async function show(matrix, options, registry) {
  return showMatrix(matrix, {
    ...options,
    registry: registry ?? options?.registry
  });
}
async function exportHtml(matrix, outputPath, options, registry) {
  return exportMatrixHtml(matrix, {
    ...options,
    outputPath,
    registry: registry ?? options?.registry
  });
}
function registerVisualizer(plugin) {
  defaultVisualizerRegistry.register(plugin);
}

// src/visualization/plugins/numeric-matrix/numeric-matrix.ts
function extractMatrix3(data) {
  if (typeof data === "object" && data !== null) {
    if ("matrix" in data && Array.isArray(data.matrix)) {
      return data.matrix;
    }
  }
  if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
    return data;
  }
  return null;
}
var numericMatrixPlugin = {
  id: "matrix-heatmap",
  name: "Numeric Matrix Heatmap",
  description: "Renders cell numerical density and value distribution with interactive coordinates",
  requiredLibraries: ["plotly"],
  canHandle(data) {
    return extractMatrix3(data) !== null;
  },
  renderClientScript(data, context) {
    const matrix = extractMatrix3(data);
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
  }
};

// src/visualization/plugins/composite-visualizer/composite-visualizer.ts
function isCipherGeometry(data) {
  return typeof data === "object" && data !== null && "points" in data && Array.isArray(data.points) && "matrix" in data && Array.isArray(data.matrix);
}
var compositeVisualizerPlugin = {
  id: "composite",
  name: "Composite Cymatics & Word Geometry Dashboard",
  description: "Dual-panel view rendering the Chladni sand resonance plate side-by-side with the geometric vector path",
  requiredLibraries: ["plotly", "two"],
  canHandle(data) {
    return isCipherGeometry(data);
  },
  renderClientScript(data, context) {
    const halfWidth = Math.floor((context.width - 48) / 2);
    const leftId = `${context.containerId}_cymatics`;
    const rightId = `${context.containerId}_polygon`;
    const leftContext = {
      ...context,
      containerId: leftId,
      width: halfWidth,
      height: context.height
    };
    const rightContext = {
      ...context,
      containerId: rightId,
      width: halfWidth,
      height: context.height
    };
    const scriptLeft = cymaticPlatePlugin.renderClientScript(data.matrix, leftContext);
    const scriptRight = wordPolygonPlugin.renderClientScript(data.points, rightContext);
    return `
      (function() {
        var parent = document.getElementById("${context.containerId}");
        if (!parent) return;
        parent.innerHTML = [
          '<div style="display:flex; flex-direction:row; gap:24px; justify-content:center; align-items:center; width:100%; height:100%;">',
          '  <div style="display:flex; flex-direction:column; align-items:center;">',
          '    <div style="font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:0.1em; color:#a1a1aa; margin-bottom:12px;">Cymatics Resonant Plate</div>',
          '    <div id="${leftId}" style="width:${halfWidth}px; height:${context.height}px; border-radius:8px; overflow:hidden; background:#000;"></div>',
          '  </div>',
          '  <div style="display:flex; flex-direction:column; align-items:center;">',
          '    <div style="font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:0.1em; color:#a1a1aa; margin-bottom:12px;">Word Sacred Geometry</div>',
          '    <div id="${rightId}" style="width:${halfWidth}px; height:${context.height}px; border-radius:8px; overflow:hidden; background:#000;"></div>',
          '  </div>',
          '</div>'
        ].join('\\n');

        ${scriptLeft}
        ${scriptRight}
      })();
    `;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ChladniParametersSchema,
  CymaticPlateConfigSchema,
  FractalViewerConfigSchema,
  HEBREW_ALPHABET_22,
  MandalaPolygonConfigSchema,
  MandalaVertexSchema,
  OfflineViolationError,
  PowerPointCoordinateSchema,
  SOFIT_TO_BASE_INDEX,
  VisualizerNotFoundError,
  VisualizerRegistry,
  WindowLaunchError,
  assertOfflineHtml,
  buildStandaloneHtml,
  calculateFocalPowerPoints,
  calculatePowerPoints,
  compositeVisualizerPlugin,
  cymaticPlatePlugin,
  defaultVisualizerRegistry,
  deriveChladniParameters,
  exportHtml,
  exportMatrixHtml,
  formatLaunchArguments,
  generateAlphabetVertices,
  mod22,
  numericMatrixPlugin,
  openStandaloneWindow,
  registerVisualizer,
  renderCymaticPlate,
  renderFractalViewer,
  renderWordMandala,
  ruleOfThirdsFractalPlugin,
  show,
  showMatrix,
  wordPolygonPlugin
});
//# sourceMappingURL=visualization.cjs.map