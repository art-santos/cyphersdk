/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Atbash Character Transformation Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are 1 × 1 scalar matrices over the Greek alphabet: c ∈ ℳ_{1 × 1}(Σ).
 * - The classical Greek alphabet consists of 24 canonical uncial scalars:
 *   Σ_24 = { Α, Β, Γ, Δ, Ε, Ζ, Η, Θ, Ι, Κ, Λ, Μ, Ν, Ξ, Ο, Π, Ρ, Σ, Τ, Υ, Φ, Χ, Ψ, Ω }
 *   indexed linearly by k ∈ {0, 1, ..., 23}.
 * - The Greek Atbash operator is a scalar affine reflection permutation (involution) over ℤ_24:
 *   𝒜(c_k) = c_{23 - k} ≡ -k - 1 ≡ -k + 23 (mod 24)
 *   satisfying the involution identity:
 *   𝒜(𝒜(c)) = c  ∀ c ∈ Σ_24.
 * - Non-alphabetic characters or scalars outside Σ_24 are identity-conserved:
 *   𝒜(x) = x  ∀ x ∉ Σ_24.
 */

/**
 * Canonical 24 uncial characters of the classical Greek alphabet Σ_24.
 */
export type GreekAlphabetChar =
  | "Α"
  | "Β"
  | "Γ"
  | "Δ"
  | "Ε"
  | "Ζ"
  | "Η"
  | "Θ"
  | "Ι"
  | "Κ"
  | "Λ"
  | "Μ"
  | "Ν"
  | "Ξ"
  | "Ο"
  | "Π"
  | "Ρ"
  | "Σ"
  | "Τ"
  | "Υ"
  | "Φ"
  | "Χ"
  | "Ψ"
  | "Ω";

/**
 * Parameter contract for applying the Greek Atbash scalar transformation to a character.
 */
export interface GreekAtbashCharParams {
  readonly char: string;
}

/**
 * Dual input contract: accepts either a direct scalar character string (`string`)
 * or a parameter object (`GreekAtbashCharParams`).
 */
export type GreekAtbashCharInput = string | GreekAtbashCharParams;

/**
 * Result contract for Greek Atbash character scalar transformation.
 * Returns the reflected character string or preserved identity character: 𝒜(c) ∈ ℳ_{1 × 1}(Σ).
 */
export type GreekAtbashCharResult = string;
