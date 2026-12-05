/**
 * Universal Linguistic Matrix Model (ULMM) - Mispar Gadol Character Mapping Types
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are treated as 1 × 1 scalar matrices over the extended Semitic alphabet: c ∈ ℳ_{1 × 1}(Σ_27).
 * - The Mispar Gadol ("Great Value") system establishes an exact bijection between the 27 canonical
 *   alphabet characters (22 standard + 5 final forms / sofiot) and 27 discrete integer valuations:
 *   * Units (1–9):   א, ב, ג, ד, ה, ו, ז, ח, ט
 *   * Tens (10–90):  י, כ, ל, מ, נ, ס, ע, פ, צ
 *   * Hundreds (100–900): ק, ר, ש, ת, ך (500), ם (600), ן (700), ף (800), ץ (900)
 * - The inverse valuation map:
 *   v^{-1}: V_27 -> Σ_27
 *   deterministically projects a valid Mispar Gadol integer value back to its unique Hebrew scalar character.
 */

/**
 * Parameter contract for converting an integer value to a Hebrew Mispar Gadol character.
 */
export interface ValueToMisparGadolCharParams {
  readonly val: number;
}

/**
 * Dual input contract: accepts either a direct integer value (`number`)
 * or a parameter object (`ValueToMisparGadolCharParams`).
 */
export type ValueToMisparGadolCharInput = number | ValueToMisparGadolCharParams;

/**
 * Result contract for Hebrew Mispar Gadol character conversion.
 * Returns the canonical single Hebrew character string representation.
 */
export type ValueToMisparGadolCharResult = string;
