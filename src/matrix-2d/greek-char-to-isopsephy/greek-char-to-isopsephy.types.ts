/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Character to Isopsephy Valuation Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are 1 × 1 scalar matrices over the Greek alphabet: c ∈ ℳ_{1 × 1}(Σ).
 * - The classical Greek alphabet consists of 24 canonical uncial scalars:
 *   Σ_24 = { Α, Β, Γ, Δ, Ε, Ζ, Η, Θ, Ι, Κ, Λ, Μ, Ν, Ξ, Ο, Π, Ρ, Σ, Τ, Υ, Φ, Χ, Ψ, Ω }.
 * - The canonical Milesian isopsephy valuation function is a scalar projection map:
 *   v: Σ_24 -> ℕ_{> 0}
 *   mapping each Greek uncial scalar c to its canonical additive valuation.
 * - Non-alphabetic characters or scalars outside Σ_24 map to 0:
 *   v(x) = 0  ∀ x ∉ Σ_24.
 */

/**
 * Parameter contract for converting a single Greek character to its canonical isopsephy value.
 */
export interface GreekCharToIsopsephyParams {
  readonly char: string;
}

/**
 * Dual input contract: accepts either a direct scalar character string (`string`)
 * or a parameter object (`GreekCharToIsopsephyParams`).
 */
export type GreekCharToIsopsephyInput = string | GreekCharToIsopsephyParams;

/**
 * Result contract for Greek character isopsephy valuation.
 * Returns the canonical positive integer isopsephy value, or 0 for characters outside Σ_24.
 */
export type GreekCharToIsopsephyResult = number;
