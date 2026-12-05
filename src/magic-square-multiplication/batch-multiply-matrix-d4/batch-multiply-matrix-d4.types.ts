import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";
import type {
  D4SymmetryType,
  D4MagicSquareEntry,
} from "../generate-d4-magic-matrices/index.ts";

export type { Matrix2D, D4SymmetryType, D4MagicSquareEntry };

/**
 * Decryption multiplication orientation across D_4 symmetries:
 * - "left": C ≡ (K · M) mod modulus (Key on left)
 * - "right": C ≡ (M · K) mod modulus (Key on right)
 */
export type D4Direction = "left" | "right";

/**
 * Single decrypted matrix variant generated from a specific D_4 symmetry operation
 * and multiplication orientation (left vs. right).
 */
export interface D4DecryptedMatrix {
  readonly id: string; // e.g. "left-R0", "right-R90"
  readonly symmetry: D4SymmetryType;
  readonly direction: D4Direction;
  readonly keyMatrix: Matrix2D<number>;
  readonly indexMatrix: Matrix2D<number>;
  readonly characterMatrix: Matrix2D<string>;
  readonly modulus: number;
}

/**
 * Input parameter contract for batch D_4 matrix decryption multiplication.
 */
export interface BatchMultiplyMatrixD4Params {
  readonly messageMatrix?: Matrix2D<number>;
  readonly magicSquareType?: "harmonic-33" | "jupiter-34";
  readonly customKeyMatrices?: readonly D4MagicSquareEntry[];
  readonly modulus?: number;
  readonly alphabet?: readonly string[];
}

/**
 * Result contract returned by batchMultiplyMatrixD4.
 * Encapsulates the 8 left-multiplied matrices, 8 right-multiplied matrices,
 * the combined 16 decrypted matrices, a dictionary lookup map keyed by ID,
 * a flag verifying that all 16 matrices are mutually distinct, and the arithmetic modulus.
 */
export interface BatchMultiplyMatrixD4Result {
  readonly leftMatrices: readonly D4DecryptedMatrix[]; // 8 left matrices
  readonly rightMatrices: readonly D4DecryptedMatrix[]; // 8 right matrices
  readonly allMatrices: readonly D4DecryptedMatrix[]; // 16 total
  readonly matrixMap: Readonly<Record<string, D4DecryptedMatrix>>;
  readonly areAll16Distinct: boolean;
  readonly modulus: number;
}
