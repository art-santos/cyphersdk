/**
 * @file d4-symmetries.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces, types, and algebraic data contracts
 * for Magic Square Multiplication & D4 Symmetries Migration (TB-183).
 *
 * Models:
 * - Generic 2D planar matrix grids M in M_{R x C}(T).
 * - 0-indexed Cartesian coordinate objects and tuples.
 * - Dihedral group D_4 symmetry operations (order 8).
 * - Planetary and harmonic magic square archetypes ("harmonic-33", "jupiter-34", "saturn-15").
 * - Modular matrix multiplication contracts over residue rings Z/mZ.
 * - Magic square decryption parameter and result records.
 * - Monorepo Ring Z/22Z algebraic invariant audit reports.
 * - Cayley table multiplication entries for D_4 group algebra.
 * - DevEx system inspection interfaces (.toString, .toJSON, .toDebugTable).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Generic 2D planar matrix representation.
 * Models an immutable grid of elements M in M_{r x c}(T).
 */
export type Matrix2D<T = number> = readonly (readonly T[])[];

/**
 * 0-indexed Cartesian coordinate tuple [row, col] on a planar grid.
 */
export type CoordinateTuple = readonly [row: number, col: number];

/**
 * 0-indexed Cartesian planar coordinate object { row, col }.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Dihedral group D_4 symmetry operations for 2D square matrices (order 8).
 * Represents the 8 planar symmetries of a square:
 * - R0:   Identity (0° rotation)
 * - R90:  Quarter Turn Clockwise (90° rotation)
 * - R180: Half Turn / Inversion (180° rotation)
 * - R270: Three-Quarter Turn Clockwise (270° rotation)
 * - FV:   Vertical Reflection (flip rows across horizontal midline)
 * - FH:   Horizontal Reflection (flip columns across vertical midline)
 * - T:    Transpose (flip across main diagonal / top-left to bottom-right)
 * - FA:   Anti-Diagonal Reflection (flip across anti-diagonal / top-right to bottom-left)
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
 * Supported planetary and harmonic magic square archetypes:
 * - "jupiter-34": Order-4 Agrippa/Dürer magic square (4 x 4), numbers 1..16, M = 34, det = 0.
 * - "harmonic-33": Order-4 Harmonic magic square (4 x 4), non-consecutive numbers {0..19}, M = 33, det = 10,857, det ≡ 1 (mod 23).
 * - "saturn-15": Order-3 Classical Saturn / Lo Shu magic square (3 x 3), numbers 1..9, M = 15, det = 360.
 */
export type MagicSquareType = "jupiter-34" | "harmonic-33" | "saturn-15";

/**
 * Parameter contract for generating an immutable magic square matrix.
 */
export interface GenerateMagicSquareMatrixParams {
  /** Optional archetype name (defaults to "jupiter-34"). */
  readonly type?: MagicSquareType;
}

/**
 * Result contract returned by generateMagicSquareMatrix.
 * Encapsulates the immutable matrix, harmonic constants, determinants,
 * unimodularity status in SL_4(F_23), and the underlying number set.
 */
export interface MagicSquareMatrixResult {
  readonly matrix: Matrix2D<number>;
  readonly magicConstant: number;
  readonly grandTotal: number;
  readonly determinant: number;
  readonly isSingular: boolean;
  readonly isUnimodularMod23: boolean;
  readonly numberSet: readonly number[];
}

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
 * Accepts an optional base matrix or archetype type.
 */
export interface GenerateD4MagicMatricesParams {
  readonly baseMatrix?: Matrix2D<number>;
  readonly type?: MagicSquareType;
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

/**
 * Parameter contract for modular matrix multiplication: C = (A * B) mod m.
 */
export interface MultiplyMatrixModularParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
  readonly modulus: number;
}

/**
 * Result contract returned by multiplyMatrixModular.
 */
export interface MultiplyMatrixModularResult {
  readonly matrix: Matrix2D<number>;
  readonly modulus: number;
  readonly rows: number;
  readonly cols: number;
}

/**
 * Decryption multiplication direction:
 * - "left":  C ≡ (S · M) mod modulus
 * - "right": C ≡ (M · S) mod modulus
 */
export type DecryptDirection = "left" | "right";

/**
 * Parameter contract for decrypting a message matrix using a magic square key matrix.
 */
export interface DecryptMatrixByMagicSquareParams {
  readonly messageMatrix: Matrix2D<number>;
  readonly magicSquare: Matrix2D<number>;
  readonly modulus: number;
  readonly direction?: DecryptDirection;
  readonly alphabet?: readonly string[];
}

/**
 * Result contract returned by decryptMatrixByMagicSquare.
 * Encapsulates the numerical index matrix modulo N and the mapped character matrix.
 */
export interface DecryptMatrixByMagicSquareResult {
  readonly indexMatrix: Matrix2D<number>;
  readonly characterMatrix: Matrix2D<string>;
  readonly modulus: number;
  readonly direction: DecryptDirection;
}

/**
 * Audit report encapsulating the mathematical integrity and algebraic invariants
 * of a candidate matrix against the monorepo master constants:
 * - Grand Total: Sigma = 3916
 * - Corner Sum: C = 1690
 * - Main Diagonal Trace: Tr = 1720
 * - Anti-Diagonal Trace: AntiTr = 92
 */
export interface RingInvariantsReport {
  readonly grandTotal: number;
  readonly cornerSum: number;
  readonly mainDiagonalTrace: number;
  readonly antiDiagonalTrace: number;
  readonly isGrandTotalValid: boolean;
  readonly isCornerSumValid: boolean;
  readonly isMainDiagonalValid: boolean;
  readonly isAntiDiagonalValid: boolean;
  readonly isModuloPreserved: boolean;
}

/**
 * Entry in the Dihedral Group D_4 Cayley multiplication table.
 */
export interface D4GroupCayleyEntry {
  readonly a: D4SymmetryType;
  readonly b: D4SymmetryType;
  readonly product: D4SymmetryType;
  readonly isCommutative: boolean;
}

/**
 * DevEx system inspection protocol.
 */
export interface MagicSquareD4Inspection {
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}
