/**
 * @file render-magic-square-csp.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for TB-174 Magic Square Step Fill & CSP Backtracking State Visualizer.
 *
 * Curry-Howard Role: The Axioms
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 *
 * Mathematical Invariants:
 * - Order N magic square grid: N x N cells, where N >= 3.
 * - Magic constant target sum S: row, column, and diagonal sums equal S.
 * - Constraint satisfaction lines: 2N + 2 lines (N rows, N columns, 2 diagonals).
 * - Safe Euclidean modular reduction over Ring Z/22Z: ((n % 22) + 22) % 22 in [0, 21].
 */

/**
 * 0-indexed Cartesian coordinate [row, col] on a 2D matrix grid.
 */
export type MatrixCoordinate = readonly [row: number, col: number];

/**
 * Visual and operational role of a cell in a magic square CSP solving state.
 */
export type CspCellRole =
  | "fixed-seal"
  | "assigned"
  | "active-step"
  | "backtracked"
  | "unassigned";

/**
 * Operational action taken during a CSP backtracking step.
 */
export type CspStepAction =
  | "seal"
  | "assign"
  | "forward-check"
  | "unit-propagate"
  | "backtrack"
  | "conflict"
  | "solved";

/**
 * 24-bit TrueColor styling specification for a CSP visualizer cell.
 */
export interface CspCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for magic square CSP visualizer elements.
 */
export interface MagicSquareCspPalette {
  readonly fixedSeal: CspCellColor;
  readonly assigned: CspCellColor;
  readonly activeStep: CspCellColor;
  readonly backtracked: CspCellColor;
  readonly unassigned: CspCellColor;
  readonly satisfiedLine: CspCellColor;
  readonly pendingLine: CspCellColor;
  readonly violatedLine: CspCellColor;
  readonly header: CspCellColor;
}

/**
 * Fixed cell binding specifying invariant spatial coordinates and pre-assigned value.
 */
export interface CspFixedCell {
  readonly coord: MatrixCoordinate;
  readonly value: number;
  readonly label?: string;
}

/**
 * Classification of constraint line across the magic square geometry.
 */
export type LineConstraintType = "row" | "col" | "main-diag" | "anti-diag";

/**
 * Constraint satisfaction status of an individual line.
 */
export type LineConstraintStatus = "satisfied" | "pending" | "violated";

/**
 * Evaluation details of an individual row, column, or diagonal constraint line.
 */
export interface LineConstraintInfo {
  readonly name: string;
  readonly type: LineConstraintType;
  readonly index: number;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly currentSum: number;
  readonly targetSum: number;
  readonly unassignedCount: number;
  readonly status: LineConstraintStatus;
  readonly sumMod22: number;
  readonly targetMod22: number;
  readonly isModularPreserved: boolean;
}

/**
 * Representation of a single chronological step in magic square CSP solving or step-filling.
 */
export interface MagicSquareCspStep {
  readonly stepNumber: number;
  readonly action: CspStepAction;
  readonly coordinate: MatrixCoordinate;
  readonly value: number | null;
  readonly domainRemaining?: readonly number[];
  readonly notes?: string;
}

/**
 * Deeply immutable snapshot of the CSP solver or step fill state.
 */
export interface MagicSquareCspState {
  readonly order: number;
  readonly targetSum: number;
  readonly grid: readonly (readonly (number | null)[])[];
  readonly cellRoles: readonly (readonly CspCellRole[])[];
  readonly fixedCells: readonly CspFixedCell[];
  readonly currentStepNumber: number;
  readonly totalSteps: number;
  readonly backtrackCount: number;
  readonly activeCoordinate?: MatrixCoordinate;
  readonly lastAction?: CspStepAction;
  readonly candidateDomains?: readonly (readonly (readonly number[])[])[];
}

/**
 * Render metadata for an individual cell within the magic square visualizer grid.
 */
export interface CspCellRenderInfo {
  readonly coordinate: MatrixCoordinate;
  readonly value: number | null;
  readonly role: CspCellRole;
  readonly color: CspCellColor;
  readonly symbol: string;
  readonly isFixed: boolean;
  readonly isActive: boolean;
  readonly isBacktracked: boolean;
  readonly domainSize: number;
  readonly valueMod22: number | null;
}

/**
 * Parameters for initializing a new magic square CSP state.
 */
export interface CreateInitialCspStateParams {
  readonly order: number;
  readonly targetSum: number;
  readonly fixedCells?: readonly CspFixedCell[];
  readonly initialDomains?: readonly (readonly (readonly number[])[])[];
}

/**
 * Configuration options governing magic square CSP visualizer rendering.
 */
export interface RenderMagicSquareCspOptions {
  readonly enableAnsi?: boolean;
  readonly cellWidth?: number;
  readonly showConstraints?: boolean;
  readonly showDomain?: boolean;
  readonly showLegend?: boolean;
  readonly showMod22?: boolean;
  readonly customPalette?: Partial<MagicSquareCspPalette>;
}

/**
 * Immutable rendered magic square CSP output container with DevEx inspection methods.
 */
export interface RenderedMagicSquareCspOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly cells: readonly (readonly CspCellRenderInfo[])[];
  readonly lineConstraints: readonly LineConstraintInfo[];
  readonly state: MagicSquareCspState;
  readonly dimensions: {
    readonly order: number;
    readonly targetSum: number;
    readonly totalCells: number;
  };
  readonly options: RenderMagicSquareCspOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * DevEx inspection report summarizing CSP search metrics, completion, and constraint health.
 */
export interface MagicSquareCspInspectionReport {
  readonly order: number;
  readonly targetSum: number;
  readonly currentStepNumber: number;
  readonly backtrackCount: number;
  readonly assignedCount: number;
  readonly fixedCount: number;
  readonly unassignedCount: number;
  readonly isFullySolved: boolean;
  readonly satisfiedConstraintCount: number;
  readonly totalConstraintCount: number;
  readonly lineConstraints: readonly LineConstraintInfo[];

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
