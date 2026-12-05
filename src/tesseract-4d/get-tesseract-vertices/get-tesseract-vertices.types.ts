/**
 * 4D Tesseract (Hypercube) Vertex Geometry Types & Polytope Metrics.
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * In the 4-dimensional hypercube {-1, +1}^4:
 * - V = 2^4 = 16 vertices
 * - E = 4 * 2^(4-1) = 32 edges
 * - F = (4 choose 2) * 2^(4-2) = 24 square faces
 * - C = 2 * 4 = 8 cubic cells
 * - Euler-Poincaré characteristic: chi = V - E + F - C = 16 - 32 + 24 - 8 = 0
 */

// ============================================================================
// Polytope Metrics Constants
// ============================================================================

export const TESSERACT_VERTEX_COUNT = 16;
export const TESSERACT_EDGE_COUNT = 32;
export const TESSERACT_FACE_COUNT = 24;
export const TESSERACT_CELL_COUNT = 8;
export const TESSERACT_EULER_POINCARE = 0; // 16 - 32 + 24 - 8 = 0

// Canonical Line 2 Hebrew characters and Mispar Gadol values (Atbash + RTL reflection)
export const CANONICAL_HEBREW_CHARS: readonly string[] = Object.freeze([
  "ף", "ז", "ת", "נ",
  "ף", "מ", "א", "ז",
  "מ", "א", "פ", "ם",
  "מ", "ר", "נ", "ף",
]);

export const CANONICAL_HEBREW_VALUES: readonly number[] = Object.freeze([
  800, 7, 400, 50,
  800, 40, 1, 7,
  40, 1, 80, 600,
  40, 200, 50, 800,
]);

// ============================================================================
// Interfaces & Types
// ============================================================================

/**
 * Immutable 4D vector representation in R^4.
 */
export interface Vector4D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

/**
 * Type alias for Vector4D backwards compatibility.
 */
export type Vector4 = Vector4D;

/**
 * 4D Tesseract Vertex representation mapping 4x4 matrix cells to
 * {0, 1}^4 binary coordinates and {-1, +1}^4 centered coordinates.
 */
export interface TesseractVertex4D {
  readonly index: number;
  readonly binary: readonly [number, number, number, number];
  readonly centered: readonly [number, number, number, number];
  readonly coords4D: Vector4D;
  readonly row: number;
  readonly col: number;
  readonly char: string;
  readonly value: number;
  readonly isKeystone: boolean;
  readonly isInnerSanctuary: boolean;
}

/**
 * Parameter object for getTesseractVertices.
 */
export interface GetTesseractVerticesParams {
  readonly matrix?: readonly (readonly string[])[];
  readonly numGrid?: readonly (readonly number[])[];
  readonly matrixText?: string;
}

/**
 * Dual input contract: accepts either a direct 2D matrix array,
 * a text string, or a parameter object.
 */
export type GetTesseractVerticesInput =
  | readonly (readonly string[])[]
  | GetTesseractVerticesParams
  | string
  | undefined;
