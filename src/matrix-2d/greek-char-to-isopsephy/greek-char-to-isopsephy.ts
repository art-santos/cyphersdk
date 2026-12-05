/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Character to Isopsephy Valuation
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are treated as 1 × 1 scalar matrices over the Greek alphabet: c ∈ ℳ_{1 × 1}(Σ).
 * - The classical Greek alphabet consists of 24 canonical uncial scalars:
 *   Σ_24 = { Α, Β, Γ, Δ, Ε, Ζ, Η, Θ, Ι, Κ, Λ, Μ, Ν, Ξ, Ο, Π, Ρ, Σ, Τ, Υ, Φ, Χ, Ψ, Ω }.
 * - The isopsephy function is a deterministic scalar valuation projection:
 *   v: Σ_24 -> ℕ_{> 0}
 *   mapping each canonical uncial scalar to its Milesian integer valuation.
 * - Out-of-alphabet characters return 0 (identity projection under additive valuation).
 */

import type {
  GreekCharToIsopsephyInput,
  GreekCharToIsopsephyParams,
  GreekCharToIsopsephyResult,
} from "./greek-char-to-isopsephy.types.ts";

/**
 * Standard Greek Isopsephy map (Numerical values of the 24 classical Greek uncials).
 * Frozen immutable canonical dictionary mapping Σ_24 uncials to Milesian valuations.
 */
export const GREEK_ISOPSEPHY_MAP: Readonly<Record<string, number>> = Object.freeze({
  "Α": 1,
  "Β": 2,
  "Γ": 3,
  "Δ": 4,
  "Ε": 5,
  "Ζ": 7,
  "Η": 8,
  "Θ": 9,
  "Ι": 10,
  "Κ": 20,
  "Λ": 30,
  "Μ": 40,
  "Ν": 50,
  "Ξ": 60,
  "Ο": 70,
  "Π": 80,
  "Ρ": 100,
  "Σ": 200,
  "Τ": 300,
  "Υ": 400,
  "Φ": 500,
  "Χ": 600,
  "Ψ": 700,
  "Ω": 800,
});

/**
 * Converts a single Greek character or scalar matrix entry to its ancient Isopsephy numerical value.
 *
 * Supports dual invocation styles:
 * - Direct scalar string: `greekCharToIsopsephy("Α")` -> `1`
 * - Parameter object: `greekCharToIsopsephy({ char: "Α" })` -> `1`
 *
 * @param char Single Greek character string
 * @returns Positive integer isopsephy value, or 0 if non-Greek
 */
export function greekCharToIsopsephy(char: string): GreekCharToIsopsephyResult;
export function greekCharToIsopsephy(params: GreekCharToIsopsephyParams): GreekCharToIsopsephyResult;
export function greekCharToIsopsephy(input: GreekCharToIsopsephyInput): GreekCharToIsopsephyResult;
export function greekCharToIsopsephy(input: GreekCharToIsopsephyInput): GreekCharToIsopsephyResult {
  const char = typeof input === "string" ? input : input.char;
  return GREEK_ISOPSEPHY_MAP[char.toUpperCase()] ?? 0;
}
