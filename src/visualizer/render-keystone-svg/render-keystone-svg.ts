/**
 * Vector SVG Keystone 2D Seal Generator.
 * Generates standalone SVG XML for the 4x4 Keystone Matrix and Temple Architecture.
 */

import { HEBREW_MISPAR_GADOL_TO_VALUE } from "../../matrix-2d/index.ts";
import {
  KEYSTONE_COORDINATE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
  CANONICAL_KEYSTONE_WORDS,
} from "../../keystone/index.ts";
import { isOuterWallCoordinate } from "../../temple/index.ts";
import type { Point2D } from "../types.ts";
import {
  COLOR_OUTER_WALL_AMBER,
  COLOR_INNER_SANCTUARY_BLUE,
  COLOR_CENTROID_GOLD,
  COLOR_KEYSTONE_PURPLE,
  COLOR_KEYSTONE_GOLD,
  DEFAULT_SVG_VIEWBOX_SIZE,
  type KeystoneSvgOptions,
} from "./render-keystone-svg.types.ts";

/**
 * Generates standalone SVG XML for the 4x4 Keystone Matrix and Temple Architecture.
 */
export function renderKeystoneSvg(options?: KeystoneSvgOptions): string {
  const viewBoxSize = options?.viewBoxSize ?? DEFAULT_SVG_VIEWBOX_SIZE;
  const width = options?.width ?? viewBoxSize;
  const height = options?.height ?? viewBoxSize;
  const viewBox = options?.viewBox ?? `0 0 ${width} ${height}`;

  const templeMode = options?.templeMode ?? false;
  const showRays = options?.showRays ?? false;

  const matrix = options?.matrix ?? CANONICAL_KEYSTONE_HEBREW_MATRIX;
  const defaultGrid = options?.numericalGrid ?? CANONICAL_KEYSTONE_NUMERICAL_GRID;

  const cellSize = 115;
  const gap = 16;
  const gridWidth = 4 * cellSize + 3 * gap;
  const gridHeight = 4 * cellSize + 3 * gap;
  const xStart = (width - gridWidth) / 2;
  const yStart = 150;

  // Function to compute cell center coordinate
  function getCellCenter(row: number, col: number): Point2D {
    return {
      x: xStart + col * (cellSize + gap) + cellSize / 2,
      y: yStart + row * (cellSize + gap) + cellSize / 2,
    };
  }

  const svgParts: string[] = [];

  svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">`);
  svgParts.push(`  <defs>`);
  svgParts.push(`    <filter id="glow-keystone" x="-30%" y="-30%" width="160%" height="160%">`);
  svgParts.push(`      <feGaussianBlur stdDeviation="6" result="blur" />`);
  svgParts.push(`      <feMerge>`);
  svgParts.push(`        <feMergeNode in="blur" />`);
  svgParts.push(`        <feMergeNode in="SourceGraphic" />`);
  svgParts.push(`      </feMerge>`);
  svgParts.push(`    </filter>`);
  svgParts.push(`    <filter id="glow-gold" x="-20%" y="-20%" width="140%" height="140%">`);
  svgParts.push(`      <feGaussianBlur stdDeviation="4" result="blur" />`);
  svgParts.push(`      <feMerge>`);
  svgParts.push(`        <feMergeNode in="blur" />`);
  svgParts.push(`        <feMergeNode in="SourceGraphic" />`);
  svgParts.push(`      </feMerge>`);
  svgParts.push(`    </filter>`);
  svgParts.push(`    <linearGradient id="keystone-grad" x1="0%" y1="0%" x2="100%" y2="100%">`);
  svgParts.push(`      <stop offset="0%" stop-color="#7C3AED" />`);
  svgParts.push(`      <stop offset="100%" stop-color="#4C1D95" />`);
  svgParts.push(`    </linearGradient>`);
  svgParts.push(`    <linearGradient id="amber-grad" x1="0%" y1="0%" x2="100%" y2="100%">`);
  svgParts.push(`      <stop offset="0%" stop-color="#F59E0B" />`);
  svgParts.push(`      <stop offset="100%" stop-color="#B45309" />`);
  svgParts.push(`    </linearGradient>`);
  svgParts.push(`    <linearGradient id="blue-grad" x1="0%" y1="0%" x2="100%" y2="100%">`);
  svgParts.push(`      <stop offset="0%" stop-color="#3B82F6" />`);
  svgParts.push(`      <stop offset="100%" stop-color="#1D4ED8" />`);
  svgParts.push(`    </linearGradient>`);
  svgParts.push(`  </defs>`);

  // Background
  svgParts.push(`  <rect width="100%" height="100%" fill="#0B0F19" />`);

  // Header Title
  const titleText = templeMode
    ? "REVELATION 22:21 - TEMPLE ARCHITECTURE SEAL"
    : "REVELATION 22:21 - 4x4 KEYSTONE MATRIX SEAL";
  const subtitleText = templeMode
    ? "Outer Wall (12 Gates) = 3174 (#D97706) | Inner Sanctuary (Holy of Holies) = 742 (#2563EB) | Total: 3916"
    : "Line 2 Hebrew Matrix | Keystone Tav (0, 2) [400] | Invariant Sum = 3916";

  svgParts.push(`  <g class="header-group">`);
  svgParts.push(`    <text x="${width / 2}" y="52" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#F8FAFC" letter-spacing="1.5">${titleText}</text>`);
  svgParts.push(`    <text x="${width / 2}" y="82" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="500" fill="#94A3B8">${subtitleText}</text>`);
  svgParts.push(`  </g>`);

  // Ray overlays when showRays is enabled
  if (showRays) {
    const keystoneWords = options?.keystoneWords ?? CANONICAL_KEYSTONE_WORDS;
    const rayColors = ["#EC4899", "#8B5CF6", "#10B981", "#F59E0B", "#06B6D4", "#EF4444", "#3B82F6"];

    svgParts.push(`  <g class="ray-overlays">`);
    keystoneWords.forEach((kw, idx) => {
      const coords = kw.coordinates;
      if (!coords || coords.length < 2) return;
      const color = rayColors[idx % rayColors.length] ?? "#EC4899";

      // Draw multi-segment path or lines
      const pts = coords.map((c) => getCellCenter(c.row, c.col));
      const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

      svgParts.push(`    <path class="covenant-ray ray-${idx}" d="${pathD}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.85" stroke-dasharray="8 4" />`);

      // Individual lines for high fidelity and explicit tag detection
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i]!;
        const p2 = pts[i + 1]!;
        svgParts.push(`    <line class="covenant-ray-segment" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${color}" stroke-width="2" opacity="0.7" />`);
      }

      // Label
      const midIdx = Math.floor(pts.length / 2);
      const midPt = pts[midIdx] ?? pts[0]!;
      const gemVal = "gematria" in kw ? kw.gematria : ("gematriaSum" in kw ? kw.gematriaSum : "");
      const wordLabel = `${kw.word ?? ""} (${kw.transliteration ?? ""} ${gemVal ?? ""})`;
      svgParts.push(`    <text class="covenant-ray-label" x="${midPt.x}" y="${midPt.y - 12}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${color}" stroke="#0B0F19" stroke-width="3" paint-order="stroke">${wordLabel}</text>`);
    });
    svgParts.push(`  </g>`);
  }

  // Render 16 Matrix Cells
  svgParts.push(`  <g class="matrix-cells">`);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const char = matrix[r]?.[c] ?? "";
      const val = defaultGrid[r]?.[c] ?? (HEBREW_MISPAR_GADOL_TO_VALUE[char] ?? 0);
      const isKeystone = r === KEYSTONE_COORDINATE.row && c === KEYSTONE_COORDINATE.col;
      const isOuter = isOuterWallCoordinate({ row: r, col: c }, 4);

      const cellX = xStart + c * (cellSize + gap);
      const cellY = yStart + r * (cellSize + gap);
      const center = getCellCenter(r, c);

      let cellFill = "#131C31";
      let cellStroke = "#334155";
      let strokeWidth = "1.5";
      let filterAttr = "";

      if (templeMode) {
        if (isOuter) {
          cellFill = "#261A0C";
          cellStroke = COLOR_OUTER_WALL_AMBER; // #D97706
          strokeWidth = "2.5";
        } else {
          cellFill = "#0F2042";
          cellStroke = COLOR_INNER_SANCTUARY_BLUE; // #2563EB
          strokeWidth = "2.5";
        }
      } else if (isKeystone) {
        cellFill = "#2E1065";
        cellStroke = COLOR_KEYSTONE_GOLD; // #F59E0B
        strokeWidth = "3.5";
        filterAttr = `filter="url(#glow-keystone)"`;
      }

      const cellClass = `cell cell-${r}-${c}${isKeystone ? " keystone" : ""}${isOuter ? " outer-wall" : " inner-sanctuary"}`;
      const dataKeystone = isKeystone ? ` data-keystone="true"` : "";

      svgParts.push(`    <g class="${cellClass}" id="cell-${r}-${c}" data-cell="${r}-${c}"${dataKeystone}>`);
      svgParts.push(`      <rect class="cell-box" data-cell="${r}-${c}" x="${cellX}" y="${cellY}" width="${cellSize}" height="${cellSize}" rx="12" fill="${cellFill}" stroke="${cellStroke}" stroke-width="${strokeWidth}" ${filterAttr} />`);

      // Coordinate label
      svgParts.push(`      <text x="${cellX + 10}" y="${cellY + 18}" font-family="monospace" font-size="11" fill="#64748B">(${r},${c})</text>`);

      // Keystone Paleo-Hebrew Cross Mark (+)
      if (isKeystone) {
        const crossSize = 10;
        const kx = cellX + cellSize - 18;
        const ky = cellY + 16;
        svgParts.push(`      <g class="keystone-cross-mark" title="Paleo-Hebrew Tau / Sign of the Cross">`);
        svgParts.push(`        <path d="M ${kx - crossSize} ${ky} L ${kx + crossSize} ${ky} M ${kx} ${ky - crossSize} L ${kx} ${ky + crossSize}" stroke="${COLOR_KEYSTONE_GOLD}" stroke-width="2.5" stroke-linecap="round" />`);
        svgParts.push(`        <text x="${kx}" y="${ky + 18}" text-anchor="middle" font-family="monospace" font-size="9" font-weight="bold" fill="#FBBF24">+</text>`);
        svgParts.push(`      </g>`);
      }

      // Main Hebrew Character
      const charColor = isKeystone
        ? COLOR_CENTROID_GOLD
        : templeMode
        ? (isOuter ? "#FDE68A" : "#BFDBFE")
        : "#F8FAFC";
      svgParts.push(`      <text class="cell-character" x="${center.x}" y="${center.y + 8}" text-anchor="middle" font-family="'SBL Hebrew', 'David', 'Times New Roman', serif" font-size="44" font-weight="bold" fill="${charColor}">${char}</text>`);

      // Numerical Gematria Value
      const valColor = isKeystone
        ? COLOR_KEYSTONE_GOLD
        : templeMode
        ? (isOuter ? "#D97706" : "#60A5FA")
        : "#94A3B8";
      svgParts.push(`      <text class="cell-value" x="${center.x}" y="${center.y + 38}" text-anchor="middle" font-family="monospace" font-size="15" font-weight="700" fill="${valColor}">${val}</text>`);
      svgParts.push(`    </g>`);
    }
  }
  svgParts.push(`  </g>`);

  // Bottom Legend & Architectural Invariants
  svgParts.push(`  <g class="legend-group">`);
  if (templeMode) {
    svgParts.push(`    <rect x="${xStart - 10}" y="${yStart + gridHeight + 20}" width="${gridWidth + 20}" height="70" rx="10" fill="#0F172A" stroke="#334155" stroke-width="1.5" />`);
    svgParts.push(`    <circle cx="${xStart + 15}" cy="${yStart + gridHeight + 42}" r="7" fill="${COLOR_OUTER_WALL_AMBER}" />`);
    svgParts.push(`    <text x="${xStart + 32}" y="${yStart + gridHeight + 46}" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#FDE68A">Outer Wall (12 Gates): Consecrated Sum = 3174 (Raw: 3794 - 620 Keter)</text>`);
    svgParts.push(`    <circle cx="${xStart + 15}" cy="${yStart + gridHeight + 68}" r="7" fill="${COLOR_INNER_SANCTUARY_BLUE}" />`);
    svgParts.push(`    <text x="${xStart + 32}" y="${yStart + gridHeight + 72}" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#93C5FD">Inner Sanctuary (Holy of Holies): Consecrated Sum = 742 (Raw: 122 + 620 Keter)</text>`);
    svgParts.push(`    <text x="${xStart + gridWidth}" y="${yStart + gridHeight + 58}" text-anchor="end" font-family="monospace" font-size="16" font-weight="800" fill="#10B981">Invariant: 3916</text>`);
  } else {
    svgParts.push(`    <rect x="${xStart - 10}" y="${yStart + gridHeight + 20}" width="${gridWidth + 20}" height="54" rx="10" fill="#0F172A" stroke="#334155" stroke-width="1.5" />`);
    svgParts.push(`    <circle cx="${xStart + 15}" cy="${yStart + gridHeight + 47}" r="7" fill="${COLOR_KEYSTONE_PURPLE}" stroke="${COLOR_KEYSTONE_GOLD}" stroke-width="2" />`);
    svgParts.push(`    <text x="${xStart + 32}" y="${yStart + gridHeight + 51}" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#E2E8F0">Keystone Cell (0, 2): Hebrew Tav (ת) = 400 | Paleo-Hebrew Tau Cross Mark (+)</text>`);
    svgParts.push(`    <text x="${xStart + gridWidth}" y="${yStart + gridHeight + 51}" text-anchor="end" font-family="monospace" font-size="15" font-weight="700" fill="#10B981">Grand Total: 3916</text>`);
  }
  svgParts.push(`  </g>`);

  svgParts.push(`</svg>`);

  return svgParts.join("\n");
}
