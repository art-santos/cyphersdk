import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";

export type { Matrix2D };

/**
 * Dihedral group D_4 symmetry operations for 2D square matrices (order 8).
 * Represents the 8 planar symmetries of a square:
 * - R0: Identity (0° rotation)
 * - R90: 90° clockwise rotation
 * - R180: 180° rotation
 * - R270: 270° clockwise rotation
 * - FV: Vertical reflection (flip across vertical axis)
 * - FH: Horizontal reflection (flip across horizontal axis)
 * - T: Transpose (flip across main diagonal / top-left to bottom-right)
 * - FA: Anti-diagonal reflection (flip across anti-diagonal / top-right to bottom-left)
 */
export type D4SymmetryType =
  | "R0"
  | "R90"
  | "R180"
  | "R270"
  | "FV"
  | "FH"
  | "T"
  | "FA";

/**
 * Convenience alias for D4SymmetryType.
 */
export type D4Symmetry = D4SymmetryType;

/**
 * Immutable canonical tuple of all 8 D_4 symmetry operations.
 */
export const D4_SYMMETRIES: readonly D4SymmetryType[] = Object.freeze([
  "R0",
  "R90",
  "R180",
  "R270",
  "FV",
  "FH",
  "T",
  "FA",
]);

/**
 * Single entry within the D_4 symmetry orbit of a magic square.
 * Encapsulates the symmetry transformation type, human-readable name,
 * transformed matrix, magic constant, and matrix determinant.
 */
export interface D4MagicSquareEntry {
  readonly symmetry: D4SymmetryType;
  readonly name: string;
  readonly matrix: Matrix2D<number>;
  readonly magicConstant: number;
  readonly determinant: number;
}

/**
 * Parameter contract for generating the 8 D_4 magic matrix symmetries.
 * Accepts an optional base matrix or archetype type (e.g. "harmonic-33", "jupiter-34", "saturn-15").
 */
export interface GenerateD4MagicMatricesParams {
  readonly baseMatrix?: Matrix2D<number>;
  readonly type?: "harmonic-33" | "jupiter-34" | "saturn-15";
}

/**
 * Result contract returned by generateD4MagicMatrices.
 * Encapsulates the base matrix, magic constant, ordered list of entries,
 * lookup record by symmetry type, and boolean flags asserting all 8 variants
 * are mutually distinct and that the magic constant is preserved across all symmetries.
 */
export interface GenerateD4MagicMatricesResult {
  readonly baseMatrix: Matrix2D<number>;
  readonly magicConstant: number;
  readonly entries: readonly D4MagicSquareEntry[];
  readonly symmetries: Readonly<Record<D4SymmetryType, D4MagicSquareEntry>>;
  readonly areAllDistinct: boolean;
  readonly isMagicConstantPreserved: boolean;
}
