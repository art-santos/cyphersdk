/**
 * Keystone "Tav" Subsystem & Vector Radiance Field Types.
 * Part of Geometric Matrix Cipher Pipeline (Phase 3 / Saga 3).
 *
 * Cell (0, 2) in the 4x4 Hebrew matrix holds the letter Tav (ת) with Mispar Gadol value 400.
 * This cell serves as the central cryptographic keystone anchoring 7 canonical covenant words
 * and radiating a 16-cell vector directional field across the matrix geometry.
 */

/**
 * Coordinate position within a 2D matrix (0-indexed).
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * The canonical Keystone coordinate in the 4x4 Hebrew Matrix: Row 0, Column 2.
 */
export const KEYSTONE_COORDINATE: Readonly<MatrixCoordinate> = Object.freeze({
  row: 0,
  col: 2,
});

/**
 * The canonical Keystone character: Hebrew letter Tav (ת).
 */
export const KEYSTONE_CHARACTER = "ת" as const;

/**
 * The canonical Keystone Mispar Gadol value: 400.
 */
export const KEYSTONE_VALUE = 400 as const;

/**
 * Canonical 4x4 Hebrew Matrix for Revelation 22:21 Line 2.
 * Derived via LTR Greek -> Classical Atbash -> RTL Mirror -> Mispar Gadol mapping.
 */
export const CANONICAL_KEYSTONE_HEBREW_MATRIX: readonly (readonly string[])[] = Object.freeze([
  Object.freeze(["ף", "ז", "ת", "נ"]),
  Object.freeze(["ף", "מ", "א", "ז"]),
  Object.freeze(["מ", "א", "פ", "ם"]),
  Object.freeze(["מ", "ר", "נ", "ף"]),
]);

/**
 * Canonical 4x4 Numerical Grid for Revelation 22:21 Line 2 (Mispar Gadol values).
 */
export const CANONICAL_KEYSTONE_NUMERICAL_GRID: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([800, 7, 400, 50]),
  Object.freeze([800, 40, 1, 7]),
  Object.freeze([40, 1, 80, 600]),
  Object.freeze([40, 200, 50, 800]),
]);

/**
 * Vector representation of a cell relative to the Keystone coordinate.
 */
export interface KeystoneRadianceVector {
  readonly coord: MatrixCoordinate;
  readonly char: string;
  readonly value: number;
  readonly deltaRow: number;
  readonly deltaCol: number;
  readonly dr: number;
  readonly dc: number;
  readonly distance: number;
  readonly screenAngle: number;
  readonly mathAngle: number;
  readonly normalized: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
  };
  readonly weightedVector: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
  };
}

/**
 * The full 16-cell vector radiance field result originating from the Keystone cell.
 */
export interface KeystoneRadianceResult {
  readonly keystoneCoord: MatrixCoordinate;
  readonly keystoneChar: string;
  readonly keystoneValue: number;
  readonly vectors: readonly KeystoneRadianceVector[];
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly averageDistance: number;
  readonly netVector: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
    readonly y: number;
    readonly x: number;
    readonly magnitude: number;
  };
  readonly weightedNetVector: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
    readonly y: number;
    readonly x: number;
    readonly magnitude: number;
  };
}

/**
 * Parameter object contract for calculateKeystoneRadiance.
 */
export interface CalculateKeystoneRadianceParams {
  readonly matrix?: readonly (readonly string[])[];
  readonly numGrid?: readonly (readonly number[])[];
  readonly keystoneCoord?: MatrixCoordinate;
}

/**
 * Result contract for calculateKeystoneRadiance.
 */
export type CalculateKeystoneRadianceResult = KeystoneRadianceResult;
