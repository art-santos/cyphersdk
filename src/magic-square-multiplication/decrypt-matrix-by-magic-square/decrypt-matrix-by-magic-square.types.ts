import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";

export type { Matrix2D };

/**
 * Standard 22-letter Semitic Hebrew Alphabet (0-indexed: Alef=0 ... Tav=21).
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Decryption multiplication direction:
 * - "left": C ≡ (S · M) mod modulus
 * - "right": C ≡ (M · S) mod modulus
 */
export type DecryptDirection = "left" | "right";

/**
 * Parameter contract for decrypting a message matrix using a magic square.
 */
export interface DecryptMatrixByMagicSquareParams {
  readonly messageMatrix: Matrix2D<number>;
  readonly magicSquare: Matrix2D<number>;
  readonly modulus: number;
  readonly direction?: "left" | "right";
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
  readonly direction: "left" | "right";
}
