/**
 * Vector SVG Isometric 3D Cube Generator.
 * Generates standalone SVG XML for the 3x3x3 Cube of Grace (27 Greek uncial letters of Rev 22:21 Line 1).
 */

import { greekCharToIsopsephy } from "../../matrix-2d/index.ts";
import {
  LINE_1_CANONICAL_UNCIAL,
  create3DCubeMatrix,
  applyGreekAtbash3D,
  type Cube3DCoordinate,
} from "../../cube-3d/index.ts";
import { projectCubeNodeDimetric } from "../project-cube-node-dimetric/index.ts";
import type { Point2D } from "../types.ts";
import {
  COLOR_CENTROID_GOLD,
  COLOR_KEYSTONE_GOLD,
  DEFAULT_SVG_VIEWBOX_SIZE,
} from "../constants.ts";
import type { IsometricCubeSvgOptions } from "./render-isometric-cube-svg.types.ts";

interface NodeData {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly pt: Point2D;
  readonly char: string;
  readonly value: number;
  readonly isCentroid: boolean;
  readonly depth: number;
}

/**
 * Generates standalone SVG XML for the 3x3x3 Cube of Grace (27 Greek uncial letters of Rev 22:21 Line 1).
 */
export function renderIsometricCubeSvg(options?: IsometricCubeSvgOptions): string {
  const width = options?.width ?? DEFAULT_SVG_VIEWBOX_SIZE;
  const height = options?.height ?? DEFAULT_SVG_VIEWBOX_SIZE;
  const viewBox = options?.viewBox ?? `0 0 ${width} ${height}`;
  const scale = options?.scale ?? 105;
  const showDiagonals = options?.showDiagonals ?? true;
  const showLattice = options?.showLattice ?? true;
  const atbashMode = options?.atbashMode ?? false;

  const rawCube = options?.cubeData ?? create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
  const cube = atbashMode ? applyGreekAtbash3D(rawCube) : rawCube;

  const originX = width / 2;
  const originY = height / 2 + 10;

  const nodes: NodeData[] = [];

  for (let z = 0; z < 3; z++) {
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        const pt = projectCubeNodeDimetric(x, y, z, scale, originX, originY, 35, 25);
        const char = cube[z]?.[y]?.[x] ?? "";
        const value = greekCharToIsopsephy(char);
        const isCentroid = x === 1 && y === 1 && z === 1;

        // Depth sorting metric for axonometric projection
        const depth = x * 0.5 + y * 0.7 - z * 0.8;

        nodes.push({
          x,
          y,
          z,
          pt,
          char,
          value,
          isCentroid,
          depth,
        });
      }
    }
  }

  const svgParts: string[] = [];
  svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">`);
  svgParts.push(`  <defs>`);
  svgParts.push(`    <filter id="glow-centroid" x="-40%" y="-40%" width="180%" height="180%">`);
  svgParts.push(`      <feGaussianBlur stdDeviation="8" result="blur" />`);
  svgParts.push(`      <feMerge>`);
  svgParts.push(`        <feMergeNode in="blur" />`);
  svgParts.push(`        <feMergeNode in="SourceGraphic" />`);
  svgParts.push(`      </feMerge>`);
  svgParts.push(`    </filter>`);
  svgParts.push(`    <linearGradient id="centroid-grad" x1="0%" y1="0%" x2="100%" y2="100%">`);
  svgParts.push(`      <stop offset="0%" stop-color="#FFD700" />`);
  svgParts.push(`      <stop offset="100%" stop-color="#F59E0B" />`);
  svgParts.push(`    </linearGradient>`);
  svgParts.push(`  </defs>`);

  // Background
  svgParts.push(`  <rect width="100%" height="100%" fill="#0A0E1A" />`);

  // Header
  const modeTitle = atbashMode ? "3D CUBE OF GRACE (GREEK ATBASH)" : "3D CUBE OF GRACE (GREEK PLANTEXT)";
  const centroidNote = atbashMode
    ? "Centroid (1,1,1) = 'Κ' (20) | Plaintext Centroid = 'Ο' (70) | Interlock Sum = 90"
    : "Centroid (1,1,1) = 'Ο' (70) | Line 1 Total = 5057 | Invariant Energy";

  svgParts.push(`  <g class="header-group">`);
  svgParts.push(`    <text x="${width / 2}" y="48" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#F8FAFC" letter-spacing="1.5">${modeTitle}</text>`);
  svgParts.push(`    <text x="${width / 2}" y="76" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="500" fill="#94A3B8">${centroidNote}</text>`);
  svgParts.push(`  </g>`);

  // 54 Lattice Edges (Adjacent grid nodes)
  if (showLattice) {
    svgParts.push(`  <g class="lattice-edges" stroke="#334155" stroke-width="1.5" opacity="0.6">`);
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const n1 = nodes[i]!;
        const n2 = nodes[j]!;
        const dist = Math.abs(n1.x - n2.x) + Math.abs(n1.y - n2.y) + Math.abs(n1.z - n2.z);
        if (dist === 1) {
          svgParts.push(`    <line class="lattice-edge" x1="${n1.pt.x}" y1="${n1.pt.y}" x2="${n2.pt.x}" y2="${n2.pt.y}" />`);
        }
      }
    }
    svgParts.push(`  </g>`);
  }

  // 4 Space Diagonals passing through centroid
  if (showDiagonals) {
    const spaceDiagPairs: [Cube3DCoordinate, Cube3DCoordinate, string, number, string][] = [
      [{ x: 0, y: 0, z: 0 }, { x: 2, y: 2, z: 2 }, "#EC4899", 478, "Space Diagonal 1 (Η-Ο-Υ)"],
      [{ x: 2, y: 0, z: 0 }, { x: 0, y: 2, z: 2 }, "#3B82F6", 371, "Space Diagonal 2 (Α-Ο-Τ)"],
      [{ x: 0, y: 2, z: 0 }, { x: 2, y: 0, z: 2 }, "#10B981", 970, "Space Diagonal 3 (Τ-Ο-Χ)"],
      [{ x: 0, y: 0, z: 2 }, { x: 2, y: 2, z: 0 }, "#F59E0B", 540, "Space Diagonal 4 (Υ-Ο-Ο)"],
    ];

    svgParts.push(`  <g class="space-diagonals">`);
    spaceDiagPairs.forEach(([c1, c2, color, sum], idx) => {
      const p1 = projectCubeNodeDimetric(c1.x, c1.y, c1.z, scale, originX, originY, 35, 25);
      const p2 = projectCubeNodeDimetric(c2.x, c2.y, c2.z, scale, originX, originY, 35, 25);
      svgParts.push(`    <line class="space-diagonal space-diagonal-${idx + 1}" data-sum="${sum}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${color}" stroke-width="3" stroke-dasharray="6 4" opacity="0.85" />`);
    });
    svgParts.push(`  </g>`);
  }

  // Sort nodes back to front
  const sortedNodes = [...nodes].sort((a, b) => a.depth - b.depth);

  // Render 27 Cubic Nodes
  svgParts.push(`  <g class="cube-nodes">`);
  for (const node of sortedNodes) {
    const isCentroid = node.isCentroid;
    const radius = isCentroid ? 25 : 18;
    const fill = isCentroid ? "url(#centroid-grad)" : "#1E293B";
    const stroke = isCentroid ? COLOR_KEYSTONE_GOLD : "#475569";
    const strokeWidth = isCentroid ? "3.5" : "1.5";
    const filterAttr = isCentroid ? `filter="url(#glow-centroid)"` : "";

    const nodeClass = `cube-node cube-node-${node.z}-${node.y}-${node.x}${isCentroid ? " centroid" : ""}`;
    const dataCentroid = isCentroid ? ` data-centroid="true"` : "";

    svgParts.push(`    <g class="${nodeClass}" id="node-${node.z}-${node.y}-${node.x}" data-node="${node.z}-${node.y}-${node.x}"${dataCentroid}>`);
    svgParts.push(`      <circle class="node-circle" cx="${node.pt.x}" cy="${node.pt.y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" ${filterAttr} />`);

    // Greek character
    const textFill = isCentroid ? "#1E1B4B" : "#F8FAFC";
    const textSize = isCentroid ? "20" : "15";
    svgParts.push(`      <text class="node-character" x="${node.pt.x}" y="${node.pt.y - 2}" text-anchor="middle" dominant-baseline="central" font-family="'Times New Roman', serif" font-size="${textSize}" font-weight="bold" fill="${textFill}">${node.char}</text>`);

    // Value
    const valFill = isCentroid ? "#78350F" : "#94A3B8";
    const valSize = isCentroid ? "11" : "9";
    svgParts.push(`      <text class="node-value" x="${node.pt.x}" y="${node.pt.y + 12}" text-anchor="middle" font-family="monospace" font-size="${valSize}" font-weight="700" fill="${valFill}">${node.value}</text>`);
    svgParts.push(`    </g>`);
  }
  svgParts.push(`  </g>`);

  // Legend
  svgParts.push(`  <g class="cube-legend">`);
  svgParts.push(`    <rect x="40" y="${height - 65}" width="${width - 80}" height="48" rx="8" fill="#0F172A" stroke="#334155" stroke-width="1.5" />`);
  svgParts.push(`    <circle cx="60" cy="${height - 41}" r="8" fill="${COLOR_CENTROID_GOLD}" />`);
  svgParts.push(`    <text x="80" y="${height - 36}" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#F8FAFC">Centroid (1, 1, 1): Letter 'Ο' (70) | Space Diagonals: 478, 371, 970, 540 (Reciprocals: 141)</text>`);
  svgParts.push(`    <text x="${width - 60}" y="${height - 36}" text-anchor="end" font-family="monospace" font-size="14" font-weight="800" fill="#10B981">Grand Total: 5057</text>`);
  svgParts.push(`  </g>`);

  svgParts.push(`</svg>`);

  return svgParts.join("\n");
}
