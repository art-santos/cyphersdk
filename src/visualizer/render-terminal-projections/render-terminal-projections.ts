/**
 * High-Resolution Terminal Projections & Dual-Geometric Seal ASCII/ANSI Reporter.
 * Implements pure deterministic rendering of 3D Cube slices, 2D Keystone matrix, and Temple architecture.
 */

import { bilinearSum } from "../../matrix-engine/index.ts";
import { greekCharToIsopsephy } from "../../matrix-2d/index.ts";
import {
  LINE_1_CANONICAL_UNCIAL,
  create3DCubeMatrix,
  computeSpaceDiagonals,
  compute3DLayerSums
} from "../../cube-3d/index.ts";
import {
  KEYSTONE_COORDINATE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID
} from "../../keystone/index.ts";
import {
  TEMPLE_RAW_OUTER_SUM,
  TEMPLE_RAW_INNER_SUM,
  TEMPLE_KETER_TRANSFER,
  TEMPLE_CONSECRATED_OUTER_SUM,
  TEMPLE_CONSECRATED_INNER_SUM,
  TEMPLE_TOTAL_INVARIANT
} from "../../temple/index.ts";
import { DUAL_SEAL_COMBINED_INVARIANT } from "../../coupling/index.ts";
import type {
  TerminalProjectionsOptions,
  TerminalProjectionsResult
} from "./render-terminal-projections.types.ts";

/**
 * ANSI Color Codes helper
 */
const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  magenta: "\x1b[35m",
  blue: "\x1b[34m"
} as const;

/**
 * Generates terminal-based ASCII/ANSI projections and detailed invariants report for the dual seals.
 */
export function renderTerminalProjections(
  options?: TerminalProjectionsOptions
): TerminalProjectionsResult {
  const includeDiagonals = options?.includeDiagonals ?? true;
  const useColor = options?.color ?? false;

  const colorize = (text: string, code: string): string =>
    useColor ? `${code}${text}${ANSI.reset}` : text;

  // 1. Cube Slices ASCII
  const rawCube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
  const layerSums = compute3DLayerSums(rawCube);
  const diags = computeSpaceDiagonals(rawCube);

  // Bilinear contraction verification using matrix-engine primitive
  const layerNumericalGrids: number[][][] = rawCube.map(layer =>
    layer.map(row => row.map(c => greekCharToIsopsephy(c)))
  );
  const bilinearLayerSums = layerNumericalGrids.map(layerGrid =>
    bilinearSum({ matrix: layerGrid }).total
  );

  const cubeLines: string[] = [];
  const headerLine = "================================================================================";
  cubeLines.push(headerLine);
  cubeLines.push(colorize("                 LINE 1: 3D CUBE OF GRACE (3x3x3 = 27 NODES)", ANSI.cyan));
  cubeLines.push(headerLine);

  const layerTitles = [
    "Layer 0 (z = 0): Top Slice",
    `Layer 1 (z = 1): Central Slice [Centroid: (1, 1, 1) = ${colorize("Ο (70)", ANSI.yellow)}]`,
    "Layer 2 (z = 2): Bottom Slice"
  ];

  for (let z = 0; z < 3; z++) {
    cubeLines.push(`\n${layerTitles[z]!}`);
    cubeLines.push("+----------+----------+----------+");
    for (let y = 0; y < 3; y++) {
      const rowCells: string[] = [];
      for (let x = 0; x < 3; x++) {
        const char = rawCube[z]![y]![x]!;
        const val = greekCharToIsopsephy(char);
        const isCentroid = z === 1 && y === 1 && x === 1;
        const cellRaw = isCentroid ? `*[${char}]:${val}*` : `${char}:${val}`;
        const cellFormatted = isCentroid ? colorize(cellRaw, ANSI.yellow) : cellRaw;
        // Pad using the raw length so ANSI codes don't distort alignment
        const padding = " ".repeat(Math.max(0, 8 - cellRaw.length));
        rowCells.push(cellFormatted + padding);
      }
      cubeLines.push(`| ${rowCells.join(" | ")} |`);
      cubeLines.push("+----------+----------+----------+");
    }
    const sumVal = z === 0 ? (bilinearLayerSums[0] ?? layerSums.layer0)
      : (z === 1 ? (bilinearLayerSums[1] ?? layerSums.layer1)
      : (bilinearLayerSums[2] ?? layerSums.layer2));
    cubeLines.push(`Layer ${z} Sum: ${colorize(String(sumVal), ANSI.green)}`);
  }

  cubeLines.push(`\nGrand Total (Line 1 Plaintext Sum): ${colorize(String(layerSums.grandTotal), ANSI.green)}`);

  if (includeDiagonals) {
    cubeLines.push("\nSpace Diagonals Passing Through Centroid (1, 1, 1):");
    diags
      .filter(d => d.direction === "FORWARD")
      .forEach(d => {
        const formula = d.chars.map(c => `${c}:${greekCharToIsopsephy(c)}`).join(" + ");
        cubeLines.push(`  ${d.name}: ${d.word} (${formula}) = ${colorize(String(d.sum), ANSI.yellow)}`);
      });
  }

  const cubeSlicesAscii = cubeLines.join("\n");

  // 2. Keystone Matrix ASCII
  // Verify matrix sum via matrix-engine bilinear contraction
  const keystoneBilinear = bilinearSum({ matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID });
  const keystoneTotal = keystoneBilinear.total;

  const matrixLines: string[] = [];
  matrixLines.push(headerLine);
  matrixLines.push(colorize("            LINE 2: 4x4 HEBREW KEYSTONE MATRIX (REVELATION 22:21)", ANSI.cyan));
  matrixLines.push(headerLine);
  matrixLines.push("         Col 0        Col 1        Col 2        Col 3");
  matrixLines.push("+------------+------------+------------+------------+");

  for (let r = 0; r < 4; r++) {
    const rowCells: string[] = [];
    for (let c = 0; c < 4; c++) {
      const char = CANONICAL_KEYSTONE_HEBREW_MATRIX[r]![c]!;
      const val = CANONICAL_KEYSTONE_NUMERICAL_GRID[r]![c]!;
      const isKeystone = r === KEYSTONE_COORDINATE.row && c === KEYSTONE_COORDINATE.col;
      const cellRaw = isKeystone ? `*[ת]:${val}*` : `${char}:${val}`;
      const cellFormatted = isKeystone ? colorize(cellRaw, ANSI.magenta) : cellRaw;
      const padding = " ".repeat(Math.max(0, 10 - cellRaw.length));
      rowCells.push(cellFormatted + padding);
    }
    matrixLines.push(`| ${rowCells.join(" | ")} |  Row ${r}`);
    matrixLines.push("+------------+------------+------------+------------+");
  }

  const keystoneNote = "* Keystone Cell (0, 2): Hebrew Tav (ת) = 400 | Paleo-Hebrew Tau Cross Mark (+)";
  matrixLines.push(`\n${colorize(keystoneNote, ANSI.magenta)}`);
  matrixLines.push(`Matrix Grand Total Sum: ${colorize(String(keystoneTotal), ANSI.green)}`);
  const keystoneMatrixAscii = matrixLines.join("\n");

  // 3. Temple Decomposition ASCII
  const templeLines: string[] = [];
  templeLines.push(headerLine);
  templeLines.push(colorize("                       TEMPLE ARCHITECTURE DECOMPOSITION", ANSI.cyan));
  templeLines.push(headerLine);
  templeLines.push(colorize("Outer Wall (12 Perimeter Gates):", ANSI.yellow));
  templeLines.push("  Coordinates: (0,0), (0,1), (0,2), (0,3), (1,0), (1,3), (2,0), (2,3), (3,0), (3,1), (3,2), (3,3)");
  templeLines.push(`  Raw Sum:           ${TEMPLE_RAW_OUTER_SUM}`);
  templeLines.push(`  Keter Transfer:   -${TEMPLE_KETER_TRANSFER} (Crown Phrase: אַפָּא אֱמֶת וְאָמֵן)`);
  templeLines.push(`  Consecrated Sum:   ${colorize(String(TEMPLE_CONSECRATED_OUTER_SUM), ANSI.yellow)}`);
  templeLines.push(`\n${colorize("Inner Sanctuary (4 Core Cells - Holy of Holies):", ANSI.blue)}`);
  templeLines.push("  Coordinates: (1,1), (1,2), (2,1), (2,2)");
  templeLines.push(`  Raw Sum:            ${TEMPLE_RAW_INNER_SUM}`);
  templeLines.push(`  Keter Transfer:    +${TEMPLE_KETER_TRANSFER}`);
  templeLines.push(`  Consecrated Sum:    ${colorize(String(TEMPLE_CONSECRATED_INNER_SUM), ANSI.blue)}`);
  templeLines.push("\nInvariant Conservation Equations:");
  templeLines.push(`  Raw Total:         ${TEMPLE_RAW_OUTER_SUM} + ${TEMPLE_RAW_INNER_SUM} = ${TEMPLE_TOTAL_INVARIANT}`);
  templeLines.push(`  Consecrated Total: ${TEMPLE_CONSECRATED_OUTER_SUM} + ${TEMPLE_CONSECRATED_INNER_SUM} = ${colorize(String(TEMPLE_TOTAL_INVARIANT), ANSI.green)}`);
  const templeDecompositionAscii = templeLines.join("\n");

  // 4. Full Integrated Report
  const fullReportLines: string[] = [];
  fullReportLines.push(headerLine);
  fullReportLines.push(colorize("            THE DUAL-GEOMETRIC SEALS OF REVELATION 22:21", ANSI.cyan));
  fullReportLines.push(headerLine);
  fullReportLines.push(
    `Combined Invariant Energy Sum: ${colorize(String(DUAL_SEAL_COMBINED_INVARIANT), ANSI.green)} (5057 Line 1 + 3916 Line 2)\n`
  );
  fullReportLines.push(cubeSlicesAscii);
  fullReportLines.push("\n" + keystoneMatrixAscii);
  fullReportLines.push("\n" + templeDecompositionAscii);
  fullReportLines.push("\n" + headerLine);
  fullReportLines.push(colorize("                       END OF VISUALIZER REPORT", ANSI.cyan));
  fullReportLines.push(headerLine);
  const fullReport = fullReportLines.join("\n");

  return {
    cubeSlicesAscii,
    keystoneMatrixAscii,
    templeDecompositionAscii,
    fullReport
  };
}
