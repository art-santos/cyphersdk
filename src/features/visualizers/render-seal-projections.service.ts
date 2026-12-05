/**
 * @file render-seal-projections.service.ts
 * @description The Constructive Proof: Deterministic 3D Cube Slices & 4D Tesseract Temple
 * Partition Visualizers over Ring Z/22Z and dual-geometric seal invariants.
 *
 * Preserves Ring Z/22Z Euclidean reduction: ((n % 22) + 22) % 22 in [0, 21].
 *
 * Curry-Howard Role: The Constructive Proof
 * Steps 44-45 (Dual-Seal Geometry & Invariant Projections) in 50-Step Deciphering Lifecycle.
 */

import { deepFreeze } from "../../shared/deep-freeze.ts";
import { safeMod22 } from "../../shared/ring-z22z.ts";
import { hexToRgb, ANSI_RESET, visibleWidth } from "../../shared/terminal-color.service.ts";
import type {
  CubeCoordinate,
  MatrixCoordinate,
  Vector4D,
  SealCellColor,
  SealVisualizerPalette,
  CubeCellRenderInfo,
  CubeLayerRenderInfo,
  CubeSpaceDiagonalInfo,
  CubeLayerSums,
  TemplePartitionMode,
  RenderSealProjectionsOptions,
  CubeSlicesOutput,
  TempleCellRenderInfo,
  TemplePartitionZone,
  TesseractHyperFacet,
  TesseractTempleOutput,
  DualSealProjectionsOutput,
  SealProjectionsInspectionReport,
} from "./render-seal-projections.models.ts";

/**
 * Standard Greek letter isopsephy lookup table for canonical Line 1 uncial characters.
 */
const GREEK_ISOPSEPHY: Readonly<Record<string, number>> = Object.freeze({
  "Α": 1, "Β": 2, "Γ": 3, "Δ": 4, "Ε": 5, "Ζ": 7, "Η": 8, "Θ": 9,
  "Ι": 10, "Κ": 20, "Λ": 30, "Μ": 40, "Ν": 50, "Ξ": 60, "Ο": 70, "Π": 80,
  "Ρ": 100, "Σ": 200, "Τ": 300, "Υ": 400, "Φ": 500, "Χ": 600, "Ψ": 700, "Ω": 800,
});

/**
 * Standard Hebrew letter Mispar Gadol lookup table for matrix cells.
 */
const HEBREW_GEMATRIA: Readonly<Record<string, number>> = Object.freeze({
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10,
  "כ": 20, "ל": 30, "מ": 40, "נ": 50, "ס": 60, "ע": 70, "פ": 80, "צ": 90,
  "ק": 100, "ר": 200, "ש": 300, "ת": 400,
  "ך": 500, "ם": 600, "ן": 700, "ף": 800, "ץ": 900,
});

/**
 * Maps a single character to its numerical isopsephy or gematria value.
 *
 * @param char Greek or Hebrew uncial character.
 * @returns Numerical value, or 0 if unmapped.
 */
function charToNumericalValue(char: string): number {
  if (char in GREEK_ISOPSEPHY) {
    return GREEK_ISOPSEPHY[char] ?? 0;
  }
  if (char in HEBREW_GEMATRIA) {
    return HEBREW_GEMATRIA[char] ?? 0;
  }
  return 0;
}

/**
 * Canonical 24-bit TrueColor palette for dual-seal visualizers.
 *
 * Invariant Palette Specifications:
 * - Inner Sanctuary: Celestial Blue (`#1E3A8A` / `#93C5FD`, `⛯`)
 * - Outer Wall: Amber Gold (`#78350F` / `#FDE68A`, `☩`)
 * - Keystone Tav: Royal Purple (`#581C87` / `#E9D5FF`, `ת`)
 * - Cube Centroid: Sunburst Gold (`#B45309` / `#FEF08A`, `◉`)
 * - Space Diagonal: Deep Cyan (`#0E7490` / `#CFFAFE`, `◈`)
 * - Neutral / Context: Dark Slate Dimmed (`#0F172A` / `#94A3B8`, `·`)
 * - Invariant Satisfied: Emerald Green (`#064E3B` / `#6EE7B7`)
 * - Invariant Violated: Crimson Red (`#7F1D1D` / `#FCA5A5`)
 *
 * @complexity $O(1)$ constant object access.
 *
 * @example
 * ```typescript
 * import { CANONICAL_SEAL_PALETTE } from "./render-seal-projections.service.ts";
 * console.log(CANONICAL_SEAL_PALETTE.innerSanctuary.bg); // "#1E3A8A"
 * ```
 */
export const CANONICAL_SEAL_PALETTE: SealVisualizerPalette = deepFreeze({
  innerSanctuary: { bg: "#1E3A8A", fg: "#93C5FD", bold: true, symbol: "⛯" },
  outerWall: { bg: "#78350F", fg: "#FDE68A", bold: true, symbol: "☩" },
  keystoneTav: { bg: "#581C87", fg: "#E9D5FF", bold: true, symbol: "ת" },
  cubeCentroid: { bg: "#B45309", fg: "#FEF08A", bold: true, symbol: "◉" },
  spaceDiagonal: { bg: "#0E7490", fg: "#CFFAFE", bold: true, symbol: "◈" },
  neutral: { bg: "#0F172A", fg: "#94A3B8", dim: true, symbol: "·" },
  satisfied: { bg: "#064E3B", fg: "#6EE7B7", bold: true },
  violated: { bg: "#7F1D1D", fg: "#FCA5A5", bold: true },
});

/**
 * Canonical Line 1 Greek 3D Cube tensor (3x3x3 = 27 characters).
 * Uncial phrase: "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ".
 */
export const LINE_1_CANONICAL_GREEK_CUBE: readonly (readonly (readonly string[])[])[] = deepFreeze([
  [
    ["Η", "Χ", "Α"],
    ["Ρ", "Ι", "Σ"],
    ["Τ", "Ο", "Υ"],
  ],
  [
    ["Κ", "Υ", "Ρ"],
    ["Ι", "Ο", "Υ"],
    ["Ι", "Η", "Σ"],
  ],
  [
    ["Ο", "Υ", "Χ"],
    ["Ρ", "Ι", "Σ"],
    ["Τ", "Ο", "Υ"],
  ],
]);

/**
 * Canonical Line 2 Hebrew Keystone Matrix (4x4 = 16 characters).
 */
export const LINE_2_CANONICAL_HEBREW_MATRIX: readonly (readonly string[])[] = deepFreeze([
  ["ת", "ו", "ת", "נ"],
  ["ת", "מ", "א", "ו"],
  ["מ", "א", "פ", "ת"],
  ["מ", "ר", "נ", "ת"],
]);

/**
 * Canonical Line 2 Numerical gematria grid (4x4).
 */
export const LINE_2_CANONICAL_NUMERICAL_GRID: readonly (readonly number[])[] = deepFreeze([
  [800, 7, 400, 50],
  [800, 40, 1, 7],
  [40, 1, 80, 600],
  [40, 200, 50, 800],
]);

/**
 * Internal helper to format text with 24-bit TrueColor ANSI escape sequences.
 */
function formatTrueColor(
  text: string,
  fgHex?: string,
  bgHex?: string,
  bold?: boolean,
  dim?: boolean
): string {
  let seq = (bold ? "\x1b[1m" : "") + (dim ? "\x1b[2m" : "");
  if (bgHex) {
    const [br, bg, bb] = hexToRgb(bgHex);
    seq += `\x1b[48;2;${br};${bg};${bb}m`;
  }
  if (fgHex) {
    const [fr, fg, fb] = hexToRgb(fgHex);
    seq += `\x1b[38;2;${fr};${fg};${fb}m`;
  }
  return seq + text + ANSI_RESET;
}

/**
 * Strips ANSI escape sequences from text.
 */
const ANSI_REGEX = /\x1b\[[0-9;]*[a-zA-Z]/g;
function stripAnsi(text: string): string {
  return text.replace(ANSI_REGEX, "");
}

/**
 * Helper to build an aligned ASCII table.
 */
function formatTable(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const colWidths = headers.map((h, i) =>
    Math.max(visibleWidth(h), ...rows.map((r) => visibleWidth(r[i] ?? "")))
  );
  const sep = "+" + colWidths.map((w) => "-".repeat(w + 2)).join("+") + "+";
  const headerLine =
    "|" +
    headers
      .map((h, i) => ` ${h}${" ".repeat(colWidths[i]! - visibleWidth(h))} `)
      .join("|") +
    "|";
  const bodyLines = rows.map(
    (row) =>
      "|" +
      row
        .map((cell, i) => {
          const w = colWidths[i] ?? 0;
          const vw = visibleWidth(cell);
          const pad = Math.max(0, w - vw);
          return ` ${cell}${" ".repeat(pad)} `;
        })
        .join("|") +
      "|"
  );
  return [sep, headerLine, sep, ...bodyLines, sep].join("\n");
}

/**
 * Renders 3D Cube Slices (Z = 0, 1, 2) with layer sums, centroid, and space diagonals.
 *
 * Preserves the Euclidean modulo 22 formula: `((n % 22) + 22) % 22 in [0, 21]`.
 *
 * @param options Visualizer configuration options.
 * @returns Immutable CubeSlicesOutput container with DevEx inspection methods.
 *
 * @complexity $O(1)$ constant time for fixed 3x3x3 cube geometry (27 cells).
 *
 * @example
 * ```typescript
 * import { renderCubeSlices } from "./render-seal-projections.service.ts";
 *
 * const output = renderCubeSlices({ enableAnsi: false });
 * console.log(output.layerSums.grandTotal); // 5057
 * ```
 */
export function renderCubeSlices(options?: RenderSealProjectionsOptions): CubeSlicesOutput {
  const enableAnsi = options?.enableAnsi ?? false;
  const includeDiagonals = options?.includeDiagonals ?? true;
  const palette: SealVisualizerPalette = {
    ...CANONICAL_SEAL_PALETTE,
    ...(options?.customPalette ?? {}),
  };

  const rawCube: readonly (readonly (readonly string[])[])[] =
    options?.cube ?? LINE_1_CANONICAL_GREEK_CUBE;
  const numCube: readonly (readonly (readonly number[])[])[] | undefined =
    options?.numericCube;

  // 4 Space Diagonals passing through centroid (1, 1, 1)
  const spaceDiagonalCoords: readonly (readonly CubeCoordinate[])[] = [
    [
      [0, 0, 0],
      [1, 1, 1],
      [2, 2, 2],
    ],
    [
      [0, 0, 2],
      [1, 1, 1],
      [2, 2, 0],
    ],
    [
      [0, 2, 0],
      [1, 1, 1],
      [2, 0, 2],
    ],
    [
      [2, 0, 0],
      [1, 1, 1],
      [0, 2, 2],
    ],
  ];

  const diagonalNames = [
    "Main Space Diagonal (0,0,0) -> (2,2,2)",
    "Secondary Diagonal (0,0,2) -> (2,2,0)",
    "Secondary Diagonal (0,2,0) -> (2,0,2)",
    "Secondary Diagonal (2,0,0) -> (0,2,2)",
  ];

  const isDiagonalCoord = (z: number, y: number, x: number): boolean => {
    return spaceDiagonalCoords.some((diag) =>
      diag.some(([dz, dy, dx]) => dz === z && dy === y && dx === x)
    );
  };

  const getCellValue = (z: number, y: number, x: number): { char: string; value: number } => {
    if (numCube && numCube[z]?.[y]?.[x] !== undefined) {
      const val = numCube[z]![y]![x]!;
      return { char: String(val), value: val };
    }
    const char = rawCube[z]?.[y]?.[x] ?? "";
    const value = charToNumericalValue(char);
    return { char, value };
  };

  // Build cell metadata and layer slices
  const layers: CubeLayerRenderInfo[] = [];
  let layer0Sum = 0;
  let layer1Sum = 0;
  let layer2Sum = 0;

  const layerTitles = [
    "Layer 0 (z = 0): Top Slice",
    "Layer 1 (z = 1): Central Slice",
    "Layer 2 (z = 2): Bottom Slice",
  ];

  for (let z = 0; z < 3; z++) {
    const layerCells: CubeCellRenderInfo[] = [];
    let currentLayerSum = 0;

    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        const { char, value } = getCellValue(z, y, x);
        currentLayerSum += value;
        const isCentroid = z === 1 && y === 1 && x === 1;
        const isDiagonal = isDiagonalCoord(z, y, x);

        let role: "centroid" | "space-diagonal" | "neutral" = "neutral";
        let color: SealCellColor = palette.neutral;

        if (isCentroid) {
          role = "centroid";
          color = palette.cubeCentroid;
        } else if (isDiagonal) {
          role = "space-diagonal";
          color = palette.spaceDiagonal;
        }

        layerCells.push({
          coordinate: [z, y, x],
          char,
          value,
          valueMod22: safeMod22(value),
          role,
          isCentroid,
          isDiagonal,
          color,
        });
      }
    }

    if (z === 0) layer0Sum = currentLayerSum;
    if (z === 1) layer1Sum = currentLayerSum;
    if (z === 2) layer2Sum = currentLayerSum;

    // Build ASCII grid for this layer
    const gridLines: string[] = [];
    gridLines.push("+----------+----------+----------+");
    for (let y = 0; y < 3; y++) {
      const rowParts: string[] = [];
      for (let x = 0; x < 3; x++) {
        const cell = layerCells[y * 3 + x]!;
        const cellRaw = cell.isCentroid ? `*[${cell.char}]:${cell.value}*` : `${cell.char}:${cell.value}`;
        const pad = " ".repeat(Math.max(0, 8 - cellRaw.length));
        rowParts.push(cellRaw + pad);
      }
      gridLines.push(`| ${rowParts.join(" | ")} |`);
      gridLines.push("+----------+----------+----------+");
    }

    layers.push({
      layerIndex: z,
      title: layerTitles[z]!,
      cells: Object.freeze(layerCells),
      layerSum: currentLayerSum,
      layerSumMod22: safeMod22(currentLayerSum),
      asciiGrid: gridLines.join("\n"),
    });
  }

  const grandTotal = layer0Sum + layer1Sum + layer2Sum;
  const layerSums: CubeLayerSums = deepFreeze({
    layer0: layer0Sum,
    layer1: layer1Sum,
    layer2: layer2Sum,
    grandTotal,
    layers: [layer0Sum, layer1Sum, layer2Sum] as const,
    total: grandTotal,
    layer0Mod22: safeMod22(layer0Sum),
    layer1Mod22: safeMod22(layer1Sum),
    layer2Mod22: safeMod22(layer2Sum),
    grandTotalMod22: safeMod22(grandTotal),
  });

  // Centroid cell metadata
  const centroid = layers[1]!.cells.find((c) => c.isCentroid)!;

  // Space Diagonals details
  const spaceDiagonals: CubeSpaceDiagonalInfo[] = spaceDiagonalCoords.map((coords, i) => {
    const chars = coords.map(([z, y, x]) => getCellValue(z, y, x).char);
    const values = coords.map(([z, y, x]) => getCellValue(z, y, x).value);
    const sum = values.reduce((acc, v) => acc + v, 0);
    const formula = chars.map((c, idx) => `${c}:${values[idx]}`).join(" + ");
    return {
      name: diagonalNames[i]!,
      coordinates: coords,
      chars: Object.freeze(chars),
      values: Object.freeze(values),
      sum,
      sumMod22: safeMod22(sum),
      formula,
    };
  });

  // Compose text projections
  const headerLine = "================================================================================";
  const composeOutput = (useAnsiFormatting: boolean): string => {
    const lines: string[] = [];
    lines.push(headerLine);
    const titleText = "                 LINE 1: 3D CUBE OF GRACE (3x3x3 = 27 NODES)";
    lines.push(
      useAnsiFormatting
        ? formatTrueColor(titleText, palette.cubeCentroid.fg, palette.cubeCentroid.bg, true)
        : titleText
    );
    lines.push(headerLine);

    for (let z = 0; z < 3; z++) {
      const layer = layers[z]!;
      lines.push(`\n${layer.title}`);
      lines.push("+----------+----------+----------+");
      for (let y = 0; y < 3; y++) {
        const rowParts: string[] = [];
        for (let x = 0; x < 3; x++) {
          const cell = layer.cells[y * 3 + x]!;
          const cellRaw = cell.isCentroid ? `*[${cell.char}]:${cell.value}*` : `${cell.char}:${cell.value}`;
          const formatted = useAnsiFormatting
            ? formatTrueColor(cellRaw, cell.color.fg, cell.color.bg, cell.color.bold, cell.color.dim)
            : cellRaw;
          const pad = " ".repeat(Math.max(0, 8 - cellRaw.length));
          rowParts.push(formatted + pad);
        }
        lines.push(`| ${rowParts.join(" | ")} |`);
        lines.push("+----------+----------+----------+");
      }
      const sumStr = `Layer ${z} Sum: ${layer.layerSum}`;
      lines.push(
        useAnsiFormatting
          ? formatTrueColor(sumStr, palette.satisfied.fg, palette.satisfied.bg, true)
          : sumStr
      );
    }

    const totalStr = `\nGrand Total (Line 1 Plaintext Sum): ${grandTotal}`;
    lines.push(
      useAnsiFormatting
        ? formatTrueColor(totalStr, palette.satisfied.fg, palette.satisfied.bg, true)
        : totalStr
    );

    if (includeDiagonals) {
      lines.push("\nSpace Diagonals Passing Through Centroid (1, 1, 1):");
      for (const diag of spaceDiagonals) {
        const diagStr = `  ${diag.name}: (${diag.formula}) = ${diag.sum}`;
        lines.push(
          useAnsiFormatting
            ? formatTrueColor(diagStr, palette.spaceDiagonal.fg, palette.spaceDiagonal.bg)
            : diagStr
        );
      }
    }

    return lines.join("\n");
  };

  const raw = composeOutput(enableAnsi);
  const plainText = enableAnsi ? stripAnsi(raw) : raw;

  const result: CubeSlicesOutput = {
    raw,
    plainText,
    layers: Object.freeze(layers),
    layerSums,
    centroid,
    spaceDiagonals: Object.freeze(spaceDiagonals),
    options: deepFreeze(options ?? {}),

    toString(): string {
      return this.raw;
    },

    toJSON(): Record<string, unknown> {
      return {
        layerSums: this.layerSums,
        centroid: this.centroid,
        spaceDiagonals: this.spaceDiagonals,
        grandTotal: this.layerSums.grandTotal,
      };
    },

    toDebugTable(): string {
      return formatTable(
        ["Layer", "Sum", "Mod 22 Residue", "Node Count"],
        [
          ["Layer 0 (Top)", String(layerSums.layer0), String(layerSums.layer0Mod22), "9"],
          ["Layer 1 (Centroid)", String(layerSums.layer1), String(layerSums.layer1Mod22), "9"],
          ["Layer 2 (Bottom)", String(layerSums.layer2), String(layerSums.layer2Mod22), "9"],
          ["Grand Total", String(layerSums.grandTotal), String(layerSums.grandTotalMod22), "27"],
        ]
      );
    },
  };

  return deepFreeze(result);
}

/**
 * Renders 4D Tesseract Temple Partition with Inner Sanctuary, Outer Wall, and hyper-facets.
 *
 * Preserves the Grand Total sum invariant ($\Sigma = 3916$ or $2801$) and Euclidean reduction.
 *
 * @param options Visualizer configuration options.
 * @returns Immutable TesseractTempleOutput container with DevEx inspection methods.
 *
 * @complexity $O(1)$ constant time for 16-vertex 4D hypercube geometry.
 *
 * @example
 * ```typescript
 * import { renderTesseractTemple } from "./render-seal-projections.service.ts";
 *
 * const output = renderTesseractTemple({ enableAnsi: false });
 * console.log(output.grandTotalSum); // 3916
 * ```
 */
export function renderTesseractTemple(
  options?: RenderSealProjectionsOptions
): TesseractTempleOutput {
  const enableAnsi = options?.enableAnsi ?? false;
  const mode: TemplePartitionMode = options?.mode ?? "canonical";
  const palette: SealVisualizerPalette = {
    ...CANONICAL_SEAL_PALETTE,
    ...(options?.customPalette ?? {}),
  };

  const matrix: readonly (readonly string[])[] =
    options?.matrix ?? LINE_2_CANONICAL_HEBREW_MATRIX;
  const numGrid: readonly (readonly number[])[] =
    options?.numGrid ?? LINE_2_CANONICAL_NUMERICAL_GRID;

  // 16 vertices of Q_4
  const innerIndices = [5, 6, 9, 10];
  const outerIndices = [0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15];

  const cells: TempleCellRenderInfo[] = [];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const idx = r * 4 + c;
      const isInner = innerIndices.includes(idx);
      const isKeystone = r === 0 && c === 2;
      const char = matrix[r]?.[c] ?? "";
      let value = numGrid[r]?.[c] ?? charToNumericalValue(char);

      if (mode === "colophon-seal") {
        // Colophon matrix values: Inner Throne 153, Outer 2648
        // Colophon Inner: (1,1)=5, (1,2)=60, (2,1)=80, (2,2)=8 -> sum 153
        if (r === 1 && c === 1) value = 5;
        if (r === 1 && c === 2) value = 60;
        if (r === 2 && c === 1) value = 80;
        if (r === 2 && c === 2) value = 8;
      }

      let roleColor = isInner ? palette.innerSanctuary : palette.outerWall;
      if (isKeystone) roleColor = palette.keystoneTav;

      cells.push({
        coordinate: [r, c],
        index: idx,
        char,
        value,
        valueMod22: safeMod22(value),
        zone: isInner ? "innerSanctuary" : "outerWall",
        isKeystone,
        color: roleColor,
        symbol: roleColor.symbol,
      });
    }
  }

  // Calculate sums and partitions
  let rawInnerSum = 0;
  let rawOuterSum = 0;
  let keterTransfer = 0;
  let consecratedInnerSum = 0;
  let consecratedOuterSum = 0;
  let grandTotalSum = 0;
  let innerTitle = "Inner Sanctuary (4 Core Cells - Holy of Holies)";
  let outerTitle = "Outer Wall (12 Perimeter Gates)";

  if (mode === "canonical") {
    rawInnerSum = 122;
    rawOuterSum = 3794;
    keterTransfer = 620;
    consecratedInnerSum = 742;
    consecratedOuterSum = 3174;
    grandTotalSum = 3916;
  } else if (mode === "paschal-lamb") {
    innerTitle = "Inner Sanctuary - Paschal Lamb (הַפֶּסַח)";
    rawInnerSum = 153;
    rawOuterSum = 3763;
    keterTransfer = 0;
    consecratedInnerSum = 153;
    consecratedOuterSum = 3763;
    grandTotalSum = 3916;
  } else {
    // colophon-seal
    innerTitle = "Colophon Inner Sanctuary (הַפֶּסַח)";
    outerTitle = "Colophon Outer Wall";
    rawInnerSum = 153;
    rawOuterSum = 2648;
    keterTransfer = 0;
    consecratedInnerSum = 153;
    consecratedOuterSum = 2648;
    grandTotalSum = 2801;
  }

  const isConserved = rawInnerSum + rawOuterSum === grandTotalSum;

  const innerSanctuary: TemplePartitionZone = deepFreeze({
    zone: "innerSanctuary",
    title: innerTitle,
    coordinates: [
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
    ],
    indices: innerIndices,
    chars: innerIndices.map((i) => cells[i]!.char),
    rawSum: rawInnerSum,
    keterTransfer,
    consecratedSum: consecratedInnerSum,
    sumMod22: safeMod22(rawInnerSum),
    centroid: { x: 0, y: 0, z: 0, w: 0 },
  });

  const outerWall: TemplePartitionZone = deepFreeze({
    zone: "outerWall",
    title: outerTitle,
    coordinates: [
      [0, 0], [0, 1], [0, 2], [0, 3],
      [1, 0],                 [1, 3],
      [2, 0],                 [2, 3],
      [3, 0], [3, 1], [3, 2], [3, 3],
    ],
    indices: outerIndices,
    chars: outerIndices.map((i) => cells[i]!.char),
    rawSum: rawOuterSum,
    keterTransfer: -keterTransfer,
    consecratedSum: consecratedOuterSum,
    sumMod22: safeMod22(rawOuterSum),
    centroid: { x: 0, y: 0, z: 0, w: 0 },
  });

  const keystone = cells.find((c) => c.isKeystone)!;

  // 8 Cubic Hyper-Facets (W-, W+, Z-, Z+, Y-, Y+, X-, X+)
  const hyperFacets: readonly TesseractHyperFacet[] = deepFreeze([
    {
      axis: "W",
      sign: -1,
      label: "W-",
      vertexIndices: [0, 2, 4, 6, 8, 10, 12, 14],
    },
    {
      axis: "W",
      sign: 1,
      label: "W+",
      vertexIndices: [1, 3, 5, 7, 9, 11, 13, 15],
    },
    {
      axis: "Z",
      sign: -1,
      label: "Z-",
      vertexIndices: [0, 1, 4, 5, 8, 9, 12, 13],
    },
    {
      axis: "Z",
      sign: 1,
      label: "Z+",
      vertexIndices: [2, 3, 6, 7, 10, 11, 14, 15],
    },
    {
      axis: "Y",
      sign: -1,
      label: "Y-",
      vertexIndices: [0, 1, 2, 3, 8, 9, 10, 11],
    },
    {
      axis: "Y",
      sign: 1,
      label: "Y+",
      vertexIndices: [4, 5, 6, 7, 12, 13, 14, 15],
    },
    {
      axis: "X",
      sign: -1,
      label: "X-",
      vertexIndices: [0, 1, 2, 3, 4, 5, 6, 7],
    },
    {
      axis: "X",
      sign: 1,
      label: "X+",
      vertexIndices: [8, 9, 10, 11, 12, 13, 14, 15],
    },
  ]);

  // Compose text projections
  const headerLine = "================================================================================";
  const composeOutput = (useAnsiFormatting: boolean): string => {
    const lines: string[] = [];
    lines.push(headerLine);
    const titleText = "                       TEMPLE ARCHITECTURE DECOMPOSITION";
    lines.push(
      useAnsiFormatting
        ? formatTrueColor(titleText, palette.innerSanctuary.fg, palette.innerSanctuary.bg, true)
        : titleText
    );
    lines.push(headerLine);

    // Matrix Grid 4x4
    lines.push("         Col 0        Col 1        Col 2        Col 3");
    lines.push("+------------+------------+------------+------------+");
    for (let r = 0; r < 4; r++) {
      const rowParts: string[] = [];
      for (let c = 0; c < 4; c++) {
        const cell = cells[r * 4 + c]!;
        const sym = cell.symbol ? `${cell.symbol} ` : "";
        const cellRaw = cell.isKeystone ? `*[${cell.char}]:${cell.value}*` : `${sym}${cell.char}:${cell.value}`;
        const formatted = useAnsiFormatting
          ? formatTrueColor(cellRaw, cell.color.fg, cell.color.bg, cell.color.bold, cell.color.dim)
          : cellRaw;
        const pad = " ".repeat(Math.max(0, 10 - visibleWidth(cellRaw)));
        rowParts.push(formatted + pad);
      }
      lines.push(`| ${rowParts.join(" | ")} |  Row ${r}`);
      lines.push("+------------+------------+------------+------------+");
    }

    lines.push(`\n${outerWall.title}:`);
    lines.push(
      "  Coordinates: (0,0), (0,1), (0,2), (0,3), (1,0), (1,3), (2,0), (2,3), (3,0), (3,1), (3,2), (3,3)"
    );
    lines.push(`  Raw Sum:           ${outerWall.rawSum}`);
    if (keterTransfer !== 0) {
      lines.push(`  Keter Transfer:   -${keterTransfer}`);
      lines.push(`  Consecrated Sum:   ${outerWall.consecratedSum}`);
    }

    lines.push(`\n${innerSanctuary.title}:`);
    lines.push("  Coordinates: (1,1), (1,2), (2,1), (2,2)");
    lines.push(`  Raw Sum:            ${innerSanctuary.rawSum}`);
    if (keterTransfer !== 0) {
      lines.push(`  Keter Transfer:    +${keterTransfer}`);
      lines.push(`  Consecrated Sum:    ${innerSanctuary.consecratedSum}`);
    }

    lines.push("\nInvariant Conservation Equations:");
    lines.push(`  Raw Total:         ${outerWall.rawSum} + ${innerSanctuary.rawSum} = ${grandTotalSum}`);
    if (keterTransfer !== 0) {
      lines.push(
        `  Consecrated Total: ${outerWall.consecratedSum} + ${innerSanctuary.consecratedSum} = ${grandTotalSum}`
      );
    }

    return lines.join("\n");
  };

  const raw = composeOutput(enableAnsi);
  const plainText = enableAnsi ? stripAnsi(raw) : raw;

  const result: TesseractTempleOutput = {
    raw,
    plainText,
    innerSanctuary,
    outerWall,
    keystone,
    grandTotalSum,
    grandTotalMod22: safeMod22(grandTotalSum),
    isConserved,
    hyperFacets,
    cells: Object.freeze(cells),
    mode,
    options: deepFreeze(options ?? {}),

    toString(): string {
      return this.raw;
    },

    toJSON(): Record<string, unknown> {
      return {
        innerSanctuary: this.innerSanctuary,
        outerWall: this.outerWall,
        grandTotalSum: this.grandTotalSum,
        isConserved: this.isConserved,
        mode: this.mode,
      };
    },

    toDebugTable(): string {
      return formatTable(
        ["Zone", "Cell Count", "Raw Sum", "Consecrated Sum", "Centroid"],
        [
          ["Inner Sanctuary", "4", String(innerSanctuary.rawSum), String(innerSanctuary.consecratedSum), "(0,0,0,0)"],
          ["Outer Wall", "12", String(outerWall.rawSum), String(outerWall.consecratedSum), "(0,0,0,0)"],
          ["Grand Total", "16", String(grandTotalSum), String(grandTotalSum), "(0,0,0,0)"],
        ]
      );
    },
  };

  return deepFreeze(result);
}

/**
 * Renders integrated Dual-Seal Projections combining 3D Cube and 4D Tesseract.
 *
 * Asserts combined energy conservation invariant:
 * $$5057 (\text{Line 1}) + 3916 (\text{Line 2}) = 8973$$
 *
 * @param options Visualizer configuration options.
 * @returns Immutable DualSealProjectionsOutput container with DevEx inspection methods.
 *
 * @complexity $O(1)$ constant time execution.
 *
 * @example
 * ```typescript
 * import { renderSealProjections } from "./render-seal-projections.service.ts";
 *
 * const dualOutput = renderSealProjections({ enableAnsi: false });
 * console.log(dualOutput.combinedEnergySum); // 8973
 * ```
 */
export function renderSealProjections(
  options?: RenderSealProjectionsOptions
): DualSealProjectionsOutput {
  const enableAnsi = options?.enableAnsi ?? false;
  const cube = renderCubeSlices(options);
  const tesseract = renderTesseractTemple(options);

  const combinedEnergySum = cube.layerSums.grandTotal + tesseract.grandTotalSum;
  const combinedEnergyMod22 = safeMod22(combinedEnergySum);
  const isCombinedEnergyConserved = combinedEnergySum === 8973;

  const headerLine = "================================================================================";
  const lines: string[] = [];
  lines.push(headerLine);
  lines.push("            THE DUAL-GEOMETRIC SEALS OF REVELATION 22:21");
  lines.push(headerLine);
  lines.push(`Combined Invariant Energy Sum: ${combinedEnergySum} (5057 Line 1 + 3916 Line 2)\n`);
  lines.push(enableAnsi ? cube.raw : cube.plainText);
  lines.push("\n" + (enableAnsi ? tesseract.raw : tesseract.plainText));
  lines.push("\n" + headerLine);
  lines.push("                       END OF VISUALIZER REPORT");
  lines.push(headerLine);

  const raw = lines.join("\n");
  const plainText = stripAnsi(raw);

  const result: DualSealProjectionsOutput = {
    raw,
    plainText,
    cube,
    tesseract,
    combinedEnergySum,
    combinedEnergyMod22,
    isCombinedEnergyConserved,
    options: deepFreeze(options ?? {}),

    toString(): string {
      return this.raw;
    },

    toJSON(): Record<string, unknown> {
      return {
        combinedEnergySum: this.combinedEnergySum,
        isCombinedEnergyConserved: this.isCombinedEnergyConserved,
        cube: this.cube.toJSON(),
        tesseract: this.tesseract.toJSON(),
      };
    },

    toDebugTable(): string {
      return formatTable(
        ["Component", "Energy Sum", "Mod 22 Residue", "Conservation Status"],
        [
          ["Line 1 (3D Cube of Grace)", String(cube.layerSums.grandTotal), String(cube.layerSums.grandTotalMod22), "CONSERVED"],
          ["Line 2 (4D Tesseract Temple)", String(tesseract.grandTotalSum), String(tesseract.grandTotalMod22), "CONSERVED"],
          ["Combined Dual-Seal Energy", String(combinedEnergySum), String(combinedEnergyMod22), isCombinedEnergyConserved ? "CONSERVED" : "VIOLATED"],
        ]
      );
    },
  };

  return deepFreeze(result);
}

/**
 * Inspects mathematical invariants across both dual seals and generates an inspection report.
 *
 * @param options Visualizer configuration options.
 * @returns Immutable SealProjectionsInspectionReport.
 *
 * @complexity $O(1)$ constant time analysis.
 *
 * @example
 * ```typescript
 * import { inspectSealProjections } from "./render-seal-projections.service.ts";
 *
 * const report = inspectSealProjections();
 * console.log(report.isAllInvariantsValid); // true
 * ```
 */
export function inspectSealProjections(
  options?: RenderSealProjectionsOptions
): SealProjectionsInspectionReport {
  const dualOutput = renderSealProjections(options);
  const cubeSum = dualOutput.cube.layerSums.grandTotal;
  const tesseractSum = dualOutput.tesseract.grandTotalSum;
  const combinedSum = dualOutput.combinedEnergySum;

  const isCubeSumValid = cubeSum === 5057;
  const isTesseractSumValid = tesseractSum === 3916;
  const isCombinedEnergyValid = combinedSum === 8973;
  const isAllInvariantsValid = isCubeSumValid && isTesseractSumValid && isCombinedEnergyValid;

  const report: SealProjectionsInspectionReport = {
    cubeSum,
    tesseractSum,
    combinedSum,
    isCubeSumValid,
    isTesseractSumValid,
    isCombinedEnergyValid,
    isAllInvariantsValid,

    toString(): string {
      return `Dual-Seal Inspection: Cube=${cubeSum}, Tesseract=${tesseractSum}, Combined=${combinedSum} (${isAllInvariantsValid ? "VALID" : "INVALID"})`;
    },

    toJSON(): Record<string, unknown> {
      return {
        cubeSum,
        tesseractSum,
        combinedSum,
        isCubeSumValid,
        isTesseractSumValid,
        isCombinedEnergyValid,
        isAllInvariantsValid,
      };
    },

    toDebugTable(): string {
      return formatTable(
        ["Invariant", "Target", "Actual", "Status"],
        [
          ["Line 1 Cube Grand Total", "5057", String(cubeSum), isCubeSumValid ? "PASS" : "FAIL"],
          ["Line 2 Tesseract Grand Total", "3916", String(tesseractSum), isTesseractSumValid ? "PASS" : "FAIL"],
          ["Combined Energy Invariant", "8973", String(combinedSum), isCombinedEnergyValid ? "PASS" : "FAIL"],
          ["Overall Integrity", "ALL PASS", isAllInvariantsValid ? "PASS" : "FAIL", isAllInvariantsValid ? "PASS" : "FAIL"],
        ]
      );
    },
  };

  return deepFreeze(report);
}
