/**
 * Isometric Cube SVG Generator Types and Interfaces.
 * Generates standalone SVG XML for the 3x3x3 Cube of Grace (27 Greek uncial letters of Rev 22:21 Line 1).
 */

export interface IsometricCubeSvgOptions {
  readonly width?: number;
  readonly height?: number;
  readonly viewBox?: string;
  readonly scale?: number;
  readonly showDiagonals?: boolean;
  readonly showLattice?: boolean;
  readonly atbashMode?: boolean;
  readonly cubeData?: readonly (readonly (readonly string[])[])[];
}
