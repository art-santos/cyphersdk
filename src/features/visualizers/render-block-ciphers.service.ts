/**
 * @file render-block-ciphers.service.ts
 * @description The Constructive Proof: Deterministic Playfair Rectangle Corner Swap
 * & Hill Modular Dot-Product Visualizers over Ring Z/22Z and general rings Z/mZ.
 *
 * Preserves Ring Z/22Z Euclidean reduction: ((n % 22) + 22) % 22.
 *
 * Curry-Howard Role: The Constructive Proof
 * Step 33: Polygraphic Block Cipher Geometry in 50-Step Deciphering Lifecycle
 */

import { deepFreeze } from "../../shared/deep-freeze.ts";
import { safeMod22, safeModM } from "../../shared/ring-z22z.ts";
import { ANSI_RESET, hexToRgb, visibleWidth } from "../../shared/terminal-color.service.ts";
import type {
  HillCellColor,
  HillDotProductInfo,
  HillDotProductStep,
  HillInspectionReport,
  HillKeyMatrix,
  HillProductTerm,
  HillVector,
  HillVisualizerPalette,
  MatrixBoundingBox,
  MatrixCoordinate,
  PlayfairCellColor,
  PlayfairCellRenderInfo,
  PlayfairGrid,
  PlayfairInspectionReport,
  PlayfairMode,
  PlayfairRole,
  PlayfairRule,
  PlayfairSwapInfo,
  PlayfairVisualizerPalette,
  RenderHillOptions,
  RenderPlayfairOptions,
  RenderedHillOutput,
  RenderedPlayfairOutput,
} from "./render-block-ciphers.models.ts";

/**
 * Standard 22-letter Hebrew alphabet mapping ring residues 0..21.
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = deepFreeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Canonical 24-bit TrueColor palette for Playfair corner swap visualization.
 */
export const CANONICAL_PLAYFAIR_PALETTE: PlayfairVisualizerPalette = deepFreeze({
  plaintext1: { bg: "#065F46", fg: "#FFFFFF", bold: true, symbol: "P₁" },
  plaintext2: { bg: "#047857", fg: "#F0FDF4", bold: true, symbol: "P₂" },
  ciphertext1: { bg: "#7C2D12", fg: "#FFEDD5", bold: true, symbol: "C₁" },
  ciphertext2: { bg: "#991B1B", fg: "#FEE2E2", bold: true, symbol: "C₂" },
  rectangleBox: { bg: "#1E293B", fg: "#94A3B8", dim: true, symbol: "·" },
  neutral: { bg: "#0F172A", fg: "#475569", dim: true, symbol: " " },
});

/**
 * Canonical 24-bit TrueColor palette for Hill modular dot-product visualization.
 */
export const CANONICAL_HILL_PALETTE: HillVisualizerPalette = deepFreeze({
  vectorP: { bg: "#1E3A8A", fg: "#93C5FD", bold: true, symbol: "p" },
  matrixK: { bg: "#0F172A", fg: "#94A3B8", bold: false, symbol: "K" },
  activeColumn: { bg: "#78350F", fg: "#FDE68A", bold: true, symbol: "•" },
  productTerm: { bg: "#065F46", fg: "#A7F3D0", bold: true, symbol: "×" },
  bias: { bg: "#581C87", fg: "#E9D5FF", bold: true, symbol: "+" },
  resultC: { bg: "#047857", fg: "#FFFFFF", bold: true, symbol: "c" },
  header: { bg: "#0369A1", fg: "#E0F2FE", bold: true },
});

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
 * Internal helper rendering an aligned multi-column ASCII table.
 */
function formatTable(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i]?.length ?? 0)));
  const sep = `+${widths.map((w) => "-".repeat(w + 2)).join("+")}+`;
  const head = `| ${headers.map((h, i) => h.padEnd(widths[i]!)).join(" | ")} |`;
  const body = rows.map((r) => `| ${r.map((c, i) => (c ?? "").padEnd(widths[i]!)).join(" | ")} |`);
  return [sep, head, sep, ...body, sep].join("\n");
}

/**
 * Validates structural rectangularity and non-emptiness of a Playfair key grid.
 *
 * @param grid Two-dimensional array of character symbols.
 * @throws {Error} If grid is empty or has non-uniform row lengths.
 */
function validatePlayfairGrid(grid: PlayfairGrid): void {
  if (!grid || grid.length === 0) {
    throw new Error("Playfair grid cannot be empty. Must have at least one row.");
  }
  const firstCols = grid[0]?.length ?? 0;
  if (firstCols === 0) {
    throw new Error("Playfair grid rows cannot be empty.");
  }
  for (let r = 0; r < grid.length; r++) {
    if (grid[r]!.length !== firstCols) {
      throw new Error(
        `Playfair grid must be rectangular with uniform row dimensions. Row 0 has ${firstCols} cols, but row ${r} has ${grid[r]!.length} cols.`
      );
    }
  }
}

/**
 * Unpacks and normalizes a digram input into a 2-character tuple.
 *
 * @param digram 2-element array or 2-character string.
 * @returns Immutable 2-tuple [char1, char2].
 */
function parseDigram(digram: readonly [string, string] | string): readonly [string, string] {
  if (typeof digram === "string") {
    if (digram.length !== 2) {
      throw new Error(`Digram string must be exactly 2 characters long, received: "${digram}"`);
    }
    return [digram[0]!, digram[1]!];
  }
  if (!Array.isArray(digram) || digram.length !== 2) {
    throw new Error(`Digram array must contain exactly 2 character elements.`);
  }
  return [digram[0]!, digram[1]!];
}

/**
 * Locates Cartesian coordinate [row, col] of a character symbol in the Playfair grid.
 *
 * @param grid Playfair key grid.
 * @param char Target character symbol.
 * @returns Coordinate tuple [row, col].
 * @throws {Error} If character is missing from the grid.
 */
function findGridPosition(grid: PlayfairGrid, char: string): MatrixCoordinate {
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r]!;
    for (let c = 0; c < row.length; c++) {
      if (row[c] === char) {
        return deepFreeze([r, c] as const);
      }
    }
  }
  throw new Error(`Character "${char}" not found in Playfair key grid.`);
}

/**
 * Calculates Playfair corner swap coordinates and rule classification for a digram.
 *
 * Mathematical Invariants:
 * 1. Rectangle Rule ($r_1 \ne r_2$ and $c_1 \ne c_2$):
 *    Corners swap columns: $c_1' = \text{grid}[r_1][c_2]$, $c_2' = \text{grid}[r_2][c_1]$.
 * 2. Same-Row Rule ($r_1 = r_2$):
 *    Shift right (encrypt) or left (decrypt) mod cols: $((c \pm 1) \pmod W + W) \pmod W$.
 * 3. Same-Column Rule ($c_1 = c_2$):
 *    Shift down (encrypt) or up (decrypt) mod rows: $((r \pm 1) \pmod H + H) \pmod H$.
 *
 * @param grid Two-dimensional character grid.
 * @param digram 2-character string or tuple.
 * @param mode Direction of transformation ("encrypt" | "decrypt").
 * @returns Frozen PlayfairSwapInfo detailing transformed coordinates and bounding box.
 * @complexity $O(R \times C)$ grid lookup.
 *
 * @example
 * ```typescript
 * import { calculatePlayfairSwap } from "./render-block-ciphers.service.ts";
 * const swap = calculatePlayfairSwap(grid, ["M", "G"], "encrypt");
 * console.log(swap.rule); // "rectangle"
 * ```
 */
export function calculatePlayfairSwap(
  grid: PlayfairGrid,
  digram: readonly [string, string] | string,
  mode: PlayfairMode = "encrypt"
): PlayfairSwapInfo {
  validatePlayfairGrid(grid);
  const [p1Char, p2Char] = parseDigram(digram);

  const p1Coord = findGridPosition(grid, p1Char);
  const p2Coord = findGridPosition(grid, p2Char);

  const rows = grid.length;
  const cols = grid[0]!.length;

  const [r1, c1] = p1Coord;
  const [r2, c2] = p2Coord;

  let rule: PlayfairRule;
  let c1Coord: MatrixCoordinate;
  let c2Coord: MatrixCoordinate;

  if (r1 !== r2 && c1 !== c2) {
    // 1. Rectangle Rule: Column Swap
    rule = "rectangle";
    c1Coord = [r1, c2];
    c2Coord = [r2, c1];
  } else if (r1 === r2) {
    // 2. Same Row Rule: Cyclic Horizontal Shift
    rule = "same-row";
    const delta = mode === "encrypt" ? 1 : -1;
    c1Coord = [r1, safeModM(c1 + delta, cols)];
    c2Coord = [r2, safeModM(c2 + delta, cols)];
  } else {
    // 3. Same Column Rule: Cyclic Vertical Shift
    rule = "same-column";
    const delta = mode === "encrypt" ? 1 : -1;
    c1Coord = [safeModM(r1 + delta, rows), c1];
    c2Coord = [safeModM(r2 + delta, rows), c2];
  }

  const c1Char = grid[c1Coord[0]]![c1Coord[1]]!;
  const c2Char = grid[c2Coord[0]]![c2Coord[1]]!;

  const minRow = Math.min(r1, r2, c1Coord[0], c2Coord[0]);
  const maxRow = Math.max(r1, r2, c1Coord[0], c2Coord[0]);
  const minCol = Math.min(c1, c2, c1Coord[1], c2Coord[1]);
  const maxCol = Math.max(c1, c2, c1Coord[1], c2Coord[1]);

  const boundingBox: MatrixBoundingBox = deepFreeze({
    minRow,
    maxRow,
    minCol,
    maxCol,
  });

  return deepFreeze({
    p1Char,
    p1Coord,
    p2Char,
    p2Coord,
    c1Char,
    c1Coord,
    c2Char,
    c2Coord,
    rule,
    mode,
    boundingBox,
  });
}

/**
 * Formats an individual Playfair cell for terminal output with TrueColor styling or plain characters.
 *
 * @param cell Render info for cell.
 * @param enableAnsi Whether 24-bit TrueColor ANSI escapes are emitted.
 * @param cellWidth Visual column width allocated to each cell.
 * @returns Formatted cell string.
 * @complexity $O(1)$ constant time string formatting.
 *
 * @example
 * ```typescript
 * import { formatPlayfairCell } from "./render-block-ciphers.service.ts";
 * const str = formatPlayfairCell(cell, true, 4);
 * ```
 */
export function formatPlayfairCell(
  cell: PlayfairCellRenderInfo,
  enableAnsi: boolean = true,
  cellWidth: number = 4
): string {
  const char = cell.char;
  const pad = Math.max(0, cellWidth - visibleWidth(char));
  const leftPad = Math.floor(pad / 2);
  const rightPad = pad - leftPad;
  const content = " ".repeat(leftPad) + char + " ".repeat(rightPad);

  if (!enableAnsi) {
    return content;
  }

  return formatTrueColor(
    content,
    cell.color.fg,
    cell.color.bg,
    cell.color.bold,
    cell.color.dim
  );
}

/**
 * Renders a complete Playfair key grid highlighting the geometric digram corner swap.
 *
 * @param grid Playfair key matrix grid.
 * @param digram Target character pair to transform.
 * @param options Render options controlling ANSI, palettes, and dimensions.
 * @returns RenderedPlayfairOutput with DevEx inspection methods (.toString, .toJSON, .toDebugTable).
 * @complexity $O(R \times C)$ grid traversal and layout generation.
 *
 * @example
 * ```typescript
 * import { renderPlayfairCornerSwap } from "./render-block-ciphers.service.ts";
 * const output = renderPlayfairCornerSwap(grid, "MG", { enableAnsi: true });
 * console.log(output.raw);
 * ```
 */
export function renderPlayfairCornerSwap(
  grid: PlayfairGrid,
  digram: readonly [string, string] | string,
  options?: RenderPlayfairOptions
): RenderedPlayfairOutput {
  validatePlayfairGrid(grid);
  const mode = options?.mode ?? "encrypt";
  const swapInfo = calculatePlayfairSwap(grid, digram, mode);

  const palette: PlayfairVisualizerPalette = deepFreeze({
    plaintext1: { ...CANONICAL_PLAYFAIR_PALETTE.plaintext1, ...options?.customPalette?.plaintext1 },
    plaintext2: { ...CANONICAL_PLAYFAIR_PALETTE.plaintext2, ...options?.customPalette?.plaintext2 },
    ciphertext1: { ...CANONICAL_PLAYFAIR_PALETTE.ciphertext1, ...options?.customPalette?.ciphertext1 },
    ciphertext2: { ...CANONICAL_PLAYFAIR_PALETTE.ciphertext2, ...options?.customPalette?.ciphertext2 },
    rectangleBox: { ...CANONICAL_PLAYFAIR_PALETTE.rectangleBox, ...options?.customPalette?.rectangleBox },
    neutral: { ...CANONICAL_PLAYFAIR_PALETTE.neutral, ...options?.customPalette?.neutral },
  });

  const rows = grid.length;
  const cols = grid[0]!.length;
  const enableAnsi = options?.enableAnsi ?? false;
  const cellWidth = options?.cellWidth ?? 4;
  const showCoords = options?.showCoordinates ?? false;
  const showLegend = options?.showLegend ?? false;

  const renderedCells: (readonly PlayfairCellRenderInfo[])[] = [];

  for (let r = 0; r < rows; r++) {
    const rowCells: PlayfairCellRenderInfo[] = [];
    for (let c = 0; c < cols; c++) {
      const char = grid[r]![c]!;
      const isP1 = r === swapInfo.p1Coord[0] && c === swapInfo.p1Coord[1];
      const isP2 = r === swapInfo.p2Coord[0] && c === swapInfo.p2Coord[1];
      const isC1 = r === swapInfo.c1Coord[0] && c === swapInfo.c1Coord[1];
      const isC2 = r === swapInfo.c2Coord[0] && c === swapInfo.c2Coord[1];

      let role: PlayfairRole;
      let color: PlayfairCellColor;
      let symbol: string;
      let isCorner = false;
      let isPlaintext = false;
      let isCiphertext = false;

      if (isP1) {
        role = "plaintext-1";
        color = palette.plaintext1;
        symbol = palette.plaintext1.symbol ?? "P₁";
        isCorner = true;
        isPlaintext = true;
      } else if (isP2) {
        role = "plaintext-2";
        color = palette.plaintext2;
        symbol = palette.plaintext2.symbol ?? "P₂";
        isCorner = true;
        isPlaintext = true;
      } else if (isC1) {
        role = "ciphertext-1";
        color = palette.ciphertext1;
        symbol = palette.ciphertext1.symbol ?? "C₁";
        isCorner = true;
        isCiphertext = true;
      } else if (isC2) {
        role = "ciphertext-2";
        color = palette.ciphertext2;
        symbol = palette.ciphertext2.symbol ?? "C₂";
        isCorner = true;
        isCiphertext = true;
      } else if (
        r >= swapInfo.boundingBox.minRow &&
        r <= swapInfo.boundingBox.maxRow &&
        c >= swapInfo.boundingBox.minCol &&
        c <= swapInfo.boundingBox.maxCol
      ) {
        role = "rectangle-boundary";
        color = palette.rectangleBox;
        symbol = palette.rectangleBox.symbol ?? "·";
      } else {
        role = "neutral";
        color = palette.neutral;
        symbol = palette.neutral.symbol ?? " ";
      }

      rowCells.push(
        deepFreeze({
          coordinate: [r, c] as const,
          char,
          role,
          isCorner,
          isPlaintext,
          isCiphertext,
          color,
          symbol,
        })
      );
    }
    renderedCells.push(deepFreeze(rowCells));
  }

  // Construct plain and ANSI terminal lines
  function buildLines(useAnsi: boolean): string[] {
    const lines: string[] = [];
    lines.push(`Playfair Corner Swap Visualizer [Rule: ${swapInfo.rule}, Mode: ${swapInfo.mode}]`);
    lines.push(`Plaintext Digram: [${swapInfo.p1Char}, ${swapInfo.p2Char}] ➔ Ciphertext: [${swapInfo.c1Char}, ${swapInfo.c2Char}]`);

    if (showCoords) {
      const colHeader = "     " + Array.from({ length: cols }, (_, c) => `C${c}`.padEnd(cellWidth)).join(" ");
      lines.push(colHeader);
    }

    const hBorder = "+" + ("-".repeat(cellWidth) + "+").repeat(cols);
    lines.push(hBorder);

    for (let r = 0; r < rows; r++) {
      const rowStr = renderedCells[r]!
        .map((cell) => formatPlayfairCell(cell, useAnsi, cellWidth))
        .join("|");
      const prefix = showCoords ? `R${r} | ` : "| ";
      lines.push(prefix + rowStr + " |");
      lines.push(hBorder);
    }

    if (showLegend) {
      lines.push("");
      lines.push("Legend:");
      lines.push(`  P₁: ${swapInfo.p1Char} at [${swapInfo.p1Coord.join(", ")}]`);
      lines.push(`  P₂: ${swapInfo.p2Char} at [${swapInfo.p2Coord.join(", ")}]`);
      lines.push(`  C₁: ${swapInfo.c1Char} at [${swapInfo.c1Coord.join(", ")}]`);
      lines.push(`  C₂: ${swapInfo.c2Char} at [${swapInfo.c2Coord.join(", ")}]`);
    }

    return lines;
  }

  const raw = buildLines(enableAnsi).join("\n");
  const plainText = buildLines(false).join("\n");

  const output: RenderedPlayfairOutput = {
    raw,
    plainText,
    cells: deepFreeze(renderedCells),
    swapInfo,
    dimensions: deepFreeze({ rows, cols }),
    options: deepFreeze(options ?? {}),

    toString(): string {
      return `PlayfairCornerSwap(grid=${rows}x${cols}, rule=${swapInfo.rule}, mode=${swapInfo.mode}, p=[${swapInfo.p1Char},${swapInfo.p2Char}], c=[${swapInfo.c1Char},${swapInfo.c2Char}])`;
    },

    toJSON(): Record<string, unknown> {
      return {
        dimensions: { rows, cols },
        rule: swapInfo.rule,
        mode: swapInfo.mode,
        plaintextDigram: [swapInfo.p1Char, swapInfo.p2Char],
        ciphertextDigram: [swapInfo.c1Char, swapInfo.c2Char],
        boundingBox: swapInfo.boundingBox,
        corners: {
          p1: { char: swapInfo.p1Char, coord: swapInfo.p1Coord },
          p2: { char: swapInfo.p2Char, coord: swapInfo.p2Coord },
          c1: { char: swapInfo.c1Char, coord: swapInfo.c1Coord },
          c2: { char: swapInfo.c2Char, coord: swapInfo.c2Coord },
        },
      };
    },

    toDebugTable(): string {
      const headers = ["Coordinate", "Char", "Role", "Corner?", "Symbol"];
      const tableRows: string[][] = [];
      for (const row of renderedCells) {
        for (const cell of row) {
          tableRows.push([
            `[${cell.coordinate.join(",")}]`,
            cell.char,
            cell.role,
            cell.isCorner ? "YES" : "NO",
            cell.symbol,
          ]);
        }
      }
      return formatTable(headers, tableRows);
    },
  };

  return deepFreeze(output);
}

/**
 * Generates an inspection report for a Playfair corner swap transformation.
 *
 * @param grid Playfair key matrix grid.
 * @param digram Target character pair.
 * @param options Render options.
 * @returns PlayfairInspectionReport containing diagnostic metrics.
 * @complexity $O(R \times C)$ grid analysis.
 *
 * @example
 * ```typescript
 * import { inspectPlayfairCornerSwap } from "./render-block-ciphers.service.ts";
 * const report = inspectPlayfairCornerSwap(grid, ["M", "G"]);
 * console.log(report.toDebugTable());
 * ```
 */
export function inspectPlayfairCornerSwap(
  grid: PlayfairGrid,
  digram: readonly [string, string] | string,
  options?: RenderPlayfairOptions
): PlayfairInspectionReport {
  validatePlayfairGrid(grid);
  const swapInfo = calculatePlayfairSwap(grid, digram, options?.mode ?? "encrypt");
  const rows = grid.length;
  const cols = grid[0]!.length;

  const cornerCoordinates: readonly MatrixCoordinate[] = deepFreeze([
    swapInfo.p1Coord,
    swapInfo.c1Coord,
    swapInfo.c2Coord,
    swapInfo.p2Coord,
  ]);

  const report: PlayfairInspectionReport = {
    rule: swapInfo.rule,
    mode: swapInfo.mode,
    plaintextDigram: deepFreeze([swapInfo.p1Char, swapInfo.p2Char]),
    ciphertextDigram: deepFreeze([swapInfo.c1Char, swapInfo.c2Char]),
    cornerCoordinates,
    boundingBox: swapInfo.boundingBox,
    gridDimensions: deepFreeze({ rows, cols }),

    toString(): string {
      return `PlayfairInspectionReport(rule=${swapInfo.rule}, mode=${swapInfo.mode}, p=[${swapInfo.p1Char},${swapInfo.p2Char}], c=[${swapInfo.c1Char},${swapInfo.c2Char}])`;
    },

    toJSON(): Record<string, unknown> {
      return {
        rule: swapInfo.rule,
        mode: swapInfo.mode,
        plaintextDigram: [swapInfo.p1Char, swapInfo.p2Char],
        ciphertextDigram: [swapInfo.c1Char, swapInfo.c2Char],
        cornerCoordinates,
        boundingBox: swapInfo.boundingBox,
        gridDimensions: { rows, cols },
      };
    },

    toDebugTable(): string {
      const headers = ["Metric", "Value"];
      const tableRows: string[][] = [
        ["Rule", swapInfo.rule],
        ["Mode", swapInfo.mode],
        ["Plaintext", `[${swapInfo.p1Char}, ${swapInfo.p2Char}]`],
        ["Ciphertext", `[${swapInfo.c1Char}, ${swapInfo.c2Char}]`],
        ["P1 Coordinate", `[${swapInfo.p1Coord.join(", ")}]`],
        ["P2 Coordinate", `[${swapInfo.p2Coord.join(", ")}]`],
        ["C1 Coordinate", `[${swapInfo.c1Coord.join(", ")}]`],
        ["C2 Coordinate", `[${swapInfo.c2Coord.join(", ")}]`],
        ["Bounding Box Rows", `${swapInfo.boundingBox.minRow}..${swapInfo.boundingBox.maxRow}`],
        ["Bounding Box Cols", `${swapInfo.boundingBox.minCol}..${swapInfo.boundingBox.maxCol}`],
      ];
      return formatTable(headers, tableRows);
    },
  };

  return deepFreeze(report);
}

/**
 * Validates structural squareness and dimension compatibility of Hill inputs.
 *
 * @param vector Input block vector.
 * @param keyMatrix Linear transformation matrix K.
 * @param bias Optional affine displacement vector.
 */
function validateHillInputs(
  vector: HillVector,
  keyMatrix: HillKeyMatrix,
  bias?: readonly number[]
): void {
  if (!vector || vector.length === 0) {
    throw new Error("Hill input vector cannot be empty.");
  }
  if (!keyMatrix || keyMatrix.length === 0) {
    throw new Error("Hill key matrix cannot be empty.");
  }
  const n = keyMatrix.length;
  for (let r = 0; r < n; r++) {
    if (!keyMatrix[r] || keyMatrix[r]!.length !== n) {
      throw new Error(
        `Hill key matrix must be square (n x n). Row ${r} has length ${keyMatrix[r]?.length ?? 0}, expected ${n}.`
      );
    }
  }
  if (vector.length !== n) {
    throw new Error(
      `Hill vector length (${vector.length}) does not match key matrix dimension (${n}).`
    );
  }
  if (bias !== undefined && bias.length !== n) {
    throw new Error(
      `Hill bias vector length (${bias.length}) does not match key matrix dimension (${n}).`
    );
  }
}

/**
 * Formats a single row of a Hill key matrix for terminal display with TrueColor highlights.
 *
 * @param row Array of numerical residues in the matrix row.
 * @param activeCol Optional column index spotlighted for active dot product.
 * @param palette TrueColor visualizer palette.
 * @param enableAnsi Whether ANSI escape sequences are emitted.
 * @param cellWidth Minimum width allocated per matrix column.
 * @returns Formatted row string.
 * @complexity $O(N)$ linear formatting over row elements.
 *
 * @example
 * ```typescript
 * import { formatHillMatrixRow } from "./render-block-ciphers.service.ts";
 * const str = formatHillMatrixRow([3, 2], 0, palette, true, 4);
 * ```
 */
export function formatHillMatrixRow(
  row: readonly number[],
  activeCol: number = -1,
  palette: HillVisualizerPalette = CANONICAL_HILL_PALETTE,
  enableAnsi: boolean = true,
  cellWidth: number = 4
): string {
  const parts = row.map((val, c) => {
    const text = String(val).padStart(cellWidth);
    if (!enableAnsi) return text;
    const color = c === activeCol ? palette.activeColumn : palette.matrixK;
    return formatTrueColor(text, color.fg, color.bg, color.bold, color.dim);
  });
  return `| ${parts.join(" ")} |`;
}

/**
 * Evaluates the step-by-step modular dot products of an n-dimensional vector and key matrix.
 *
 * Mathematical Transformation:
 * For each output component $j \in [0, n - 1]$:
 * $$c_j \equiv \left( \sum_{i=0}^{n-1} p_i \cdot K_{i,j} + b_j \right) \pmod m$$
 *
 * Euclidean Modulo Guarantee:
 * All intermediate and final residues are reduced via:
 * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @param vector Input block vector $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^n$.
 * @param keyMatrix Square key matrix $K \in \mathcal{M}_{n \times n}(\mathbb{Z}/m\mathbb{Z})$.
 * @param options Calculation options specifying modulus, bias, and alphabet.
 * @returns Frozen HillDotProductInfo container with all step-by-step arithmetic details.
 * @complexity $O(N^2)$ matrix-vector modular dot product.
 *
 * @example
 * ```typescript
 * import { computeHillDotProduct } from "./render-block-ciphers.service.ts";
 * const dot = computeHillDotProduct([1, 19], [[3, 2], [7, 5]], { modulus: 22 });
 * console.log(dot.outputVector); // [4, 9]
 * ```
 */
export function computeHillDotProduct(
  vector: HillVector,
  keyMatrix: HillKeyMatrix,
  options?: RenderHillOptions
): HillDotProductInfo {
  const modulus = options?.modulus ?? 22;
  if (modulus <= 0) {
    throw new RangeError(`Modulus m must be strictly positive, received: ${modulus}`);
  }

  validateHillInputs(vector, keyMatrix, options?.bias);

  const n = keyMatrix.length;
  const alphabet = options?.alphabet ?? (modulus === 22 ? STANDARD_HEBREW_ALPHABET_22 : undefined);

  // Normalize input vector residues via Euclidean modulo
  const normalizedVector: HillVector = deepFreeze(vector.map((v) => safeModM(v, modulus)));

  // Normalize key matrix residues via Euclidean modulo
  const normalizedMatrix: HillKeyMatrix = deepFreeze(
    keyMatrix.map((row) => deepFreeze(row.map((k) => safeModM(k, modulus))))
  );

  // Normalize bias vector residues if provided
  const normalizedBias: HillVector | undefined = options?.bias
    ? deepFreeze(options.bias.map((b) => safeModM(b, modulus)))
    : undefined;

  const steps: HillDotProductStep[] = [];
  const outputVectorResidues: number[] = [];

  for (let j = 0; j < n; j++) {
    const terms: HillProductTerm[] = [];
    let rawSum = 0;

    for (let i = 0; i < n; i++) {
      const pVal = normalizedVector[i]!;
      const kVal = normalizedMatrix[i]![j]!;
      const product = pVal * kVal;
      const productMod = safeModM(product, modulus);
      rawSum += product;

      terms.push(
        deepFreeze({
          index: i,
          pVal,
          kVal,
          product,
          productMod,
        })
      );
    }

    const biasVal = normalizedBias ? normalizedBias[j]! : 0;
    const totalBeforeMod = rawSum + biasVal;
    const resultResidue = safeModM(totalBeforeMod, modulus);
    outputVectorResidues.push(resultResidue);

    const pGlyph = alphabet ? alphabet[normalizedVector[j]!] : undefined;
    const cGlyph = alphabet ? alphabet[resultResidue] : undefined;

    steps.push(
      deepFreeze({
        outputIndex: j,
        terms: deepFreeze(terms),
        rawSum,
        biasVal,
        totalBeforeMod,
        modulus,
        resultResidue,
        pGlyph,
        cGlyph,
      })
    );
  }

  return deepFreeze({
    dimension: n,
    modulus,
    inputVector: normalizedVector,
    keyMatrix: normalizedMatrix,
    biasVector: normalizedBias,
    outputVector: deepFreeze(outputVectorResidues),
    steps: deepFreeze(steps),
    alphabet: alphabet ? deepFreeze([...alphabet]) : undefined,
  });
}

/**
 * Renders a terminal representation of a Hill modular matrix dot product.
 *
 * @param vector Input vector p.
 * @param keyMatrix Key matrix K.
 * @param options Render configuration options.
 * @returns RenderedHillOutput with DevEx inspection methods (.toString, .toJSON, .toDebugTable).
 * @complexity $O(N^2)$ dot product evaluation and text formatting.
 *
 * @example
 * ```typescript
 * import { renderHillDotProduct } from "./render-block-ciphers.service.ts";
 * const output = renderHillDotProduct([1, 19], [[3, 2], [7, 5]], { modulus: 22 });
 * console.log(output.plainText);
 * ```
 */
export function renderHillDotProduct(
  vector: HillVector,
  keyMatrix: HillKeyMatrix,
  options?: RenderHillOptions
): RenderedHillOutput {
  const dotInfo = computeHillDotProduct(vector, keyMatrix, options);
  const n = dotInfo.dimension;
  const modulus = dotInfo.modulus;
  const enableAnsi = options?.enableAnsi ?? false;
  const cellWidth = options?.cellWidth ?? 4;
  const activeCol = options?.activeColumnIndex ?? -1;

  const palette: HillVisualizerPalette = deepFreeze({
    vectorP: { ...CANONICAL_HILL_PALETTE.vectorP, ...options?.customPalette?.vectorP },
    matrixK: { ...CANONICAL_HILL_PALETTE.matrixK, ...options?.customPalette?.matrixK },
    activeColumn: { ...CANONICAL_HILL_PALETTE.activeColumn, ...options?.customPalette?.activeColumn },
    productTerm: { ...CANONICAL_HILL_PALETTE.productTerm, ...options?.customPalette?.productTerm },
    bias: { ...CANONICAL_HILL_PALETTE.bias, ...options?.customPalette?.bias },
    resultC: { ...CANONICAL_HILL_PALETTE.resultC, ...options?.customPalette?.resultC },
    header: { ...CANONICAL_HILL_PALETTE.header, ...options?.customPalette?.header },
  });

  function buildLines(useAnsi: boolean): string[] {
    const lines: string[] = [];
    lines.push(`Hill Modular Dot-Product Visualizer [Dimension: ${n}x${n}, Ring: Z/${modulus}Z]`);
    lines.push(`Input Vector p: [${dotInfo.inputVector.join(", ")}]`);

    lines.push("");
    lines.push("Key Matrix K:");
    for (let r = 0; r < n; r++) {
      lines.push("  " + formatHillMatrixRow(dotInfo.keyMatrix[r]!, activeCol, palette, useAnsi, cellWidth));
    }

    if (dotInfo.biasVector) {
      lines.push(`Bias Vector b: [${dotInfo.biasVector.join(", ")}]`);
    }

    lines.push("");
    lines.push("Modular Dot-Product Step Breakdown:");

    for (const step of dotInfo.steps) {
      if (activeCol >= 0 && step.outputIndex !== activeCol) {
        continue;
      }
      const j = step.outputIndex;
      const termsExp = step.terms
        .map((t) => `(${t.pVal} × ${t.kVal})`)
        .join(" + ");
      const productsExp = step.terms.map((t) => `${t.product}`).join(" + ");

      let fullSumExp = `${termsExp} = ${productsExp}`;
      if (step.biasVal !== 0) {
        fullSumExp += ` + ${step.biasVal} (bias)`;
      }
      fullSumExp += ` = ${step.totalBeforeMod} ≡ ${step.resultResidue} (mod ${modulus})`;

      lines.push(`  Column ${j} Dot-Product:`);
      lines.push(`    p · K[*,${j}] = ${fullSumExp}`);
      if (step.cGlyph) {
        lines.push(`    Output Glyph: '${step.cGlyph}'`);
      }
    }

    lines.push("");
    lines.push(`Transformed Output Vector c: [${dotInfo.outputVector.join(", ")}]`);

    return lines;
  }

  const raw = buildLines(enableAnsi).join("\n");
  const plainText = buildLines(false).join("\n");

  const output: RenderedHillOutput = {
    raw,
    plainText,
    dotProductInfo: dotInfo,
    dimensions: deepFreeze({ dimension: n, modulus }),
    options: deepFreeze(options ?? {}),

    toString(): string {
      return `HillDotProduct(dim=${n}x${n}, mod=${modulus}, p=[${dotInfo.inputVector.join(",")}], c=[${dotInfo.outputVector.join(",")}])`;
    },

    toJSON(): Record<string, unknown> {
      return {
        dimension: n,
        modulus,
        inputVector: dotInfo.inputVector,
        outputVector: dotInfo.outputVector,
        biasVector: dotInfo.biasVector,
        steps: dotInfo.steps.map((s) => ({
          outputIndex: s.outputIndex,
          rawSum: s.rawSum,
          biasVal: s.biasVal,
          totalBeforeMod: s.totalBeforeMod,
          resultResidue: s.resultResidue,
          terms: s.terms,
        })),
      };
    },

    toDebugTable(): string {
      const headers = ["Output Index", "Formula", "Total", "Residue (mod m)"];
      const tableRows: string[][] = dotInfo.steps.map((step) => {
        const termsStr = step.terms.map((t) => `${t.pVal}×${t.kVal}`).join("+");
        const formula = step.biasVal ? `${termsStr}+${step.biasVal}` : termsStr;
        return [
          `c[${step.outputIndex}]`,
          formula,
          String(step.totalBeforeMod),
          String(step.resultResidue),
        ];
      });
      return formatTable(headers, tableRows);
    },
  };

  return deepFreeze(output);
}

/**
 * Inspects a Hill modular dot product and returns a diagnostic inspection report.
 *
 * @param vector Input block vector p.
 * @param keyMatrix Square key matrix K.
 * @param options Calculation options.
 * @returns HillInspectionReport containing diagnostic metrics.
 * @complexity $O(N^2)$ dot product evaluation.
 *
 * @example
 * ```typescript
 * import { inspectHillDotProduct } from "./render-block-ciphers.service.ts";
 * const report = inspectHillDotProduct([1, 19], [[3, 2], [7, 5]], { modulus: 22 });
 * console.log(report.toDebugTable());
 * ```
 */
export function inspectHillDotProduct(
  vector: HillVector,
  keyMatrix: HillKeyMatrix,
  options?: RenderHillOptions
): HillInspectionReport {
  const dotInfo = computeHillDotProduct(vector, keyMatrix, options);
  const n = dotInfo.dimension;
  const modulus = dotInfo.modulus;

  const report: HillInspectionReport = {
    dimension: n,
    modulus,
    inputVector: dotInfo.inputVector,
    outputVector: dotInfo.outputVector,
    biasVector: dotInfo.biasVector,
    activeColumnIndex: options?.activeColumnIndex,
    totalSteps: dotInfo.steps.length,

    toString(): string {
      return `HillInspectionReport(dim=${n}x${n}, mod=${modulus}, p=[${dotInfo.inputVector.join(",")}], c=[${dotInfo.outputVector.join(",")}])`;
    },

    toJSON(): Record<string, unknown> {
      return {
        dimension: n,
        modulus,
        inputVector: dotInfo.inputVector,
        outputVector: dotInfo.outputVector,
        biasVector: dotInfo.biasVector,
        activeColumnIndex: options?.activeColumnIndex,
        totalSteps: dotInfo.steps.length,
      };
    },

    toDebugTable(): string {
      const headers = ["Dimension", "Input p", "Output c", "Modulus", "Bias?"];
      const tableRows: string[][] = [
        [
          `${n}x${n}`,
          `[${dotInfo.inputVector.join(", ")}]`,
          `[${dotInfo.outputVector.join(", ")}]`,
          `Z/${modulus}Z`,
          dotInfo.biasVector ? `[${dotInfo.biasVector.join(", ")}]` : "NONE",
        ],
      ];
      return formatTable(headers, tableRows);
    },
  };

  return deepFreeze(report);
}
