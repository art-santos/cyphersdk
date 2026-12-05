/**
 * @file render-word-trajectory.service.ts
 * @description The Constructive Proof: Deterministic Arrow-Free Color Trajectory Renderer
 * replacing ASCII connectors (▲, ──►, ┌───┘, ◄───) with 24-bit TrueColor fills
 * (Emerald ① ➔ Mint ② ➔ Jade ③) and Royal Violet Intersections (✦).
 * Preserves Ring Z/22Z Euclidean reduction invariants: ((n % 22) + 22) % 22.
 */

import { deepFreeze } from "../../shared/deep-freeze.ts";
import { safeMod22 } from "../../shared/ring-z22z.ts";
import { hexToRgb, ANSI_RESET } from "../../shared/terminal-color.service.ts";
import type {
  MatrixInputGrid,
  RenderTrajectoryOptions,
  RenderedMatrixOutput,
  TrajectoryCellColor,
  TrajectoryCellRenderInfo,
  TrajectoryCoordinate,
  TrajectoryInspectionReport,
  TrajectoryPalette,
  TrajectoryRole,
  WordTrajectory,
} from "./render-word-trajectory.models.ts";

/** Standard Unicode circled digits mapping 0-based index to circled glyph ①..⑳. */
export const CIRCLED_DIGITS: readonly string[] = deepFreeze([
  "①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪", "⑫", "⑬", "⑭", "⑮", "⑯", "⑰", "⑱", "⑲", "⑳",
]);

/** Canonical 24-bit TrueColor trajectory palette with high-contrast foreground glyphs. */
export const CANONICAL_TRAJECTORY_PALETTE: TrajectoryPalette = deepFreeze({
  start: { bg: "#065F46", fg: "#FFFFFF", symbol: "①", bold: true, label: "Start" },
  body: { bg: "#047857", fg: "#F0FDF4", symbol: "②", bold: false, label: "Body" },
  end: { bg: "#0F766E", fg: "#F8FAFC", symbol: "③", bold: true, label: "End" },
  intersection: { bg: "#4C1D95", fg: "#E9D5FF", symbol: "✦", bold: true, label: "Intersection" },
});

/**
 * Converts 1-based step counter to circled Unicode glyph or bracketed index string.
 * @param step1Based 1-based step index.
 * @returns Circled Unicode digit string or bracketed index if > 20.
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { getCircledStepNumber } from "./render-word-trajectory.service.ts";
 * console.log(getCircledStepNumber(1)); // "①"
 * ```
 */
export function getCircledStepNumber(step1Based: number): string {
  if (step1Based >= 1 && step1Based <= CIRCLED_DIGITS.length) {
    const digit = CIRCLED_DIGITS[step1Based - 1];
    if (digit !== undefined) return digit;
  }
  return `(${step1Based})`;
}

/**
 * Determines topological role of a trajectory node from its step position.
 * @param index 0-indexed position within trajectory path.
 * @param total Total length of trajectory path.
 * @returns "start", "body", or "end".
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { resolveTrajectoryRole } from "./render-word-trajectory.service.ts";
 * console.log(resolveTrajectoryRole(0, 3)); // "start"
 * ```
 */
export function resolveTrajectoryRole(index: number, total: number): TrajectoryRole {
  if (total <= 1 || index === 0) return "start";
  return index === total - 1 ? "end" : "body";
}

/**
 * Maps cell topological role and step index to appropriate display symbol.
 * @param role Topological role ("start", "body", "end", "intersection").
 * @param stepIndex 0-based step index in path.
 * @param totalSteps Total steps in path.
 * @returns Symbol string such as "①", "②", "③", or "✦".
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { resolveCellSymbol } from "./render-word-trajectory.service.ts";
 * console.log(resolveCellSymbol("start", 0, 3)); // "①"
 * ```
 */
export function resolveCellSymbol(role: TrajectoryRole, stepIndex: number, totalSteps: number): string {
  return role === "intersection" ? "✦" : getCircledStepNumber(stepIndex + 1);
}

/**
 * Normalizes 2D coordinates across toroidal grid boundaries using Euclidean modulo: ((n % M) + M) % M.
 * @param row Matrix row coordinate.
 * @param col Matrix col coordinate.
 * @param rows Total grid rows modulus.
 * @param cols Total grid cols modulus.
 * @returns Normalized Cartesian tuple `[normalizedRow, normalizedCol]`.
 * @complexity $O(1)$ constant time Euclidean arithmetic.
 * @example
 * ```typescript
 * import { normalizeRingCoordinate } from "./render-word-trajectory.service.ts";
 * console.log(normalizeRingCoordinate(-1, 5, 4, 4)); // [3, 1]
 * ```
 */
export function normalizeRingCoordinate(row: number, col: number, rows: number, cols: number): [number, number] {
  const safeMod = (n: number, m: number): number => ((n % m) + m) % m;
  return [rows > 0 ? safeMod(row, rows) : 0, cols > 0 ? safeMod(col, cols) : 0];
}

/** Helper to wrap text with 24-bit TrueColor ANSI escape sequences. */
function formatTrueColor(text: string, fgHex?: string, bgHex?: string, bold?: boolean): string {
  let seq = "";
  if (bgHex) {
    const [br, bg, bb] = hexToRgb(bgHex);
    seq += `\x1b[48;2;${br};${bg};${bb}m`;
  }
  if (fgHex) {
    const [fr, fg, fb] = hexToRgb(fgHex);
    seq += `\x1b[38;2;${fr};${fg};${fb}m`;
  }
  return (bold ? "\x1b[1m" : "") + seq + text + ANSI_RESET;
}

/** Helper rendering an aligned two-column ASCII table for DevEx outputs. */
function formatTwoColumnTable(headers: readonly [string, string], rows: readonly (readonly [string, string])[]): string {
  const w1 = Math.max(16, headers[0].length, ...rows.map((r) => r[0].length));
  const w2 = Math.max(20, headers[1].length, ...rows.map((r) => r[1].length));
  const sep = `+${"-".repeat(w1 + 2)}+${"-".repeat(w2 + 2)}+`;
  return [sep, `| ${headers[0].padEnd(w1)} | ${headers[1].padEnd(w2)} |`, sep, ...rows.map(([k, v]) => `| ${k.padEnd(w1)} | ${v.padEnd(w2)} |`), sep].join("\n");
}

/**
 * Builds coordinate lookup map identifying path roles, symbols, and cross-word collisions.
 * @param trajectories List of word trajectories to register.
 * @param customPalette Optional custom color palette overrides.
 * @returns Map from `${row},${col}` to complete cell render metadata.
 * @complexity $O(T \times L)$ where $T$ is trajectory count and $L$ is average path length.
 * @example
 * ```typescript
 * import { buildTrajectoryCellMap } from "./render-word-trajectory.service.ts";
 * const map = buildTrajectoryCellMap([{ id: "w", word: "א", path: [[0, 0]] }]);
 * ```
 */
export function buildTrajectoryCellMap(
  trajectories: readonly WordTrajectory[],
  customPalette?: Partial<TrajectoryPalette>
): Map<string, TrajectoryCellRenderInfo> {
  const p: TrajectoryPalette = {
    start: { ...CANONICAL_TRAJECTORY_PALETTE.start, ...customPalette?.start },
    body: { ...CANONICAL_TRAJECTORY_PALETTE.body, ...customPalette?.body },
    end: { ...CANONICAL_TRAJECTORY_PALETTE.end, ...customPalette?.end },
    intersection: { ...CANONICAL_TRAJECTORY_PALETTE.intersection, ...customPalette?.intersection },
  };
  const cellMap = new Map<string, TrajectoryCellRenderInfo>();

  for (const traj of trajectories) {
    const totalSteps = traj.path.length;
    for (let stepIndex = 0; stepIndex < totalSteps; stepIndex++) {
      const coord = traj.path[stepIndex];
      if (!coord) continue;
      const key = `${coord[0]},${coord[1]}`;
      const existing = cellMap.get(key);

      if (!existing) {
        const role = resolveTrajectoryRole(stepIndex, totalSteps);
        const symbol = p[role].symbol !== CANONICAL_TRAJECTORY_PALETTE[role].symbol
          ? p[role].symbol
          : resolveCellSymbol(role, stepIndex, totalSteps);
        cellMap.set(key, {
          coordinate: coord, char: traj.word[stepIndex] ?? "", role, stepIndex, totalSteps,
          symbol, color: p[role], trajectoryIds: [traj.id], isIntersection: false,
        });
      } else {
        const isNewTraj = !existing.trajectoryIds.includes(traj.id);
        cellMap.set(key, {
          ...existing, role: "intersection", symbol: p.intersection.symbol, color: p.intersection,
          trajectoryIds: isNewTraj ? [...existing.trajectoryIds, traj.id] : existing.trajectoryIds, isIntersection: true,
        });
      }
    }
  }
  return cellMap;
}

/**
 * Formats an individual matrix cell with TrueColor escapes and trajectory step glyphs.
 * @param char Underlying character or number string in matrix cell.
 * @param info Trajectory node metadata if cell lies along a word trajectory.
 * @param options Styling and ANSI configuration options.
 * @returns Formatted cell string.
 * @complexity $O(1)$ constant time formatting.
 * @example
 * ```typescript
 * import { formatTrajectoryCell } from "./render-word-trajectory.service.ts";
 * console.log(formatTrajectoryCell("א", undefined, { enableAnsi: false }));
 * ```
 */
export function formatTrajectoryCell(
  char: string,
  info: TrajectoryCellRenderInfo | undefined,
  options: RenderTrajectoryOptions
): string {
  const showSymbols = options.showSymbols !== false;
  const enableAnsi = options.enableAnsi !== false;

  if (info) {
    const content = showSymbols ? `${info.symbol} ${char}` : char;
    return enableAnsi ? formatTrueColor(content, info.color.fg, info.color.bg, info.color.bold) : content;
  }

  const content = showSymbols ? `  ${char}` : char;
  return enableAnsi && options.backgroundCell?.bg
    ? formatTrueColor(content, options.backgroundCell.fg, options.backgroundCell.bg)
    : content;
}

/**
 * Generates an arrow-free trajectory color legend.
 * @param palette Palette specifying start, body, end, and intersection colors.
 * @param enableAnsi Whether to apply 24-bit TrueColor ANSI escapes.
 * @returns Color-annotated terminal legend string.
 * @complexity $O(1)$ constant time string synthesis.
 * @example
 * ```typescript
 * import { generateTrajectoryLegend } from "./render-word-trajectory.service.ts";
 * console.log(generateTrajectoryLegend(undefined, false));
 * ```
 */
export function generateTrajectoryLegend(
  palette: TrajectoryPalette = CANONICAL_TRAJECTORY_PALETTE,
  enableAnsi: boolean = true
): string {
  const items = [
    [palette.start, palette.start.label ?? "Start"],
    [palette.body, palette.body.label ?? "Body"],
    [palette.end, palette.end.label ?? "End"],
    [palette.intersection, palette.intersection.label ?? "Intersection"],
  ] as const;
  const [s, b, e, i] = items.map(([c, lbl]) => {
    const txt = `${c.symbol} ${lbl} (${c.bg})`;
    return enableAnsi ? formatTrueColor(txt, c.fg, c.bg, c.bold) : txt;
  });
  return `${s} ➔ ${b} ➔ ${e} | ${i}`;
}

/**
 * Renders multiple word trajectories across a 2D matrix grid using 24-bit TrueColor fills.
 * @param matrix 2D grid containing letters or Ring Z/22Z numeric values.
 * @param trajectories Discovered word trajectory entities to project onto grid.
 * @param options Formatting, palette, and ANSI options.
 * @returns Immutable rendered output with DevEx inspection methods.
 * @complexity $O(R \times C + T \times L)$ where $(R, C)$ is grid dimensions.
 * @example
 * ```typescript
 * import { renderMultipleWordTrajectories } from "./render-word-trajectory.service.ts";
 * const res = renderMultipleWordTrajectories([["א", "ב"]], [{ id: "t1", word: "אב", path: [[0,0], [0,1]] }]);
 * ```
 */
export function renderMultipleWordTrajectories(
  matrix: MatrixInputGrid,
  trajectories: readonly WordTrajectory[],
  options: RenderTrajectoryOptions = {}
): RenderedMatrixOutput {
  const rows = matrix.length;
  const cols = rows > 0 ? (matrix[0]?.length ?? 0) : 0;
  const enableAnsi = options.enableAnsi !== false;
  const cellMap = buildTrajectoryCellMap(trajectories, options.customPalette);

  const intersections: [number, number][] = [];
  const cellsGrid: TrajectoryCellRenderInfo[][] = [];
  const rawLines: string[] = [];
  const plainLines: string[] = [];

  for (let r = 0; r < rows; r++) {
    const rowRawCells: string[] = [];
    const rowPlainCells: string[] = [];
    const rowCells: TrajectoryCellRenderInfo[] = [];

    for (let c = 0; c < cols; c++) {
      const info = cellMap.get(`${r},${c}`);
      const rawChar = matrix[r]?.[c] !== undefined ? String(matrix[r]![c]) : (options.fallbackChar ?? " ");
      if (info?.isIntersection && !intersections.some((p) => p[0] === r && p[1] === c)) {
        intersections.push([r, c]);
      }
      rowCells.push(info ?? {
        coordinate: [r, c],
        char: rawChar,
        role: "body",
        stepIndex: -1,
        totalSteps: 0,
        symbol: "",
        color: { bg: options.backgroundCell?.bg ?? "", fg: options.backgroundCell?.fg ?? "", symbol: "" },
        trajectoryIds: [],
        isIntersection: false,
      });
      rowRawCells.push(formatTrajectoryCell(rawChar, info, options));
      rowPlainCells.push(formatTrajectoryCell(rawChar, info, { ...options, enableAnsi: false }));
    }

    cellsGrid.push(rowCells);
    rawLines.push(`[ ${rowRawCells.join("  ")} ]`);
    plainLines.push(`[ ${rowPlainCells.join("  ")} ]`);
  }

  let raw = rawLines.join("\n");
  let plainText = plainLines.join("\n");

  if (options.showLegend) {
    const pal = {
      start: { ...CANONICAL_TRAJECTORY_PALETTE.start, ...options.customPalette?.start },
      body: { ...CANONICAL_TRAJECTORY_PALETTE.body, ...options.customPalette?.body },
      end: { ...CANONICAL_TRAJECTORY_PALETTE.end, ...options.customPalette?.end },
      intersection: { ...CANONICAL_TRAJECTORY_PALETTE.intersection, ...options.customPalette?.intersection },
    };
    raw += `\n\n${generateTrajectoryLegend(pal, enableAnsi)}`;
    plainText += `\n\n${generateTrajectoryLegend(pal, false)}`;
  }

  return deepFreeze({
    raw,
    plainText,
    cells: deepFreeze(cellsGrid),
    trajectories: deepFreeze([...trajectories]),
    intersections: deepFreeze(intersections),
    dimensions: deepFreeze({ rows, cols }),
    toString: () => `RenderedMatrixOutput[${rows}x${cols}, trajectories=${trajectories.length}, intersections=${intersections.length}]\n${raw}`,
    toJSON: () => ({ rows, cols, trajectories, intersections, totalIntersections: intersections.length }),
    toDebugTable: () => formatTwoColumnTable(
      ["TRAJECTORY", "WORD / PATH"],
      trajectories.map((t) => [t.id, `${t.word} (${t.path.map((p) => `[${p[0]},${p[1]}]`).join(" ➔ ")})`] as const)
    ),
  });
}

/**
 * Renders a single word trajectory across a 2D matrix grid.
 * @param matrix 2D grid containing letters or Ring Z/22Z numeric values.
 * @param trajectory Discovered word trajectory entity to project onto grid.
 * @param options Formatting, palette, and ANSI options.
 * @returns Immutable rendered output with DevEx inspection methods.
 * @complexity $O(R \times C + L)$ where $(R, C)$ is grid dimensions and $L$ is path length.
 * @example
 * ```typescript
 * import { renderWordTrajectory } from "./render-word-trajectory.service.ts";
 * const res = renderWordTrajectory([["א", "ב"]], { id: "t1", word: "אב", path: [[0,0], [0,1]] });
 * ```
 */
export function renderWordTrajectory(
  matrix: MatrixInputGrid,
  trajectory: WordTrajectory,
  options?: RenderTrajectoryOptions
): RenderedMatrixOutput {
  return renderMultipleWordTrajectories(matrix, [trajectory], options);
}

/**
 * Constructs a comprehensive DevEx inspection report for word trajectory geometry.
 * @param trajectories Word trajectories to inspect.
 * @param matrixRows Matrix row count.
 * @param matrixCols Matrix column count.
 * @returns Immutable DevEx inspection report object.
 * @complexity $O(T \times L)$ where $T$ is trajectory count and $L$ is average path length.
 * @example
 * ```typescript
 * import { inspectTrajectory } from "./render-word-trajectory.service.ts";
 * const rep = inspectTrajectory([{ id: "t1", word: "א", path: [[0, 0]] }], 4, 4);
 * console.log(rep.toDebugTable());
 * ```
 */
export function inspectTrajectory(
  trajectories: readonly WordTrajectory[],
  matrixRows: number,
  matrixCols: number
): TrajectoryInspectionReport {
  const cellMap = buildTrajectoryCellMap(trajectories);
  const intersections: TrajectoryCoordinate[] = [];
  for (const cell of cellMap.values()) {
    if (cell.isIntersection) intersections.push(cell.coordinate);
  }

  return deepFreeze({
    totalTrajectories: trajectories.length,
    totalCellsCovered: cellMap.size,
    hasIntersections: intersections.length > 0,
    intersections: deepFreeze(intersections),
    matrixDimensions: deepFreeze({ rows: matrixRows, cols: matrixCols }),
    toString: () => `TrajectoryInspection[trajectories=${trajectories.length}, cells=${cellMap.size}, intersections=${intersections.length}, grid=${matrixRows}x${matrixCols}]`,
    toJSON: () => ({ totalTrajectories: trajectories.length, totalCellsCovered: cellMap.size, hasIntersections: intersections.length > 0, intersections, matrixDimensions: { rows: matrixRows, cols: matrixCols } }),
    toDebugTable: () => formatTwoColumnTable(["PROPERTY", "VALUE"], [
      ["TOTAL TRAJECTORIES", String(trajectories.length)],
      ["TOTAL CELLS COVERED", String(cellMap.size)],
      ["HAS INTERSECTIONS", String(intersections.length > 0)],
      ["INTERSECTION COUNT", String(intersections.length)],
      ["GRID DIMENSIONS", `${matrixRows}x${matrixCols}`],
    ]),
  });
}
