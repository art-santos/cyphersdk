/**
 * @file render-word-trajectory.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for Arrow-Free Color Trajectory Rendering across matrix coordinates.
 *
 * Replaces ASCII cluttering arrows (▲, ──►, ┌───┘, ◄───) with 24-bit TrueColor fills:
 * Emerald Green Start (①), Deep Mint Body (②), Teal/Jade End (③), and Royal Violet Intersections (✦).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 0-indexed Cartesian coordinate [row, col] on a 2D matrix grid.
 */
export type TrajectoryCoordinate = readonly [row: number, col: number];

/**
 * Generic 2D matrix data representation containing characters or numeric ordinals.
 */
export type MatrixInputGrid = ReadonlyArray<ReadonlyArray<string | number>>;


/**
 * Topological role of a cell within a word trajectory path.
 */
export type TrajectoryRole = "start" | "body" | "end" | "intersection";

/**
 * 24-bit TrueColor styling specification and badge symbol for a trajectory cell.
 */
export interface TrajectoryCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly symbol: string;
  readonly bold?: boolean;
  readonly label?: string;
}

/**
 * Palette configuration for arrow-free trajectory rendering.
 */
export interface TrajectoryPalette {
  readonly start: TrajectoryCellColor;
  readonly body: TrajectoryCellColor;
  readonly end: TrajectoryCellColor;
  readonly intersection: TrajectoryCellColor;
}

/**
 * Complete specification of a discovered word trajectory across matrix coordinates.
 */
export interface WordTrajectory {
  readonly id: string;
  readonly word: string;
  readonly path: readonly (readonly [row: number, col: number])[];
  readonly gematria?: number;
  readonly tier?: 1 | 2 | 3 | 4;
  readonly direction?: string;
}

/**
 * Fully resolved render metadata for an individual cell in the matrix grid.
 */
export interface TrajectoryCellRenderInfo {
  readonly coordinate: readonly [row: number, col: number];
  readonly char: string;
  readonly role: TrajectoryRole;
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly symbol: string;
  readonly color: TrajectoryCellColor;
  readonly trajectoryIds: readonly string[];
  readonly isIntersection: boolean;
}

/**
 * Background cell coloring configuration for non-trajectory matrix positions.
 */
export interface BackgroundCellColorConfig {
  readonly bg?: string;
  readonly fg?: string;
}

/**
 * Configuration options governing terminal trajectory rendering.
 */
export interface RenderTrajectoryOptions {
  readonly enableAnsi?: boolean;
  readonly showSymbols?: boolean;
  readonly showCoordinates?: boolean;
  readonly showLegend?: boolean;
  readonly cellWidth?: number;
  readonly customPalette?: Partial<TrajectoryPalette>;
  readonly backgroundCell?: BackgroundCellColorConfig;
  readonly fallbackChar?: string;
}

/**
 * Immutable rendered output container with DevEx inspection methods.
 */
export interface RenderedMatrixOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly cells: readonly (readonly TrajectoryCellRenderInfo[])[];
  readonly trajectories: readonly WordTrajectory[];
  readonly intersections: readonly (readonly [row: number, col: number])[];
  readonly dimensions: {
    readonly rows: number;
    readonly cols: number;
  };

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * DevEx inspection report interface for word trajectory geometry.
 */
export interface TrajectoryInspectionReport {
  readonly totalTrajectories: number;
  readonly totalCellsCovered: number;
  readonly hasIntersections: boolean;
  readonly intersections: readonly (readonly [row: number, col: number])[];
  readonly matrixDimensions: {
    readonly rows: number;
    readonly cols: number;
  };

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
