/**
 * Standard Mispar Gadol Gematria of Truth / Emet (אֱמֶת):
 * א (1) + מ (40) + ת (400) = 441 = 21².
 */
export const EMET_STANDARD_GEMATRIA = 441;

/**
 * Parameter contract for verifying the Emet modular checksum and harmonic invariants.
 * Evaluates the zero-knowledge message authentication code (MAC) properties of Emet.
 */
export interface VerifyEmetModularChecksumParams {
  readonly gematria?: number;
}

/**
 * Result contract returned by verifyEmetModularChecksum.
 *
 * Encapsulates the core modular congruence properties of Emet (441 = 21²):
 * - gematria: Mispar Gadol value (standard 441 = אֱמֶת)
 * - rootSquare: Integer square root (21 = 3 × 7, since 21² = 441)
 * - mod22Identity: Multiplicative identity in ℤ/22ℤ (441 ≡ 1 mod 22)
 * - mod34Jupiter: Sub-harmonic constant matching Jupiter coordinate sum (441 ≡ 33 mod 34)
 * - mod37Genesis: Genesis prime constant yielding Jupiter magic constant (441 ≡ 34 mod 37)
 * - isCircularHarmonySatisfied: Circular cascade (441 mod 37 = 34 -> 441 mod 34 = 33 -> 441 mod 22 = 1)
 */
export interface EmetModularChecksumResult {
  readonly gematria: number; // 441
  readonly gematriaEmet?: number;
  readonly rootSquare: number; // 21
  readonly mod22Identity: number; // 1
  readonly mod22Checksum?: number;
  readonly mod34Jupiter: number; // 33
  readonly mod34Checksum?: number;
  readonly mod37Genesis: number; // 34
  readonly mod37Checksum?: number;
  readonly isCircularHarmonySatisfied: boolean;
  readonly isMultiplicativeIdentityMod22?: boolean;
  readonly isJupiterSubHarmonicMod34?: boolean;
  readonly isGenesisPrimeMod37?: boolean;
}
