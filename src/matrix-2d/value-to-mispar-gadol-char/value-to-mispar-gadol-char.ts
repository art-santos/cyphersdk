/**
 * Universal Linguistic Matrix Model (ULMM) - Value to Mispar Gadol Character Mapping
 *
 * In the Universal Linguistic Matrix Model (ULMM):
 * - Characters are treated as 1 × 1 scalar matrices over the extended Semitic alphabet: c ∈ ℳ_{1 × 1}(Σ_27).
 * - Mispar Gadol ("Great Value") forms a bijective projection between the 27 canonical integer values
 *   and the 27 Hebrew characters (including the 5 final sofiot forms: 500=ך, 600=ם, 700=ן, 800=ף, 900=ץ).
 * - Bijective inverse map:
 *   v^{-1}: V_27 -> Σ_27
 *   where V_27 = {1..9, 10..90 step 10, 100..900 step 100}.
 * - Any integer not in V_27 has no direct single character representation in Mispar Gadol and throws.
 */

import type {
  ValueToMisparGadolCharInput,
  ValueToMisparGadolCharParams,
  ValueToMisparGadolCharResult,
} from "./value-to-mispar-gadol-char.types.ts";

/**
 * Mispar Gadol mapping: Discrete integer value to single Hebrew character (including final sofiot).
 * Immutable canonical valuation dictionary covering all 27 Semitic scalars.
 */
export const VALUE_TO_HEBREW_MISPAR_GADOL: Readonly<Record<number, string>> = Object.freeze({
  1: "א",
  2: "ב",
  3: "ג",
  4: "ד",
  5: "ה",
  6: "ו",
  7: "ז",
  8: "ח",
  9: "ט",
  10: "י",
  20: "כ",
  30: "ל",
  40: "מ",
  50: "נ",
  60: "ס",
  70: "ע",
  80: "פ",
  90: "צ",
  100: "ק",
  200: "ר",
  300: "ש",
  400: "ת",
  500: "ך",
  600: "ם",
  700: "ן",
  800: "ף",
  900: "ץ",
});

/**
 * Hebrew Mispar Gadol letter to integer value.
 * Exact inverse bijection mapping each of the 27 characters to its discrete valuation.
 */
export const HEBREW_MISPAR_GADOL_TO_VALUE: Readonly<Record<string, number>> = Object.freeze({
  "א": 1,
  "ב": 2,
  "ג": 3,
  "ד": 4,
  "ה": 5,
  "ו": 6,
  "ז": 7,
  "ח": 8,
  "ט": 9,
  "י": 10,
  "כ": 20,
  "ל": 30,
  "מ": 40,
  "נ": 50,
  "ס": 60,
  "ע": 70,
  "פ": 80,
  "צ": 90,
  "ק": 100,
  "ר": 200,
  "ש": 300,
  "ת": 400,
  "ך": 500,
  "ם": 600,
  "ן": 700,
  "ף": 800,
  "ץ": 900,
});

/**
 * Type guard verifying if input conforms to the parameter object contract.
 */
function isParamsObject(
  input: ValueToMisparGadolCharInput
): input is ValueToMisparGadolCharParams {
  return typeof input === "object" && input !== null && "val" in input;
}

/**
 * Bijectively maps an isopsephy integer value to a Hebrew Mispar Gadol character.
 * Uses final forms (sofit) for values 500-900 (ך, ם, ן, ף, ץ).
 *
 * Supports dual invocation styles:
 * - Direct scalar number: `valueToMisparGadolChar(400)` -> `"ת"`
 * - Parameter object: `valueToMisparGadolChar({ val: 400 })` -> `"ת"`
 *
 * @param val Mispar Gadol integer value
 * @returns Canonical single Hebrew character string representation
 * @throws Error if the value has no single Hebrew character representation in Mispar Gadol
 */
export function valueToMisparGadolChar(
  val: number
): ValueToMisparGadolCharResult;
export function valueToMisparGadolChar(
  params: ValueToMisparGadolCharParams
): ValueToMisparGadolCharResult;
export function valueToMisparGadolChar(
  input: ValueToMisparGadolCharInput
): ValueToMisparGadolCharResult;
export function valueToMisparGadolChar(
  input: ValueToMisparGadolCharInput
): ValueToMisparGadolCharResult {
  const val = typeof input === "number" ? input : input.val;
  const char = VALUE_TO_HEBREW_MISPAR_GADOL[val];
  if (!char) {
    throw new Error(
      `Value ${val} has no direct single Hebrew Mispar Gadol character representation.`
    );
  }
  return char;
}
