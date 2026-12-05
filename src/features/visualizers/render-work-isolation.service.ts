/**
 * @file render-work-isolation.service.ts
 * @description The Constructive Proof: Deterministic Luminance-Driven Work Isolation
 * (100% Active Spotlight vs 30% Dimmed Slate).
 * Preserves Ring Z/22Z Euclidean reduction invariants: ((n % 22) + 22) % 22.
 *
 * Curry-Howard Role: The Constructive Proof
 * Step 49: Visual Work Isolation in 50-Step Deciphering Lifecycle
 */

import { deepFreeze } from "../../shared/deep-freeze.ts";
import { safeModM } from "../../shared/ring-z22z.ts";
import { hexToRgb, ANSI_RESET } from "../../shared/terminal-color.service.ts";
import type {
  MatrixBoundingBox,
  MatrixCoordinate,
  MatrixInputGrid,
  RenderWorkIsolationOptions,
  RenderedWorkIsolationOutput,
  WorkIsolationCellColor,
  WorkIsolationCellRenderInfo,
  WorkIsolationInspectionReport,
  WorkIsolationPalette,
  WorkIsolationRole,
} from "./render-work-isolation.models.ts";

/** Canonical 24-bit TrueColor palette for work isolation. */
export const CANONICAL_ISOLATION_PALETTE: WorkIsolationPalette = deepFreeze({
  spotlight: { bg: "#000000", fg: "#FFFFFF", bold: true, symbol: "●" },
  dimmed: { bg: "#090D16", fg: "#334155", dim: true, symbol: "·" },
  keystone: { bg: "#78350F", fg: "#FDE68A", bold: true, symbol: "☩" },
  sanctuary: { bg: "#1E3A8A", fg: "#93C5FD", bold: true, symbol: "⛯" },
});

/** Canonical Keystone Cross Cartesian coordinate [1, 2]. */
export const CANONICAL_KEYSTONE_COORDINATE: MatrixCoordinate = deepFreeze([1, 2] as const);

/** Canonical 4-cell Inner Sanctuary consecrated core coordinates. */
export const CANONICAL_SANCTUARY_COORDINATES: readonly MatrixCoordinate[] = deepFreeze([
  [1, 1], [1, 2], [2, 1], [2, 2],
] as const);

/** Default luminance factor applied to out-of-scope dimmed context cells (30%). */
export const DEFAULT_DIMMED_FACTOR = 0.3 as const;

/** Default luminance factor applied to active spotlight cells (100%). */
export const DEFAULT_SPOTLIGHT_FACTOR = 1.0 as const;

/** Internal helper to format text with 24-bit TrueColor ANSI escape sequences. */
function formatTrueColor(text: string, fgHex?: string, bgHex?: string, bold?: boolean, dim?: boolean): string {
  let seq = (bold ? "\x1b[1m" : "") + (dim ? "\x1b[2m" : "");
  if (bgHex) { const [br, bg, bb] = hexToRgb(bgHex); seq += `\x1b[48;2;${br};${bg};${bb}m`; }
  if (fgHex) { const [fr, fg, fb] = hexToRgb(fgHex); seq += `\x1b[38;2;${fr};${fg};${fb}m`; }
  return seq + text + ANSI_RESET;
}

/** Internal helper rendering an aligned multi-column ASCII table. */
function formatTable(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const widths = headers.map((h, i) => Math.max(h.length, 12, ...rows.map((r) => r[i]?.length ?? 0)));
  const sep = `+${widths.map((w) => "-".repeat(w + 2)).join("+")}+`;
  const head = `| ${headers.map((h, i) => h.padEnd(widths[i]!)).join(" | ")} |`;
  const body = rows.map((r) => `| ${r.map((c, i) => (c ?? "").padEnd(widths[i]!)).join(" | ")} |`);
  return [sep, head, sep, ...body, sep].join("\n");
}

/**
 * Constructs a validated, immutable rectangular bounding box for active window isolation.
 * @param minRow Starting row index.
 * @param minCol Starting column index.
 * @param maxRow Ending row index.
 * @param maxCol Ending column index.
 * @returns Frozen MatrixBoundingBox record with normalized bounds.
 * @complexity $O(1)$ constant time arithmetic.
 * @example
 * ```typescript
 * import { createBoundingBox } from "./render-work-isolation.service.ts";
 * const box = createBoundingBox(0, 0, 1, 1);
 * ```
 */
export function createBoundingBox(
  minRow: number,
  minCol: number,
  maxRow: number,
  maxCol: number
): MatrixBoundingBox {
  return deepFreeze({
    minRow: Math.min(minRow, maxRow),
    maxRow: Math.max(minRow, maxRow),
    minCol: Math.min(minCol, maxCol),
    maxCol: Math.max(minCol, maxCol),
  });
}

/**
 * Evaluates whether a 2D Cartesian coordinate falls inside a bounding box window.
 * @param coord 2D coordinate [row, col].
 * @param bounds Rectangular bounding box boundaries.
 * @returns True if coordinate is contained within the bounds inclusive.
 * @complexity $O(1)$ constant time evaluation.
 * @example
 * ```typescript
 * import { createBoundingBox, isCoordinateInBounds } from "./render-work-isolation.service.ts";
 * isCoordinateInBounds([1, 1], createBoundingBox(0, 0, 2, 2)); // true
 * ```
 */
export function isCoordinateInBounds(coord: MatrixCoordinate, bounds: MatrixBoundingBox): boolean {
  const [row, col] = coord;
  return row >= bounds.minRow && row <= bounds.maxRow && col >= bounds.minCol && col <= bounds.maxCol;
}

/**
 * Computes Euclidean safe modular reduction for toroidal coordinate wrapping:
 * `((n % M) + M) % M \in [0, M - 1]`.
 * @param coord Coordinate tuple [row, col].
 * @param rows Total matrix row count modulus.
 * @param cols Total matrix column count modulus.
 * @param wrap Whether to enable toroidal modular wrapping (default: true).
 * @returns Canonical Euclidean reduced coordinate tuple.
 * @complexity $O(1)$ constant time modulo arithmetic.
 * @example
 * ```typescript
 * import { computeToroidalCoordinate } from "./render-work-isolation.service.ts";
 * const wrapped = computeToroidalCoordinate([-1, -2], 4, 4, true); // [3, 2]
 * ```
 */
export function computeToroidalCoordinate(
  coord: MatrixCoordinate,
  rows: number,
  cols: number,
  wrap: boolean = true
): MatrixCoordinate {
  if (!wrap) return coord;
  const [row, col] = coord;
  return deepFreeze([rows > 0 ? safeModM(row, rows) : 0, cols > 0 ? safeModM(col, cols) : 0] as const);
}

/**
 * Dims a hex color by scaling factor: channel' = round(channel * factor).
 * @param hex Hex color code with or without leading '#'.
 * @param factor Luminance scaling factor clamped to [0.0, 1.0] (defaults to 0.3 for 30% slate).
 * @returns 7-character `#RRGGBB` hex string.
 * @complexity $O(1)$ constant time channel calculation.
 * @example
 * ```typescript
 * import { dimColor } from "./render-work-isolation.service.ts";
 * console.log(dimColor("#FFFFFF", 0.3)); // "#4D4D4D"
 * ```
 */
export function dimColor(hex: string, factor: number = DEFAULT_DIMMED_FACTOR): string {
  if (typeof hex !== "string") throw new TypeError(`Expected hex string, received: ${typeof hex}`);
  const clamped = Math.max(0, Math.min(1, factor));
  if (clamped === 0) return "#000000";
  if (clamped === 1) return (hex.startsWith("#") ? hex : `#${hex}`).toUpperCase();
  const [r, g, b] = hexToRgb(hex);
  const dr = Math.round(r * clamped).toString(16).padStart(2, "0").toUpperCase();
  const dg = Math.round(g * clamped).toString(16).padStart(2, "0").toUpperCase();
  const db = Math.round(b * clamped).toString(16).padStart(2, "0").toUpperCase();
  return `#${dr}${dg}${db}`;
}

/**
 * Resolves the topological role of a matrix cell under work isolation.
 * Priority: 1. Keystone Cross, 2. Sanctuary Throne, 3. Spotlight, 4. Dimmed.
 * @param coord Coordinate [row, col] to classify.
 * @param options Render and isolation configuration options.
 * @returns WorkIsolationRole: "keystone", "sanctuary", "spotlight", or "dimmed".
 * @complexity $O(1)$ or $O(K)$ where $K$ is active coordinate count.
 * @example
 * ```typescript
 * import { resolveWorkIsolationRole } from "./render-work-isolation.service.ts";
 * const role = resolveWorkIsolationRole([0, 0], { activeCoordinates: [[0, 0]] }); // "spotlight"
 * ```
 */
export function resolveWorkIsolationRole(
  coord: MatrixCoordinate,
  options: RenderWorkIsolationOptions
): WorkIsolationRole {
  const [r, c] = coord;
  if (options.highlightKeystone === true) {
    const k = options.keystoneCoordinate ?? CANONICAL_KEYSTONE_COORDINATE;
    if (r === k[0] && c === k[1]) return "keystone";
  }
  if (options.highlightSanctuary === true) {
    const s = options.sanctuaryCoordinates ?? CANONICAL_SANCTUARY_COORDINATES;
    if (s.some(([sr, sc]) => sr === r && sc === c)) return "sanctuary";
  }
  const isAct = options.activeCoordinates?.some(([ar, ac]) => ar === r && ac === c);
  const isWin = options.activeWindow !== undefined && isCoordinateInBounds(coord, options.activeWindow);
  const isMsk = options.activeMask?.[r]?.[c] === true;
  return isAct || isWin || isMsk ? "spotlight" : "dimmed";
}

/**
 * Formats an individual matrix cell with TrueColor escapes and width padding.
 * @param char Character or number string in matrix cell.
 * @param info Cell isolation metadata and coloring specification.
 * @param options Styling and ANSI configuration options.
 * @returns Padded, colored string or plain formatted text.
 * @complexity $O(1)$ constant time string formatting.
 * @example
 * ```typescript
 * import { formatWorkIsolationCell, CANONICAL_ISOLATION_PALETTE } from "./render-work-isolation.service.ts";
 * const f = formatWorkIsolationCell("מ", { coordinate: [0, 0], char: "מ", role: "spotlight", isSpotlight: true, isDimmed: false, isKeystone: false, isSanctuary: false, luminanceFactor: 1, color: CANONICAL_ISOLATION_PALETTE.spotlight }, { enableAnsi: false });
 * ```
 */
export function formatWorkIsolationCell(
  char: string | number,
  info: WorkIsolationCellRenderInfo,
  options: RenderWorkIsolationOptions
): string {
  const enableAnsi = options.enableAnsi !== false;
  const width = options.cellWidth ?? 3;
  const rawChar = String(char);
  let padded = rawChar;
  if (rawChar.length < width) {
    const padTotal = width - rawChar.length;
    const padLeft = Math.floor(padTotal / 2);
    padded = " ".repeat(padLeft) + rawChar + " ".repeat(padTotal - padLeft);
  }
  return enableAnsi ? formatTrueColor(padded, info.color.fg, info.color.bg, info.color.bold, info.color.dim) : padded;
}

/**
 * Renders a matrix grid with luminance-driven work isolation (100% active spotlight vs 30% dimmed slate).
 * @param grid 2D matrix input grid containing characters or numeric values.
 * @param options Render configuration and isolation options.
 * @returns RenderedWorkIsolationOutput containing formatted outputs and DevEx inspection methods.
 * @complexity $O(R \times C)$ where $R$ is rows and $C$ is columns.
 * @example
 * ```typescript
 * import { renderWorkIsolation } from "./render-work-isolation.service.ts";
 * const result = renderWorkIsolation([["מ", "ר"], ["י", "ת"]], { activeCoordinates: [[0, 0]] });
 * ```
 */
export function renderWorkIsolation(
  grid: MatrixInputGrid,
  options: RenderWorkIsolationOptions = {}
): RenderedWorkIsolationOutput {
  const rows = grid.length;
  const cols = rows > 0 ? grid[0]!.length : 0;
  if (rows === 0 || cols === 0) {
    return deepFreeze({
      raw: "", plainText: "", cells: deepFreeze([]), activeCellCount: 0, dimmedCellCount: 0,
      keystonePresent: false, sanctuaryCellCount: 0, dimensions: deepFreeze({ rows: 0, cols: 0 }),
      options: deepFreeze(options), toString: () => "WorkIsolation[0x0, active=0, dimmed=0]",
      toJSON: () => ({ rows: 0, cols: 0, activeCellCount: 0, dimmedCellCount: 0, keystonePresent: false, sanctuaryCellCount: 0 }),
      toDebugTable: () => formatTable(["PROPERTY", "VALUE"], [["ROWS", "0"], ["COLS", "0"]]),
    });
  }

  const palette: WorkIsolationPalette = {
    spotlight: { ...CANONICAL_ISOLATION_PALETTE.spotlight, ...options.customPalette?.spotlight },
    dimmed: { ...CANONICAL_ISOLATION_PALETTE.dimmed, ...options.customPalette?.dimmed },
    keystone: { ...CANONICAL_ISOLATION_PALETTE.keystone, ...options.customPalette?.keystone },
    sanctuary: { ...CANONICAL_ISOLATION_PALETTE.sanctuary, ...options.customPalette?.sanctuary },
  };
  const keystoneCoord = options.keystoneCoordinate ?? CANONICAL_KEYSTONE_COORDINATE;
  const sanctuaryCoords = options.sanctuaryCoordinates ?? CANONICAL_SANCTUARY_COORDINATES;

  const cellsGrid: WorkIsolationCellRenderInfo[][] = [];
  const rawLines: string[] = [];
  const plainLines: string[] = [];
  let activeCellCount = 0;
  let dimmedCellCount = 0;
  let keystonePresent = false;
  let sanctuaryCellCount = 0;

  for (let r = 0; r < rows; r++) {
    const rowCells: WorkIsolationCellRenderInfo[] = [];
    const rowRawParts: string[] = [];
    const rowPlainParts: string[] = [];

    for (let c = 0; c < cols; c++) {
      const coord: MatrixCoordinate = [r, c];
      const rawChar = grid[r]?.[c] !== undefined ? String(grid[r]![c]) : (options.fallbackChar ?? " ");
      const isAct = Boolean(
        options.activeCoordinates?.some(([ar, ac]) => ar === r && ac === c) ||
        (options.activeWindow !== undefined && isCoordinateInBounds(coord, options.activeWindow)) ||
        options.activeMask?.[r]?.[c] === true
      );
      const isKey = options.highlightKeystone === true && r === keystoneCoord[0] && c === keystoneCoord[1];
      const isSanc = options.highlightSanctuary === true && sanctuaryCoords.some(([sr, sc]) => sr === r && sc === c);
      const isDim = !isAct;

      if (isAct) activeCellCount++;
      if (isDim) dimmedCellCount++;
      if (isKey) keystonePresent = true;
      if (isSanc) sanctuaryCellCount++;

      let role: WorkIsolationRole = "dimmed";
      let cellColor: WorkIsolationCellColor = palette.dimmed;
      let luminanceFactor: number = options.dimmedFactor ?? DEFAULT_DIMMED_FACTOR;

      if (isKey) {
        role = "keystone"; cellColor = palette.keystone; luminanceFactor = 1.0;
      } else if (isSanc) {
        role = "sanctuary"; cellColor = palette.sanctuary; luminanceFactor = 1.0;
      } else if (isAct) {
        role = "spotlight"; cellColor = palette.spotlight; luminanceFactor = options.spotlightFactor ?? DEFAULT_SPOTLIGHT_FACTOR;
      }

      const info: WorkIsolationCellRenderInfo = {
        coordinate: coord, char: rawChar, role, isSpotlight: isAct,
        isDimmed: isDim, isKeystone: isKey, isSanctuary: isSanc,
        luminanceFactor, color: cellColor,
      };
      rowCells.push(info);
      rowRawParts.push(formatWorkIsolationCell(rawChar, info, options));
      rowPlainParts.push(formatWorkIsolationCell(rawChar, info, { ...options, enableAnsi: false }));
    }
    cellsGrid.push(rowCells);
    rawLines.push(`[ ${rowRawParts.join("  ")} ]`);
    plainLines.push(`[ ${rowPlainParts.join("  ")} ]`);
  }

  const raw = rawLines.join("\n");
  const plainText = plainLines.join("\n");

  return deepFreeze({
    raw, plainText, cells: deepFreeze(cellsGrid), activeCellCount, dimmedCellCount,
    keystonePresent, sanctuaryCellCount, dimensions: deepFreeze({ rows, cols }), options: deepFreeze(options),
    toString: () => `WorkIsolation[${rows}x${cols}, active=${activeCellCount}, dimmed=${dimmedCellCount}]\n${options.enableAnsi === false ? plainText : raw}`,
    toJSON: () => ({ rows, cols, activeCellCount, dimmedCellCount, keystonePresent, sanctuaryCellCount, options }),
    toDebugTable: () => {
      const tableRows: string[][] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const info = cellsGrid[r]![c]!;
          tableRows.push([`[${r},${c}]`, info.char, info.role, info.luminanceFactor.toFixed(2), info.color.bg, info.color.fg]);
        }
      }
      return formatTable(["COORD", "CHAR", "ROLE", "LUMINANCE", "BG", "FG"], tableRows);
    },
  });
}

/**
 * Computes an analytical inspection report of work isolation coverage, ratio, and architectural landmarks.
 * @param grid 2D matrix input grid.
 * @param options Render configuration and isolation options.
 * @returns WorkIsolationInspectionReport containing metrics and DevEx inspection methods.
 * @complexity $O(R \times C)$ evaluation over matrix dimensions.
 * @example
 * ```typescript
 * import { inspectWorkIsolation } from "./render-work-isolation.service.ts";
 * const report = inspectWorkIsolation([["מ", "ר"], ["י", "ת"]], { activeCoordinates: [[0, 0]] });
 * ```
 */
export function inspectWorkIsolation(
  grid: MatrixInputGrid,
  options: RenderWorkIsolationOptions = {}
): WorkIsolationInspectionReport {
  const rendered = renderWorkIsolation(grid, options);
  const rows = rendered.dimensions.rows;
  const cols = rendered.dimensions.cols;
  const totalCells = rows * cols;
  const isolationRatio = totalCells > 0 ? rendered.activeCellCount / totalCells : 0;

  let totalLuminance = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) totalLuminance += rendered.cells[r]![c]!.luminanceFactor;
  }
  const averageLuminance = totalCells > 0 ? totalLuminance / totalCells : 0;
  const keystoneCell = rendered.keystonePresent ? (options.keystoneCoordinate ?? CANONICAL_KEYSTONE_COORDINATE) : undefined;
  const sanctuaryList: MatrixCoordinate[] = [];
  if (options.highlightSanctuary === true) {
    const s = options.sanctuaryCoordinates ?? CANONICAL_SANCTUARY_COORDINATES;
    for (const [sr, sc] of s) {
      if (sr >= 0 && sr < rows && sc >= 0 && sc < cols) sanctuaryList.push([sr, sc]);
    }
  }

  return deepFreeze({
    totalCells, activeCells: rendered.activeCellCount, dimmedCells: rendered.dimmedCellCount,
    keystoneCell: keystoneCell ? deepFreeze([keystoneCell[0], keystoneCell[1]] as const) : undefined,
    sanctuaryCells: deepFreeze(sanctuaryList), isolationRatio, averageLuminance,
    matrixDimensions: deepFreeze({ rows, cols }),
    toString: () => `WorkIsolationInspection[grid=${rows}x${cols}, active=${rendered.activeCellCount}/${totalCells} (${(isolationRatio * 100).toFixed(1)}%), ratio=${isolationRatio.toFixed(2)}]`,
    toJSON: () => ({ totalCells, activeCells: rendered.activeCellCount, dimmedCells: rendered.dimmedCellCount, keystoneCell, sanctuaryCells: sanctuaryList, isolationRatio, averageLuminance, matrixDimensions: { rows, cols } }),
    toDebugTable: () => formatTable(["METRIC", "VALUE"], [
      ["GRID DIMENSIONS", `${rows}x${cols}`], ["TOTAL CELLS", String(totalCells)],
      ["ACTIVE SPOTLIGHT CELLS", String(rendered.activeCellCount)], ["DIMMED CONTEXT CELLS", String(rendered.dimmedCellCount)],
      ["ISOLATION RATIO", isolationRatio.toFixed(4)], ["AVERAGE LUMINANCE", averageLuminance.toFixed(4)],
      ["KEYSTONE COORDINATE", keystoneCell ? `[${keystoneCell[0]}, ${keystoneCell[1]}]` : "none"],
      ["SANCTUARY CELLS", String(sanctuaryList.length)],
    ]),
  });
}
