/**
 * @file render-work-isolation.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for Luminance-Driven Work Isolation (100% Active Spotlight vs 30% Dimmed Slate).
 *
 * Curry-Howard Role: The Axioms
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 0-indexed Cartesian coordinate [row, col] on a 2D matrix grid.
 */
export type MatrixCoordinate = readonly [row: number, col: number];

/**
 * Generic 2D matrix input grid containing characters or numeric ordinals.
 */
export type MatrixInputGrid = ReadonlyArray<ReadonlyArray<string | number>>;

/**
 * Topological role assigned to a cell under luminance work isolation.
 */
export type WorkIsolationRole = "spotlight" | "dimmed" | "keystone" | "sanctuary";

/**
 * 24-bit TrueColor styling specification for an isolated or dimmed cell.
 */
export interface WorkIsolationCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for all isolation roles.
 */
export interface WorkIsolationPalette {
  readonly spotlight: WorkIsolationCellColor;
  readonly dimmed: WorkIsolationCellColor;
  readonly keystone: WorkIsolationCellColor;
  readonly sanctuary: WorkIsolationCellColor;
}

/**
 * 2D bounding box designating a rectangular active sub-matrix window.
 */
export interface MatrixBoundingBox {
  readonly minRow: number;
  readonly maxRow: number;
  readonly minCol: number;
  readonly maxCol: number;
}

/**
 * Fully resolved render metadata for an individual cell in the matrix grid.
 */
export interface WorkIsolationCellRenderInfo {
  readonly coordinate: MatrixCoordinate;
  readonly char: string;
  readonly role: WorkIsolationRole;
  readonly isSpotlight: boolean;
  readonly isDimmed: boolean;
  readonly isKeystone: boolean;
  readonly isSanctuary: boolean;
  readonly luminanceFactor: number;
  readonly color: WorkIsolationCellColor;
}

/**
 * Configuration options governing luminance-driven work isolation and rendering.
 */
export interface RenderWorkIsolationOptions {
  readonly enableAnsi?: boolean;
  readonly cellWidth?: number;
  readonly showCoordinates?: boolean;
  readonly showLegend?: boolean;
  readonly showStatusBadge?: boolean;
  readonly customPalette?: Partial<WorkIsolationPalette>;
  readonly dimmedFactor?: number;
  readonly spotlightFactor?: number;
  readonly highlightKeystone?: boolean;
  readonly keystoneCoordinate?: MatrixCoordinate;
  readonly highlightSanctuary?: boolean;
  readonly sanctuaryCoordinates?: ReadonlyArray<MatrixCoordinate>;
  readonly activeCoordinates?: ReadonlyArray<MatrixCoordinate>;
  readonly activeWindow?: MatrixBoundingBox;
  readonly activeMask?: ReadonlyArray<ReadonlyArray<boolean>>;
  readonly fallbackChar?: string;
  readonly wrapToroidal?: boolean;
}

/**
 * Immutable rendered output container with DevEx inspection methods.
 */
export interface RenderedWorkIsolationOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly cells: ReadonlyArray<ReadonlyArray<WorkIsolationCellRenderInfo>>;
  readonly activeCellCount: number;
  readonly dimmedCellCount: number;
  readonly keystonePresent: boolean;
  readonly sanctuaryCellCount: number;
  readonly dimensions: {
    readonly rows: number;
    readonly cols: number;
  };
  readonly options: RenderWorkIsolationOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * DevEx inspection report interface for work isolation metrics and coverage.
 */
export interface WorkIsolationInspectionReport {
  readonly totalCells: number;
  readonly activeCells: number;
  readonly dimmedCells: number;
  readonly keystoneCell?: MatrixCoordinate;
  readonly sanctuaryCells: ReadonlyArray<MatrixCoordinate>;
  readonly isolationRatio: number;
  readonly averageLuminance: number;
  readonly matrixDimensions: {
    readonly rows: number;
    readonly cols: number;
  };

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
