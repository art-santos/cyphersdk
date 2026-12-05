/**
 * Vector Glyph Mandala Visualizer Quad Implementation.
 *
 * Mathematical Algorithm:
 * In ancient Semitic cryptanalysis and sacred geometry, Hebrew words are inscribed
 * onto a circular 22-node letter disk representing the consonants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * The angular coordinate for alphabet letter index $k \in \{0, \dots, 21\}$ begins at the
 * zenith ($-\pi/2$, Alef) and steps uniformly clockwise:
 *
 * $$\theta_k = -\frac{\pi}{2} + \frac{2\pi k}{22}$$
 *
 * The corresponding Cartesian coordinates on a 2D Euclidean canvas are:
 *
 * $$x_k = cx + R \cos(\theta_k)$$
 * $$y_k = cy + R \sin(\theta_k)$$
 *
 * Ring Z/22Z Invariant:
 * Consonant index normalization satisfies canonical non-negative modular arithmetic:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Vertex Generation: $O(V)$ where $V = 22$.
 * - Word Path Tracing: $O(\sum |w_i|)$ where $|w_i|$ is letter length of input words.
 * - Total Space Complexity: $O(V + \sum |w_i|)$ for polygon coordinate nodes.
 *
 * @module WordPolygonMandala
 */

import type {
  VisualizerPlugin,
  VisualizerRenderContext,
  CipherGeometry,
  CipherPoint,
} from "../../types.ts";
import type {
  MandalaVertex,
  MandalaPolygon,
  MandalaPolygonConfig,
  MandalaSvgResult,
  GenerateAlphabetVerticesFn,
  RenderWordMandalaFn,
} from "./word-polygon.types.ts";

/**
 * Canonical 22-letter Hebrew alphabet consonant series ordered 0..21.
 */
export const HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Mapping of final letter forms (sofit) to their base consonant alphabet indices.
 */
export const SOFIT_TO_BASE_INDEX: Readonly<Record<string, number>> = Object.freeze({
  "ך": 10, // Kaf sofit -> Kaf (10)
  "ם": 12, // Mem sofit -> Mem (12)
  "ן": 13, // Nun sofit -> Nun (13)
  "ף": 16, // Pe sofit -> Pe (16)
  "ץ": 17, // Tsadi sofit -> Tsadi (17)
});

/**
 * Preserves canonical residues in the Hebrew consonant Ring Z/22Z.
 *
 * Mathematical Formula:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @param n Arbitrary integer index or offset.
 * @returns Canonical non-negative residue in the interval [0, 21].
 *
 * @example
 * ```typescript
 * import { mod22 } from "./word-polygon.ts";
 * const r1 = mod22(-1); // 21 (Tav)
 * const r2 = mod22(22); // 0 (Alef)
 * ```
 */
export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Rounds coordinate values to 4 decimal places, suppressing negative zero.
 *
 * @param val Raw floating point coordinate.
 * @returns Rounded clean coordinate.
 */
function roundCoord(val: number): number {
  const rounded = Math.round(val * 10000) / 10000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Generates the 22 circular vertex coordinates for the Hebrew alphabet disk.
 *
 * Mathematical Algorithm:
 * 1. Derives center coordinates $(cx, cy)$, defaulting to $(R, R)$ when omitted.
 * 2. For each consonant index $k \in \{0, \dots, 21\}$:
 *    $$\theta_k = -\frac{\pi}{2} + \frac{2\pi k}{22}$$
 *    $$x_k = cx + R \cos(\theta_k), \quad y_k = cy + R \sin(\theta_k)$$
 * 3. Associates each coordinate pair with the corresponding Hebrew consonant glyph.
 * 4. Deeply freezes and returns the array of 22 vertex descriptors.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant 22 iterations.
 * - Space Complexity: $O(1)$ constant 22 descriptors.
 *
 * @param radius Radius of the circular letter disk in pixels.
 * @param center Optional Cartesian center coordinates `{ x, y }`.
 * @returns Immutable array of 22 perimeter `MandalaVertex` nodes.
 *
 * @example
 * ```typescript
 * import { generateAlphabetVertices } from "./word-polygon.ts";
 * const vertices = generateAlphabetVertices(200, { x: 250, y: 250 });
 * console.log(vertices[0].label); // "א" at (250, 50)
 * ```
 */
export const generateAlphabetVertices: GenerateAlphabetVerticesFn = (
  radius: number,
  center?: { readonly x: number; readonly y: number }
): readonly MandalaVertex[] => {
  const cx = center?.x ?? radius;
  const cy = center?.y ?? radius;
  const vertices: MandalaVertex[] = [];

  for (let k = 0; k < 22; k++) {
    const theta = -Math.PI / 2 + (2 * Math.PI * k) / 22;
    const x = roundCoord(cx + radius * Math.cos(theta));
    const y = roundCoord(cy + radius * Math.sin(theta));
    vertices.push(
      Object.freeze({
        index: k,
        x,
        y,
        label: HEBREW_ALPHABET_22[k]!,
      })
    );
  }

  return Object.freeze(vertices);
};

/**
 * Renders a collection of words or word vectors as a standalone mandala SVG.
 *
 * Mathematical Algorithm:
 * 1. Computes circular 22-letter disk perimeter vertices at radius $R$ centered at $(W/2, H/2)$.
 * 2. Maps each input token (Hebrew string or numerical residue sequence):
 *    - Strings: resolves characters to base consonant indices in $\mathbb{Z}/22\mathbb{Z}$,
 *      normalizing sofit forms (ך -> כ, ם -> מ, ן -> נ, ף -> פ, ץ -> צ).
 *    - Numbers: projects residues modulo 22 into corresponding vertex coordinates.
 * 3. Assembles closed polygonal chord paths connecting vertices sequentially.
 * 4. Generates standalone valid SVG XML markup containing disk circles, polygon chords,
 *    and letter glyph labels.
 * 5. Returns deeply frozen `MandalaSvgResult` with `toString()` and `toJSON()` formatters.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(V + \sum |w_i|)$ where $V = 22$ and $|w_i|$ is token length.
 * - Space Complexity: $O(V + \sum |w_i|)$ for geometry point arrays and SVG string markup.
 *
 * @param words Collection of Hebrew words (strings) or numerical residue vectors.
 * @param config Optional visual configuration options.
 * @returns Standalone `MandalaSvgResult` containing vector SVG markup and polygon geometries.
 *
 * @example
 * ```typescript
 * import { renderWordMandala } from "./word-polygon.ts";
 * const result = renderWordMandala(["אמת", "שלום"], {
 *   radius: 200,
 *   width: 500,
 *   height: 500,
 * });
 * console.log(result.svg.startsWith("<svg")); // true
 * console.log(result.polygons.length); // 2
 * ```
 */
export const renderWordMandala: RenderWordMandalaFn = (
  words: readonly (string | readonly number[])[],
  config?: MandalaPolygonConfig
): MandalaSvgResult => {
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

  const polygons: MandalaPolygon[] = [];

  for (const wordItem of words) {
    const points: { readonly x: number; readonly y: number }[] = [];
    let wordLabel = "";

    if (typeof wordItem === "string") {
      wordLabel = wordItem;
      for (const ch of wordItem) {
        let letterIndex: number | undefined = SOFIT_TO_BASE_INDEX[ch];
        if (letterIndex === undefined) {
          const idx = HEBREW_ALPHABET_22.indexOf(ch);
          if (idx !== -1) {
            letterIndex = idx;
          }
        }
        if (letterIndex !== undefined) {
          const v = vertices[mod22(letterIndex)]!;
          points.push(Object.freeze({ x: v.x, y: v.y }));
        }
      }
    } else if (Array.isArray(wordItem)) {
      wordLabel = wordItem
        .map((n) => HEBREW_ALPHABET_22[mod22(n)] ?? "")
        .join("");
      for (const n of wordItem) {
        const v = vertices[mod22(n)]!;
        points.push(Object.freeze({ x: v.x, y: v.y }));
      }
    }

    polygons.push(
      Object.freeze({
        word: wordLabel,
        points: Object.freeze(points),
      })
    );
  }

  // Construct pure standalone SVG XML markup
  const svgLines: string[] = [];
  svgLines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`
  );

  // Background disk circle
  svgLines.push(
    `  <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="1" />`
  );

  // Word polygon chords
  for (const poly of polygons) {
    if (poly.points.length > 0) {
      const pointsAttr = poly.points.map((p) => `${p.x},${p.y}`).join(" ");
      svgLines.push(
        `  <polygon points="${pointsAttr}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`
      );
    }
  }

  // Perimeter letter vertex nodes and labels
  for (const v of vertices) {
    svgLines.push(
      `  <circle cx="${v.x}" cy="${v.y}" r="4" fill="${strokeColor}" />`
    );
    if (showLabels) {
      const theta = -Math.PI / 2 + (2 * Math.PI * v.index) / 22;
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

  const result: MandalaSvgResult = {
    svg,
    vertices,
    polygons: frozenPolygons,
    dimensions,
    toString(): string {
      return `MandalaSvgResult(${frozenPolygons.length} polygons, ${vertices.length} vertices, ${dimensions.width}x${dimensions.height}px)`;
    },
    toJSON(): Record<string, unknown> {
      return {
        svg,
        vertices,
        polygons: frozenPolygons,
        dimensions,
      };
    },
  };

  return Object.freeze(result);
};

/**
 * Extracts point arrays from supported visualizer payloads.
 */
function extractPoints(data: unknown): readonly CipherPoint[] | null {
  if (typeof data === "object" && data !== null) {
    if ("points" in data && Array.isArray((data as CipherGeometry).points)) {
      return (data as CipherGeometry).points;
    }
  }
  if (
    Array.isArray(data) &&
    data.length > 0 &&
    typeof data[0] === "object" &&
    data[0] !== null &&
    "x" in data[0] &&
    "y" in data[0]
  ) {
    return data as readonly CipherPoint[];
  }
  return null;
}

/**
 * Visualizer plugin registering the Mandala word polygon visualizer with VisualizerRegistry.
 */
export const wordPolygonPlugin: VisualizerPlugin = {
  id: "polygon",
  name: "Word Geometric Vector Path (Two.js Mandala)",
  description:
    "Renders sequential word coordinate glyphs and closed polygonal paths using Two.js vector graphics",
  requiredLibraries: ["two"],

  canHandle(data: unknown): boolean {
    return extractPoints(data) !== null;
  },

  renderClientScript(data: unknown, context: VisualizerRenderContext): string {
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
  },
};
