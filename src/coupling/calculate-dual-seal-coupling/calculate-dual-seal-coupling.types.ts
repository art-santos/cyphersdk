/**
 * Dual-Seal Interlock Coupling Tensor Types
 *
 * Mathematical unification of Revelation 22:21 Line 1 (3D Cube of Grace, 27 cells)
 * with Line 2 (2D Keystone Matrix, 16 cells).
 *
 * Universal Linguistic Matrix Model (ULMM) Tensor Invariants:
 * 1. Combined Master Invariant:
 *    1^T · T_cube · 1 + 1^T · M_matrix · 1 = 5057 + 3916 = 8973
 * 2. Reciprocal Square Energy:
 *    1^T · T_cube_atbash · 1 + 1^T · M_matrix_plain · 1 = 1766 + 2459 = 4225 = 65^2
 * 3. Da'at Interlock Energy:
 *    Centroid(1, 1, 1) 'Ο' (70) + Keystone(0, 2) 'ת' (400) = 470 (Da'at)
 */

/**
 * Mathematical invariant: Line 1 Cube Plaintext (5057) + Line 2 Matrix Atbash (3916) = 8973.
 */
export const DUAL_SEAL_COMBINED_INVARIANT = 8973;

/**
 * Reciprocal invariant: Line 1 Cube Atbash (1766) + Line 2 Matrix Plaintext (2459) = 4225 = 65^2.
 */
export const RECIPROCAL_ENERGY_SQUARE = 4225;

/**
 * Interlock invariant: Line 1 Centroid 'Ο' (70) + Line 2 Keystone 'ת' (400) = 470 (Da'at).
 */
export const INTERLOCK_ENERGY_DAAT = 470;

/**
 * Default canonical input strings for Line 1 and Line 2.
 */
export const DEFAULT_CUBE_TEXT = "Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ." as const;
export const DEFAULT_MATRIX_TEXT = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ." as const;

/**
 * Represents the 3D Cube centroid node at coordinate (1, 1, 1).
 */
export interface DualSealCentroidNode {
  readonly char: string;
  readonly value: number;
  readonly z: number;
  readonly y: number;
  readonly x: number;
}

/**
 * Represents the 2D Matrix keystone node at coordinate (row: 0, col: 2).
 */
export interface DualSealKeystoneNode {
  readonly char: string;
  readonly value: number;
  readonly row: number;
  readonly col: number;
}

/**
 * Represents the spatial coupling vector bridging the 3D Cube centroid
 * to the 2D Keystone cell.
 */
export interface DualSealCouplingVector {
  readonly from: {
    readonly z: number;
    readonly y: number;
    readonly x: number;
  };
  readonly to: {
    readonly row: number;
    readonly col: number;
    readonly y: number;
    readonly x: number;
  };
}

/**
 * Result structure of the Dual-Seal Coupling computation.
 */
export interface DualSealCouplingResult {
  readonly cubePlaintextSum: number;
  readonly matrixAtbashSum: number;
  readonly combinedInvariant: number;
  readonly isInvariantSatisfied: boolean;
  readonly cubeAtbashSum: number;
  readonly matrixPlaintextSum: number;
  readonly reciprocalEnergy: number;
  readonly isReciprocalSquare: boolean;
  readonly cubeCentroid: DualSealCentroidNode;
  readonly matrixKeystone: DualSealKeystoneNode;
  readonly interlockEnergy: number;
  readonly couplingVector: DualSealCouplingVector;
}

/**
 * Parameter object contract for calculateDualSealCoupling.
 */
export interface CalculateDualSealCouplingParams {
  readonly cubeText?: string;
  readonly matrixText?: string;
}

/**
 * Result alias for calculateDualSealCoupling.
 */
export type CalculateDualSealCouplingResult = DualSealCouplingResult;

/**
 * Dual input contract: accepts either a parameter object or scalar cubeText.
 */
export type CalculateDualSealCouplingInput =
  | CalculateDualSealCouplingParams
  | string;
