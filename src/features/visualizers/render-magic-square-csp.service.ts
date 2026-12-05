/**
 * @file render-magic-square-csp.service.ts
 * @description The Constructive Proof: Deterministic Magic Square Step Fill & CSP Backtracking
 * State Visualizer over Ring Z/22Z and general integer domains.
 *
 * Preserves Ring Z/22Z Euclidean reduction: ((n % 22) + 22) % 22 in [0, 21].
 *
 * Curry-Howard Role: The Constructive Proof
 * Step 40: Magic Square Transposition in 50-Step Deciphering Lifecycle
 */

import { deepFreeze } from "../../shared/deep-freeze.ts";
import { safeMod22 } from "../../shared/ring-z22z.ts";
import { ANSI_RESET, hexToRgb, visibleWidth } from "../../shared/terminal-color.service.ts";
import type {
  CspCellColor,
  CspCellRenderInfo,
  CspCellRole,
  CspFixedCell,
  CreateInitialCspStateParams,
  LineConstraintInfo,
  LineConstraintStatus,
  LineConstraintType,
  MagicSquareCspInspectionReport,
  MagicSquareCspPalette,
  MagicSquareCspState,
  MagicSquareCspStep,
  MatrixCoordinate,
  RenderMagicSquareCspOptions,
  RenderedMagicSquareCspOutput,
} from "./render-magic-square-csp.models.ts";

/**
 * Canonical 24-bit TrueColor palette for magic square CSP visualization.
 *
 * Invariant Palette Specifications:
 * - Fixed Seal: Amber Gold (`#78350F` / `#FDE68A`, `🔒`)
 * - Assigned: Emerald Green (`#065F46` / `#A7F3D0`, `✓`)
 * - Active Step: Royal Blue Spotlight (`#1E3A8A` / `#93C5FD`, `▶`)
 * - Backtracked: Crimson Red Dead-End (`#991B1B` / `#FEE2E2`, `✗`)
 * - Unassigned: Dark Slate Dimmed (`#0F172A` / `#64748B`, `·`)
 * - Line Constraints: Satisfied Emerald, Violated Red, Pending Slate
 *
 * @complexity $O(1)$ constant object allocation.
 *
 * @example
 * ```typescript
 * import { CANONICAL_CSP_PALETTE } from "./render-magic-square-csp.service.ts";
 * console.log(CANONICAL_CSP_PALETTE.fixedSeal.symbol); // "🔒"
 * ```
 */
export const CANONICAL_CSP_PALETTE: MagicSquareCspPalette = deepFreeze({
  fixedSeal: { bg: "#78350F", fg: "#FDE68A", bold: true, symbol: "🔒" },
  assigned: { bg: "#065F46", fg: "#A7F3D0", bold: true, symbol: "✓" },
  activeStep: { bg: "#1E3A8A", fg: "#93C5FD", bold: true, symbol: "▶" },
  backtracked: { bg: "#991B1B", fg: "#FEE2E2", bold: true, symbol: "✗" },
  unassigned: { bg: "#0F172A", fg: "#64748B", dim: true, symbol: "·" },
  satisfiedLine: { bg: "#064E3B", fg: "#6EE7B7", bold: true },
  pendingLine: { bg: "#1E293B", fg: "#94A3B8", dim: true },
  violatedLine: { bg: "#7F1D1D", fg: "#FCA5A5", bold: true },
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
 * Internal helper to render an aligned ASCII table.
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
        .map((cell, i) => ` ${cell}${" ".repeat((colWidths[i] ?? 0) - visibleWidth(cell))} `)
        .join("|") +
      "|"
  );
  return [sep, headerLine, sep, ...bodyLines, sep].join("\n");
}

/**
 * Initializes a new deeply immutable magic square CSP search or step-fill state.
 *
 * Mathematical Properties & Validation:
 * - Order $N \ge 3$ integer dimension.
 * - Target sum $S \ge 1$ integer magic constant.
 * - Fixed cells locked with "fixed-seal" role and invariant values.
 *
 * @param params Construction parameters specifying order, target sum, and fixed seals.
 * @returns Deeply frozen initial MagicSquareCspState.
 * @throws {RangeError} If order < 3 or non-integer.
 * @throws {RangeError} If targetSum <= 0 or non-integer.
 * @throws {RangeError} If any fixed cell coordinate falls outside [0, order - 1].
 *
 * @complexity $O(N^2)$ time and space complexity to allocate the $N \times N$ matrix.
 *
 * @example
 * ```typescript
 * import { createInitialCspState } from "./render-magic-square-csp.service.ts";
 *
 * const state = createInitialCspState({
 *   order: 3,
 *   targetSum: 15,
 *   fixedCells: [{ coord: [1, 1], value: 5 }],
 * });
 * console.log(state.grid[1][1]); // 5
 * ```
 */
export function createInitialCspState(
  params: CreateInitialCspStateParams
): MagicSquareCspState {
  const { order, targetSum, fixedCells = [], initialDomains } = params;

  if (typeof order !== "number" || !Number.isInteger(order) || order < 3) {
    throw new RangeError(`Magic square order must be an integer >= 3, received: ${order}`);
  }

  if (typeof targetSum !== "number" || !Number.isInteger(targetSum) || targetSum <= 0) {
    throw new RangeError(`Magic square target sum must be an integer > 0, received: ${targetSum}`);
  }

  // Validate fixed cell coordinates
  for (const fixed of fixedCells) {
    const [r, c] = fixed.coord;
    if (r < 0 || r >= order || c < 0 || c >= order) {
      throw new RangeError(
        `Fixed cell coordinate [${r}, ${c}] out of bounds for magic square of order ${order}`
      );
    }
  }

  const grid: (number | null)[][] = Array.from({ length: order }, () =>
    Array.from({ length: order }, () => null)
  );
  const cellRoles: CspCellRole[][] = Array.from({ length: order }, () =>
    Array.from({ length: order }, () => "unassigned")
  );

  for (const fixed of fixedCells) {
    const [r, c] = fixed.coord;
    grid[r]![c] = fixed.value;
    cellRoles[r]![c] = "fixed-seal";
  }

  return deepFreeze({
    order,
    targetSum,
    grid,
    cellRoles,
    fixedCells: [...fixedCells],
    currentStepNumber: 0,
    totalSteps: 0,
    backtrackCount: 0,
    candidateDomains: initialDomains ? [...initialDomains] : undefined,
  });
}

/**
 * Pure transition applying a single CSP step to an existing magic square state.
 *
 * Handles forward assignments, backtracks, conflict pruning, and unit propagations.
 *
 * @param state Previous immutable CSP state.
 * @param step Chronological step record to apply.
 * @returns New deeply frozen MagicSquareCspState.
 * @throws {RangeError} If step coordinate is out of bounds.
 *
 * @complexity $O(N^2)$ space to deep clone and freeze the matrix grids.
 *
 * @example
 * ```typescript
 * import { createInitialCspState, applyCspStep } from "./render-magic-square-csp.service.ts";
 *
 * const s0 = createInitialCspState({ order: 3, targetSum: 15 });
 * const s1 = applyCspStep(s0, {
 *   stepNumber: 1,
 *   action: "assign",
 *   coordinate: [0, 1],
 *   value: 9,
 * });
 * console.log(s1.grid[0][1]); // 9
 * ```
 */
export function applyCspStep(
  state: MagicSquareCspState,
  step: MagicSquareCspStep
): MagicSquareCspState {
  const { order, targetSum, fixedCells, totalSteps, backtrackCount } = state;
  const [r, c] = step.coordinate;

  if (r < 0 || r >= order || c < 0 || c >= order) {
    throw new RangeError(
      `Step coordinate [${r}, ${c}] out of bounds for magic square of order ${order}`
    );
  }

  // Clone grid and roles
  const nextGrid: (number | null)[][] = state.grid.map((row) => [...row]);
  const nextRoles: CspCellRole[][] = state.cellRoles.map((row) => [...row]);

  // Transition previously active steps to regular "assigned"
  for (let rowIdx = 0; rowIdx < order; rowIdx++) {
    for (let colIdx = 0; colIdx < order; colIdx++) {
      if (nextRoles[rowIdx]![colIdx] === "active-step") {
        nextRoles[rowIdx]![colIdx] = "assigned";
      }
    }
  }

  let nextBacktracks = backtrackCount;

  switch (step.action) {
    case "backtrack":
    case "conflict":
      nextGrid[r]![c] = null;
      nextRoles[r]![c] = "backtracked";
      nextBacktracks += 1;
      break;

    case "seal":
      nextGrid[r]![c] = step.value;
      nextRoles[r]![c] = "fixed-seal";
      break;

    case "assign":
    case "unit-propagate":
    case "forward-check":
    case "solved":
    default:
      nextGrid[r]![c] = step.value;
      nextRoles[r]![c] = "active-step";
      break;
  }

  // Preserve fixed seals
  for (const fixed of fixedCells) {
    const [fr, fc] = fixed.coord;
    if (fr === r && fc === c && (step.action === "backtrack" || step.action === "conflict")) {
      // Keep fixed
      nextGrid[fr]![fc] = fixed.value;
      nextRoles[fr]![fc] = "fixed-seal";
    } else if (fr !== r || fc !== c) {
      if (nextRoles[fr]![fc] !== "fixed-seal") {
        nextRoles[fr]![fc] = "fixed-seal";
      }
    }
  }

  const nextTotalSteps = Math.max(totalSteps + 1, step.stepNumber);

  return deepFreeze({
    order,
    targetSum,
    grid: nextGrid,
    cellRoles: nextRoles,
    fixedCells,
    currentStepNumber: step.stepNumber,
    totalSteps: nextTotalSteps,
    backtrackCount: nextBacktracks,
    activeCoordinate: step.coordinate,
    lastAction: step.action,
    candidateDomains: state.candidateDomains,
  });
}

/**
 * Replays a sequence of chronological CSP steps from initial state to final state.
 *
 * @param order Matrix order N >= 3.
 * @param targetSum Magic constant S.
 * @param steps Chronological array of step records.
 * @param fixedCells Optional locked seal coordinates.
 * @returns Deeply frozen final MagicSquareCspState.
 *
 * @complexity $O(K \times N^2)$ where $K$ is the number of steps and $N$ is order.
 *
 * @example
 * ```typescript
 * import { stepFillMagicSquare } from "./render-magic-square-csp.service.ts";
 *
 * const finalState = stepFillMagicSquare(3, 15, [
 *   { stepNumber: 1, action: "assign", coordinate: [0, 0], value: 4 },
 * ]);
 * ```
 */
export function stepFillMagicSquare(
  order: number,
  targetSum: number,
  steps: readonly MagicSquareCspStep[],
  fixedCells?: readonly CspFixedCell[]
): MagicSquareCspState {
  let state = createInitialCspState({ order, targetSum, fixedCells });
  for (const step of steps) {
    state = applyCspStep(state, step);
  }
  return state;
}

/**
 * Evaluates all $2N + 2$ geometric constraint lines (rows, columns, main diagonal, anti-diagonal)
 * across the magic square, computing sums, unassigned counts, status, and Ring Z/22Z residues.
 *
 * Invariant Reduction Formula:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param order Matrix spatial dimension $N \ge 3$.
 * @param targetSum Magic constant $S$.
 * @param grid 2D array of assigned numbers and nulls.
 * @returns Deeply frozen array of LineConstraintInfo records.
 *
 * @complexity $O(N^2)$ covering all cells across rows, columns, and diagonals.
 *
 * @example
 * ```typescript
 * import { computeLineConstraints } from "./render-magic-square-csp.service.ts";
 *
 * const lines = computeLineConstraints(3, 15, [
 *   [4, 9, 2],
 *   [3, 5, 7],
 *   [8, 1, 6],
 * ]);
 * console.log(lines.length); // 8
 * console.log(lines[0].status); // "satisfied"
 * ```
 */
export function computeLineConstraints(
  order: number,
  targetSum: number,
  grid: readonly (readonly (number | null)[])[]
): readonly LineConstraintInfo[] {
  const lines: LineConstraintInfo[] = [];
  const targetMod22 = safeMod22(targetSum);

  function evaluateLine(
    name: string,
    type: LineConstraintType,
    index: number,
    coords: readonly MatrixCoordinate[]
  ): LineConstraintInfo {
    let currentSum = 0;
    let unassignedCount = 0;

    for (const [r, c] of coords) {
      const val = grid[r]?.[c] ?? null;
      if (val === null) {
        unassignedCount += 1;
      } else {
        currentSum += val;
      }
    }

    let status: LineConstraintStatus;
    if (unassignedCount === 0 && currentSum === targetSum) {
      status = "satisfied";
    } else if (currentSum > targetSum || (unassignedCount === 0 && currentSum !== targetSum)) {
      status = "violated";
    } else {
      status = "pending";
    }

    const sumMod22 = safeMod22(currentSum);
    const isModularPreserved = sumMod22 === targetMod22;

    return deepFreeze({
      name,
      type,
      index,
      coordinates: coords,
      currentSum,
      targetSum,
      unassignedCount,
      status,
      sumMod22,
      targetMod22,
      isModularPreserved,
    });
  }

  // 1. Rows
  for (let r = 0; r < order; r++) {
    const coords: MatrixCoordinate[] = Array.from({ length: order }, (_, c) => [r, c] as const);
    lines.push(evaluateLine(`Row ${r}`, "row", r, coords));
  }

  // 2. Columns
  for (let c = 0; c < order; c++) {
    const coords: MatrixCoordinate[] = Array.from({ length: order }, (_, r) => [r, c] as const);
    lines.push(evaluateLine(`Col ${c}`, "col", c, coords));
  }

  // 3. Main Diagonal [0, 0] to [N-1, N-1]
  const mainDiagCoords: MatrixCoordinate[] = Array.from(
    { length: order },
    (_, i) => [i, i] as const
  );
  lines.push(evaluateLine("Main Diagonal", "main-diag", 0, mainDiagCoords));

  // 4. Anti-Diagonal [0, N-1] to [N-1, 0]
  const antiDiagCoords: MatrixCoordinate[] = Array.from(
    { length: order },
    (_, i) => [i, order - 1 - i] as const
  );
  lines.push(evaluateLine("Anti-Diagonal", "anti-diag", 1, antiDiagCoords));

  return deepFreeze(lines);
}

/**
 * Formats a single CSP cell into an aligned terminal string with optional TrueColor ANSI escapes.
 *
 * @param cell Metadata and render info for the cell.
 * @param useAnsi Whether to wrap with ANSI escape codes.
 * @param cellWidth Target fixed width for terminal column alignment.
 * @returns Aligned cell string.
 *
 * @complexity $O(1)$ string formatting.
 *
 * @example
 * ```typescript
 * import { formatCspCell, CANONICAL_CSP_PALETTE } from "./render-magic-square-csp.service.ts";
 *
 * const formatted = formatCspCell({
 *   coordinate: [0, 0],
 *   value: 5,
 *   role: "fixed-seal",
 *   color: CANONICAL_CSP_PALETTE.fixedSeal,
 *   symbol: "🔒",
 *   isFixed: true,
 *   isActive: false,
 *   isBacktracked: false,
 *   domainSize: 1,
 *   valueMod22: 5,
 * }, false, 7);
 * ```
 */
export function formatCspCell(
  cell: CspCellRenderInfo,
  useAnsi: boolean,
  cellWidth: number
): string {
  const valStr = cell.value !== null ? String(cell.value) : "·";
  const content = `${valStr} ${cell.symbol}`.trim();
  const vLen = visibleWidth(content);
  const totalPadding = Math.max(0, cellWidth - vLen);
  const leftPad = Math.floor(totalPadding / 2);
  const rightPad = totalPadding - leftPad;
  const padded = " ".repeat(leftPad) + content + " ".repeat(rightPad);

  if (!useAnsi) {
    return padded;
  }

  return formatTrueColor(
    padded,
    cell.color.fg,
    cell.color.bg,
    cell.color.bold,
    cell.color.dim
  );
}

/**
 * Generates an informative legend explaining CSP roles and styling.
 *
 * @param palette TrueColor palette used for rendering.
 * @param useAnsi Whether to include ANSI TrueColor formatting.
 * @returns Array of descriptive legend lines.
 *
 * @complexity $O(1)$ constant array construction.
 *
 * @example
 * ```typescript
 * import { generateCspLegend, CANONICAL_CSP_PALETTE } from "./render-magic-square-csp.service.ts";
 *
 * const legend = generateCspLegend(CANONICAL_CSP_PALETTE, false);
 * console.log(legend[0]);
 * ```
 */
export function generateCspLegend(
  palette: MagicSquareCspPalette,
  useAnsi: boolean
): readonly string[] {
  const items = [
    { name: "Fixed Seal", color: palette.fixedSeal, desc: "Locked invariant value / sacred Hebrew seal" },
    { name: "Assigned", color: palette.assigned, desc: "Satisfies local constraints; search progressing" },
    { name: "Active Step", color: palette.activeStep, desc: "Current cell under evaluation or propagation" },
    { name: "Backtracked", color: palette.backtracked, desc: "Dead-end reached; candidate pruned" },
    { name: "Unassigned", color: palette.unassigned, desc: "Open cell awaiting domain reduction" },
  ];

  const lines: string[] = ["Legend:"];
  for (const item of items) {
    const symbol = item.color.symbol ?? "·";
    const badge = `[${symbol} ${item.name}]`;
    const formattedBadge = useAnsi
      ? formatTrueColor(badge, item.color.fg, item.color.bg, item.color.bold, item.color.dim)
      : badge;
    lines.push(`  ${formattedBadge}: ${item.desc}`);
  }
  return deepFreeze(lines);
}

/**
 * Renders an entire magic square CSP state into 24-bit TrueColor terminal graphic projections.
 *
 * Produces both ANSI-formatted `raw` output and clean `plainText` output, complete with
 * row, column, and diagonal constraint statuses, step counters, and DevEx inspection methods.
 *
 * @param state Current CSP search or step-fill state.
 * @param options Visualizer rendering options.
 * @returns Deeply immutable RenderedMagicSquareCspOutput container.
 *
 * @complexity $O(N^2)$ matrix rendering complexity.
 *
 * @example
 * ```typescript
 * import { createInitialCspState, renderMagicSquareCsp } from "./render-magic-square-csp.service.ts";
 *
 * const state = createInitialCspState({ order: 3, targetSum: 15 });
 * const rendered = renderMagicSquareCsp(state);
 * console.log(rendered.toString());
 * ```
 */
export function renderMagicSquareCsp(
  state: MagicSquareCspState,
  options?: RenderMagicSquareCspOptions
): RenderedMagicSquareCspOutput {
  const { order, targetSum, grid, cellRoles } = state;
  const enableAnsi = options?.enableAnsi ?? true;
  const cellWidth = options?.cellWidth ?? 7;
  const showConstraints = options?.showConstraints ?? true;
  const showLegend = options?.showLegend ?? true;
  const showMod22 = options?.showMod22 ?? true;

  const palette: MagicSquareCspPalette = deepFreeze({
    fixedSeal: { ...CANONICAL_CSP_PALETTE.fixedSeal, ...options?.customPalette?.fixedSeal },
    assigned: { ...CANONICAL_CSP_PALETTE.assigned, ...options?.customPalette?.assigned },
    activeStep: { ...CANONICAL_CSP_PALETTE.activeStep, ...options?.customPalette?.activeStep },
    backtracked: { ...CANONICAL_CSP_PALETTE.backtracked, ...options?.customPalette?.backtracked },
    unassigned: { ...CANONICAL_CSP_PALETTE.unassigned, ...options?.customPalette?.unassigned },
    satisfiedLine: { ...CANONICAL_CSP_PALETTE.satisfiedLine, ...options?.customPalette?.satisfiedLine },
    pendingLine: { ...CANONICAL_CSP_PALETTE.pendingLine, ...options?.customPalette?.pendingLine },
    violatedLine: { ...CANONICAL_CSP_PALETTE.violatedLine, ...options?.customPalette?.violatedLine },
    header: { ...CANONICAL_CSP_PALETTE.header, ...options?.customPalette?.header },
  });

  const lineConstraints = computeLineConstraints(order, targetSum, grid);

  // Build 2D CspCellRenderInfo grid
  const renderedCells: (readonly CspCellRenderInfo[])[] = [];
  for (let r = 0; r < order; r++) {
    const rowCells: CspCellRenderInfo[] = [];
    for (let c = 0; c < order; c++) {
      const value = grid[r]![c]!;
      const role = cellRoles[r]![c]!;
      let color: CspCellColor;

      switch (role) {
        case "fixed-seal":
          color = palette.fixedSeal;
          break;
        case "active-step":
          color = palette.activeStep;
          break;
        case "backtracked":
          color = palette.backtracked;
          break;
        case "assigned":
          color = palette.assigned;
          break;
        case "unassigned":
        default:
          color = palette.unassigned;
          break;
      }

      const symbol = color.symbol ?? "·";
      const isFixed = role === "fixed-seal";
      const isActive = role === "active-step";
      const isBacktracked = role === "backtracked";
      const domainSize = state.candidateDomains?.[r]?.[c]?.length ?? (value === null ? 1 : 0);
      const valueMod22 = value !== null ? safeMod22(value) : null;

      rowCells.push(
        deepFreeze({
          coordinate: [r, c] as const,
          value,
          role,
          color,
          symbol,
          isFixed,
          isActive,
          isBacktracked,
          domainSize,
          valueMod22,
        })
      );
    }
    renderedCells.push(deepFreeze(rowCells));
  }

  // Construct lines for raw and plainText
  function buildLines(useAnsi: boolean): string[] {
    const lines: string[] = [];

    // Header banner
    const headerTitle = "Magic Square Step Fill & CSP Backtracking State Visualizer";
    lines.push(
      useAnsi
        ? formatTrueColor(`=== ${headerTitle} ===`, palette.header.fg, palette.header.bg, true)
        : `=== ${headerTitle} ===`
    );

    const mod22Note = showMod22 ? ` | Mod22: ${safeMod22(targetSum)}` : "";
    lines.push(
      `Order: ${order}x${order} | Target Sum: ${targetSum}${mod22Note} | Step: ${state.currentStepNumber}/${state.totalSteps} | Backtracks: ${state.backtrackCount}`
    );
    if (state.lastAction) {
      lines.push(`Last Action: [${state.lastAction}] at coordinate [${state.activeCoordinate?.join(", ") ?? "none"}]`);
    }
    lines.push("");

    // Column headers
    const colHeader = "     " + Array.from({ length: order }, (_, c) => `C${c}`.padStart(cellWidth)).join(" ");
    lines.push(colHeader);

    const hBorder = "    +" + ("-".repeat(cellWidth) + "+").repeat(order);
    lines.push(hBorder);

    for (let r = 0; r < order; r++) {
      const rowStr = renderedCells[r]!
        .map((cell) => formatCspCell(cell, useAnsi, cellWidth))
        .join("|");

      let rowAnnotation = "";
      if (showConstraints) {
        const rowConstraint = lineConstraints.find((lc) => lc.type === "row" && lc.index === r);
        if (rowConstraint) {
          const statusBadge =
            rowConstraint.status === "satisfied"
              ? "✓"
              : rowConstraint.status === "violated"
              ? "✗"
              : "…";
          const modText = showMod22 ? ` ≡${rowConstraint.sumMod22}` : "";
          rowAnnotation = ` ➔ Σ=${rowConstraint.currentSum}/${targetSum}${modText} [${statusBadge}]`;
        }
      }

      lines.push(` R${r} |` + rowStr + "|" + rowAnnotation);
      lines.push(hBorder);
    }

    // Column sum annotations on bottom
    if (showConstraints) {
      const colSums = Array.from({ length: order }, (_, c) => {
        const colConstraint = lineConstraints.find((lc) => lc.type === "col" && lc.index === c);
        return String(colConstraint?.currentSum ?? 0).padStart(cellWidth);
      }).join(" ");
      lines.push("  Σ: " + colSums);

      const mainDiag = lineConstraints.find((lc) => lc.type === "main-diag");
      const antiDiag = lineConstraints.find((lc) => lc.type === "anti-diag");
      lines.push(
        `Diagonals: Main(↘) = ${mainDiag?.currentSum ?? 0}/${targetSum} [${mainDiag?.status ?? "pending"}] | Anti(↙) = ${antiDiag?.currentSum ?? 0}/${targetSum} [${antiDiag?.status ?? "pending"}]`
      );
    }

    if (showLegend) {
      lines.push("");
      lines.push(...generateCspLegend(palette, useAnsi));
    }

    return lines;
  }

  const raw = buildLines(enableAnsi).join("\n");
  const plainText = buildLines(false).join("\n");

  const output: RenderedMagicSquareCspOutput = {
    raw,
    plainText,
    cells: deepFreeze(renderedCells),
    lineConstraints,
    state,
    dimensions: deepFreeze({
      order,
      targetSum,
      totalCells: order * order,
    }),
    options: deepFreeze(options ?? {}),

    toString(): string {
      return `MagicSquareCSP(order=${order}x${order}, targetSum=${targetSum}, step=${state.currentStepNumber}, backtracks=${state.backtrackCount})`;
    },

    toJSON(): Record<string, unknown> {
      return {
        order,
        targetSum,
        currentStepNumber: state.currentStepNumber,
        totalSteps: state.totalSteps,
        backtrackCount: state.backtrackCount,
        grid: state.grid,
        cellRoles: state.cellRoles,
        constraints: lineConstraints.map((lc) => ({
          name: lc.name,
          type: lc.type,
          currentSum: lc.currentSum,
          targetSum: lc.targetSum,
          status: lc.status,
          sumMod22: lc.sumMod22,
        })),
      };
    },

    toDebugTable(): string {
      const headers = ["Coord", "Value", "Role", "Symbol", "Status", "Mod22"];
      const rows: string[][] = [];
      for (let r = 0; r < order; r++) {
        for (let c = 0; c < order; c++) {
          const cell = renderedCells[r]![c]!;
          rows.push([
            `[${r}, ${c}]`,
            cell.value !== null ? String(cell.value) : "null",
            cell.role,
            cell.symbol,
            cell.isFixed ? "Fixed" : cell.isActive ? "Active" : cell.isBacktracked ? "Backtracked" : "Open",
            cell.valueMod22 !== null ? String(cell.valueMod22) : "-",
          ]);
        }
      }
      return formatTable(headers, rows);
    },
  };

  return deepFreeze(output);
}

/**
 * Produces a comprehensive DevEx inspection report evaluating CSP completion,
 * backtrack count, and constraint health.
 *
 * @param state Magic square CSP state to inspect.
 * @param options Optional rendering/inspection options.
 * @returns Deeply frozen MagicSquareCspInspectionReport with .toString(), .toJSON(), .toDebugTable().
 *
 * @complexity $O(N^2)$ evaluation over the matrix grid and constraint lines.
 *
 * @example
 * ```typescript
 * import { createInitialCspState, inspectMagicSquareCsp } from "./render-magic-square-csp.service.ts";
 *
 * const state = createInitialCspState({ order: 3, targetSum: 15 });
 * const report = inspectMagicSquareCsp(state);
 * console.log(report.isFullySolved); // false
 * ```
 */
export function inspectMagicSquareCsp(
  state: MagicSquareCspState,
  options?: RenderMagicSquareCspOptions
): MagicSquareCspInspectionReport {
  const { order, targetSum, currentStepNumber, backtrackCount, grid, cellRoles } = state;
  const lineConstraints = computeLineConstraints(order, targetSum, grid);

  let fixedCount = 0;
  let assignedCount = 0;
  let unassignedCount = 0;

  for (let r = 0; r < order; r++) {
    for (let c = 0; c < order; c++) {
      const role = cellRoles[r]![c]!;
      if (role === "fixed-seal") {
        fixedCount += 1;
      } else if (role === "assigned" || role === "active-step") {
        assignedCount += 1;
      } else {
        unassignedCount += 1;
      }
    }
  }

  const satisfiedConstraintCount = lineConstraints.filter((lc) => lc.status === "satisfied").length;
  const totalConstraintCount = lineConstraints.length;
  const isFullySolved = unassignedCount === 0 && satisfiedConstraintCount === totalConstraintCount;

  const report: MagicSquareCspInspectionReport = {
    order,
    targetSum,
    currentStepNumber,
    backtrackCount,
    fixedCount,
    assignedCount,
    unassignedCount,
    isFullySolved,
    satisfiedConstraintCount,
    totalConstraintCount,
    lineConstraints,

    toString(): string {
      return `MagicSquareCspInspection(order=${order}x${order}, targetSum=${targetSum}, solved=${isFullySolved}, constraints=${satisfiedConstraintCount}/${totalConstraintCount}, backtracks=${backtrackCount})`;
    },

    toJSON(): Record<string, unknown> {
      return {
        order,
        targetSum,
        currentStepNumber,
        backtrackCount,
        fixedCount,
        assignedCount,
        unassignedCount,
        isFullySolved,
        satisfiedConstraintCount,
        totalConstraintCount,
        constraints: lineConstraints.map((lc) => ({
          name: lc.name,
          currentSum: lc.currentSum,
          targetSum: lc.targetSum,
          status: lc.status,
        })),
      };
    },

    toDebugTable(): string {
      const headers = ["Line", "Type", "Sum", "Target", "Unassigned", "Status", "Mod22"];
      const rows: string[][] = lineConstraints.map((lc) => [
        lc.name,
        lc.type,
        String(lc.currentSum),
        String(lc.targetSum),
        String(lc.unassignedCount),
        lc.status,
        String(lc.sumMod22),
      ]);
      return formatTable(headers, rows);
    },
  };

  return deepFreeze(report);
}
