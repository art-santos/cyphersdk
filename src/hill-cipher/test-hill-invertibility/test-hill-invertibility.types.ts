/**
 * Parameter contract for Hill cipher key matrix invertibility test:
 * Tests whether square matrix M is invertible over ring ℤ/mℤ,
 * which holds if and only if gcd(det(M) mod m, m) === 1.
 */
export interface TestHillInvertibilityParams {
  readonly matrix: readonly (readonly number[])[];
  readonly modulus: number;
}

/**
 * Return contract for Hill cipher key matrix invertibility test:
 * Contains the invertibility flag, raw determinant, modular determinant,
 * greatest common divisor with modulus, and the tested modulus.
 */
export interface TestHillInvertibilityResult {
  readonly isInvertible: boolean;
  readonly determinant: number;
  readonly determinantMod: number;
  readonly gcd: number;
  readonly modulus: number;
}
