/**
 * Universal Linguistic Matrix Model (ULMM) - Known-Plaintext Hill Key Recovery Types
 *
 * Models parameter and result contracts for solving the linear matrix system:
 * C = K · P (mod m)  =>  K = C · P^{-1} (mod m)
 * over finite fields 𝔽_p, rings ℤ_m, and the field of real numbers ℝ.
 */

/**
 * Parameter contract for Hill key recovery via known-plaintext attack.
 */
export interface RecoverHillKeyParams {
  readonly plaintext: readonly (readonly number[])[];
  readonly ciphertext: readonly (readonly number[])[];
  readonly modulus?: number;
}

/**
 * Result contract for Hill key recovery via known-plaintext attack.
 */
export interface RecoverHillKeyResult {
  readonly key: readonly (readonly number[])[];
  readonly modulus?: number;
  readonly isExact: boolean;
}
