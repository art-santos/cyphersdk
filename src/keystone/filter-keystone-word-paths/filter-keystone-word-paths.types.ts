/**
 * Keystone "Tav" Subsystem - Word Path Filtering Types
 * Part of Geometric Matrix Cipher Pipeline (Phase 6 / Saga 6).
 *
 * Cell (0, 2) in the 4x4 matrix holds the letter Tav (ת) with Mispar Gadol value 400.
 * This cell serves as the central cryptographic keystone anchoring canonical covenant words
 * and radiating vector fields across the matrix geometry.
 */

/**
 * 2D matrix lattice coordinate representing zero-indexed (row, col).
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Coordinate representation as a 2-element tuple [row, col].
 */
export type CoordinateTuple = readonly [number, number];

/**
 * Coordinate representation with short property names { r, c }.
 */
export interface AlternateCoordinate {
  readonly r: number;
  readonly c: number;
}

/**
 * Flexible coordinate representation: MatrixCoordinate {row, col}, tuple [row, col], or {r, c}.
 */
export type FlexibleCoordinate =
  | MatrixCoordinate
  | CoordinateTuple
  | AlternateCoordinate;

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
export const KEYSTONE_CHARACTER = "ת";

/**
 * The canonical Keystone Mispar Gadol value: 400.
 */
export const KEYSTONE_VALUE = 400;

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
 * Contract representing an item that contains an optional or required sequence of coordinates.
 */
export interface PathWithCoordinates {
  readonly coordinates?: readonly FlexibleCoordinate[];
}

/**
 * Parameter object contract for filtering word paths intersecting a keystone coordinate.
 */
export interface FilterKeystoneWordPathsParams<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] } = {
    readonly coordinates?: readonly MatrixCoordinate[];
  }
> {
  readonly wordPaths: readonly T[];
  readonly keystoneCoord?: FlexibleCoordinate;
}

/**
 * Dual input contract: accepts either a direct list of word paths or a parameter object.
 */
export type FilterKeystoneWordPathsInput<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | FlexibleCoordinate)[] }
> = readonly T[] | FilterKeystoneWordPathsParams<T>;

/**
 * Result contract for filterKeystoneWordPaths.
 */
export type FilterKeystoneWordPathsResult<T> = readonly T[];
