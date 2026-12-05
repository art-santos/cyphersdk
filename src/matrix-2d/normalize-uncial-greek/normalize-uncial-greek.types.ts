/**
 * Universal Linguistic Matrix Model (ULMM) - Uncial Greek Normalization Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are 1 × 1 scalar matrices over the Greek alphabet: c ∈ ℳ_{1 × 1}(Σ).
 * - A linguistic sequence is modeled as a 1 × L row vector: w = [c_1, c_2, ..., c_L] ∈ ℳ_{1 × L}(Σ).
 * - Normalization is an algebraic projection operator Π_Σ: Σ* -> ℳ_{1 × L}(Σ_24) that:
 *   1. Decomposes combining diacritics via Unicode Canonical Decomposition (NFD).
 *   2. Filters combining marks (U+0300–U+036F) and iota subscripts (U+0345).
 *   3. Maps lowercase and lunate sigmas (ς, Ϛ, C, c) to canonical capital uncial Sigma (Σ).
 *   4. Eliminates non-alphabetic noise (spaces, punctuation, digits) to produce pure scriptio continua.
 *   5. Retains strictly the 24 canonical uncial scalars of the classical Greek alphabet:
 *      Σ_24 = { Α, Β, Γ, Δ, Ε, Ζ, Η, Θ, Ι, Κ, Λ, Μ, Ν, Ξ, Ο, Π, Ρ, Σ, Τ, Υ, Φ, Χ, Ψ, Ω }.
 */

/**
 * Parameter contract for normalizing raw Greek text into uppercase uncial scriptio continua.
 */
export interface NormalizeUncialGreekParams {
  readonly rawText: string;
}

/**
 * Dual input contract: accepts either a direct scalar raw string (`string`)
 * or a parameter object (`NormalizeUncialGreekParams`).
 */
export type NormalizeUncialGreekInput = string | NormalizeUncialGreekParams;

/**
 * Result contract for uncial Greek text normalization.
 * Pure scriptio continua consisting solely of uppercase uncial characters in Σ_24.
 */
export type NormalizeUncialGreekResult = string;
