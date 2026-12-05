/**
 * @file square-radial-wheel.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter).
 *
 * Curry-Howard Role: The Axioms
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 *
 * Mathematical Invariants:
 * - 5x8 rectangle perimeter: 2(5 + 8) - 4 = 22 perimeter cells (Ring Z/22Z).
 * - 3x6 interior hub: 18 cells (Spindle Axle Bore & Rotor Bearing Hub).
 * - Total cells: 22 + 18 = 40 cells.
 * - 4 Geometric corners: sectors 0 [0,0], 7 [0,7], 11 [4,7], 18 [4,0].
 */

/**
 * 0-indexed Cartesian coordinate [row, col] on the 5x8 wheel matrix grid.
 */
export type MatrixCoordinate = readonly [row: number, col: number];

/**
 * Topological role assigned to a cell on the square radial wheel.
 */
export type WheelRole =
  | "active-contact"
  | "corner"
  | "perimeter"
  | "interior-hub"
  | "spindle-axle";

/**
 * 24-bit TrueColor styling specification for a radial wheel cell.
 */
export interface SquareRadialWheelCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for wheel elements.
 */
export interface SquareRadialWheelPalette {
  readonly activeContact: SquareRadialWheelCellColor;
  readonly perimeterSector: SquareRadialWheelCellColor;
  readonly cornerSector: SquareRadialWheelCellColor;
  readonly interiorHub: SquareRadialWheelCellColor;
  readonly spindleAxle: SquareRadialWheelCellColor;
}

/**
 * Render metadata for an individual sector on the 22-cell perimeter rim.
 */
export interface SectorRenderInfo {
  readonly sector: number;
  readonly coordinate: MatrixCoordinate;
  readonly char: string;
  readonly ordinal: number;
  readonly isCorner: boolean;
  readonly isActiveContact: boolean;
  readonly role: WheelRole;
  readonly color: SquareRadialWheelCellColor;
}

/**
 * Render metadata for an individual cell in the 5x8 matrix grid (perimeter or interior).
 */
export interface WheelCellRenderInfo {
  readonly coordinate: MatrixCoordinate;
  readonly char: string;
  readonly isPerimeter: boolean;
  readonly isInterior: boolean;
  readonly sectorIndex: number | null;
  readonly ordinal: number | null;
  readonly role: WheelRole;
  readonly color: SquareRadialWheelCellColor;
}

/**
 * State record of the active read contact station.
 */
export interface ActiveContactInfo {
  readonly sector: number;
  readonly coordinate: MatrixCoordinate;
  readonly char: string;
  readonly ordinal: number;
  readonly color: SquareRadialWheelCellColor;
}

/**
 * Configuration options governing square radial wheel rendering and stepping.
 */
export interface SquareRadialWheelOptions {
  readonly offset?: number;
  readonly activeContactSector?: number;
  readonly alphabet?: readonly string[];
  readonly enableAnsi?: boolean;
  readonly cellWidth?: number;
  readonly showCoordinates?: boolean;
  readonly showBorder?: boolean;
  readonly customPalette?: Partial<SquareRadialWheelPalette>;
  readonly hubLabel?: string;
}

/**
 * Immutable rendered output container with DevEx inspection methods.
 */
export interface RenderedSquareRadialWheelOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly cells: readonly (readonly WheelCellRenderInfo[])[];
  readonly sectors: readonly SectorRenderInfo[];
  readonly activeContact: ActiveContactInfo;
  readonly offset: number;
  readonly dimensions: {
    readonly rows: number;
    readonly cols: number;
  };
  readonly options: SquareRadialWheelOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Functional interface for stepping and inspecting the Square Radial Wheel rotor.
 */
export interface SquareRadialWheelCipher {
  readonly offset: number;
  readonly activeContact: ActiveContactInfo;
  readonly sectors: readonly SectorRenderInfo[];
  readonly options: SquareRadialWheelOptions;

  step(delta: number): SquareRadialWheelCipher;
  setOffset(offset: number): SquareRadialWheelCipher;
  render(): RenderedSquareRadialWheelOutput;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

/**
 * DevEx inspection report interface for square radial wheel state and metrics.
 */
export interface SquareRadialWheelInspectionReport {
  readonly offset: number;
  readonly activeSector: number;
  readonly activeGlyph: string;
  readonly activeOrdinal: number;
  readonly perimeterCells: number;
  readonly interiorCells: number;
  readonly totalCells: number;
  readonly dimensions: {
    readonly rows: number;
    readonly cols: number;
  };

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
