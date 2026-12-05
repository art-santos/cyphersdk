/**
 * Universal Linguistic Matrix Model (ULMM) - Line 1 Uncial Greek Normalization Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are 1 × 1 scalar matrices over the Greek alphabet: c ∈ ℳ_{1 × 1}(Σ).
 * - A linguistic sequence is modeled as a 1 × L row vector: w = [c_1, c_2, ..., c_L] ∈ ℳ_{1 × L}(Σ).
 * - Revelation 22:21 Line 1 corresponds to the canonical 27-letter uncial sequence:
 *   "Η ΧΑΡΙΣ ΤΟΥ ΚΥΡΙΟΥ ΙΗΣΟΥ ΧΡΙΣΤΟΥ" -> "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (L = 27 = 3³).
 * - This 27-element vector embeds bijectively into the 3x3x3 cubic lattice tensor:
 *   T ∈ Σ^{3 × 3 × 3}.
 */

/**
 * Canonical 27-letter uncial text for Revelation 22:21 Line 1:
 * "Η ΧΑΡΙΣ ΤΟΥ ΚΥΡΙΟΥ ΙΗΣΟΥ ΧΡΙΣΤΟΥ" -> 27 uppercase Greek uncial characters.
 */
export const LINE_1_CANONICAL_UNCIAL = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" as const;

/**
 * Parameter contract for normalizing raw Greek text into uppercase uncial scriptio continua for Line 1.
 */
export interface NormalizeLine1UncialParams {
  readonly raw: string;
}

/**
 * Dual input contract: accepts either a direct raw scalar string (`string`)
 * or a parameter object (`NormalizeLine1UncialParams`).
 */
export type NormalizeLine1UncialInput = string | NormalizeLine1UncialParams;

/**
 * Result contract for Line 1 uncial normalization.
 * Pure scriptio continua consisting of uppercase uncial characters in Σ_24.
 */
export type NormalizeLine1UncialResult = string;
