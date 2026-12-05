/**
 * Vector SVG 4D Tesseract (Hypercube) Generator.
 * Generates standalone SVG XML for the 4D hypercube (16 vertices, 32 edges,
 * Keystone Tav at (0,0,1,0) [400], and 4D Gray code Hamiltonian ribbon = 3916).
 *
 * Adheres strictly to the Matrix Multiplication Paradigm:
 * - 4D rotations via rotate4DComposite SO(4) rotation matrices
 * - Perspective projection via project4Dto3D matrix-vector contraction
 * - Dimetric screen projection via projectCubeNodeDimetric
 */

import { getTesseractVertices } from "../../tesseract-4d/get-tesseract-vertices/index.ts";
import { getTesseractEdges } from "../../tesseract-4d/get-tesseract-edges/index.ts";
import { rotate4DComposite } from "../../tesseract-4d/rotate-4d-composite/index.ts";
import { project4Dto3D } from "../../tesseract-4d/project-4d-to-3d/index.ts";
import { projectCubeNodeDimetric } from "../project-cube-node-dimetric/index.ts";
import type { Point2D } from "../types.ts";
import {
  COLOR_OUTER_WALL_AMBER,
  COLOR_INNER_SANCTUARY_BLUE,
  COLOR_CENTROID_GOLD,
  COLOR_KEYSTONE_PURPLE,
  COLOR_KEYSTONE_GOLD,
  DEFAULT_SVG_VIEWBOX_SIZE,
} from "../constants.ts";
import type { TesseractSvgOptions } from "./render-tesseract-svg.types.ts";

// Dimension edge color palette: W (bit 0), Z (bit 1), Y (bit 2), X (bit 3)
const DIM_COLORS: readonly string[] = Object.freeze([
  "#38BDF8", // W (bit 0) - Sky Blue
  "#10B981", // Z (bit 1) - Emerald Green
  "#F59E0B", // Y (bit 2) - Amber Gold
  "#EF4444", // X (bit 3) - Ruby Red
]);

// Canonical 4D Gray Code Hamiltonian Path (Sum: 3916)
const GRAY_CODE_RIBBON_SEQUENCE: readonly number[] = Object.freeze([
  2, 6, 7, 5, 4, 12, 13, 15, 14, 10, 11, 9, 8, 0, 1, 3, 2,
]);

interface ProjectedTesseractVertex {
  readonly index: number;
  readonly char: string;
  readonly value: number;
  readonly isKeystone: boolean;
  readonly isInnerSanctuary: boolean;
  readonly pt2d: Point2D;
  readonly depth: number;
}

/**
 * Generates standalone SVG XML for the 4D Hypercube (16 Vertices, 32 Edges, Keystone Tav, Gray Code Ribbon).
 */
export function renderTesseractSvg(options?: TesseractSvgOptions): string {
  const viewBoxSize = options?.viewBoxSize ?? DEFAULT_SVG_VIEWBOX_SIZE;
  const width = options?.width ?? viewBoxSize;
  const height = options?.height ?? viewBoxSize;
  const viewBox = options?.viewBox ?? `0 0 ${width} ${height}`;

  const scale = options?.scale ?? 110;
  const cameraDistance = options?.cameraDistance ?? 3.5;
  const rotationAngles = options?.rotationAngles ?? {};

  const showRibbon = options?.showRibbon ?? true;
  const showEdges = options?.showEdges ?? true;
  const showVertices = options?.showVertices ?? true;
  const showLabels = options?.showLabels ?? true;

  const vertices =
    options?.vertices ??
    (options?.matrix
      ? getTesseractVertices({ matrix: options.matrix, numGrid: options?.numericalGrid })
      : getTesseractVertices());

  const edges = options?.edges ?? getTesseractEdges(vertices);

  const originX = width / 2;
  const originY = height / 2 + 10;

  // Project all 16 4D vertices into 3D and then 2D screen space
  const projectedVertices: ProjectedTesseractVertex[] = vertices.map((v) => {
    const rotated = rotate4DComposite(v.centered, rotationAngles);
    const p3d = project4Dto3D({ point4D: rotated, cameraDistance });

    // Dimetric projection from 3D to 2D
    const pt2d = projectCubeNodeDimetric(
      p3d.x + 1,
      p3d.y + 1,
      p3d.z + 1,
      scale,
      originX,
      originY,
      35,
      25
    );

    const depth = p3d.x * 0.5 + p3d.y * 0.7 - p3d.z * 0.8;

    return {
      index: v.index,
      char: v.char,
      value: v.value,
      isKeystone: v.isKeystone,
      isInnerSanctuary: v.isInnerSanctuary,
      pt2d,
      depth,
    };
  });

  // Fast lookup by vertex index
  const vertexMap = new Map<number, ProjectedTesseractVertex>();
  for (const pv of projectedVertices) {
    vertexMap.set(pv.index, pv);
  }

  const svgParts: string[] = [];

  svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">`);
  svgParts.push(`  <defs>`);
  svgParts.push(`    <filter id="glow-keystone" x="-40%" y="-40%" width="180%" height="180%">`);
  svgParts.push(`      <feGaussianBlur stdDeviation="6" result="blur" />`);
  svgParts.push(`      <feMerge>`);
  svgParts.push(`        <feMergeNode in="blur" />`);
  svgParts.push(`        <feMergeNode in="SourceGraphic" />`);
  svgParts.push(`      </feMerge>`);
  svgParts.push(`    </filter>`);
  svgParts.push(`    <filter id="glow-throne" x="-30%" y="-30%" width="160%" height="160%">`);
  svgParts.push(`      <feGaussianBlur stdDeviation="4" result="blur" />`);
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
  svgParts.push(`    <linearGradient id="throne-grad" x1="0%" y1="0%" x2="100%" y2="100%">`);
  svgParts.push(`      <stop offset="0%" stop-color="#2563EB" />`);
  svgParts.push(`      <stop offset="100%" stop-color="#1D4ED8" />`);
  svgParts.push(`    </linearGradient>`);
  svgParts.push(`    <linearGradient id="amber-grad" x1="0%" y1="0%" x2="100%" y2="100%">`);
  svgParts.push(`      <stop offset="0%" stop-color="#F59E0B" />`);
  svgParts.push(`      <stop offset="100%" stop-color="#B45309" />`);
  svgParts.push(`    </linearGradient>`);
  svgParts.push(`  </defs>`);

  // Background
  svgParts.push(`  <rect width="100%" height="100%" fill="#0A0E1A" />`);

  // Header Title & Metrics
  svgParts.push(`  <g class="header-group">`);
  svgParts.push(`    <text x="${width / 2}" y="48" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#F8FAFC" letter-spacing="1.5">REVELATION 22:21 - 4D TESSERACT HYPERCUBE</text>`);
  svgParts.push(`    <text x="${width / 2}" y="76" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="500" fill="#94A3B8">16 Vertices | 32 Edges | Keystone Tav (0,0,1,0) [400] | Invariant Ribbon = 3916</text>`);
  svgParts.push(`  </g>`);

  // 32 Hypercube Edges
  if (showEdges) {
    svgParts.push(`  <g class="tesseract-edges" id="edges-group">`);
    for (const edge of edges) {
      const vU = vertexMap.get(edge.u);
      const vV = vertexMap.get(edge.v);
      if (!vU || !vV) continue;

      const axisColor = (edge.axisIndex !== undefined ? DIM_COLORS[edge.axisIndex] : undefined) ?? DIM_COLORS[0]!;
      svgParts.push(`    <line class="tesseract-edge edge-${edge.u}-${edge.v} axis-${edge.axis}" data-u="${edge.u}" data-v="${edge.v}" data-axis="${edge.axis}" x1="${vU.pt2d.x}" y1="${vU.pt2d.y}" x2="${vV.pt2d.x}" y2="${vV.pt2d.y}" stroke="${axisColor}" stroke-width="1.8" opacity="0.65" />`);
    }
    svgParts.push(`  </g>`);
  }

  // 4D Gray Code Hamiltonian Ribbon (Invariance Sum: 3916)
  if (showRibbon) {
    svgParts.push(`  <g class="gray-code-ribbon" id="ribbon-group" data-sum="3916">`);
    const ribbonPts = GRAY_CODE_RIBBON_SEQUENCE.map((idx) => vertexMap.get(idx)?.pt2d).filter(
      (p): p is Point2D => p !== undefined
    );

    if (ribbonPts.length > 1) {
      const pathD = ribbonPts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
      svgParts.push(`    <path class="ribbon-path" d="${pathD}" stroke="#FFD700" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.9" stroke-dasharray="8 4" />`);

      for (let i = 0; i < ribbonPts.length - 1; i++) {
        const p1 = ribbonPts[i]!;
        const p2 = ribbonPts[i + 1]!;
        svgParts.push(`    <line class="ribbon-segment" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#FFD700" stroke-width="1.5" opacity="0.75" />`);
      }
    }
    svgParts.push(`  </g>`);
  }

  // Render 16 Vertices (Back-to-Front depth sorted)
  if (showVertices) {
    const sortedVertices = [...projectedVertices].sort((a, b) => a.depth - b.depth);

    svgParts.push(`  <g class="tesseract-vertices" id="vertices-group">`);
    for (const v of sortedVertices) {
      const isKeystone = v.isKeystone;
      const isInner = v.isInnerSanctuary;

      const radius = isKeystone ? 22 : isInner ? 17 : 14;
      const fill = isKeystone
        ? "url(#keystone-grad)"
        : isInner
        ? "url(#throne-grad)"
        : "#1E293B";
      const stroke = isKeystone
        ? COLOR_KEYSTONE_GOLD
        : isInner
        ? "#38BDF8"
        : COLOR_OUTER_WALL_AMBER;
      const strokeWidth = isKeystone ? "3.5" : isInner ? "2.5" : "1.8";
      const filterAttr = isKeystone
        ? `filter="url(#glow-keystone)"`
        : isInner
        ? `filter="url(#glow-throne)"`
        : "";

      const vertexClass = `tesseract-vertex vertex-${v.index}${isKeystone ? " keystone" : ""}${isInner ? " throne inner-sanctuary" : " outer-wall"}`;
      const dataKeystone = isKeystone ? ` data-keystone="true"` : "";

      svgParts.push(`    <g class="${vertexClass}" id="vertex-${v.index}" data-index="${v.index}" data-char="${v.char}" data-value="${v.value}"${dataKeystone}>`);
      svgParts.push(`      <circle class="vertex-circle" cx="${v.pt2d.x}" cy="${v.pt2d.y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" ${filterAttr} />`);

      // Keystone Paleo-Hebrew Cross Mark (+)
      if (isKeystone) {
        const crossSize = 7;
        const kx = v.pt2d.x + radius - 6;
        const ky = v.pt2d.y - radius + 6;
        svgParts.push(`      <g class="keystone-cross-mark" title="Paleo-Hebrew Tau / Sign of the Cross">`);
        svgParts.push(`        <path d="M ${kx - crossSize} ${ky} L ${kx + crossSize} ${ky} M ${kx} ${ky - crossSize} L ${kx} ${ky + crossSize}" stroke="${COLOR_KEYSTONE_GOLD}" stroke-width="2" stroke-linecap="round" />`);
        svgParts.push(`        <text x="${kx}" y="${ky + 12}" text-anchor="middle" font-family="monospace" font-size="8" font-weight="bold" fill="#FBBF24">+</text>`);
        svgParts.push(`      </g>`);
      }

      // Hebrew Character
      if (showLabels) {
        const charFill = isKeystone ? COLOR_CENTROID_GOLD : isInner ? "#93C5FD" : "#F8FAFC";
        const charSize = isKeystone ? "18" : isInner ? "14" : "12";
        svgParts.push(`      <text class="vertex-char" x="${v.pt2d.x}" y="${v.pt2d.y + 4}" text-anchor="middle" font-family="'SBL Hebrew', 'David', 'Times New Roman', serif" font-size="${charSize}" font-weight="bold" fill="${charFill}">${v.char}</text>`);

        // Gematria Value
        const valFill = isKeystone ? COLOR_KEYSTONE_GOLD : isInner ? "#60A5FA" : "#94A3B8";
        const valSize = isKeystone ? "10" : "8.5";
        svgParts.push(`      <text class="vertex-val" x="${v.pt2d.x}" y="${v.pt2d.y + radius + 13}" text-anchor="middle" font-family="monospace" font-size="${valSize}" font-weight="700" fill="${valFill}">${v.value}</text>`);
      }

      svgParts.push(`    </g>`);
    }
    svgParts.push(`  </g>`);
  }

  // Bottom Legend & Polytope Invariants
  svgParts.push(`  <g class="tesseract-legend">`);
  svgParts.push(`    <rect x="40" y="${height - 65}" width="${width - 80}" height="48" rx="8" fill="#0F172A" stroke="#334155" stroke-width="1.5" />`);
  svgParts.push(`    <circle cx="60" cy="${height - 41}" r="8" fill="${COLOR_KEYSTONE_PURPLE}" stroke="${COLOR_KEYSTONE_GOLD}" stroke-width="2" />`);
  svgParts.push(`    <text x="80" y="${height - 36}" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#F8FAFC">Keystone Tav (0,0,1,0): [400] | Inner Sanctuary (5,6,9,10): (0,0,0,0) | Gray Ribbon: 3916</text>`);
  svgParts.push(`    <text x="${width - 60}" y="${height - 36}" text-anchor="end" font-family="monospace" font-size="14" font-weight="800" fill="#10B981">Dual Coupling: 6717</text>`);
  svgParts.push(`  </g>`);

  svgParts.push(`</svg>`);

  return svgParts.join("\n");
}
