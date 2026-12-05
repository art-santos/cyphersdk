/**
 * Rule of Thirds Fractal Visualizer Quad Implementation.
 *
 * Mathematical Algorithm:
 * In historical cryptanalysis and sacred composition, $3^k \times 3^k$ matrices
 * are analyzed through recursive $3 \times 3$ grid partitions. The Rule of Thirds
 * establishes four primary focal intersection nodes ("Power Points"):
 *
 * $$p_1 = \lfloor N / 3 \rfloor, \quad p_2 = \lfloor 2N / 3 \rfloor$$
 *
 * Intersection Nodes:
 * - Top-Left:     $(p_1, p_1)$
 * - Top-Right:    $(p_1, p_2)$
 * - Bottom-Left:  $(p_2, p_1)$
 * - Bottom-Right: $(p_2, p_2)$
 *
 * Ring Z/22Z Invariant:
 * Numerical residues in Hebrew gematria matrix arithmetic satisfy:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Calculation of Power Points: $O(1)$
 * - Headless Vector SVG Generation: $O(N^2)$ for an $N \times N$ cell grid.
 *
 * @module RuleOfThirdsFractal
 */

import type {
  VisualizerPlugin,
  VisualizerRenderContext,
  CipherGeometry,
} from "../../types.ts";
import type {
  PowerPointCoordinate,
  FractalViewerConfig,
  FractalRenderResult,
  FocalPowerPoint,
} from "./rule-of-thirds-fractal.types.ts";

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
 *
 * @example
 * ```typescript
 * const residue = mod22(-1); // 21
 * const identity = mod22(22); // 0
 * const wrapped = mod22(25); // 3
 * ```
 */
export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Computes the four Rule-of-Thirds focal Power Point intersection nodes for a 2D matrix.
 *
 * Mathematical Algorithm:
 * 1. For a square matrix of dimension $N$:
 *    - First third partition index: $p_1 = \lfloor N / 3 \rfloor$
 *    - Second third partition index: $p_2 = \lfloor 2N / 3 \rfloor$
 * 2. Combines the partition indices into four Cartesian coordinates $(row, col)$:
 *    - $(p_1, p_1)$ -> "Top-Left Power Point"
 *    - $(p_1, p_2)$ -> "Top-Right Power Point"
 *    - $(p_2, p_1)$ -> "Bottom-Left Power Point"
 *    - $(p_2, p_2)$ -> "Bottom-Right Power Point"
 * 3. Extracts cell values directly from matrix coordinates.
 * 4. Deeply freezes coordinate descriptors and returns immutable array.
 *
 * Complexity:
 * - Time: $O(1)$ coordinate derivation and cell access.
 * - Space: $O(1)$ auxiliary memory.
 *
 * @param matrix - 2D numerical matrix of dimension $N \times N$.
 * @returns Readonly frozen array of 4 `PowerPointCoordinate` descriptors (empty if $N < 3$).
 *
 * @example
 * ```typescript
 * const matrix = [
 *   [10, 20, 30],
 *   [40, 50, 60],
 *   [70, 80, 90]
 * ];
 * const points = calculatePowerPoints(matrix);
 * console.log(points[0]);
 * // { row: 1, col: 1, value: 50, label: "Top-Left Power Point" }
 * ```
 */
export function calculatePowerPoints(
  matrix: readonly (readonly number[])[]
): readonly PowerPointCoordinate[] {
  if (!matrix || matrix.length < 3) {
    return Object.freeze([]);
  }

  const n = matrix.length;
  const p1 = Math.floor(n / 3);
  const p2 = Math.floor((2 * n) / 3);

  const getCellValue = (r: number, c: number): number => {
    const row = matrix[r];
    if (!row) return 0;
    return row[c] ?? 0;
  };

  const powerPoints: readonly PowerPointCoordinate[] = Object.freeze([
    Object.freeze({
      row: p1,
      col: p1,
      value: getCellValue(p1, p1),
      label: "Top-Left Power Point",
    }),
    Object.freeze({
      row: p1,
      col: p2,
      value: getCellValue(p1, p2),
      label: "Top-Right Power Point",
    }),
    Object.freeze({
      row: p2,
      col: p1,
      value: getCellValue(p2, p1),
      label: "Bottom-Left Power Point",
    }),
    Object.freeze({
      row: p2,
      col: p2,
      value: getCellValue(p2, p2),
      label: "Bottom-Right Power Point",
    }),
  ]);

  return powerPoints;
}

// IMPLEMENTER INSTRUCTIONS:
// assemble pure headless SVG XML markup string without browser DOM or canvas dependencies.
// Include viewBox, width, height, background rect, cell rects with highlight styling for focal nodes,
// third partition lines at x1, x2, y1, y2, and optional cell text values when showValues is true.

/**
 * Headlessly renders a 2D numerical matrix as a standalone vector SVG string
 * structured according to the Rule of Thirds geometric grid.
 *
 * Mathematical Algorithm:
 * 1. Computes total pixel dimensions from $N$ and `cellSize`:
 *    $$\text{width} = N \times \text{cellSize}, \quad \text{height} = N \times \text{cellSize}$$
 * 2. Calculates third partition boundary positions in pixels:
 *    $$x_1 = \lfloor N / 3 \rfloor \times \text{cellSize}, \quad x_2 = \lfloor 2N / 3 \rfloor \times \text{cellSize}$$
 *    $$y_1 = \lfloor N / 3 \rfloor \times \text{cellSize}, \quad y_2 = \lfloor 2N / 3 \rfloor \times \text{cellSize}$$
 * 3. Emits `<line>` elements with class `rule-of-thirds-line` along $x_1, x_2, y_1, y_2$.
 * 4. Renders `<rect>` elements for all $N \times N$ cells. When a cell matches a focal Power Point,
 *    it is tagged with class `power-point-cell` and styled with `highlightColor`.
 * 5. If `showValues` is enabled (default `true`), renders `<text>` elements with cell values.
 * 6. Bundles SVG markup, power point descriptors, dimensions, and DevEx formatters (`toString`, `toJSON`).
 *
 * Complexity:
 * - Time: $O(N^2)$ to render each cell into SVG string format.
 * - Space: $O(N^2)$ to assemble SVG markup.
 *
 * @param matrix - 2D numerical matrix of dimension $N \times N$.
 * @param config - Optional configuration overrides (cellSize, highlightColor, gridStrokeColor, showValues).
 * @returns Deeply frozen `FractalRenderResult` containing SVG XML string and metadata.
 *
 * @example
 * ```typescript
 * const matrix = [
 *   [1, 2, 3],
 *   [4, 5, 6],
 *   [7, 8, 9]
 * ];
 * const result = renderFractalViewer(matrix, { cellSize: 40 });
 * console.log(result.dimensions); // { width: 120, height: 120 }
 * console.log(result.toString()); // "FractalRenderResult(3x3, 4 power points, 120x120px)"
 * ```
 */
export function renderFractalViewer(
  matrix: readonly (readonly number[])[],
  config?: FractalViewerConfig
): FractalRenderResult {
  const n = matrix.length;
  const cellSize = config?.cellSize ?? 40;
  const highlightColor = config?.highlightColor ?? "#FFD700";
  const gridStrokeColor = config?.gridStrokeColor ?? "#4A5568";
  const showValues = config?.showValues ?? true;

  const width = n * cellSize;
  const height = n * cellSize;
  const powerPoints = calculatePowerPoints(matrix);

  const p1 = Math.floor(n / 3);
  const p2 = Math.floor((2 * n) / 3);
  const x1 = p1 * cellSize;
  const x2 = p2 * cellSize;
  const y1 = p1 * cellSize;
  const y2 = p2 * cellSize;

  const svgParts: string[] = [];

  // 1. Root SVG Element & Inline Styling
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

  // 2. Background Rect
  svgParts.push(
    `<rect class="fractal-bg" x="0" y="0" width="${width}" height="${height}" fill="#1A202C" />`
  );

  // 3. Grid Cells
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const isPowerPoint =
        n >= 3 && (r === p1 || r === p2) && (c === p1 || c === p2);
      const cellX = c * cellSize;
      const cellY = r * cellSize;
      const cellFill = isPowerPoint ? highlightColor : "#2D3748";
      const cellStroke = isPowerPoint ? highlightColor : gridStrokeColor;
      const strokeWidth = isPowerPoint ? 2 : 1;
      const className = isPowerPoint
        ? "fractal-cell power-point-cell"
        : "fractal-cell";
      const dataAttr = isPowerPoint ? 'data-power-point="true"' : 'data-power-point="false"';

      svgParts.push(
        `<rect class="${className}" x="${cellX}" y="${cellY}" width="${cellSize}" height="${cellSize}" fill="${cellFill}" stroke="${cellStroke}" stroke-width="${strokeWidth}" ${dataAttr} />`
      );
    }
  }

  // 4. Rule of Thirds Partition Lines (demarcating thirds when N >= 3)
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

  // 5. Numerical Cell Text (when showValues is enabled)
  if (showValues) {
    const fontSize = Math.max(10, Math.floor(cellSize * 0.35));
    for (let r = 0; r < n; r++) {
      const row = matrix[r];
      for (let c = 0; c < n; c++) {
        const val = row?.[c] ?? 0;
        const textX = c * cellSize + cellSize / 2;
        const textY = r * cellSize + cellSize / 2;
        const isPowerPoint =
          n >= 3 && (r === p1 || r === p2) && (c === p1 || c === p2);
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

  const result: FractalRenderResult = Object.freeze({
    svg,
    powerPoints: frozenPowerPoints,
    dimensions: frozenDimensions,
    toString(): string {
      return `FractalRenderResult(${n}x${n}, ${powerPoints.length} power points, ${width}x${height}px)`;
    },
    toJSON(): Record<string, unknown> {
      return {
        svg,
        powerPoints: Array.from(powerPoints),
        dimensions: { width, height },
      };
    },
  });

  return result;
}

// ---------------------------------------------------------------------------
// Backward Compatibility for VisualizerRegistry & Legacy Consumers
// ---------------------------------------------------------------------------

/**
 * Extracts a 2D numerical matrix from arbitrary input payloads.
 */
function extractMatrix(data: unknown): readonly (readonly number[])[] | null {
  if (typeof data === "object" && data !== null) {
    if ("matrix" in data) {
      const candidate = (data as CipherGeometry).matrix;
      if (Array.isArray(candidate)) {
        return candidate;
      }
    }
  }
  if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
    return data as readonly (readonly number[])[];
  }
  return null;
}

/**
 * Computes exact grid indices and pixel coordinates for the four
 * Rule of Thirds focal intersection power points (legacy API).
 *
 * @param n - Matrix row/column dimension
 * @param viewWidth - Viewport width in pixels
 * @param viewHeight - Viewport height in pixels
 * @returns Array of 4 focal power points
 */
export function calculateFocalPowerPoints(
  n: number,
  viewWidth: number,
  viewHeight: number
): readonly FocalPowerPoint[] {
  if (n < 3) return Object.freeze([]);

  const col1 = Math.floor(n / 3);
  const col2 = Math.floor((2 * n) / 3);
  const row1 = Math.floor(n / 3);
  const row2 = Math.floor((2 * n) / 3);

  const cellWidth = viewWidth / n;
  const cellHeight = viewHeight / n;

  const pairs = [
    [col1, row1],
    [col2, row1],
    [col1, row2],
    [col2, row2],
  ] as const;

  return Object.freeze(
    pairs.map(([col, row]) =>
      Object.freeze({
        colIndex: col,
        rowIndex: row,
        pixelX: (col + 0.5) * cellWidth,
        pixelY: (row + 0.5) * cellHeight,
      })
    )
  );
}

/**
 * The Rule of Thirds Fractal Pixel Visualizer Plugin for VisualizerRegistry.
 */
export const ruleOfThirdsFractalPlugin: VisualizerPlugin = {
  id: "rule-of-thirds",
  name: "Rule of Thirds Fractal Pixel Viewer",
  description:
    "Renders fractal matrices with 3x3 macro region dividers and focal node power points",
  requiredLibraries: [],

  canHandle(data: unknown): boolean {
    return extractMatrix(data) !== null;
  },

  renderClientScript(data: unknown, context: VisualizerRenderContext): string {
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
  },
};
