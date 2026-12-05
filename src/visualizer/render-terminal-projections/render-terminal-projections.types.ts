/**
 * Type definitions for High-Resolution Terminal Projections.
 * Generates formatted ASCII/ANSI terminal renderings of Line 1 Cube layers, Line 2 Keystone Matrix, and Temple Architecture.
 */

export interface TerminalProjectionsOptions {
  readonly color?: boolean;
  readonly includeDiagonals?: boolean;
}

export interface TerminalProjectionsResult {
  readonly cubeSlicesAscii: string;
  readonly keystoneMatrixAscii: string;
  readonly templeDecompositionAscii: string;
  readonly fullReport: string;
}

export type RenderTerminalProjectionsParams = TerminalProjectionsOptions;
